const {chromium}=require('playwright'),{PDFDocument}=require('pdf-lib'),fs=require('fs')
;(async()=>{let b=await chromium.launch({headless:true});try{
const path=require('path'), dir=fs.mkdtempSync(path.join(require('os').tmpdir(),'fileforge-')).replaceAll('\\','/')+'/'
console.log(dir)
let p=await b.newPage();p.setDefaultTimeout(10000);p.on('pageerror',e=>console.log(e.message.slice(0,200)))
p.on('console',m=>console.log(m.text().slice(0,120)))
await p.goto(require('url').pathToFileURL(path.resolve('FileForge-Phase5.html')).href);await p.context().setOffline(true)
const doc=await PDFDocument.create()
doc.addPage([600,800]).drawText('Resume FileForge')
fs.writeFileSync(dir+'smart.pdf',await doc.save({useObjectStreams:false}))
const tamil=await p.evaluate(()=>{let c=document.createElement('canvas');c.width=1080;c.height=720;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1080,720);g.font='bold 64px Arial';g.fillStyle='black';g.fillText('வணக்கம் தமிழ்',120,250);g.fillText('தமிழ் மொழி',120,350);return c.toDataURL()})
const image=await p.evaluate(()=>{let c=document.createElement('canvas');c.width=1080;c.height=720;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,1080,720);g.font='bold 64px Arial';g.fillStyle='black';g.fillText('HELLO STUDENT',120,250);g.fillText('STUDY NOTES',120,350);return c.toDataURL()})
fs.writeFileSync(dir+'tamil.png',Buffer.from(tamil.split(',')[1],'base64'))
fs.writeFileSync(dir+'in.png',Buffer.from(image.split(',')[1],'base64'))
await p.click('#smartOpen')
for(let m of ['scan','sign','cut','photo','college','resume','ocr','tam']){
if(m==='tam'){await p.selectOption('#labLang','tam');await p.waitForTimeout(130)}
else await p.selectOption('#labMode',m)
await p.setInputFiles('#labFile',m==='resume'?dir+'smart.pdf':m==='tam'?dir+'tamil.png':dir+'in.png')
await p.waitForSelector('#labRun:enabled')
await p.click('#labRun')
await p.waitForSelector('#labRun:enabled',{timeout:20000})
console.log(m,await p.innerText('#labStatus'))
if(await p.isVisible('#labSave')){
const [d]=await Promise.all([p.waitForEvent('download'),p.click('#labSave')]);await d.saveAs(dir+'lab-'+m)
if(m==='scan'||m==='photo'){let [pdf]=await Promise.all([p.waitForEvent('download'),p.click('#labPdf')]);await pdf.saveAs(dir+''+m+'.pdf')}
}
}
}finally{await b.close()}})()
