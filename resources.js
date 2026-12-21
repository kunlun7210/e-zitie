// One promise per module. Optional features retry on the next use after a network error.
(()=>{
  'use strict';
  const scripts=new Map(),pending=new Map(),revision='6.6';
  const files={pinyin:'vendor/pinyin.js',qr:'vendor/qrcode.js',excel:'vendor/xlsx.js',gif:'vendor/gifenc.js',
    plans:'layouts.js?v=6.5',sheets:'worksheet-plan.js?v=6.5',chinese:'chinese.js?v=6.5',
    english:'english.js?v=6.5',dictionary:'characters.js?v=6.6'};
  function load(name){
    if(name==='english'&&window.EnglishLayout)return Promise.resolve();
    if(scripts.has(name))return scripts.get(name);
    const job=new Promise((resolve,reject)=>{
      const el=document.createElement('script');
      el.src=files[name];
      el.onload=()=>{
        if(name==='qr')window.qrcode.stringToBytes=window.qrcode.stringToBytesFuncs['UTF-8'];
        resolve();
      };
      el.onerror=()=>{scripts.delete(name);el.remove();reject(Error('加载失败，请重试 '+files[name]));};
      document.head.append(el);
    });
    scripts.set(name,job);
    return job;
  }
  const need=(...names)=>Promise.all(names.map(load));
  // Only cache packaged files. Never cache entered text, user fonts, images or documents.
  const storage=(async()=>{
    try{return await caches.open('h-zitie-assets-'+revision);}catch{return null;}
  })();
  async function read(path){
    const url=new URL(path,document.baseURI);
    url.searchParams.set('v',revision);
    const cache=await storage;
    const hit=cache&&await cache.match(url.href).catch(()=>null);
    if(hit)return hit;
    const response=await fetch(url.href,{cache:'force-cache'});
    if(!response.ok)throw Error('未能读取 '+path);
    if(cache)cache.put(url.href,response.clone()).catch(()=>{});
    return response;
  }
  function asset(path){
    if(!/^(font\/[^/]+\.woff|data\/(?:hanzi\/)?[^/]+\.json)$/.test(path))return fetch(path);
    if(!pending.has(path)){
      const request=read(path).finally(()=>pending.delete(path));
      pending.set(path,request);
    }
    return pending.get(path).then(r=>r.clone());
  }
  const chinese=()=>need('chinese','pinyin','dictionary','plans','sheets');
  const en=/\/zitie-(?:en\w+|danci)\.html$/.test(location.pathname);
  const style=new URLSearchParams(location.search).get('style');
  // Fetch only the selected lesson's default face, in parallel with the editor scripts.
  const prefetched=new Map();
  function warm(path){
    prefetched.set(path,asset(path).catch(()=>null));
  }
  async function take(path){
    const job=prefetched.get(path);
    if(job){prefetched.delete(path);const response=await job;if(response)return response;}
    return asset(path);
  }
  if(en){
    const preset=window.StylePresets.english[style];
    const file=preset?.[3]?.fonttype||(location.pathname.endsWith('/zitie-enarc.html')&&!preset?'SegoeUIItalic.woff':'HengShuiTi1.woff');
    warm('font/'+encodeURIComponent(file));
    if(style==='18320'){
      warm('font/lesson-kai.woff');
      warm('data/lesson-strokes.json');
      const link=document.createElement('link');
      Object.assign(link,{rel:'preload',as:'font',type:'font/woff',crossOrigin:'anonymous',href:'font/HwyPinyin.woff'});
      document.head.append(link);
    }
  }
  const ready=en?need('english',...(style==='18320'?['pinyin','dictionary']:[])):chinese();
  ready.catch(()=>{}); // The editor reports a load error when it starts.
  window.SheetAssets={need,asset:take,chinese,ready};
})();
