;(()=>{
const key='fileforge.printroom.4'
let data={stars:[],saved:[],log:[]}
try{const d=JSON.parse(localStorage.getItem(key));if(d&&['stars','saved','log'].every(k=>Array.isArray(d[k])))data=d}catch{storageWarning.textContent='Storage unavailable. Changes last for this session only.'}
function persist(){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{storageWarning.textContent='Changes could only be saved for this session.'}
 display()
}
window.recordJob=(text)=>{data.log.unshift(new Date().toLocaleString()+' · '+text);data.log.length=Math.min(30,data.log.length);persist()}
const controls=[fmt,quality,widthBox,limit,crop]
function btn(parent,text,fn){const b=document.createElement('button');b.textContent=text;b.onclick=fn;parent.append(b);return b}
function showImages(){if(!docs.hidden)pdfSwitch.click();drawer.close()}
function display(){
 entries.replaceChildren();custom.replaceChildren();stars.replaceChildren()
 for(const t of data.log){const li=document.createElement('li');li.textContent=t;entries.append(li)}
 eraseLog.hidden=!data.log.length
 if(!data.log.length)entries.textContent='No conversions yet.'
 const names=['Convert','Compress','Resize','Combine PDF','Split PDF','Compress PDF','PDF to PNG','PDF to JPG']
 names.map((name,i)=>({name,i})).sort((a,b)=>Number(data.stars.includes(b.i))-Number(data.stars.includes(a.i))).forEach(({name,i})=>{
 const g=document.createElement('div');g.style.display='flex';stars.append(g)
 const fav=data.stars.includes(i)
 const star=btn(g,fav?'★':'☆',()=>{data.stars=fav?data.stars.filter(n=>n!==i):[i,...data.stars];persist()})
 star.setAttribute('aria-label','Favorite '+name);star.setAttribute('aria-pressed',fav)
 btn(g,name,()=>{if(i<3){showImages();tabs[i].click()}else{drawer.close();if(docs.hidden)pdfSwitch.click();kind.value=['pdf','split','compact','png','jpeg'][i-3];kind.onchange()}})
 })
 for(const p of data.saved){
 const row=document.createElement('div');row.className='tools';custom.append(row)
 btn(row,p.name,()=>{
 if(!Array.from(fmt.options).some(o=>o.value===p.values[0])){saveHint.textContent='This format needs the Python version.';return}
 showImages();defaults();setMode(p.mode);controls.forEach((el,i)=>el.value=p.values[i]);angle=p.angle;rotate.textContent='Rotate '+angle+'°';refresh()
 })
 btn(row,'Delete',()=>{data.saved=data.saved.filter(x=>x!==p);persist()})
 }
}
workspace.onclick=()=>{display();storePreset.hidden=!docs.hidden;presetName.hidden=!docs.hidden;drawer.showModal()}
exitDrawer.onclick=()=>drawer.close()
eraseLog.onclick=()=>{data.log=[];persist()}
storePreset.onclick=()=>{
 const name=presetName.value.trim()
 if(!name||data.saved.some(x=>x.name===name)){saveHint.textContent='Enter a new preset name.';return}
 if(!limit.checkValidity()||mode===2&&(!widthBox.value||!widthBox.checkValidity())){saveHint.textContent='Check the size limit and width.';return}
 data.saved.push({name,mode,angle,values:controls.map(el=>el.value)});presetName.value='';saveHint.textContent='Settings saved without watermark text or filenames.';persist()
}
function clean(s){return s.trim().replace(/[^\p{L}\p{N} _-]/gu,'_').slice(0,60)}
window.syncZip=()=>{
 let n=0
 files.forEach(({f,a},i)=>{
 if(a.hidden)return
 n++
 const root=clean(prefixBox.value)||clean(f.name.replace(/\.[^.]*$/,''))||'image'
 a.download=root+'-'+String(i+1).padStart(3,'0')+'.'+a.download.split('.').pop()
 })
 zipAll.hidden=!n;zipAll.textContent='Download ZIP ('+n+')'
}
prefixBox.oninput=syncZip
zipAll.onclick=async()=>{
 const ready=files.filter(it=>!it.a.hidden).map(it=>[it.a.download,it.blob])
 if(ready.reduce((s,item)=>s+item[1].size,0)>180000000){note.textContent='ZIP exceeds 180 MB. Download individually or reduce the batch.';return}
 zipAll.disabled=true
 try{
 const parts={}
 for(const [name,blob] of ready)parts[name]=new Uint8Array(await blob.arrayBuffer())
 const a=document.createElement('a');a.download=(clean(prefixBox.value)||'FileForge')+'.zip'
 a.href=URL.createObjectURL(new Blob([fflate.zipSync(parts,{level:0})],{type:'application/zip'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }finally{zipAll.disabled=false}
}
})()
