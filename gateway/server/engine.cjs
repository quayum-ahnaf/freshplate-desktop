// Shared business logic, executed on the trusted gateway, not accepted from browsers.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const stub={addEventListener(){},querySelector(){return this},body:{dataset:{page:'index'}}};
const ctx=vm.createContext({console,document:stub,window:{},localStorage:{getItem(){return null},setItem(){}},location:{hash:'',protocol:'file:'},setInterval(){},setTimeout(){},clearTimeout(){},clearInterval(){}});ctx.window=ctx;ctx.addEventListener=()=>{};
for(const f of ['data','app','cart','billing','queue','inventory','planner','route'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8'),ctx,{filename:f});
module.exports=vm.runInContext(`({empty:()=>migrateInventory(empty()),createOrder,payOrder,advance,expire,available,reserved,migrateInventory,round,validDate,daysLeft,requirements,aggregate,totals,stockProblem,menuCandidates,generateSchedule,scheduleCart,monthlyEssentials,planQuote,smartRoute,receiveBatch,discardBatch,setPromotion,diets,allergens,nutrition,available,offer})`,ctx);
