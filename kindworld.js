(()=>{
  'use strict';
  const labels={
    'zh-Hant':['編輯精選','關注有善報','閱讀全文','上一則','下一則','暫停輪播','開始輪播','AI 示意插畫','每篇更新','每週精選','每篇新報導收一封信，或每週收一封精選。','前往 Blogtrottr 訂閱','在新頁面填寫電子信箱，選擇 As soon as possible，再按 Feed Me，並到信箱確認。若網址欄空白，請貼上下方的 RSS 網址。','郵件由第三方 Blogtrottr 寄送，可能含廣告。可從信末連結退訂。有善報不收集你的信箱。','複製','已複製','關閉','也可以將網址貼進 RSS 閱讀器。','這週沒有新報導，就不寄信。','請手動複製'],
    'zh-Hans':['编辑精选','关注有善报','阅读全文','上一则','下一则','暂停轮播','开始轮播','AI 示意插画','每篇更新','每周精选','每篇新报道收一封信，或每周收一封精选。','前往 Blogtrottr 订阅','在新页面填写电子邮箱，选择 As soon as possible，再按 Feed Me，并到邮箱确认。若网址栏空白，请粘贴下方的 RSS 网址。','邮件由第三方 Blogtrottr 寄送，可能含广告。可从信末链接退订。有善报不收集你的邮箱。','复制','已复制','关闭','也可以将网址粘贴到 RSS 阅读器。','这周没有新报道，就不寄信。','请手动复制'],
    en:['Editors’ picks','Follow Kind World','Read story','Previous','Next','Pause','Play','Illustration','Every story','Weekly picks','Get new stories or a weekly digest in Chinese.','Subscribe via Blogtrottr','Enter your email on the next page, choose As soon as possible, click Feed Me, then confirm by email. Paste the RSS link below if the feed field is empty.','Blogtrottr handles your address and may include ads. Unsubscribe in any email. Kind World does not collect your address.','Copy','Copied','Close','You can also paste the link in an RSS reader.','No email in weeks without new stories.','Copy manually'],
    es:['Selección editorial','Seguir a Kind World','Leer más','Anterior','Siguiente','Pausar','Reproducir','Ilustración','Cada noticia','Resumen semanal','Recibe las noticias o un resumen semanal en chino.','Suscribirse con Blogtrottr','Indica tu correo, elige As soon as possible, pulsa Feed Me y confirma por correo. Si falta la URL, pega el enlace RSS de abajo.','Blogtrottr gestiona tu correo y puede incluir publicidad. Puedes darte de baja en cada mensaje. Kind World no guarda tu dirección.','Copiar','Copiado','Cerrar','También puedes pegar el enlace en tu lector RSS.','Sin noticias nuevas no se envía el resumen.','Copia el enlace'],
    bo:['རྩོམ་སྒྲིག་པའི་འདེམས་སྒྲིག','Kind World ལ་དོ་སྣང་།','ཆ་ཚང་ཀློག','སྔ་མ།','རྗེས་མ།','མཚམས་འཇོག','འགོ་འཛུགས།','དཔེ་རིས།','གསར་འགྱུར་རེ་རེ།','བདུན་རེའི་གནད་བསྡུས།']
  };
  const t=i=>labels[language]?.[i]||labels.en[i];
  const btn='<button type="button" class="kw-follow">'+t(1)+'</button>';
  const panel=document.createElement('dialog');
  panel.id='kw-sub';
  panel.setAttribute('aria-labelledby','kw-s-title');
  panel.innerHTML='<button class="kw-close" aria-label="'+t(16)+'">×</button><h2 id="kw-s-title">'+t(1)+'</h2><p>'+t(10)+'</p><div class="kw-choices"><button aria-pressed="true">'+t(8)+'</button><button aria-pressed="false">'+t(9)+'</button></div><p class="kw-hint">'+t(18)+'</p><a target="_blank" rel="noopener noreferrer">'+t(11)+' ↗</a><p>'+t(12)+'</p><small>'+t(13)+'</small><hr><label for="kw-url">'+t(17)+'</label><div class="kw-copy"><input id="kw-url" type="url" readonly><button aria-live="polite">'+t(14)+'</button></div>';
  document.body.append(panel);
  const choices=[...panel.querySelectorAll('.kw-choices button')];
  const input=panel.querySelector('input'), copy=panel.querySelector('.kw-copy button');
  function choose(i){
    choices.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    panel.querySelector('.kw-hint').hidden=i===0;
    input.value='https://kindworld.earth/'+(i?'weekly':'feed')+'.xml';
    panel.querySelector('a').href='https://blogtrottr.com/?subscribe='+encodeURIComponent(input.value);
    copy.textContent=t(14);
  }
  choices.forEach((b,i)=>b.onclick=()=>choose(i));
  choose(0);
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(input.value); copy.textContent=t(15)}
    catch{input.focus();input.select();copy.textContent=t(19)}
  };
  panel.querySelector('.kw-close').onclick=()=>panel.close();
  main.addEventListener('click',e=>{if(e.target.closest('.kw-follow'))panel.showModal()});
  // Public route never embeds the private classroom. Sites enforces owner access.
  const academyLabels={
    'zh-Hant':['有善學堂','菩提萬事・文殊講堂','建置中','課程與教材正在準備中，正式開放後敬請參閱。','內部預覽（限授權帳號）'],
    'zh-Hans':['有善学堂','菩提万事・文殊讲堂','建置中','课程与教材正在准备中，正式开放后敬请参阅。','内部预览（限授权账号）'],
    en:['Kind World Academy','Bodhi · Manjushri Classroom','Under construction','Lessons and learning materials are being prepared.','Private preview (authorized account only)'],
    es:['Academia Kind World','Bodhi · Aula Manjushri','En construcción','Estamos preparando las clases y materiales.','Vista privada (solo cuentas autorizadas)'],
    bo:['སློབ་གླིང་།','Bodhi · Manjushri Classroom','གྲ་སྒྲིག་བཞིན་པ།','Lessons and learning materials are being prepared.','Private preview (authorized account only)']
  };
  function academyPending(){
    const heading=main.querySelector(':scope > h1');
    if(!heading||main.querySelector('.kw-academy-pending'))return;
    const [name,title,status,description,preview]=academyLabels[language]||academyLabels.en;
    const section=document.createElement('section');
    section.className='kw-academy-pending';
    section.innerHTML='<p class="kw-academy-name">'+name+'</p><h1>'+title+'</h1><h2>'+status+'</h2><p>'+description+'</p><a href="https://kindworld-manjushri-classroom-design.rifeperiwinkle9.chatgpt.site/" target="_blank" rel="noopener noreferrer">'+preview+' ↗</a>';
    main.querySelectorAll(':scope > .kwcards, :scope > .feature-link, :scope > .featureStrip').forEach(el=>el.remove());
    heading.replaceWith(section);
  }
  let cleanup=()=>{};
  function mount(){
    cleanup();
    if(panel.open)panel.close();
    const hero=main.querySelector('.issueHero');
    const foot=main.querySelector('.assetfoot');
    if(foot)foot.insertAdjacentHTML('beforebegin','<div class="kw-end"><span>'+t(10)+'</span>'+btn+'</div>');
    if(location.hash.split('/')[0]==='#academy'){academyPending();return;}
    if(!hero)return;
    const refs=get('homepage')?.sections?.find(s=>s.key==='featured')?.refs||[];
    const news=list('news').filter(r=>!r.draft&&!r.hidden&&r.published!==false&&(!r.status||['published','public','live'].includes(r.status))&&(!r.publishDate||r.publishDate.slice(0,10)<=new Date(Date.now()+28800000).toISOString().slice(0,10))).sort((a,b)=>(b.month||'').localeCompare(a.month||''));
    const ids=[...refs,...news.filter(r=>r.month>'2026-11').map(r=>r.id),'nov-full-18','nov-full-22','nov-2','nov-full-2','nov-full-20',...news.map(r=>r.id)];
    const rows=[...new Set(ids)].map(get).filter(r=>news.includes(r)).slice(0,5).map(edition);
    if(!rows.length)return;
    const box=document.createElement('section');
    box.className='kw-picks';
    box.setAttribute('aria-label',t(0));
    box.innerHTML='<div class="kw-top"><h2>'+t(0)+'</h2>'+btn+'</div><div class="kw-deck"><div class="kw-stage" aria-live="off"></div><div class="kw-controls"><button class="kw-prev" aria-label="'+t(3)+'">‹</button><div class="kw-dots">'+rows.map((r,i)=>'<button aria-label="'+(i+1)+' · '+esc(r.title)+'"></button>').join('')+'</div><button class="kw-next" aria-label="'+t(4)+'">›</button><button class="kw-pause"></button></div></div>';
    hero.after(box);
    const q=s=>box.querySelector('.kw-'+s);
    const stage=q('stage'),pause=q('pause'),dots=[...q('dots').children];
    const track=document.createElement('div');
    track.className='kw-track';
    stage.append(track);
    const count=rows.length, loop=count>1;
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    let index=0,pos=loop?1:0,timer,settleTimer,gestureTimer,start=null,swiped=0,focused=false,paused=false,animating=false;
    function card(r,clone=false){
      const a=document.createElement('a');
      a.className='kw-slide';
      a.href='#read/'+encodeURIComponent(r.id);
      if(clone){a.setAttribute('aria-hidden','true');a.inert=true;a.tabIndex=-1}
      let pic=drawing(r.id);
      if(!pic){
        const art=imageAssets(r)[0];
        if(art)pic='<img alt="" src="'+esc(media(art.url))+'">';
      }
      a.innerHTML=(pic?'<div class="kw-pic">'+pic+'<small>'+t(7)+'</small></div>':'')+'<div class="kw-text"><span>'+[r.region,r.topic].filter(Boolean).map(esc).join(' · ')+'</span><h3>'+esc(r.title)+'</h3><b>'+t(2)+'　→</b></div>';
      return a;
    }
    if(loop)track.append(card(rows[count-1],true));
    const slides=rows.map(r=>card(r));
    track.append(...slides);
    if(loop)track.append(card(rows[0],true));
    const jump=p=>{
      track.classList.add('kw-no-transition');
      track.style.transform='translate3d('+(-p*100)+'%,0,0)';
      void track.offsetWidth;
      track.classList.remove('kw-no-transition');
    };
    function update(){
      dots.forEach((b,i)=>b.setAttribute('aria-current',String(i===index)));
      slides.forEach((a,i)=>{
        a.tabIndex=i===index?0:-1;
        a.inert=i!==index;
        a.setAttribute('aria-hidden',String(i!==index));
      });
    }
    function schedule(){
      clearTimeout(timer);
      pause.setAttribute('aria-label',t(paused?6:5));
      pause.title=t(paused?6:5);
      pause.innerHTML=paused?'▶':'<span></span>';
      stage.setAttribute('aria-live',paused?'polite':'off');
      if(!paused&&!document.hidden&&!panel.open&&!focused&&!start&&!animating&&loop)timer=setTimeout(()=>step(1),4000);
    }
    function settle(){
      if(!animating)return;
      clearTimeout(settleTimer);
      animating=false;
      const real=loop?index+1:index;
      if(pos!==real){pos=real;jump(pos)}
      schedule();
    }
    function go(n,direction=0){
      if(!loop)return;
      if(animating){settle();jump(pos)}
      const next=(n+count)%count;
      if(next===index){schedule();return}
      let target=next+1;
      if(direction===1&&index===count-1)target=count+1;
      if(direction===-1&&index===0)target=0;
      index=next;pos=target;
      update();
      if(motion.matches){pos=index+1;jump(pos);schedule();return}
      animating=true;
      track.style.transform='translate3d('+(-pos*100)+'%,0,0)';
      settleTimer=setTimeout(settle,700);
      schedule();
    }
    function step(direction){go(index+direction,direction)}
    track.addEventListener('transitionend',e=>{if(e.target===track&&e.propertyName==='transform')settle()});
    q('prev').onclick=()=>step(-1);
    q('next').onclick=()=>step(1);
    dots.forEach((b,i)=>b.onclick=()=>go(i));
    if(!loop){q('prev').disabled=q('next').disabled=pause.disabled=true}
    jump(pos);
    update();
    pause.onclick=()=>{paused=!paused;schedule()};
    // A resting mouse or synthesized touch hover must never stop autoplay.
    // Keyboard users can hold a slide in place while navigating its link.
    stage.onfocusin=e=>{focused=e.target.matches(':focus-visible');schedule()};
    stage.onfocusout=()=>{focused=false;schedule()};
    stage.onpointerdown=()=>{focused=false;schedule()};
    stage.ontouchstart=e=>{clearTimeout(gestureTimer);start=e.touches.length===1?e.touches[0]:null;schedule();gestureTimer=setTimeout(()=>{start=null;schedule()},2500)};
    stage.ontouchcancel=()=>{clearTimeout(gestureTimer);start=null;schedule()};
    stage.ontouchend=e=>{
      clearTimeout(gestureTimer);
      if(!start){schedule();return;}
      const end=e.changedTouches[0],dx=end.clientX-start.clientX,dy=end.clientY-start.clientY;
      start=null;
      if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){swiped=performance.now()+360;step(dx<0?1:-1)}
      else schedule();
    };
    stage.onclick=e=>{if(performance.now()<swiped)e.preventDefault()};
    document.addEventListener('visibilitychange',schedule);
    panel.addEventListener('close',schedule);
    panel.addEventListener('focusin',schedule);
    cleanup=()=>{
      clearTimeout(timer);
      clearTimeout(settleTimer);
      clearTimeout(gestureTimer);
      document.removeEventListener('visibilitychange',schedule);
      panel.removeEventListener('close',schedule);
      panel.removeEventListener('focusin',schedule);
    };
    schedule();
  }
  mount();
  window.addEventListener('hashchange',mount);
  if(new URLSearchParams(location.search).get('follow')==='1') panel.showModal();
})();
