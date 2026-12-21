/* Independent offline worksheet renderer. No NQEZ account or server code. */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const num = (v, d = 0, lo = -Infinity, hi = Infinity) => Math.min(hi, Math.max(lo, Number.isFinite(parseFloat(v)) ? parseFloat(v) : d));
  const cn = /[\u2e80-\u2fff\u3400-\u9fff]/;
  const path = (d, color, width = .15, dash = '') => `<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
  const text = (s, x, y, size, color = '#333', anchor = 'start', font = 'LocalKai', extra = '') => `<text xml:space="preserve" x="${x}" y="${y}" font-family="${esc(font)}" font-size="${size}" fill="${esc(color)}" text-anchor="${anchor}" ${extra}>${esc(s)}</text>`;
  const cache = new Map();
  let absent = new Set();
  let glyphIndex=0;
  const loading=new Map();
  const sampleChars=window.LessonCharacters||'您好请坐谢不客气对起';
  async function loadChars(words,pack=false){
    const chars=[...new Set([...words].filter(c=>cn.test(c)))].filter(c=>!cache.has(c));
    const read=window.SheetAssets?.asset||fetch;
    if(pack&&chars.filter(c=>sampleChars.includes(c)).length>=2){
      try{
        const rows=await (await read('data/lesson-strokes.json')).json();
        for(const c of sampleChars)if(rows[c]?.strokes)cache.set(c,rows[c]);
      }catch{/* Individual stroke files remain available in older offline packages. */}
    }
    const rest=chars.filter(c=>!cache.has(c));
    for(let i=0;i<rest.length;i+=24){
      await Promise.all(rest.slice(i,i+24).map(c=>{
        if(!loading.has(c)){
          const job=read('data/hanzi/'+encodeURIComponent(c)+'.json')
            .then(r=>{if(!r.ok)throw Error();return r.json();})
            .then(data=>cache.set(c,data))
            .catch(()=>{/* Fall back to a font now and retry on the next edit. */})
            .finally(()=>loading.delete(c));
          loading.set(c,job);
        }
        return loading.get(c);
      }));
    }
  }
  function margins(v) {
    const a = String(v || '15').split('-').map(x => num(x, 15, 0, 1200));
    return a.length === 1 ? Array(4).fill(a[0]) : a.length === 2 ? [a[0],a[1],a[0],a[1]] : [a[0],a[1]??a[0],a[2]??a[0],a[3]??a[1]];
  }
  function py(c) { if(!c)return '';try { return window.pinyinPro.pinyin(c, {toneType:'symbol',type:'array',nonZh:'consecutive'}).join(' '); } catch { return ''; } }
  // The inner guide specification uses CSS pixels. SVG dimensions use mm.
  function gridGuide(size,length){
    const px=25.4/96,[,weight,pattern='']=String(size).replaceAll('，',',').split('|');
    const round=pattern.startsWith('r'),width=num(weight,round?1:.5,0,12);
    const values=pattern.replace(/^r/,'').trim().split(/[ ,]+/);
    const on=round&&values.length===1?0:num(values[0],Math.max(2,width*2),0,200);
    const off=num(values[1]||values[0],Math.max(2,width*2),.1,200);
    const span=Math.max(0,length/px-2),n=Math.floor(on?(span-on)/(on+off):span/2/off);
    const space=n>0?Math.round(1000*(on?(span-on*(n+1))/n:span/2/n))/1000:off;
    return {width:width*px,dash:`${on*px} ${space*px}`,round};
  }
  function grid(x,y,w,h,type,s) {
    if (type === 'none') return '';
    const extra=String(s.fjtype||'').trim();
    if(extra==='zhgzkz'&&s.combo?.length)type=s.combo[Math.abs(Math.round(x/w))%s.combo.length].grid||type;
    const c = s.gc, r = Math.min(num(s.gzyj,0)/100*w/2, w/2), rawOpacity=num(s.bjtmd,100,0,100.9), a = Math.floor(rawOpacity)/100;
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${esc(s.cellFill||'white')}" fill-opacity="${a}" stroke="${esc(c)}" stroke-width=".18"/>`;
    const guide=gridGuide(s.gsize,w);
    const line = d => `<g opacity="${rawOpacity%1?Math.round(rawOpacity%1*10)/10:1}"${guide.round?' stroke-linecap="round"':''}>${path(d,c,guide.width,guide.dash)}</g>`;
    if(extra.includes('skt'))out+='<rect x="'+x+'" y="'+y+'" width="'+w/2+'" height="'+h+'" fill="'+esc(s.sktfillcolor?.trim()||c)+'" opacity=".15"/>';
    if(extra.includes('tjt'))out+=line('M'+x+','+y+'l'+w+','+h+' M'+(x+w)+','+y+'l-'+w+','+h);
    if(extra.includes('jgt'))out+=line('M'+(x+w*.3)+','+y+'v'+h+' M'+x+','+(y+h*.35)+'h'+w);
    if(extra.includes('dzt'))for(let a=1;a<6;a++)for(let b=1;b<6;b++)out+='<circle cx="'+(x+w*a/6)+'" cy="'+(y+h*b/6)+'" r=".16" fill="'+esc(c)+'"/>';
    if (['tzg','mzg','thg','mhg','tch','mch'].includes(type)) out += line(`M${x+w/2},${y}v${h} M${x},${y+h/2}h${w}`);
    if (['mzg','jcg','mhg','mch'].includes(type)) out += line(`M${x},${y}l${w},${h} M${x+w},${y}l${-w},${h}`);
    if (type === 'jgg') out += line(`M${x+w/3},${y}v${h} M${x+2*w/3},${y}v${h} M${x},${y+h/3}h${w} M${x},${y+2*h/3}h${w}`);
    if (['hgg','thg','mhg','chg','tch','mch'].includes(type)){
      const tall=['chg','tch','mch'].includes(type);
      out+=line(`M${x+w*.25},${y+h*(tall?.125:.25)}h${w*.5}v${h*(tall?.75:.5)}h${-w*.5}Z`);
    }
    if (type==='shx'||type==='hxdwg') {
      out=path(`M${x},${y+h*.15}h${w} M${x},${y+h*.85}h${w}`,c,.14);
      if(type==='hxdwg')out+=line(`M${x},${y+h*.5}h${w}`);
    }
    if (['english','pinyin'].includes(type)) {
      const opts=type==='pinyin'?String(s.pygt||''):'wsx';
      out='';
      if(!/wbk|wdd/.test(opts))out+=path(`M${x},${y}h${w} M${x},${y+h}h${w}`,c,.18);
      if(!/wbk|wsx/.test(opts))out+=path(`M${x},${y}v${h} M${x+w},${y}v${h}`,c,.18);
      if(!opts.includes('fg'))out+=line(`M${x},${y+h/3}h${w} M${x},${y+2*h/3}h${w}`);
    }
    return out;
  }
  function glyph(c,x,y,w,h,color,s,progress=null,last=false,omit=null) {
    if (!c || c === '□') return '';
    if(progress===null&&s.syzdbh==='ktbc'&&!cache.get(c))s={...s,sysfont:'',fonttype:'LocalKai'};
    if(progress!==null&&s.syzdbh==='on'&&s.sysfont&&cache.get(c)&&progress>=cache.get(c).strokes.length)progress=null;
    const style = s.syxx || 'fill', data = cache.get(c);
    const isDefault = !s.sysfont && (!s.fonttype || s.fonttype==='楷体' || s.fonttype==='LocalKai');
    const scale = num(s.fsize,100,30,180)/100;
    const size = Math.min(w,h)*.91*scale, gx=x+(w-size)/2, gy=y+(h-size)/2+num(s.wzsxpy)*25.4/96;
    if (cn.test(c) && !data && progress!==null) absent.add(c);
    const actualFont=window.LocalFonts?.fonts.get('LocalKai')||(s.layout==='bilingual'&&window.LocalFonts?.fonts.get('LessonKai'));
    if((!s.measuredChinese||!data)&&isDefault&&actualFont&&actualFont.charToGlyphIndex(c)&&progress===null&&!omit&&!s.bushoucolor?.trim()&&!s.colorstrokes?.trim()&&!num(s.xsszbs)&&['fill','outline','dashed'].includes(style)){
      const fs=size/Math.max(1,[...c].length*.75),advance=actualFont.getAdvanceWidth(c,fs),p=actualFont.getPath(c,x+(w-advance)/2,gy+size*900/1024,fs);
      return `<path data-font="文鼎ＰＬ简中楷.woff" d="${p.toPathData(3)}" fill="${style==='fill'?esc(color):'none'}" ${style!=='fill'?`stroke="${esc(color)}" stroke-width=".15" ${style==='dashed'?'stroke-dasharray=".5 .4"':''}`:''}/>`;
    }
    if (data && (isDefault || progress !== null)) {
      let paths = '';
      const end = progress === null ? data.strokes.length : Math.min(progress,data.strokes.length);
      const radical=s.bushoucolor?.trim()?window.CharacterData?.radicalStrokes(c,s)||[]:[];
      const palette=String(s.colorstrokes||'').split(/[,，]/).map(x=>x.trim()).filter(x=>/^#[\da-f]{3,8}$/i.test(x));
      for (let i=0;i<end;i++) {
        if(omit?.includes(i))continue;
        const col = last && i===end-1 ? s.gzbsmb?.trim()||s.bsmb : radical.includes(i)?s.bushoucolor:palette.length?palette[i%palette.length]:progress!==null&&/^#[\da-f]{3,8}$/i.test(s.bsqbys)?s.bsqbys:color;
        let attr = `fill="${esc(col)}"`;
        if (style === 'outline' || style === 'dashed') attr = `fill="none" stroke="${esc(col)}" stroke-width="5" ${style==='dashed'?'stroke-dasharray="18 14"':''}`;
        if (['line','dots','thin'].includes(style) && data.medians?.[i]) {
          const d = data.medians[i].map((p,j)=>(j?'L':'M')+p.join(',')).join(' ');
          paths += `<path d="${d}" fill="none" stroke="${esc(col)}" stroke-width="${style==='dots'?16:8}" stroke-linecap="round" ${style==='line'?'stroke-dasharray="25 20"':style==='dots'?'stroke-dasharray="0 38"':''}/>`;
        } else paths += `<path d="${data.strokes[i]}" ${attr}/>`;
      }
      if(progress!==null&&s.bslkys){const hints=data.strokes.map(d=>`<path d="${d}" fill="none" stroke="${esc(s.bslkys)}" stroke-width="4"/>`).join('');paths=hints+paths;}
      if(style==='erase'||style==='lightErase'){
        const id='erase-'+glyphIndex++,shape=data.strokes.map(d=>`<path d="${d}"/>`).join('');let stripes='';
        for(let yy=-120;yy<920;yy+=90)stripes+=`<path d="M0 ${yy}H1024" stroke="white" stroke-width="${style==='erase'?35:55}"/>`;
        if(style==='lightErase'&&s.cchqdcolor?.trim())paths=`<g fill="${esc(s.cchqdcolor)}">${shape}</g>`+paths;
        paths=`<defs><clipPath id="${id}">${shape}</clipPath></defs><g opacity="${style==='lightErase'?num(s.qdsd,2,1,9)/10:1}">${paths}</g><g clip-path="url(#${id})">${stripes}</g>`;
      }
      if(num(s.xsszbs)>0&&data.medians){for(let i=0;i<end;i++){if(omit?.includes(i))continue;const p=data.medians[i][0];paths+=`<text x="${p[0]}" y="${-p[1]}" transform="scale(1 -1)" font-family="Arial" font-size="${num(s.xsszbs)*1024/Math.max(size,1)*25.4/96}" fill="${esc(s.bsmb||color)}">${i+1}</text>`;}}
      return `<g transform="translate(${gx},${gy+size*900/1024}) scale(${size/1024},${-size/1024})">${paths}</g>`;
    }
    const family = (s.sysfont || (s.fonttype==='楷体'?'LocalKai':s.fonttype) || 'LocalKai')+(s.secondfont?','+s.secondfont:'');
    let extra = '';
    if (style==='outline'||style==='dashed') extra=`fill-opacity="0" stroke="${esc(color)}" stroke-width=".18" ${style==='dashed'?'stroke-dasharray=".6 .5"':''}`;
    return text(c,x+w/2,y+h*.78,size/Math.max(1,[...c].length*.75),color,'middle',family,extra);
  }
  function pattern(c,x,y,w,h,color) {
    let d='';
    if (c==='○') d=`M${x+w*.8},${y+h*.5}a${w*.3},${h*.3} 0 1 1 ${-w*.6},0 a${w*.3},${h*.3} 0 1 1 ${w*.6},0`;
    else if(c==='∿') d=`M${x},${y+h*.5}q${w*.25},${-h*.65} ${w*.5},0t${w*.5},0`;
    else if(c==='△') d=`M${x+w*.5},${y+h*.15}l${w*.35},${h*.7}h${-w*.7}Z`;
    else if(c==='∞') d=`M${x+w*.5},${y+h*.5}c${-w*.7},${-h*.8} ${-w*.7},${h*.8} 0,0c${w*.7},${-h*.8} ${w*.7},${h*.8} 0,0`;
    else if(c==='⌁') d=`M${x},${y+h*.8}l${w*.25},${-h*.6}l${w*.25},${h*.6}l${w*.25},${-h*.6}l${w*.25},${h*.6}`;
    else d=`M${x+w*.15},${y+h*.75}l${w*.7},${-h*.5}`;
    return path(d,color,.35,'1 1');
  }
  function qrSvg(value,x,y,w) {
    try { const q = window.qrcode(0,'M');q.addData(value);q.make();const n=q.getModuleCount(),u=w/(n+8);let out=`<rect x="${x}" y="${y}" width="${w}" height="${w}" fill="white"/>`;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))out+=`<rect x="${x+(j+4)*u}" y="${y+(i+4)*u}" width="${u+.01}" height="${u+.01}"/>`;return out;
    } catch{return text('二维码内容过长',x,y+5,3);}
  }
  function overlay(e,s,W,H) {
    let out='',x=num(e.x,10),y=num(e.y,10),w=num(e.w,40,1),h=num(e.h,20,1);
    if(e.type==='image') out=`<image href="${esc(e.data)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" opacity="${num(e.opacity,1,0,1)}"/>`;
    else if(e.type==='qr')out=qrSvg(e.content||'H字帖',x,y,w);
    else if(e.type==='grid'){
      let cols=Math.round(num(e.cols,4,1,50)),rows=Math.round(num(e.rows,2,1,50));
      for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)out+=grid(x+c*w/cols,y+r*h/rows,w/cols,h/rows,e.grid||s.t,s);
    } else out=text(e.content,x,y+num(e.size,6),num(e.size,6),e.color||'#333','start',e.font||s.sysfont||'LocalKai');
    return `<g data-overlay="${esc(e.id)}" class="overlay" transform="rotate(${num(e.rotation)},${x+w/2},${y+h/2})" opacity="${num(e.opacity,1,0,1)}">${out}<rect class="overlay-hit" x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/></g>`;
  }
  function pageField(str,index) { const a=String(str||'').split('@@');const v=a[Math.min(index,a.length-1)]; return v==='#空#'?'':v; }
  function grouped(str,x,y,w,size,color) {
    const a=[...String(str||'').matchAll(/\[([^\]]*)\]/g)].map(m=>m[1]);
    if(!a.length)return text(str,x,y,size,color);
    return a.map((t,i)=>text(t.replace(/#(\d+)_#/g,(_,length)=>'_'.repeat(Math.min(100,Math.round(Number(length)/(size*.5))))),x+(a.length===1?0:w*i/(a.length-1)),y,size,color,i===0?'start':i===a.length-1?'end':'middle')).join('');
  }
  function englishHeader(value,x,y,w,size,color,font='Arial,PingFang SC,sans-serif',ruleDrop=.37){
    const strings=Array.from(value.matchAll(/\[([^\]]*)\]/g),m=>m[1]);
    if(!strings.length)strings.push(value);
    const lines=strings.map(str=>str.split(/(#\d+_#|_{2,})/).filter(Boolean).map(part=>{
      const token=part.match(/^#(\d+)_#$/),rule=token||/^_+$/.test(part);
      const metric=font.includes('PingFang')&&!font.startsWith('SimHei');
      const measured=metric&&({'Name：':66,'Class：':64,'Date：':57,'Name:':47,'Class:':50,'Date:':38})[part.trimEnd()];
      const width=rule?(token?Number(token[1]):part.length*size*.82):measured?
        (measured+6*(part.length-part.trimEnd().length))*size/18:
        Array.from(part).reduce((sum,ch)=>sum+(ch.charCodeAt(0)>255?1:ch===' '?.333:.55)*size,0);
      return {part,rule,width};
    }));
    const sum=lines.flat().reduce((total,p)=>total+p.width,0);
    const scale=Math.min(1,w/(sum+Math.max(0,lines.length-1)*2)),gap=(w-sum*scale)/Math.max(1,lines.length-1);
    let result='';
    for(const parts of lines){
      for(const item of parts){
        const len=item.width*scale;
        if(item.rule)result+=path('M'+x+','+(y+size*ruleDrop)+'h'+len,color,.2);
        else result+=text(item.part,x,y,size*scale,color,'start',font);
        x+=len;
      }x+=gap;
    }
    return result;
  }
  async function render(s,t) {
    s={...s};
    const assets=window.SheetAssets,english=/^(en|danci)/.test(t.id),mixed=s.layout==='bilingual';
    if(assets){
      // Mixed print jobs and imported files need the modules of each added sheet.
      const modules=[english?assets.need('english'):assets.chinese()];
      if(mixed)modules.push(assets.need('pinyin','dictionary'));
      if(t.id==='bhlzydewm'||(t.id==='kpyxz'&&s.showdaewm)||s.overlays?.some(x=>x.type==='qr'))modules.push(assets.need('qr'));
      await Promise.all(modules);
    }
    const plan=s.measuredChinese&&window.SheetPlans?.[s.styleId];
    s.pytype=({' ':'none',dz:'single',sh:'first',mh:'every'})[s.pytype]||s.pytype;
    s.bstype=({' ':'none',geziwmz:'only',geziauto:'gezi'})[s.bstype]||s.bstype;
    const styles={' ':'fill',kxz:'outline',kxxx:'dashed',xxx:'thin','xxx30 30':'line','xxx50 60':'line','xxx0 70':'dots','cxx20 30':'line',ydx:'dots',twl:'erase',twl1:'lightErase'};
    s.syxx=styles[s.syxx]||s.syxx;
    if(s.pygxs&&(!s.pytype||s.pytype==='none'))s.pytype='first';
    if(s.bsxs&&(!s.bstype||s.bstype==='none'))s.bstype='nogezi';
    if(s.jjccysf){s.mathOp=({'+':'+','-':'−','+-':'mixed','×':'×','÷':'÷','×÷':'muldiv'})[s.jjccysf]||'+';s.mathCols=s.yhjt||s.mathCols;s.problemCount=s.scts||(num(s.myhs,10)*num(s.yhjt,3)*num(s.yeshu,1));}
    const jobs=[],wordsToLoad=s.words||'';
    if(english||s.measuredEnglish)jobs.push(window.LocalFonts?.prepare(s));
    if(!english||mixed){
      const extra=!english&&window.ChineseLayout?window.ChineseLayout.tokens(wordsToLoad).join(''):'';
      jobs.push(loadChars(wordsToLoad+extra,!!assets&&mixed));
      if(!english||/bs|jg/.test(s.xsxm||'')||s.bushoucolor?.trim())jobs.push(window.CharacterData?.ready());
    }
    if(mixed){
      // Only the first lesson and its stroke counts fit in the small font.
      const short=assets&&s.measuredEnglish&&!/bs|jg/.test(s.xsxm||'')&&
        [...wordsToLoad].every(c=>c.charCodeAt(0)<128||sampleChars.includes(c));
      jobs.push(window.LocalFonts.prepare({fonttype:short?'LessonKai':'LocalKai'})
        .catch(err=>{if(!short)throw err;return window.LocalFonts.prepare({fonttype:'LocalKai'});}));
    }else if(!english&&!s.sysfont&&['LocalKai','楷体',undefined].includes(s.fonttype)){
      jobs.push(window.LocalFonts?.prepare({fonttype:'LocalKai'}));
    }
    if(plan||['pinyin','pyzmss'].includes(t.id))jobs.push(window.LocalFonts?.prepare({fonttype:'LocalPinyin'}));
    await Promise.all(jobs);
    absent=new Set();
    glyphIndex=0;
    const [W,H] = String(s.pagesize||'210,297').split(',').map((x,i)=>num(x,i?297:210,50,1200));
    const bleed=margins(s.papercx||'0'),paperW=W+bleed[1]+bleed[3],paperH=H+bleed[0]+bleed[2];
    const [cx,cy] = String(s.yzy||'1,1').split(',').map(x=>Math.round(num(x,1,1,4)));
    const cw=W/cx,ch=H/cy;
    let m=margins(s.ppd); if(m[0]+m[2]>=ch-15||m[1]+m[3]>=cw-15) m=[5,5,5,5];
    if(s.measuredEnglish&&(cw-m[1]-m[3]<=5||(cx>1&&2*num(s.yzyns)/(cx-1)>m[1]+m[3])||ch-m[0]-m[2]<=2*num(s.yzynszx)+5))throw Error('页中页内缩值过大');
    if(!s.measuredEnglish){m[1]+=num(s.yzyns);m[3]+=num(s.yzyns);}m[0]+=num(s.yzynszx);m[2]+=num(s.yzynszx);
    const bw=cw-m[1]-m[3], bh=ch-m[0]-m[2];
    const colGap=num(s.ljj,0,0,100)/10,cols=Math.round(num(s.n,12,1,50)),size=num(s.gsize,(bw-(cols-1)*colGap)/cols,2,Math.min(bw,bh));
    const n=Math.max(1,Math.floor((bw+colGap)/(size+colGap)+.001)), id=t.id;
    const gridLeft=m[3]+Math.max(0,bw-(n*size+(n-1)*colGap))*(s.talign==='end'?1:s.talign==='center'?.5:0);
    const gc=s.gc||'#13b061',trace=s.tc||'#ccc',sample=s.ybzc||'#000';
    const mh=Math.round(num(s.mh,1,0,30)),kh=Math.round(num(s.kh,0,0,30)),gap=num(s.gzhjj,10,0,300)/10;
    const pinyin=s.pytype && s.pytype!=='none';
    const pinyinFor = c => s.charData?.[c]?.py || s.pyOverrides?.[c] || window.CharacterData?.info(c,s)?.pinyin?.split('、')[0] || py(c);
    let logical=[],out='',y=0,startY=0,pageNo=0,contentBottom=0;
    const titleSpace=()=>pageField(s.titlestr,pageNo)?12:0;
    const styled=!!s.measuredEnglish,style=String(s.styleId),px=25.4/96;
    const shared=styled&&['10577','10578','17485','23542','32950','25295','25297'].includes(style);
    const physicalPage=()=>shared?Math.floor(pageNo/(cx*cy)):pageNo;
    const sheetTitle=(ttl,header)=>{
      const dict=['25295','25297'].includes(style),article=['3871','27483'].includes(style);
      const tint=s.titleColor||(article?'#952727':gc);
      const sans='PingFang SC,Microsoft YaHei,sans-serif',hei='SimHei,'+sans;
      const titleFont=style==='17485'?'STZhongsong,'+sans:style==='18320'?'Source Han Serif CN,'+sans:shared?hei:sans;
      const headFont=style==='17485'?'Cambria,'+sans:style==='18320'?titleFont:dict?hei:sans;
      const rowY=({10577:64,10578:70,17485:79,23542:75,32950:71,25295:61,25297:63})[style];
      if(shared&&pageNo%(cx*cy))return;
      if(shared&&cx>1)out+='<g transform="translate('+(-num(s.yzyns))+',0)">';
      if(ttl){
        const size=({10577:30,10578:30,17485:36,23542:32,32950:30,25295:29,25297:29,3871:32,27483:32,50051:31,50193:31,59975:34,18320:32})[style]||35;
        const fs=Math.min(size*px,(shared?W-26:cw-28)/Math.max(1,Array.from(ttl).reduce((n,c)=>n+(c.charCodeAt(0)>255?1:.55),0)));
        const center=(shared?W:cw)/2+(({10577:1,10578:1,32950:2.5,25295:11,42469:12,42472:2})[style]||0)*px;
        const baseline=shared?rowY*px:y+(({59975:6.1,3871:7.6,27483:7.6,18320:6.8,42472:5.3,50051:7.3,50193:7.3})[style]||7.6);
        if(style==='23542'&&/^[ -~]+$/.test(ttl)&&window.LocalFonts.fonts.has(s.fonttype)){
          const tw=window.LocalFonts.measure(ttl,fs,s);
          out+='<g data-part="titlestr">'+window.LocalFonts.draw(ttl,center-tw/2,baseline,fs,tint,s)+'</g>';
        }else out+=text(ttl,center,baseline,fs,tint,'middle',titleFont,'data-part="titlestr"');
        if(!shared)y+=(({3871:40,27483:40,50051:55,50193:55,59975:51,18320:42})[style]||60)*px;
      }
      if(header){
        const hy=shared?(({10577:109,10578:128,17485:124,23542:127,32950:117,25295:103,25297:106})[style]||105)*px:y+(({42469:6.3,42472:5.3,59975:6.4,18320:7.3})[style]||(article?9.3:8.1));
        const full=shared||['42469','42472'].includes(style);
        const headSize=({17485:22,18320:16,25295:16,25297:16})[style]||18;
        const headInk=dict?'#000':article?s.jxcolor:shared&&style!=='17485'?'#333333':gc;
        const inset=style==='18320'?1.7:style==='32950'?1.5:style==='42469'?2.3:style==='25297'?4.8:style==='17485'?-1:['10577','10578'].includes(style)?2.5:0;
        out+='<g data-part="headcont">'+englishHeader(header,(full?15:m[3])+inset,hy,(full?(shared?W:cw)-30:bw)-inset*2,headSize*px,headInk,headFont,style==='25297'?.07:dict?.12:['10577','10578'].includes(style)?.1:.37)+'</g>';
        if(!shared)y+=(article?56:38)*px;
      }
      if(s.subheading){
        if(style==='59975')out+='<rect x="15" y="12" width="20" height="7" rx="3.5" fill="'+esc(gc)+'"/>';
        out+=text(s.subheading,style==='59975'?25:W/2,style==='59975'?17:24,style==='10578'?12*px:14*px,style==='59975'?'white':style==='10578'?'#666666':gc,'middle','Arial,PingFang SC,sans-serif','data-part="subheading"');
      }
      if(shared&&cx>1)out+='</g>';
      if(dict){
        const right=style==='25297',a=14.5,top=30.6,b=W-14.35,bottom=H-13.2;
        const cut=right?b-29.4:bottom-34.4;
        out+=path('M'+a+' '+top+'H'+b+'V'+bottom+'H'+a+'Z',gc,.5);
        out+=path(right?'M'+cut+' '+top+'V'+bottom+'M'+cut+' '+(top+10)+'H'+b:'M'+a+' '+cut+'H'+b+'M'+(a+12.5)+' '+cut+'V'+bottom,gc,.24);
        if(right)out+=text(s.correctionCaption,cut+14.75,top+7,4.7,sample,'middle',sans,'data-part="correctionCaption"');
        else Array.from(s.correctionCaption||'').slice(0,5).forEach((c,j)=>{out+=text(c,a+6.25,cut+9.5+j*9.5,4.8,sample,'middle',sans,'data-part="correctionCaption"')});
      }
    };

    function begin(){
      const index=physicalPage();
      const ttl=s.titleFirstOnly&&index>0&&!String(s.titlestr).includes('@@')?'':pageField(s.titlestr,index),header=pageField(s.headcont,index);
      out='';y=m[0];
      if(styled){
        sheetTitle(ttl,header);if(style==='25295')y+=90*px;
        startY=y;contentBottom=ch-m[2]+(style==='18320'?3.5:0);return;
      }
      if(ttl){out+=text(ttl,cw/2,y+8,9.26,gc,'middle');y+=15.87;}
      if(header){out+=grouped(header,m[3],y+7.9,bw,4.7625,gc);y+=10.05;}
      startY=y;contentBottom=ch-m[2]-(s.footcont?7:0);
      if(t.id==='ybsf'&&parseFloat(s.yn)>0)contentBottom=Math.min(contentBottom,startY+Math.floor(num(s.yn,1,1,100))*(size+gap));
    }
    function finish(){
      if(styled&&s.tcwy&&fillLayout&&!['dictation','correct','bilingual'].includes(s.layout)){
        const row=fillLayout.blank();
        while(y+row.height<=contentBottom+.01){out+=row.draw(m[3],y);y+=row.height+fillLayout.gap;}
      }
      const b=String(s.cborder||'0').split('-').map(Number);
      if(b[0]>0)out+=`<rect x="${m[3]-(b[1]||0)/10}" y="${startY-(b[1]||0)/10}" width="${bw+(b[1]||0)/5}" height="${Math.max(0,y-startY)+(b[1]||0)/5}" rx="${(b[2]||0)/10}" stroke="${esc(gc)}" fill="none" stroke-width="${b[0]/10}"/>`;
      const index=physicalPage(),start=Math.round(num(s.showpageon,0,-9999,9999)),pn=start?index+(start>0?start:start+1):'';
      const visible=!shared||pageNo%(cx*cy)===0;
      const footerX=shared&&cx>1?15-num(s.yzyns):m[3],footerW=shared?W-30:bw;
      const footer=pageField(s.footcont,index).replaceAll('#页码#',String(pn===''?index+1:pn));
      const footerY=styled?ch-(style==='59975'?8.35:8):ch-m[2]+5;
      if(visible&&footer)out+='<g data-part="footcont">'+(styled?englishHeader(footer,footerX,footerY,footerW,14*px,gc,'PingFang SC,sans-serif'):grouped(footer,footerX,footerY,footerW,3,gc))+'</g>';
      else if(visible&&pn!=='')out+=text(pn,footerX+footerW/2,ch-m[2]+5,3,gc,'middle');
      logical.push(out); pageNo++;
    }
    function ensure(h){if(y+h>contentBottom+.001&&y>startY+.001){finish();begin();} }
    function articleCells(line){
      const chars=[...line],cells=[],merge=String(s.biaodianfuhao||0)==='0';
      const end=/[：，。；、！？》】）’”]/,open=/[“‘（《【]/;
      for(let i=0;i<chars.length;i++){
        let c=chars[i],next=chars[i+1];
        const last=(cells.length+1)%n===0;
        const pair=next&&(/^[\x00-\x7f]{2}$/.test(c+next)||/[：，。；、！？》】（）‘’“”]/.test(c)&&/[“”‘’，。、：；【】（）《》！？]/.test(next));
        if(next&&((last&&end.test(next))||(merge&&pair&&!(last&&open.test(next))))){
          c+=chars[++i];
          if(last&&/[》】）’”]/.test(chars[i+1]))c+=chars[++i];
        }
        cells.push(c);
      }
      return cells;
    }
    function row(cells,opt={}){
      const hh=opt.h||size,pyh=opt.py?num(String(s.gsize).split('-')[1],size*.34,1,100):0;
      ensure(hh+pyh);
      for(let i=0;i<n;i++){
        const cell=cells[s.direction==='1'?n-1-i:i]||{},x=gridLeft+i*(size+colGap);
        const comb=s.combo?.[i%s.combo.length],stype=comb?.grid||s.t||'tzg';
        const hidePair=s.hidenr==='pywzsj'&&(i+cell.char?.charCodeAt(0))%3===0;
        const hideChar=hidePair||['wz','pywz'].includes(s.hidenr)||s.hidenr==='wzsj'&&(i+cell.char?.charCodeAt(0))%3===0||s.charData?.[cell.char]?.hideChar;
        const hidePy=hidePair||['py','pywz'].includes(s.hidenr)||s.hidenr==='pysj'&&(i+cell.char?.charCodeAt(0))%3===0||s.charData?.[cell.char]?.hidePy;
        if(pyh){
          if(s.pyghideshow!==false&&(s.pygt===undefined||s.pygt?.includes('pyg')))out+=grid(x,y,size,pyh,'pinyin',s);
          else if(s.pygt==='xhx')out+=path(`M${x},${y+pyh}h${size}`,s.gc,.15);
          if(cell.char&&!cell.blank&&!hidePy&&i<n-num(s.pylk)){
            const [family,pct,offset,color]=String(s.pyfontcs||'').split(/[,，]/);
            const val=cell.py||pinyinFor(cell.char);
            out+=text(s.pygt==='kh'?'('+val+')':s.pygt==='zkh'?'['+val+']':val,x+size/2,y+pyh*(num(offset,73)/100),pyh*.64*num(pct,100)/100,color||cell.color||trace,'middle',family||'LocalPinyin');
          }
        }
        out+=grid(x,y+pyh,size,hh,stype,{...s,cellFill:cell.color===sample?s.lizifill:''});
        if(cell.pattern)out+=pattern(cell.char,x,y+pyh,size,hh,cell.color||trace);
        else if(!cell.blank&&!hideChar)out+=glyph(cell.char,x,y+pyh,size,hh,comb?.color||cell.color||trace,s,cell.progress??null,cell.last,cell.omit);
      }
      y+=hh+pyh;
    }
    function meta(c){const d=window.CharacterData?.info(c,s)||{};ensure(5+size);let parts=[c,d.py||d.pinyin||pinyinFor(c)];if(!s.xsxm||s.xsxm.includes('bhs'))parts.push(`${cache.get(c)?.strokes.length||d.strokes||'—'} 画`);if(s.xsxm?.includes('bs'))parts.push('部首：'+d.radical);if(s.xsxm?.includes('jg'))parts.push(d.structure);out+=text(parts.filter(Boolean).join('  '),m[3]+1,y+3.5,3,sample);y+=5;}
    function blankRows(k){for(let i=0;i<k;i++)row([]);}
    let fillLayout=null;
    if(!plan)begin();
    const words=String(s.words||'');
    const isEnglish=/^(en|danci)/.test(id),isMath=['sjstklxt','sxlstklxt','ssjslxt','csfjsf'].includes(id);
    const isArticle=['kpyxz','wenzlx','wzlz','ybsf','wenzhxg','spwzzt','sptzgzt','pywz'].includes(id);
    const isStroke=['bishumlianxi','bushoulianxi','hskbishun'].includes(id)||['gezi','nogezi','only'].includes(s.bstype);
    const isLesson=['zdyszlx','pyzdyszlx','jdszt','diyszmb','sxydszt','ppbsszt','diyszt','szpyzcmx','szcylx','kkt','bhlzydewm'].includes(id);
    if(plan){
      logical=window.MeasuredSheets.render(s,t,{grid,glyph,path,text,cache,pinyin:pinyinFor,grouped,pageField,pattern,num,esc,width:cw,height:ch});
    }else{
    const special=window.ChineseLayout?.build(s,t,{grid,glyph,text,path,cache,pinyin:pinyinFor,qrSvg,number:num,width:bw,size,pageHeight:contentBottom-startY});
    if(id==='fmmb'){
      out+=text(words||'我的练字本',cw/2,ch*.35,Math.min(bw/Math.max([...words].length,5),18),sample,'middle',s.sysfont||'LocalKai');
      out+=text('一笔一画 · 认真书写',cw/2,ch*.48,5,gc,'middle');
      out+=grouped('[姓名：____________][班级：____________]',m[3]+10,ch*.7,bw-20,4,gc);y=ch-m[2]-10;
    }else if(id==='kong'){
      const pages=Math.round(num(s.yeshu,1,1,100));
      for(let p=0;p<pages;p++){if(p){finish();begin();}while(y+size*(s.pyghideshow?1.34:1)<=contentBottom) {row([],{py:s.pyghideshow});y+=gap;}}
    }else if(isMath){
      let seed=num(s.seed,123456)||1;const rand=(a,b)=>{seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;seed>>>=0;return a+seed%Math.max(1,b-a+1);};
      const count=Math.round(num(s.problemCount,30,1,2000)), mc=Math.round(num(s.mathCols,3,1,6)),mx=Math.round(num(s.maxshu??s.mathMax,20,2,10000)),mn=Math.round(num(s.minshu,1,1,10000));
      if(mn>mx)throw Error('最小随机数不能大于最大随机数。');
      const calculate=(a,op,b)=>op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b;
      const chooseOp=()=>s.mathOp==='mixed'?['+','−'][rand(0,1)]:s.mathOp==='muldiv'?['×','÷'][rand(0,1)]:s.mathOp||'+';
      function randomProblem(){
        for(let tries=0;tries<10000;tries++){
          let a=rand(mn,mx),b=rand(mn,mx),op=chooseOp(),c,op2;
          if(op==='−'&&a<b)[a,b]=[b,a];
          if(op==='÷'&&a%b!==0)continue;
          let result=calculate(a,op,b);
          if(id==='sxlstklxt'){op2=chooseOp();if(!['+','−'].includes(op2))op2='+';c=rand(mn,mx);result=calculate(result,op2,c);if(result<0)continue;}
          if(['+','−','×'].includes(op)&&num(s.jieguo1)>0&&result<=num(s.jieguo1))continue;
          if(['+','×'].includes(op)&&num(s.jieguo)>0&&result>=num(s.jieguo))continue;
          return {a,b,op,c,op2,result};
        }
        throw Error('当前随机数范围与结果限制无法生成题目，请放宽范围。');
      }
      const rh=s.myhs?Math.max(id==='ssjslxt'?24:14,(contentBottom-startY)/num(s.myhs,10,1,60)):id==='ssjslxt'?28:16;
      const mathGap=num(s.ssljj??s.zkljj??s.ljj,id==='ssjslxt'?10:0,0,100),mathWidth=Math.max(5,(bw-mathGap*(mc-1))/mc);
      const explicit=String(s.words||'').split(/[;；\n]/).map(x=>x.match(/^\s*(\d+)\s*([+\-−×÷])\s*(\d+)(?:\s*([+\-−×÷])\s*(\d+))?\s*$/)).filter(Boolean);
      for(let i=0;i<count;i+=mc){ensure(rh);for(let j=0;j<mc&&i+j<count;j++){
        const given=explicit[i+j];let a,b,op,c,op2,result;
        if(given){a=+given[1];op=given[2].replace('-','−');b=+given[3];result=calculate(a,op,b);if(given[4]){op2=given[4].replace('-','−');c=+given[5];result=calculate(result,op2,c);}}
        else({a,b,op,c,op2,result}=randomProblem());
        const x=m[3]+j*(mathWidth+mathGap)+2;
        if(id==='ssjslxt'){
          out+=text(a,x+15,y+6,5,sample,'end');out+=text(op+' '+b,x+15,y+13,5,sample,'end');out+=path(`M${x},${y+15}h20`,gc,.25);
          if(s.showAnswers)out+=text(result,x+15,y+23,5,sample,'end');
        }else{
          const rhs=s.showAnswers?result:'(     )';let problem=`${a} ${op} ${b} = ${rhs}`;
          if(!s.showAnswers&&s.tkwz){const pos=String(s.tkwz)==='4'?rand(1,2):String(s.tkwz)==='5'?rand(1,3):num(s.tkwz,3);problem=`${pos===1?'(     )':a} ${op} ${pos===2?'(     )':b} = ${pos===3?'(     )':result}`;}
          if(op2)problem=`${a} ${op} ${b} ${op2} ${c} = ${s.showAnswers?result:'(    )'}`;
          out+=text(problem,x,y+7,4.2,sample,'start',s.sysfont||'LocalKai');
          if(id==='csfjsf'){out+=path(`M${x+8},${y+9}l-3,4 M${x+8},${y+9}l3,4`,gc,.18);}
        }
      }y+=rh+num(s.gzhjj,0,0,300)/10;}
    }else if(special){
      for(const block of special){if(block.break){finish();begin();continue;}ensure(block.height);out+=block.draw(m[3],y);y+=block.height+(block.gap||0);}
    }else if(isEnglish){
      const layout=await window.EnglishLayout.build(s,t,bw,contentBottom-startY,{grid,glyph,startY,sheetH:ch});
      fillLayout=layout;
      for(const block of layout.blocks){
        if(block.break){
          finish();
          if(block.physical&&shared)while(logical.length%(cx*cy)){logical.push('');pageNo++;}
          begin();continue;
        }
        const rows=block.height>contentBottom-startY&&block.children?block.children:[block];
        for(const row of rows){ensure(row.height);out+=row.draw(m[3],y);y+=row.height+(row.gap??0);}
      }
      if(!styled&&s.tcwy){const blank=layout.blank();while(y+blank.height<=contentBottom){out+=blank.draw(m[3],y);y+=blank.height+layout.gap;}}
    }else if(id==='pinyin'||id==='pyzmss'){
      const fs=num(s.englishSize,8,2,20)*num(s.fsize,100,30,180)/100,rh=fs*2;
      const units=id==='pyzmss'?[...words.replace(/\s|[,，]/g,'')]:words.split(/[\s,，]+/).filter(Boolean),fontState={...s,fonttype:'LocalPinyin'};
      for(const unit of units){
        const times=Math.max(1,mh+1);
        for(let r=0;r<times+kh;r++){
          ensure(rh);out+=grid(m[3],y,bw,rh*.7,'english',s);
          if(r<times){
            const reps=Math.max(1,Math.floor(bw/(fs*.6*Math.max(unit.length+2,2))));
            for(let j=0;j<reps-num(s.mhlk,0);j++)out+=window.LocalFonts.draw(unit,m[3]+j*bw/reps+1,y+rh*.448,fs,r===0&&j===0?sample:trace,fontState);
          }y+=rh;
        }
      }
      if(s.tcwy){while(y+rh<=contentBottom){out+=grid(m[3],y,bw,rh*.7,'english',s);y+=rh;}}
    }else if(id==='hanzibishunlizi'){
      const chars=[...words].filter(c=>!/[\s@]/.test(c)),big=bw/2;
      for(let i=0;i<chars.length;i+=2){ensure(big);for(let j=0;j<2;j++){
        const c=chars[i+j];if(!c)continue;const x=m[3]+j*big,data=cache.get(c);
        out+=grid(x,y,big,big,s.t,s)+glyph(c,x,y,big,big,sample,{...s,xsszbs:0});
        if(data?.medians)for(let k=0;k<data.medians.length;k++){
          const p=data.medians[k][0],xx=x+big*.045+p[0]*big*.91/1024,yy=y+big*.045+(900-p[1])*big*.91/1024;
          if(num(s.xsszbs,12)>0)out+=text(k+1,xx,yy,num(s.xsszbs,12)*25.4/96,s.bsmb,'middle','Arial');
          if(s.bhjtcolor?.trim()){
            const points=data.medians[k].map(p=>[x+big*.045+p[0]*big*.91/1024,y+big*.045+(900-p[1])*big*.91/1024]);
            if(points.length>1){const a=points[points.length-2],b=points[points.length-1],angle=Math.atan2(b[1]-a[1],b[0]-a[0]),r=big*.02,width=num(s.jtbhcx,0)>0?num(s.jtbhcx)*25.4/96:big*.004;
              out+=path(points.map((p,i)=>(i?'L':'M')+p.join(',')).join(''),s.bhjtcolor,width,String(s.bhxtype||'').trim()?String(s.bhxtype).split(',').map(v=>num(v)*big/1024).join(' '):'');
              out+=path(`M${b[0]-r*Math.cos(angle-.5)},${b[1]-r*Math.sin(angle-.5)}L${b.join(',')}L${b[0]-r*Math.cos(angle+.5)},${b[1]-r*Math.sin(angle+.5)}`,s.bhjtcolor,width);
            }
          }
        }
      }y+=big+gap;}
    }else if(id==='zika'){
      const a=[...words].filter(c=>!/[\s@]/.test(c)),nc=3,cs=bw/nc;
      for(let i=0;i<a.length;i+=nc){ensure(cs);for(let j=0;j<nc;j++)if(a[i+j]){const x=m[3]+j*cs;out+=grid(x,y,cs,cs,s.t,s);out+=glyph(a[i+j],x,y,cs,cs,sample,s);}y+=cs;}
    }else if(id==='wzlz'||id==='wenzhxg'){
      const fs=(bw/num(s.zin,18,2,100))*num(s.fsize,100,30,180)/100,letter=fs+num(s.lspacing,0,-20,30)*25.4/96;
      const rowh=Math.max(size,fs*1.35),nr=Math.max(1,Math.floor(bw/Math.max(letter,1))),copies=Math.round(num(s.wzmhjz,1,1,20));
      function ruled(chars,color){ensure(rowh);const borders=String(s.hgtype||'0 0 1px 0');out+=path(`M${m[3]},${y+rowh}h${bw}`,gc,.2);if(borders!=='0 0 1px 0')out+=path(`M${m[3]},${y}h${bw}`,gc,.2);if(borders==='1px')out+=path(`M${m[3]},${y}v${rowh} M${cw-m[1]},${y}v${rowh}`,gc,.2);
        if(s.fzxlx?.trim()){out+=path(`M${m[3]},${y+rowh*(s.fzxlx==='1'?.5:.15)}h${bw}`,gc,.12,'.7 .7');if(s.fzxlx==='3')out+=path(`M${m[3]},${y+rowh*.85}h${bw}`,gc,.12,'.7 .7');}
        const offset=s.talign==='end'?bw-chars.length*letter:s.talign==='center'?(bw-chars.length*letter)/2:0;
        chars.forEach((c,i)=>{out+=glyph(c,m[3]+offset+i*letter,y+(s.wzsxwz==='jz'?0:rowh*.1),Math.max(1,letter),rowh,color,s);});y+=rowh+gap;
      }
      const sections=words.split('@@');for(let sectionIndex=0;sectionIndex<sections.length;sectionIndex++){const section=sections[sectionIndex];if(sectionIndex){finish();begin();}for(const input of section.split('\n')){
        const chars=[...input];if(!chars.length){ruled([],trace);continue;}
        while(chars.length){const line=chars.splice(0,id==='wenzhxg'?n:nr);if(id==='wenzhxg')row(line.map(c=>({char:c,color:sample})));for(let c=0;c<copies;c++)ruled(line,s.ycybz===false?trace:sample);for(let r=0;r<mh;r++)ruled(line,trace);for(let r=0;r<kh;r++)ruled([],trace);}
      }}
      if(s.tcwy)while(y+rowh<=contentBottom)ruled([],trace);
    }else if(isArticle){
      if(id==='spwzzt'||id==='sptzgzt'||s.wenzipl==='sp'){
        const nr=Math.max(1,Math.floor((contentBottom-y)/size)),a=[...words].filter(c=>!/[\n@]/.test(c)),per=nr*n;
        for(let p=0;p<Math.max(1,Math.ceil(a.length/per));p++){
          if(p){finish();begin();}
          for(let c=0;c<n;c++)for(let r=0;r<nr;r++){
            const x=m[3]+(s.direction==='ltr'||s.direction==='1'?c:n-1-c)*size,yy=y+r*size;out+=grid(x,yy,size,size,s.t,s);
            out+=glyph(a[p*per+c*nr+r],x,yy,size,size,s.ycybz?sample:trace,s);
          }y+=nr*size;
        }
      }else{
        const sections=words.split('@@');
        if(id==='kpyxz'&&s.showdaewm){ensure(18);out+=qrSvg(words,m[3],y,16)+text('字词答案',m[3]+18,y+9,3,sample);y+=18;}
        for(let p=0;p<sections.length;p++){
          if(p){finish();begin();}
          for(const line of sections[p].split('\n')){
            const lesson=['wenzlx','kpyxz'].includes(id);
            const chars=lesson?articleCells(line):[...line];
            if(!chars.length){blankRows(1);continue;}
            for(let start=0;start<chars.length;start+=n){
              const a=chars.slice(start,start+n);
              if(lesson){
                const sampleRows=Number(!!s.ycybz),count=sampleRows+mh+kh||1;
                for(let r=0;r<count;r++){
                  const py=id==='kpyxz'&&(r===0||['mh','every'].includes(s.pytype));
                  const blank=r>=sampleRows+mh&&kh>0;
                  row(blank?[]:a.map(c=>({char:c,color:r<sampleRows?sample:trace,py:/[\u3400-\u9fff]/.test(c)?pinyinFor([...c][0]):' '})),{py});
                }
              }else{
                row(a.map(c=>({char:c,color:s.ycybz?sample:trace})),{py:pinyin||id==='pywz'});
                if(id==='pywz'&&s.xsxhx)out+=path(`M${m[3]},${y}h${a.length*size}`,gc,.2);
                blankRows(kh);
              }
              y+=gap;
            }
          }
        }
      }
    }else{
      const sections=words.split('@@');
      for(let p=0;p<sections.length;p++){
        if(p){finish();begin();}
        const groupedWords=['ciyusz','xingmingmiaozi','xingmingzdzt','hpcylx','hskbishun','kpyxzzc'].includes(id);
        const units=groupedWords?sections[p].split(/[\s，,、]+/).filter(Boolean):(window.ChineseLayout?.tokens(sections[p])||[...sections[p]].filter(c=>!/[\s]/.test(c)));
        for(const unit of units){
          if(unit==='□'){const h=num(s.khgd,size);ensure(h);y+=h;continue;}
          const c=groupedWords?[...unit][0]:unit;
          const strokes=cache.get(c)?.strokes.length||0;
          const unitChars=[...unit];
          if(id==='ciyusz'){
            const translation=unitChars.map(c=>s.charData?.[c]?.translation||'').join('');
            if(translation){
              const fs=4.2,span=unitChars.length*size;
              const full=s.yiwenwidth==='zh'||[...translation].length*fs>span;
              ensure(6+size);
              out+=text(translation,gridLeft+(full?0:span/2),y+4.5,Math.min(fs,bw/[...translation].length),sample,full?'start':'middle');
              y+=6;
            }
          }
          const makeCells=(r)=>Array.from({length:n},(_,i)=>{
            const wordLimit=groupedWords&&s.mzcgsl!==undefined?unitChars.length*(num(s.mzcgsl,1,0,100)+(s.showyc===false?0:1)):Infinity;
            const isBlank=i>=n-num(s.mhlk,0)||s.interval==='alternate'&&i%2===1||i>=wordLimit;
            const char=groupedWords?unitChars[i%unitChars.length]:unit;
            let omit=null;
            if(id==='bihuabuqi'&&i>0){const count=Math.round(num(s.qbsl,1,1,Math.max(1,strokes)));omit=Array.from({length:count},(_,k)=>(strokes-1-k+(s.sjqbh==='on'?i:0)+strokes)%strokes);if(['bs','pp'].includes(s.sjqbh)){const radical=window.CharacterData?.radicalStrokes(c)||[];omit=s.sjqbh==='bs'?radical:Array.from({length:strokes},(_,k)=>k).filter(k=>!radical.includes(k));}}
            const patternCode=s.cellPattern?.[i%s.cellPattern.length];
            return {char,color:patternCode==='l'?sample:omit&&s.qbys?s.qbys:r===0&&s.showyc!==false&&i<(groupedWords?unitChars.length:1)?sample:trace,blank:isBlank||patternCode==='i',pattern:id==='kbxl',omit};
          });
          if(id==='dyzszt'||id==='dgszt'||id==='dzqhxl'){
            const hh=size*3;ensure(hh+gap);const x=m[3],big=size*2;
            out+=grid(x,y,big,big,s.t,s);out+=glyph(c,x,y,big,big,sample,s);
            out+=text(`${py(c)}  ${strokes}画`,x+big+1,y+4,3.5,sample);
            for(let r=0;r<2;r++)for(let i=2;i<n;i++){out+=grid(x+i*size,y+size+r*size,size,size,s.t,s);out+=glyph(c,x+i*size,y+size+r*size,size,size,trace,s);}
            out+=text('部首：____',x+1,y+big+4,3,gc);y+=hh+gap;blankRows(kh);continue;
          }
          if(isLesson)meta(c);
          if(isStroke&&strokes&&s.bstype!=='none'){
            const a=s.bstype==='only'?[]:[{char:c,color:sample}];
            for(let k=1;k<=strokes;k++)a.push({char:c,color:trace,progress:k,last:true});
            while(a.length%n)a.push({char:c,color:trace});
            for(let i=0;i<a.length;i+=n)row(a.slice(i,i+n),{py:pinyin});
            for(let r=0;r<num(s.bshsl,0,0,10);r++){const a2=Array.from({length:n},(_,i)=>({char:c,color:trace,progress:Math.min(strokes,i+1),last:true}));row(a2);}
          }else{
            row(makeCells(0),{py:pinyin||['kpyxz','kpyxzzc','pyzdyszlx'].includes(id)});
          }
          const tracingRows=id==='bihuabuqi'?num(s.qbmh,mh,0,30):s.mhpb?Math.max(0,mh-Math.max(0,Math.ceil((strokes+1)/n)-1)):mh;
          for(let r=0;r<tracingRows;r++)row(makeCells(1),{py:s.pytype==='every'});
          if(s.dzgezi?.trim()){const [label,nc,nr]=s.dzgezi.split('-');for(let r=0;r<num(nr,1,1,30);r++){ensure(size);out+=text(label,m[3],y+size*.7,size*.5,sample);for(let c=num(nc,2,1,n);c<n;c++)out+=grid(m[3]+c*size,y,size,size,s.t,s);y+=size;}}
          blankRows(kh);y+=gap;
        }
      }
    }
    if(!isEnglish&&s.tcwy&&!['fmmb','pinyin','pyzmss','wzlz','wenzhxg'].includes(id)){while(y+size<=contentBottom){row([]);y+=gap;}}
    finish();
    }
    const sheets=[];
    for(let i=0;i<logical.length;i+=cx*cy){
      let body='';
      if(s.background)body+=`<image href="${esc(s.background)}" width="${paperW}" height="${paperH}" preserveAspectRatio="none"/>`;
      const colWidth=(styled||plan)&&cx>1?cw-2*num(s.yzyns)/(cx-1):cw;
      for(let j=0;j<cx*cy&&i+j<logical.length;j++)body+=`<g transform="translate(${bleed[3]+j%cx*colWidth+((styled||plan)&&cx>1?num(s.yzyns):0)},${bleed[0]+Math.floor(j/cx)*ch})">${logical[i+j]}</g>`;
      for(const e of s.overlays||[])if(!e.page||Number(e.page)===sheets.length+1)body+=overlay(e,s,W,H);
      sheets.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${paperW} ${paperH}" width="${paperW}mm" height="${paperH}mm" class="sheet" role="img" aria-label="${esc(t.title)} 第${sheets.length+1}页"><defs><style>@font-face{font-family:LocalKai;src:url('font/文鼎ＰＬ简中楷.woff')}@font-face{font-family:LocalPinyin;src:url('font/HwyPinyin.woff')}${styled&&window.LocalFonts?.css?window.LocalFonts.css:''}.overlay{cursor:move}.overlay-hit{pointer-events:all}</style></defs><rect width="${paperW}" height="${paperH}" fill="white"/>${body}</svg>`);
    }
    return {sheets,width:paperW,height:paperH,missing:[...absent],logicalPages:logical.length};
  }
  window.Worksheet={render,loadChars,esc,num,cache,qrSvg};
})();
