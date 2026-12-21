const express = require('express');
const multer = require('multer');
const { launchBrowser, loadPage } = require('./lib/browser');
const { complete } = require('./lib/report');
const diagnostics = require('./lib/diagnostics');
const app = express();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 2 * 1024 * 1024, files: 1, fields: 1, parts: 2, fieldSize: 2048 } });
app.use(express.json());
app.use(express.static('public'));
app.get('/api/config',(req,res)=>res.json({restricted:true,release:'sandbox-diagnostics-cdp-2026-12'}));
app.get('/health',(req,res)=>res.json({status:'ok'}));
let activeScans=0;
let sandboxLogged=false;
diagnostics.log('server_start',{sandboxRequested:true,restricted:true});
app.post('/api/scan', upload.single('file'), async (req, res) => {
 let browser, acquired=false, payload, code=200;
 try {
  const url = req.body.url?.trim();
  if (!url && !req.file) return res.status(400).json({error:'请输入网址或选择 HTML 文件'});
  if (req.file && !/\.html?$/i.test(req.file.originalname)) return res.status(400).json({error:'请上传 .html 或 .htm 文件'});
  if (url) return res.status(403).json({error:'演示模式暂不支持网址检测，请上传 HTML 文件'});
  if(activeScans>=1) return res.status(429).json({error:'检测繁忙，请稍后重试'});
  activeScans++; acquired=true;
  const started=Date.now();
  diagnostics.log('browser_starting',{sandboxRequested:true});
  browser = await launchBrowser();
  diagnostics.log('browser_started',{sandboxRequested:true,browserVersion:browser.version()});
  const page = await browser.newPage({ viewport:{width:1280,height:900}, javaScriptEnabled: false });
  await page.route('**/*', route => route.abort());
  await loadPage(page, req.file, url);
  if(!sandboxLogged){sandboxLogged=true;diagnostics.log('sandbox_probe',{sandboxRequested:true,internalPage:await diagnostics.sandboxStatus(browser),processProbe:await diagnostics.processProbe(browser)});}
  const results = complete(await page.evaluate(require('./lib/rules')));
  try { await page.evaluate(selectors=>{for(const s of selectors){try{let el=document.querySelector(s);if(el){el.style.setProperty('outline','3px solid #e24c4c','important');el.style.setProperty('outline-offset','2px','important')}}catch{}}},results.defects.map(x=>x.selector).filter(Boolean)); results.screenshot='data:image/jpeg;base64,'+(await page.screenshot({type:'jpeg',quality:55,timeout:5000})).toString('base64'); } catch { results.screenshot=null; }
  results.durationMs=Date.now()-started;
  payload=results;
 } catch(e) { const msg=e.message || ''; diagnostics.log('scan_error',{category:/timeout/i.test(msg)?'timeout':'launch_or_scan_error'}); code=400; payload={error: /timeout/i.test(msg)?'网页加载超时，请检查网址或稍后重试':/ERR_|net::|getaddrinfo/i.test(msg)?'网页加载失败，请检查网址和网络连接':'检测失败，请检查输入后重试'}; }
 finally { try { if(browser) await browser.close(); } finally { if(acquired) {activeScans--;diagnostics.log('scan_finished',{statusCode:code});} } }
 if(!res.headersSent) res.status(code).json(payload);
});
app.use((err,req,res,next)=>res.status(400).json({error:err.code==='LIMIT_FILE_SIZE'?'文件不能超过 2 MB':err.message}));
if (require.main === module) app.listen(process.env.PORT || 3000,'0.0.0.0',()=>console.log(`AccessLens 已启动：http://localhost:${process.env.PORT || 3000}`));
module.exports = app;
