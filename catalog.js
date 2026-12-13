(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let active='全部';
function group(t){let i=TEMPLATES.indexOf(t);const p=TEMPLATES.findIndex(x=>x.id==='kpyxz'),n=TEMPLATES.findIndex(x=>x.id==='shuzi'),e=TEMPLATES.findIndex(x=>x.id==='ensxsg');return i<p?'汉字':i<n?'拼音':i<e?'数字':'英文';}
function draw(){const q=document.querySelector('#search').value.trim();document.querySelector('#catalog').innerHTML=TEMPLATES.filter(t=>(active==='全部'||group(t)===active)&&(!q||t.title.includes(q))).map(t=>`<a href="${t.url}"><img src="${esc(t.image)}" alt="${esc(t.title)}" loading="lazy"><span>${esc(t.title)}</span></a>`).join('');}
document.querySelector('#search').oninput=draw;
for(const b of document.querySelectorAll('[data-category]'))b.onclick=()=>{active=b.dataset.category;for(const x of document.querySelectorAll('[data-category]'))x.classList.toggle('primary',x===b);draw();};draw();
})();
