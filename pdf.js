;(()=>{
const images=document.querySelector('main'),navBar=$('nav'),list=[]
let lib,locked=false
function moduleURL(base){return URL.createObjectURL(new Blob([Uint8Array.from(atob(base),x=>x.charCodeAt(0))],{type:'text/javascript'}))}
async function init(){
 if(lib)return
 lib=await import(moduleURL('PDFMODULE'))
 lib.GlobalWorkerOptions.workerSrc=moduleURL('WORKERMODULE')
}
pdfSwitch.onclick=()=>{
 const active=docs.hidden
 docs.hidden= !active;images.hidden=active;navBar.hidden=active
 pdfSwitch.textContent=active?'Image tools':'PDF tools'
}
function invalidate(){
 if(!savePages.hidden){URL.revokeObjectURL(savePages.href);savePages.hidden=true}
 msg.textContent=''
}
function draw(){
 welcome.hidden=!!list.length
 total.textContent=list.length+(list.length===1?' page':' pages')
 pages.replaceChildren()
 list.forEach((p,i)=>{
 const el=document.createElement('div');el.className='sheet'
 const title=document.createElement('strong');title.textContent=(i+1)+' · '+p.name;title.title=title.textContent
 const bar=document.createElement('div');bar.className='tools'
 el.append(title,p.thumb,bar);pages.append(el)
 function control(icon,name,fn,disabled=false){
 const b=document.createElement('button');b.textContent=icon;b.title=name;b.setAttribute('aria-label',name+' page '+(i+1));b.disabled=disabled||locked
 b.onclick=()=>run(fn);bar.append(b)
 }
 control('←','Move back',()=>list.splice(i-1,0,...list.splice(i,1)),i===0)
 control('→','Move forward',()=>list.splice(i+1,0,...list.splice(i,1)),i===list.length-1)
 control('↻','Rotate',async()=>{p.turn=(p.turn+90)%360;p.thumb=await render(p)})
 control('×','Remove',()=>{list.splice(i,1);if(!list.some(j=>j.source===p.source))p.source.viewer.destroy()})
 })
}
async function run(fn){
 if(locked)return
 locked=true;invalidate();pdfSwitch.disabled=workspace.disabled=true;docProgress.hidden=false;docProgress.removeAttribute("value")
 docs.querySelectorAll('button,input,select').forEach(b=>b.disabled=true)
 try{await fn()}catch(err){msg.textContent=err.message||'Processing failed.'}
 finally{locked=false;pdfSwitch.disabled=workspace.disabled=false;docProgress.hidden=true;docs.querySelectorAll('button,input,select').forEach(b=>b.disabled=false);draw()}
}
async function render(item,density){
 const pg=item.pg??=await item.source.viewer.getPage(item.num+1),v=pg.getViewport({scale:1})
 let scale=density?density/72:Math.min(250/v.width,260/v.height)
 if(v.width*v.height*scale*scale>16000000||Math.max(v.width,v.height)*scale>12000)throw Error('Page too large. Choose a lower resolution.')
 const viewport=pg.getViewport({scale,rotation:(pg.rotate+item.turn)%360}),c=document.createElement('canvas')
 c.width=Math.ceil(viewport.width-1e-7);c.height=Math.ceil(viewport.height-1e-7)
 await pg.render({canvasContext:c.getContext('2d'),viewport}).promise
 pg.cleanup();return c
}
async function toPdf(f){
 if(/\.pdf$/i.test(f.name))return new Uint8Array(await f.arrayBuffer())
 if(!['image/jpeg','image/png','image/webp'].includes(f.type))throw Error('Choose a PDF, JPG, PNG or WebP file.')
 const pic=await createImageBitmap(f)
 try{
 if(pic.width*pic.height>24000000)throw Error('Resize images above 24 megapixels first.')
 const c=document.createElement('canvas');c.width=pic.width;c.height=pic.height
 const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(pic,0,0)
 const doc=await PDFLib.PDFDocument.create(),blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.95))
 const jpg=await doc.embedJpg(await blob.arrayBuffer()),dim=jpg.scale(72/150)
 doc.addPage([dim.width,dim.height]).drawImage(jpg,dim)
 return doc.save()
 }finally{pic.close()}
}
function addDocs(input){
 const batch=Array.from(input)
 return run(async()=>{
 await init()
 for(const f of batch){
 msg.textContent='Reading '+f.name
 if(f.size+Array.from(new Set(list.map(p=>p.source))).reduce((a,b)=>a+b.size,0)>60000000)throw Error('Choose up to 60 MB of files.')
 const bytes=await toPdf(f)
 let viewer
 try{
 viewer=await lib.getDocument({data:bytes.slice(),isEvalSupported:false,useSystemFonts:true,useWasm:false}).promise
 if(viewer.numPages+list.length>100)throw Error('Limit of 100 pages per project.')
 const source={viewer,doc:await PDFLib.PDFDocument.load(bytes),size:f.size},pending=[]
 for(let i=0;i<viewer.numPages;i++){
 const item={source,num:i,turn:0,name:f.name+' · '+(i+1)}
 item.thumb=await render(item);pending.push(item)
 }
 list.push(...pending)
 }catch(e){viewer?.destroy();throw Error(e.name==='PasswordException'?'Choose an unlocked PDF.':f.name+' — '+e.message)}
 }
 msg.textContent='Pages ready. Check the order before exporting.'
 })
}
addPages.onclick=choosePages.onclick=()=>pdfInput.click()
pdfInput.onchange=()=>{addDocs(pdfInput.files);pdfInput.value=''}
board.ondragover=e=>{e.preventDefault();board.classList.add('over')}
board.ondragleave=()=>board.classList.remove('over')
board.ondrop=e=>{e.preventDefault();e.stopPropagation();board.classList.remove('over');addDocs(e.dataTransfer.files)}
const imageDrop=document.ondrop
document.ondrop=e=>{if(docs.hidden)return imageDrop(e);e.preventDefault();addDocs(e.dataTransfer.files)}
clearPages.onclick=()=>run(()=>{for(const src of new Set(list.map(p=>p.source)))src.viewer.destroy();list.length=0;ranges.value=''})
kind.onchange=()=>{invalidate();compactOpts.hidden=kind.value!=='compact';resolution.hidden=!['png','jpeg'].includes(kind.value);exportPages.textContent=['pdf','compact'].includes(kind.value)?'Export PDF ↓':'Export ZIP ↓'}
ranges.oninput=outName.oninput=scanLevel.onchange=dpi.onchange=invalidate
function selection(){
 if(!list.length)throw Error('Add files first.')
 if(!ranges.value.trim())return list
 const result=[]
 for(const part of ranges.value.split(',')){
 const m=part.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/)
 if(!m||+m[1]<1||+(m[2]||m[1])>list.length||+(m[2]||m[1])<+m[1])throw Error('Enter valid page numbers, for example 1-3, 5.')
 for(let n=+m[1];n<=+(m[2]||m[1]);n++){if(result.length>=100)throw Error('Select at most 100 pages.');result.push(list[n-1])}
 }
 return result
}
async function assemble(items){
 const doc=await PDFLib.PDFDocument.create()
 for(const source of new Set(items.map(it=>it.source))){
 const group=items.map((it,i)=>({it,i})).filter(x=>x.it.source===source)
 const nums=group.map(x=>x.it.num)
 const copied=await doc.copyPages(source.doc,nums)
 for(let i=0;i<nums.length;i++)if(nums.indexOf(nums[i])!==i)copied[i]=(await doc.copyPages(source.doc,[nums[i]]))[0]
 group.forEach(({it},j)=>{it.copy=copied[j]})
 }
 for(const it of items){const page=it.copy;page.setRotation(PDFLib.degrees((page.getRotation().angle+it.turn)%360));doc.addPage(page);delete it.copy}
 return doc.save()
}
exportPages.onclick=()=>run(async()=>{
 const items=selection().map(it=>({...it})),name=outName.value.trim().replace(/[^a-zA-Z0-9 _-]/g,'_')||'Printroom'
 let result,report=''
 docProgress.max=items.length
 if(kind.value==='compact'){
 const original=await assemble(items.map(it=>({...it})))
 const compressed=await PDFLib.PDFDocument.create()
 let bytes=0
 for(const [i,item] of items.entries()){
 docProgress.value=i;msg.textContent='Compressing page '+(i+1)+' of '+items.length
 const can=await render(item,+scanLevel.value)
 const jpeg=await new Promise(r=>can.toBlob(r,'image/jpeg',({'96':.54,'125':.72,'160':.84})[scanLevel.value]))
 can.width=0
 if(!jpeg)throw Error('Cannot encode this page.')
 bytes+=jpeg.size
 if(bytes>=original.length)break
 const jpg=await compressed.embedJpg(await jpeg.arrayBuffer())
 const v=item.pg.getViewport({scale:1,rotation:(item.pg.rotate+item.turn)%360})
 compressed.addPage([v.width,v.height]).drawImage(jpg,{width:v.width,height:v.height})
 }
 const packed=bytes>=original.length?original:await compressed.save()
 const smaller=packed.length<original.length
 result=new Blob([smaller?packed:original],{type:'application/pdf'})
 report=smaller?size(original.length)+' → '+size(packed.length)+' versus combined PDF. Pages flattened.':'Combined PDF was smaller or equal. Kept it without flattening.'
 }else
 if(kind.value==='pdf')result=new Blob([await assemble(items)],{type:'application/pdf'})
 else{
 const parts={};let bytes=0
 for(const [i,it] of items.entries()){docProgress.value=i;
 msg.textContent='Exporting '+(i+1)+' of '+items.length
 const id='page-'+String(i+1).padStart(3,'0')
 let data
 if(kind.value==='split')data=await assemble([it])
 else{
 const canvas=await render(it,+dpi.value),blob=await new Promise(r=>canvas.toBlob(r,'image/'+kind.value,.94))
 data=new Uint8Array(await blob.arrayBuffer());canvas.width=0
 }
 if((bytes+=data.length)>140000000)throw Error('Export too large. Select fewer pages or reduce resolution.')
 parts[id+'.'+({split:'pdf',jpeg:'jpg',png:'png'})[kind.value]]=data
 }
 result=new Blob([fflate.zipSync(parts,{level:0})],{type:'application/zip'})
 }
 savePages.href=URL.createObjectURL(result);savePages.download=name+(['pdf','compact'].includes(kind.value)?'.pdf':'.zip')
 savePages.textContent='Download '+savePages.download+' · '+size(result.size);savePages.hidden=false
 msg.textContent=report||items.length+' pages exported.';recordJob(kind.selectedOptions[0].textContent+' · '+items.length+(items.length===1?' page · ':' pages · ')+size(result.size));savePages.click()
})
})()
