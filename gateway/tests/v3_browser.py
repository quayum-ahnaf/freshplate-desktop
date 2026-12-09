"""Browser UI test with actual HTTP memory gateway via an isolated fetch bridge.
The sandbox browser forbids localhost navigation. Python makes same API requests
and maintains independent cookies for each browser page; no Firebase credentials.
Run: FP_MEMORY=1 PORT=18765 node server/server.cjs ; python tests/v3_browser.py
"""
import re,json,urllib.request,urllib.error,http.cookiejar
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text()
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script>','<\\/script>')+'</script>',html)
html=html.replace("window.FPCloudCandidate=location.protocol==='http:'||location.protocol==='https:';","window.FPCloudCandidate=true;window.fetch=async(url,opts={})=>{const result=await window.gatewayFetch(url,opts.method||'GET',opts.body||'');return {ok:result.status<400,json:async()=>result.body}};")
url='http://127.0.0.1:18765'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);errors=[]
 def new():
  a=b.new_page(viewport={'width':1280,'height':900});a.set_default_timeout(10000);a.on('pageerror',lambda e:errors.append(str(e)));jar=http.cookiejar.CookieJar();op=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(jar))
  def bridge(path,method,body):
   req=urllib.request.Request(url+path,data=body.encode() if method=='POST' else None,method=method,headers={'Content-Type':'application/json'})
   try:r=op.open(req,timeout=10)
   except urllib.error.HTTPError as e:r=e
   return {'status':r.status,'body':json.loads(r.read())}
  a.expose_function('gatewayFetch',bridge);a.set_content(html);a.wait_for_function('window.FPCloudActive===true && document.querySelector("#cloud-status")');return a
 def check(c,m):
  assert c,m
  print('PASS',m,flush=True)
 def sign(a,role):
  a.evaluate("go('login')");a.locator('input[name=username]').fill(role);a.locator('input[name=password]').fill('fresh123');a.get_by_role('button',name='Sign in →').click();a.wait_for_function(f"activeUser()?.role==='{role}'&&page==='{role}'")
 k=new();c=new();pkr=new();adm=new();sign(c,'counter');sign(pkr,'picker');sign(adm,'admin')
 k.get_by_role('button',name='Start self-service kiosk').click();k.get_by_role('button',name='Touch to start').click();k.locator('input[name=budget]').fill('3000');k.get_by_role('button',name='Start shopping',exact=True).click();k.evaluate("go('products')");k.get_by_role('button',name='+ Add to cart').first.click();k.evaluate("go('customer')");k.get_by_role('button',name='Confirm order').click();k.wait_for_function('read().last!==null');oid=k.evaluate('read().last');check(k.locator('#tracker').count()==1,'guest order created and QR receipt visible');k.evaluate('window.print=()=>{}');k.get_by_role('button',name='Print & finish order').click();k.wait_for_function("page==='kiosk'&&kioskWaiting");check(k.evaluate('read().cart.length===0&&read().last===null&&read().budget===null&&read().orders.length===0'),'print clears guest state and history');k.get_by_role('button',name='Touch to start').click();check(k.locator('input[name=budget]').count()==1,'next customer receives new budget screen');c.wait_for_function(f"read().orders.some(o=>o.id==='{oid}')");c.evaluate(f"selectOrder('{oid}')");c.locator('#cash').fill('5000');c.get_by_role('button',name='Confirm payment').click();c.wait_for_function(f"read().orders.find(o=>o.id==='{oid}').payment==='Paid'");check(True,'separate cashier sees and pays previous guest order');pkr.wait_for_function(f"read().orders.some(o=>o.id==='{oid}'&&o.payment==='Paid')");pkr.get_by_role('button',name='Start picking').first.click();pkr.wait_for_function(f"read().orders.find(o=>o.id==='{oid}').stage==='Picking'");pkr.locator('.task input[type=checkbox]').first.check();pkr.wait_for_function(f"read().orders.find(o=>o.id==='{oid}').checked.length===1");pkr.get_by_role('button',name='Mark as packed').first.click();pkr.get_by_role('button',name='Close').click();pkr.get_by_role('button',name='Mark ready').first.click();pkr.wait_for_function(f"read().orders.find(o=>o.id==='{oid}').stage==='Ready'");check(True,'picker fulfils prior guest order');d=new();d.evaluate("go('display')");d.wait_for_function(f"displayOrders.some(o=>o.id==='{oid}'&&o.stage==='Ready')");check(oid in d.locator('#main').inner_text(),'public display shows ready order number');adm.wait_for_function(f"read().orders.some(o=>o.id==='{oid}'&&o.stage==='Ready')");check(True,'admin sees order history');check(not errors,'no browser errors: '+str(errors));b.close()
