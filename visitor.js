(()=>{
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||!['kindworld.earth','www.kindworld.earth'].includes(location.hostname))return
 const params=new URLSearchParams(location.search)
 const host=document.referrer?new URL(document.referrer).hostname:''
 const sources={facebook:['facebook.com','fb.com','fb.me'],x:['x.com','t.co','twitter.com'],instagram:['instagram.com'],wechat:['weixin.qq.com'],weibo:['weibo.com','weibo.cn'],xiaohongshu:['xiaohongshu.com','xhslink.com'],search:['baidu.com','bing.com','google.com','google.com.tw','yahoo.com']}
 const tag=params.get('utm_source'),camp=params.get('utm_campaign')
 const source=Object.hasOwn(sources,tag)?tag:Object.keys(sources).find(s=>sources[s].some(h=>host===h||host.endsWith('.'+h)))||(host&&host!==location.hostname?'other':'direct')
 const campaign=['launch','share','evening','qr'].includes(camp)?camp:'organic'
 let last
 function view(){
 const route=location.hash.slice(1),[section,key]=route.split('/')
 const story=!route||route==='edition'?'home':['read','edition'].includes(section)&&/^(nov-(full-)?\d{1,2}|room-for-wildlife|rain|november-complete)$/.test(key)?key:'other'
 if(route===last)return
 last=route
 const lang=document.documentElement.lang
 fetch('https://kindworld-count.rifeperiwinkle9.chatgpt.site/view',{method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,body:JSON.stringify({story,lang,source,campaign})}).catch(()=>{})
 }
 view();addEventListener('hashchange',view)
})()
