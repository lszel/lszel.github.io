const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),assert=require('node:assert/strict'),path=require('path')
const root=path.resolve('dist')
function fileFor(url){
 const f=path.resolve(root,'.'+new URL(url,'http://localhost').pathname)
 assert(f===root||f.startsWith(root+path.sep))
 return fs.statSync(f).isDirectory()?path.join(f,'index.html'):f
}
const files=fs.readdirSync(root,{recursive:true}).filter(x=>x.endsWith('.html'))
for(const f of files){
 const html=fs.readFileSync(path.join(root,f),'utf8')
 for(const [,u] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g))assert(fs.existsSync(fileFor(u)),u)
}
const sample=fs.existsSync('dist/articles/test-500')
if(sample){
 assert.equal((fs.readFileSync('dist/rss.xml','utf8').match(/<item>/g)||[]).length,500)
 assert.equal((fs.readFileSync('dist/sitemap-0.xml','utf8').match(/articles\/test-/g)||[]).length,500)
 assert(!fs.existsSync('dist/articles/test-501'))
}
console.log(files.length,'pages checked')
const server=http.createServer((req,res)=>{
 try{
 const f=fileFor(req.url)
 res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.wasm':'application/wasm','.webp':'image/webp','.png':'image/png'})[path.extname(f)]||'application/octet-stream')
 res.end(fs.readFileSync(f))
 }catch{res.writeHead(404);res.end()}
})
server.listen(0,'127.0.0.1',async()=>{
 let browser
 try{
 browser=await chromium.launch({channel:'msedge'})
 for(const width of [390,1366]){
 const p=await browser.newPage({viewport:{width,height:860},baseURL:'http://127.0.0.1:'+server.address().port})
 p.setDefaultTimeout(6000)
 p.on('pageerror',console.error)
 for(const route of ['/','/about/','/topics/','/series/','/projects/','/articles/']){
 await p.goto(route)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),route+' overflow')
 }
 if(sample){
 assert.equal(await p.locator('.story').count(),12)
 await p.fill('[name=q]','needleword')
 await p.click('#filters button')
 await p.waitForFunction(()=>!document.querySelector('#count').textContent.includes('Searching'))
 await p.waitForSelector('#count:text("250 results")')
 await p.click('.pager a')
 await p.waitForSelector('.pager:text("Page 2 of 21")')
 await p.selectOption('[name=tag]','Tag1')
 await p.waitForSelector('#count:text("125 results")')
 assert.equal(await p.locator('.story h3').first().innerText(),'Test 497')
 assert(await p.locator('.story img').first().getAttribute('src'))
 await p.goto('/articles/?year=2021&order=old')
 await p.waitForSelector('#count:text("134 results")')
 assert.equal(await p.locator('.story h3').first().innerText(),'Test 367')
 await p.locator('.story').first().click()
 await p.waitForSelector('article')
 await p.click('.zoom')
 await p.waitForSelector('dialog[open]')
 await p.keyboard.press('Escape')
 await p.goto('/series/series-0/')
 assert.equal(await p.locator('.story h3').first().innerText(),'Test 1')
 }
 console.log(width,'OK')
 }
 }finally{await browser?.close();server.close()}
})