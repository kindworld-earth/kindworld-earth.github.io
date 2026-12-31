(()=>{
let cleanup=()=>{};
  function broadcast(){
    const duration='▶ 00:15';
    const path='/media/afu-juzi-';
    main.querySelectorAll('.visual .catStatus').forEach(tag=>{
      const btn=document.createElement('button');
      btn.textContent=duration;
      btn.onclick=()=>location.hash='read/rain/play';
      tag.replaceWith(btn);
    });
    main.querySelectorAll('[data-show="room-for-wildlife"]').forEach(btn=>btn.textContent=duration);
    main.querySelectorAll('.resources .kwcards a').forEach(a=>{
      if(a.hash==='#read/rain'&&a.querySelector('.catStatus')){
        a.hash='read/rain/play';
        a.querySelector('.catStatus').textContent=duration;
      }
      if(a.hash==='#read/room-for-wildlife/play'){
        for(const node of a.childNodes)if(node.nodeType===3)node.textContent=node.textContent.replace('00:30','00:15');
      }
    });
    const [route,topic,mode]=location.hash.slice(1).split('/');
    if(route!=='read'||!['rain','room-for-wildlife'].includes(topic))return;
    const rain=topic==='rain',host=main.querySelector(rain?'.catBroadcast':'.kwmovie .kwframe');
    if(!host)return;
    const player=document.createElement('video');
    player.controls=true;
    player.playsInline=true;
    player.preload='metadata';
    player.poster=path+(rain?'rain':'shark')+'.jpg';
    player.setAttribute('aria-label',L('橘子與阿福','Juzi and Afu')+' · '+edition(get(topic)).title);
    player.style.cssText='display:block;width:100%;height:auto;object-fit:contain;background:#241718;aspect-ratio:'+(rain?'568/320':'3/4');
    host.style.aspectRatio='auto';
    host.replaceChildren(player);
    if(!rain){
      const intro=main.querySelector('.kwmovie .kwintro p');
      if(intro)intro.textContent=L('橘子與阿福陪你看，漁民剪開漁網救了鯨鯊，接下來怎麼辦？','Juzi and Afu ask what happens after a fisher cuts a net to free a whale shark.');
      host.style.cssText='position:relative;aspect-ratio:auto;width:min(100%,51vh);justify-self:center';
    }
    const controller=new AbortController();
    let url;
    cleanup=()=>{
      controller.abort();
      player.pause();
      player.removeAttribute('src');
      player.load();
      if(url)URL.revokeObjectURL(url);
      cleanup=()=>{};
    };
    if(mode==='play')host.scrollIntoView({block:'center'});
    if(rain){
      player.src=path+'rain.mp4';
      if(mode==='play')player.play().catch(()=>{});
      return;
    }
    // Assemble the unmodified portrait master only on request.
    const start=document.createElement('button');
    start.textContent=duration;
    start.style.cssText='position:absolute;inset:0;margin:auto;width:max-content;height:max-content;background:#351717de;color:white;border:1px solid #fff8;padding:12px 22px;border-radius:30px;cursor:pointer';
    player.controls=false;
    host.append(start);
    async function loadFilm(){
      if(start.disabled)return;
      start.disabled=true;
      start.textContent=L('影片載入中…','Loading…');
      try{
        const chunks=await Promise.all([0,1,2,3].map(async i=>{
          const r=await fetch(path+'shark-part0'+i,{signal:controller.signal});
          if(!r.ok)throw Error('video');
          return r.arrayBuffer();
        }));
        if(controller.signal.aborted)return;
        const file=new Blob(chunks,{type:'video/mp4'});
        if(file.size!==25601994)throw Error('size');
        url=URL.createObjectURL(file);
        player.src=url;
        player.controls=true;
        player.onclick=null;
        start.remove();
        player.play().catch(()=>{});
      }catch{
        start.disabled=false;
        start.textContent=L('重新載入影片','Retry video');
      }
    }
    start.onclick=player.onclick=loadFilm;
    if(mode==='play')loadFilm();
  }
function updateFeaturePlayer(){
 cleanup();
 broadcast();
}
updateFeaturePlayer();
window.addEventListener('hashchange',updateFeaturePlayer);
})();
