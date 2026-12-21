const {chromium}=require('playwright');
async function launchBrowser(){return chromium.launch({headless:true,chromiumSandbox:process.env.CHROMIUM_SANDBOX==='true',timeout:15000});}
async function loadPage(page,file,url){if(file)return page.setContent(file.buffer.toString('utf8'),{waitUntil:'load',timeout:15000});return page.goto(url,{waitUntil:'domcontentloaded',timeout:20000});}
module.exports={launchBrowser,loadPage};
