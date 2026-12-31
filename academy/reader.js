(()=>{
const $$=id=>document.getElementById(id)
const books=[{"title": "佛子行圖解", "filename": "佛子行图解.pdf", "url": "0.pdf", "cover": "0.jpg", "size": 8761892, "pages": 52}, {"title": "修心七要（2025）", "filename": "修心七要（2025）.pdf", "url": "1.pdf", "cover": "1.jpg", "size": 8382494, "pages": 230}, {"title": "菩提萬事助念儀軌", "filename": "菩提万事助念仪轨0312.pdf", "url": "2.pdf", "cover": "2.jpg", "size": 22903726, "pages": 68}, {"title": "臨終解脫之道（一）上師", "filename": "临终解脱之道1-上师.pdf", "url": "3.pdf", "cover": "3.jpg", "size": 2008752, "pages": 118}];
const dialog=$$('pdf-reader'),stage=$$('stage'),paper=$$('paper'),num=$$('num'),play=$$('play'),delay=$$('delay')
let doc,task,session=0,draw=0,page=1,zoomed=false,playing=false,timer,touch
function statusText(s){$$('notice').textContent=s}
function controls(){
 num.value=page
 num.max=doc?.numPages||1
 $$('total').textContent=doc?.numPages||'…'
 $$('prev').disabled=!doc||page<=1
 $$('next').disabled=!doc||page>=doc.numPages
 play.disabled=!doc||page>=doc.numPages
 play.textContent=playing?'暫停':'自動換頁'
 $$('zoom').textContent=zoomed?'縮小':'放大'
}
function schedule(){
 clearTimeout(timer)
 if(playing&&doc&&!document.hidden)timer=setTimeout(()=>go(page+1,true),Number(delay.value)*1000)
}
function stop(){playing=false;schedule();controls()}
async function go(n,auto=false){
 if(!doc)return
 clearTimeout(timer)
 const id=++draw,previous=page
 page=Math.min(doc.numPages,Math.max(1,Math.round(n)||1))
 const dir=Math.sign(page-previous)
 if(!auto||page===doc.numPages)playing=false
 controls()
 try{
 const p=await doc.getPage(page)
 if(id!==draw)return
 const v=p.getViewport({scale:1})
 const fit=Math.min((stage.clientWidth-16)/v.width,(stage.clientHeight-16)/v.height)
 const scale=zoomed?Math.max(fit*2,stage.clientWidth/v.width):fit
 const density=Math.min(2.5,4200/(scale*Math.max(v.width,v.height)))
 const view=p.getViewport({scale:scale*density})
 const c=document.createElement('canvas')
 c.width=Math.ceil(view.width);c.height=Math.ceil(view.height)
 c.style.width=v.width*scale+'px';c.style.height=v.height*scale+'px'
 c.setAttribute('aria-label','第 '+page+' 頁')
 await p.render({canvasContext:c.getContext('2d'),viewport:view}).promise
 if(id!==draw)return
 statusText('')
 const old=paper.lastElementChild
 paper.replaceChildren(c)
 stage.classList.toggle('fit',!zoomed)
 stage.scrollTo(0,0)
 if(old&&dir&&!zoomed&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   old.getAnimations().forEach(animation=>animation.cancel())
   old.setAttribute('aria-hidden','true')
   old.style.position='absolute'
   old.style.inset='0'
   paper.prepend(old)
   const distance=dir*(old.offsetHeight+c.offsetHeight)/2
   const slide=y=>({transform:'translateY('+y+'px)'})
   const timing={duration:250,easing:'cubic-bezier(.25,.65,.35,1)',fill:'both'}
   old.animate([slide(0),slide(-distance)],timing).onfinish=()=>old.remove()
   c.animate([slide(distance),slide(0)],timing)
 }
 schedule()
 }catch(e){if(id===draw){stop();statusText('本頁載入失敗，請點「開啟 PDF」閱讀。')}}
}
async function openReader(item,url){
 const key=++session
 $$('reader-title').textContent=item.title
 $$('reader-open').href=$$('reader-download').href=url
 $$('reader-download').download=item.filename
 page=1;zoomed=false;controls();dialog.showModal();statusText('正在開啟教材…')
 try{
 const pdf=await import('./pdfjs/pdf.min.mjs')
 if(key!==session)return
 pdf.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',location.href).href
 task=pdf.getDocument({url,cMapUrl:'./pdfjs/cmaps/',cMapPacked:true,standardFontDataUrl:'./pdfjs/standard_fonts/',wasmUrl:'./pdfjs/wasm/',isEvalSupported:false})
 const loaded=await task.promise
 if(key!==session)return
 doc=loaded;go(1)
 }catch(e){if(key===session)statusText('無法換頁，請點「開啟 PDF」或下載原檔。')}
}
$$('reader-close').onclick=()=>dialog.close()
dialog.onclose=()=>{session++;draw++;doc=null;stop();task?.destroy();task=null;paper.replaceChildren()}
$$('prev').onclick=()=>go(page-1)
$$('next').onclick=()=>go(page+1)
num.onchange=()=>go(Number(num.value))
num.onkeydown=e=>{if(e.key==='Enter')num.blur()}
$$('zoom').onclick=()=>{zoomed=!zoomed;go(page)}
play.onclick=()=>{playing=!playing;controls();schedule()}
delay.onchange=schedule
document.addEventListener('visibilitychange',schedule)
dialog.onkeydown=e=>{
 if(['INPUT','SELECT'].includes(e.target.tagName))return
 const step={ArrowUp:-1,PageUp:-1,ArrowLeft:-1,ArrowDown:1,PageDown:1,ArrowRight:1}[e.key]
 if(step){e.preventDefault();go(page+step)}
}
stage.ontouchstart=e=>touch=e.touches.length===1&&!zoomed?e.touches[0]:null
stage.ontouchcancel=()=>touch=null
stage.ontouchend=e=>{
 if(!touch||zoomed)return
 const end=e.changedTouches[0],dy=end.clientY-touch.clientY,dx=end.clientX-touch.clientX
 touch=null
 if(Math.abs(dy)>Math.max(40,Math.abs(dx)))go(page+(dy<0?1:-1))
}
new ResizeObserver(()=>{if(doc)go(page,playing)}).observe(stage)

let largePDF
async function prepareBook(index){
 if(index!==2)return books[index].url
 if(!largePDF){
  largePDF=Promise.all([0,1,2].map(async i=>{
   const res=await fetch('book2-part0'+i)
   if(!res.ok)throw Error('PDF')
   return res.arrayBuffer()
  })).then(parts=>{
   const file=new Blob(parts,{type:'application/pdf'})
   if(file.size!==books[2].size)throw Error('size')
   return URL.createObjectURL(file)
  }).catch(e=>{largePDF=null;throw e})
 }
 return largePDF
}
let busy=false
async function useBook(index,download=false){
 if(busy)return
 busy=true
 const status=$$('pdf-status')
 status.hidden=index!==2
 status.textContent='正在載入《'+books[index].title+'》…'
 const buttons=[...document.querySelectorAll('[data-book],#download-large')]
 buttons.forEach(b=>b.disabled=true)
 try{
  const url=await prepareBook(index)
  status.hidden=true
  if(index===2){
   const a=document.createElement('a')
   a.className='download-pdf';a.download=books[index].filename;a.href=url;a.textContent='下載 PDF'
   $$('download-large')?.replaceWith(a)
   if(download)a.click()
  }
  if(!download&& !$$('files').hidden)openReader(books[index],url)
 }catch{
  status.hidden=false
  status.textContent='教材載入失敗，請再試一次。'
 }finally{
  buttons.forEach(b=>b.disabled=false)
  busy=false
 }
}
document.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>useBook(Number(b.dataset.book)))
$$('download-large').onclick=()=>useBook(2,true)
})()
