;(()=>{
const hints={
scan:'Straighten the page before taking a photo. Trim borders and adjust contrast, then save as a JPG or PDF.',
ocr:'Read printed text from an image. Review and edit the result before downloading. Changing a setting resets edits.',
cut:'For a solid background. Click the color to remove or use the upper-left corner. Adjust sensitivity to preserve detail.',
sign:'Use dark ink on white paper. The checkerboard represents transparency.',
photo:'Adjust the crop to center your face. Print at 300 DPI. Check official requirements before use.',
college:'Sample limits only. Enter your portal’s exact dimensions and size. Check the preview for clipped edges.',
resume:'Repack an unsigned PDF without flattening text. Keeps the original if smaller. Check links and formatting after export.'
}
const modeNow=()=>labMode.value,canvas=labView,ctx=canvas.getContext('2d',{willReadFrequently:true})
let image=null,source=null,angle=0,keyColor=null,timer,busy=false
const title=()=>labMode.selectedOptions[0].textContent
const resetLink=()=>{if(labSave.href)URL.revokeObjectURL(labSave.href);labSave.removeAttribute('href');labSave.hidden=labPdf.hidden=true}
function result(blob,name){
 resetLink();labSave.href=URL.createObjectURL(blob);labSave.download=name
 labSave.textContent='Download '+name.split('.').pop().toUpperCase()+' · '+size(blob.size);labSave.hidden=false
}
function config(){
 const m=modeNow()
 lab.querySelectorAll('[data-show]').forEach(el=>el.hidden=!el.dataset.show.split(' ').includes(m))
 labHelp.textContent=hints[m];labFile.accept=m==='resume'?'.pdf':'image/png,image/jpeg,image/webp'
 labUse.hidden=m==='resume'||!current
 labRun.textContent=({ocr:'Extract text',resume:'Optimize PDF',scan:'Prepare scan'})[m]||'Prepare image'
 labAccept.textContent=m==='resume'?'Unlocked PDF · up to 25 MB':'JPG, PNG or WebP · up to 20 MB'
 canvas.style.cursor=m==='cut'?'crosshair':'default'
 if(source&&((m==='resume')!==(!image))){source=null;image?.close();image=null}
 keyColor=null;angle=0;labTrim.value=0;labZoom.value=100;labX.value=labY.value=50
 refreshLab()
}
function refreshLab(){
 clearTimeout(timer);resetLink();labStatus.textContent='';labText.hidden=true;labText.value=''
 labName.textContent=source?.name||'No file selected'
 labBlank.hidden=!!image;canvas.hidden=!image;labRun.disabled=!source
 if(!image){labBlank.querySelector('h2').textContent=source?'PDF ready':'Start with a file';return}
 try{paintLab()}catch(e){canvas.hidden=true;labStatus.textContent=e.message;labRun.disabled=true}
}
function paintLab(){
 const m=modeNow(),framed=['college','photo'].includes(m),turn=['scan','ocr'].includes(m)?angle:0
 const W=turn%180?image.height:image.width,H=turn%180?image.width:image.height
 let [x,y]=m==='photo'?labSize.value.split(',').map(Number):m==='college'?[+labW.value,+labH.value]:[W,H]
 if(m==='college'&&[labW,labH,labKB].some(i=>!i.value||!i.checkValidity()))throw Error('Check the dimensions and KB limit.')
 if(!framed){
 const trim=['scan','ocr'].includes(m)?1-+labTrim.value/50:1
 x=Math.max(1,Math.round(W*trim));y=Math.max(1,Math.round(H*trim))
 }
 canvas.width=x;canvas.height=y
 const scale=framed?(m==='college'&&labFit.value==='contain'?Math.min:Math.max)(x/W,y/H)*labZoom.value/100:1
 ctx.fillStyle='white';if(m!=='cut')ctx.fillRect(0,0,x,y)
 ctx.save();ctx.translate((x-W*scale)*(framed?labX.value/100:.5)+W*scale/2,(y-H*scale)*(framed?labY.value/100:.5)+H*scale/2)
 ctx.rotate(turn*Math.PI/180);ctx.scale(scale,scale);ctx.imageSmoothingQuality='high';ctx.drawImage(image,-image.width/2,-image.height/2);ctx.restore()
 if(['cut','sign','scan'].includes(m)){
 const data=ctx.getImageData(0,0,x,y),d=data.data,k=keyColor||d.slice(0,3),v=+labStrength.value
 for(let i=0;i<d.length;i+=4){
 const lum=.299*d[i]+.587*d[i+1]+.114*d[i+2]
 if(m==='cut'){
 const dist=Math.sqrt((d[i]-k[0])**2+(d[i+1]-k[1])**2+(d[i+2]-k[2])**2)
 d[i+3]*=Math.max(0,Math.min(1,(dist-v*1.45)/24))
 }else if(m==='sign'){
 d[i+3]*=Math.max(0,Math.min(1,(245-v*1.35-lum)/70));d[i]=d[i+1]=d[i+2]=15
 }else if(labStyle.value==='color'){
 for(let c=0;c<3;c++)d[i+c]=(d[i+c]-128)*(1+v/70)+145
 }else d[i]=d[i+1]=d[i+2]=labStyle.value==='bw'?(lum>50+v*1.9?255:0):(lum-128)*(1+v/45)+150
 }
 ctx.putImageData(data,0,0)
 }
 labStatus.textContent=x+' × '+y+' px'
}
canvas.onclick=e=>{
 if(modeNow()!=='cut'||busy)return
 const r=canvas.getBoundingClientRect(),c=document.createElement('canvas');c.width=c.height=1
 c.getContext('2d').drawImage(image,Math.floor((e.clientX-r.left)*image.width/r.width),Math.floor((e.clientY-r.top)*image.height/r.height),1,1,0,0,1,1)
 keyColor=c.getContext('2d').getImageData(0,0,1,1).data;refreshLab()
}
async function task(fn){
 if(busy)return
 busy=true;lab.querySelectorAll('button,input,select').forEach(el=>el.disabled=true)
 try{await fn()}catch(e){labStatus.textContent=e.message||'Unable to process this file.'}
 finally{busy=false;lab.querySelectorAll('button,input,select').forEach(el=>el.disabled=false);labRun.disabled=!source}
}
function load(f){
 if(!f)return
 task(async()=>{
 const pdf=modeNow()==='resume'
 if(f.size>(pdf?25:20)*1000000)throw Error('File exceeds the size limit.')
 if(pdf&&!/\.pdf$/i.test(f.name)||!pdf&&!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Choose '+labAccept.textContent)
 const pic=pdf?null:await createImageBitmap(f)
 if(pic&&(pic.width*pic.height>20000000||Math.max(pic.width,pic.height)>12000)){pic.close();throw Error('Resize to 20 megapixels or less and at most 12000 pixels per side.')}
 image?.close();image=pic;source=f;keyColor=null;angle=0;refreshLab()
 })
}
smartOpen.onclick=()=>{lab.showModal();config()}
labClose.onclick=()=>lab.close()
lab.oncancel=e=>{if(busy)e.preventDefault()}
lab.onclose=()=>{clearTimeout(timer);image?.close();image=source=null;labText.value='';canvas.width=1;resetLink()}
labPick.onclick=labBrowse.onclick=()=>labFile.click()
labUse.onclick=()=>load(current?.f)
labFile.onchange=()=>{load(labFile.files[0]);labFile.value=''}
lab.ondragover=e=>e.preventDefault()
lab.ondrop=e=>{e.preventDefault();e.stopPropagation();load(e.dataTransfer.files[0])}
labMode.onchange=config
labRotate.onclick=()=>{angle=(angle+90)%360;refreshLab()}
labType.onchange=()=>{
 const settings=[[350,450,100,'cover'],[600,200,50,'contain'],[1240,1754,200,'contain']][labType.selectedIndex]
 if(settings)[labW.value,labH.value,labKB.value,labFit.value]=settings
 labZoom.value=100;labX.value=labY.value=50;refreshLab()
}
lab.querySelectorAll('label input,label select').forEach(el=>{if(el!==labMode&&el!==labType)el.oninput=()=>{clearTimeout(timer);resetLink();timer=setTimeout(refreshLab,65)}})
const encode=(q,type='image/jpeg')=>new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Cannot encode image')),type,q))
async function jpeg(){
 const max=+labKB.value*1000
 let lo=1,hi=98,best
 while(lo<=hi){
 const mid=(lo+hi)>>1,b=await encode(mid/100)
 if(b.size<=max){best=b;lo=mid+1}else hi=mid-1
 }
 if(!best)throw Error('Cannot meet this limit. Increase KB or reduce dimensions.')
 return best
}
async function optimize(){
 const src=await source.arrayBuffer(),doc=await PDFLib.PDFDocument.load(src,{updateMetadata:false})
 const {PDFRawStream,PDFName}=PDFLib
 for(const [ref,obj] of doc.context.enumerateIndirectObjects()){
 if(!(obj instanceof PDFRawStream)||obj.dict.has(PDFName.of('Filter'))||obj.dict.has(PDFName.of('DecodeParms'))||obj.contents.length<256)continue
 const packed=fflate.zlibSync(obj.contents,{level:9})
 if(packed.length+32<obj.contents.length){
 const dict=obj.dict.clone();dict.set(PDFName.of('Filter'),PDFName.of('FlateDecode'))
 doc.context.assign(ref,PDFRawStream.of(dict,packed))
 }
 }
 const bytes=await doc.save({useObjectStreams:true,updateFieldAppearances:false,addDefaultPage:false})
 const smaller=bytes.length<src.byteLength
 result(smaller?new Blob([bytes],{type:'application/pdf'}):source,'resume.pdf')
 labStatus.textContent=smaller?size(src.byteLength)+' → '+size(bytes.length)+' · '+doc.getPageCount()+' pages':'Already compact. Original kept.'
}
const binary=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0))
let workerPath
async function recognize(){
 const models={eng:'ENGLISH_DATA',tam:'TAMIL_DATA'}
 workerPath??=URL.createObjectURL(new Blob([binary('ENGINE_DATA'),'\n;',`self.addEventListener('message',({data:m})=>{if(m.action==='initialize'&&Array.isArray(m.payload.langs))m.payload.langs=m.payload.langs.map(l=>l.code).join('+')});`,binary('WORKER_DATA')],{type:'text/javascript'}))
 const langs=labLang.value.split('+').map(code=>({code,data:binary(models[code])}))
 let worker
 try{
 worker=await Tesseract.createWorker(langs,1,{workerPath,workerBlobURL:false,cacheMethod:'none',logger:m=>labStatus.textContent=m.status+' '+Math.round(100*m.progress)+'%',errorHandler:e=>labStatus.textContent=String(e)})
 const {data}=await worker.recognize(canvas)
 if(!data.text.trim())throw Error('No text found. Try a sharper photo or another language.')
 canvas.hidden=true;labText.hidden=false;labText.value=data.text
 labStatus.textContent='Review the text. Your edits update the TXT download.'
 labText.oninput=()=>result(new Blob([labText.value],{type:'text/plain;charset=utf-8'}),'extracted.txt')
 labText.oninput()
 }finally{await worker?.terminate()}
}
labRun.onclick=()=>task(async()=>{
 clearTimeout(timer);resetLink()
 const m=modeNow()
 if(m==='resume')await optimize()
 else{
 paintLab()
 if(m==='ocr')await recognize()
 else{
 const png=['cut','sign'].includes(m)
 const blob=m==='college'?await jpeg():await encode(.95,png?'image/png':'image/jpeg')
 result(blob,m+(png?'.png':'.jpg'))
 labPdf.hidden=!['scan','photo'].includes(m)
 if(m==='college')labStatus.textContent+=' · Within '+labKB.value+' KB'
 }
 }
 recordJob(title()+' · '+labSave.textContent)
})
labPdf.onclick=()=>task(async()=>{
 const doc=await PDFLib.PDFDocument.create(),pic=await doc.embedJpg(await (await encode(.95)).arrayBuffer())
 const dim=pic.scale(72/(modeNow()==='photo'?300:150))
 doc.addPage([dim.width,dim.height]).drawImage(pic,dim)
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([await doc.save()],{type:'application/pdf'}));a.download=modeNow()+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
})
})()
