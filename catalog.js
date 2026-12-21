(()=>{
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const names=['全部','汉字','拼音','数字','英文','有笔顺','组词','书法','生字','脱格','文章','试卷','测试卡','高级VIP','名字','封面'];
const selected=new Set((params.get('tags')||'').split(',').filter(x=>+x>0&&names[+x]));
$('search').value=params.get('q')||'';$('sort').value=params.get('sort')==='new'?'new':'old';
$('catalog').classList.toggle('small',params.has('small'));
names.forEach((name,i)=>{
 const btn=document.createElement('button'),key=String(i);
 btn.textContent=name+' '+(i?STYLES.filter(x=>x.tags.includes(key)).length:STYLES.length);
 btn.onclick=()=>{if(!i){selected.clear();$('search').value=''}else if(selected.has(key))selected.delete(key);else selected.add(key);draw()};
 $('tags').append(btn);
});
let queued=false;
function prepareEditor(){
 if(queued||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
 queued=true;
 const link=document.createElement('link');
 link.rel='prefetch';link.as='script';link.href='editor-bundle.js?v=6.6.1';
 document.head.append(link);
}
function draw(){
 if(selected.has('4'))prepareEditor();
 const q=$('search').value.trim().toLowerCase(),small=$('catalog').classList.contains('small'),latest=$('sort').value==='new';
 Array.from($('tags').children).forEach((b,i)=>b.setAttribute('aria-pressed',i?selected.has(String(i)):!selected.size));
 const items=STYLES.filter(x=>(!selected.size||x.tags.some(t=>selected.has(t)))&&(x.title.toLowerCase().includes(q)||x.id===q));
 if(latest)items.reverse();
 const p=new URLSearchParams();if(selected.size)p.set('tags',[...selected].join(','));if(q)p.set('q',q);if(latest)p.set('sort','new');if(small)p.set('small','1');
 history.replaceState(null,'',location.pathname+(p.size?'?'+p:''));
 $('size').textContent=small?'切换大图':'切换小图';$('count').textContent='共 '+items.length+' 个样式';
 $('catalog').replaceChildren(...items.map(x=>{
 const a=document.createElement('a'),im=document.createElement('img'),title=document.createElement('span'),meta=document.createElement('small');
 a.href='zitie-'+StylePresets.target(x)+'.html?style='+x.id;im.loading='lazy';im.src=x.pic;im.alt='';title.textContent=x.title;meta.textContent=x.tags.map(n=>names[n]).join(' · ');
 a.append(im,title,meta);return a;
 }));if(!items.length)$('catalog').textContent='没有匹配的样式，点击「全部」清除筛选。';
}
$('size').onclick=()=>{$('catalog').classList.toggle('small');draw()};$('sort').onchange=$('search').oninput=draw;draw();
})();
