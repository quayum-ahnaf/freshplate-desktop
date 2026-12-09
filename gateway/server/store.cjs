const E=require('./engine.cjs');
const copy=x=>JSON.parse(JSON.stringify(x));
const fields=['ingredients','dishes','settings','batches','promotions','movements','v2Migrated','seq'];
const catalog=s=>Object.fromEntries(fields.map(k=>[k,copy(s[k])]));
const clean=x=>JSON.parse(JSON.stringify(x));
function seed(){return {...catalog(E.empty()),rev:0}}
class MemoryStore {constructor(){this.cat=seed();this.orders=new Map();this.tail=Promise.resolve()}
 async start(){} snapshot(){return {cat:copy(this.cat),orders:[...this.orders.values()].map(copy)}}
 run(fn){const p=this.tail.then(async()=>{const old=this.snapshot(),s={...old.cat,orders:old.orders};const result=fn(s);this.cat={...catalog(s),rev:old.cat.rev+1};this.orders=new Map(s.orders.map(o=>[o.id,copy(o)]));return result});this.tail=p.catch(()=>{});return p}}
class FirebaseStore {constructor(db){this.db=db;this.ref=db.doc('freshplate/store');this.col=db.collection('orders');this.cat=null;this.orders=new Map()}
 async start(){await this.db.runTransaction(async t=>{if(!(await t.get(this.ref)).exists)t.create(this.ref,seed())});await Promise.all([new Promise((resolve,reject)=>this.ref.onSnapshot(s=>{this.cat=s.data();resolve()},reject)),new Promise((resolve,reject)=>this.col.onSnapshot(s=>{for(const c of s.docChanges()){if(c.type==='removed')this.orders.delete(c.doc.id);else this.orders.set(c.doc.id,c.doc.data())}resolve()},reject))])}
 snapshot(){return {cat:copy(this.cat),orders:[...this.orders.values()].map(copy)}}
 async run(fn){const result=await this.db.runTransaction(async t=>{const cs=await t.get(this.ref),os=await t.get(this.col);const old=cs.data(),orders=os.docs.map(d=>d.data()),s={...old,orders:copy(orders)};const result=fn(s),next={...catalog(s),rev:old.rev+1};t.set(this.ref,clean(next));const before=new Map(orders.map(o=>[o.id,JSON.stringify(o)]));for(const o of s.orders)if(before.get(o.id)!==JSON.stringify(o))t.set(this.col.doc(o.id),clean(o));return {result,next,orders:s.orders}});if(!this.cat||this.cat.rev<=result.next.rev){this.cat=copy(result.next);for(const o of result.orders)this.orders.set(o.id,copy(o))}return result.result}}
module.exports={MemoryStore,FirebaseStore,catalog};
