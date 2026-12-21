/* Font files are public learning resources also retained in the user's copybook project. */
(function(){
  'use strict';
  const entries=[['HengShuiTi1.woff','舒窈衡水体',2.2],['hwyHengShuiTi.woff','海无涯衡水体',2.2],['SegoeUIItalic.woff','衡水体',2.05],['xuminH.woff','xuminH手写体',2.4],['HengShuiTi.woff','意大利体',2.8],['Alibaba Sans.woff','阿里西文体',1.9],['nxbbt.woff','南翔棒棒体',2.8],['mgt.woff','木棍体',3.1]];
  const fonts=new Map(),pending=new Map();
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  function family(file){return entries.some(x=>x[0]===file)?'Copybook-'+file.replace(/[^a-z0-9]/gi,''):file;}
  const css=entries.map(([file])=>`@font-face{font-family:'${family(file)}';src:url('font/${encodeURIComponent(file)}') format('woff');font-display:block}`).join('');
  if(typeof document!=='undefined'){const el=document.createElement('style');el.textContent=css;document.head.append(el);}
  async function prepare(s){
    const key=s.sysfont||(s.fonttype||'HengShuiTi1.woff');
    if(fonts.has(key))return fonts.get(key);
    if(pending.has(key))return pending.get(key);
    let url=s.customFont?.name===key?s.customFont.data:key==='LessonKai'?'font/lesson-kai.woff':key==='LocalPinyin'?'font/HwyPinyin.woff':(key==='LocalKai'||key==='楷体')?'font/'+encodeURIComponent('文鼎ＰＬ简中楷.woff'):entries.some(x=>x[0]===key)?'font/'+encodeURIComponent(key):'';
    if(!url)return null;
    const promise=(async()=>{
      const r=await (window.SheetAssets?.asset||fetch)(url);
      if(!r.ok)throw Error('字体加载失败：'+key);
      const bytes=await r.arrayBuffer();
      let font;
      try{font=window.opentype.parse(bytes);}
      catch(error){if(s.customFont?.name!==key)throw error;font=null;}
      // The same WOFF can serve the layout engine and the browser without a second request.
      if(window.SheetAssets&&typeof FontFace!=='undefined'&&!s.customFont){
        const name=key==='LessonKai'||key==='楷体'?'LocalKai':family(key);
        try{
          const range=key==='LessonKai'?{unicodeRange:'U+0030-0039,U+753B'}:{};
          const face=await new FontFace(name,bytes,range).load();
          document.fonts.add(face);
        }catch{/* Keep the original CSS font source as a fallback. */}
      }
      fonts.set(key,font);
      return font;
    })();
    pending.set(key,promise);
    try{return await promise;}finally{pending.delete(key);}
  }
  function selected(s){return fonts.get(s.sysfont||s.fonttype||'HengShuiTi1.woff');}
  function size(s,height){const ratio=entries.find(x=>x[0]===s.fonttype)?.[2]||2.8;return height/3*ratio*(Number(s.fsize)||100)/100;}
  let canvas;
  // Some handwriting faces have no space glyph. Use the same advance for
  // line fitting and SVG output, without drawing the missing-glyph box.
  function runs(font,value,size,spacing,draw){
    const options={kerning:true,letterSpacing:spacing/size};
    const parts=/\s/.test(value)?value.split(/(\s+)/):[value];
    let width=0;
    for(const part of parts){
      if(!part)continue;
      if(/^\s/.test(part)){
        const blank=font.charToGlyphIndex(' ')?font.getAdvanceWidth(' ',size):size/3;
        width+=part.length*(blank+spacing);
      }else{
        if(draw)draw(part,width,options);
        width+=font.getAdvanceWidth(part,size,options);
      }
    }
    return width;
  }
  function measure(value,size,s){
    const font=selected(s),spacing=(parseFloat(s.lspacing)||0)*25.4/96;
    if(font)return runs(font,value,size,spacing);
    if(typeof document!=='undefined'){
      canvas ||= document.createElement('canvas');const c=canvas.getContext('2d');
      c.font=`${s.enfstyle?'italic ':''}${s.enfweight?'bold ':''}${size}px "${s.sysfont||family(s.fonttype)}"`;
      return c.measureText(value).width+Math.max(0,[...value].length-1)*spacing;
    }
    return [...value].length*size*.52+Math.max(0,[...value].length-1)*spacing;
  }
  function draw(value,x,baseline,size,color,s){
    const font=selected(s),spacing=(parseFloat(s.lspacing)||0)*25.4/96;
    let content;
    if(font&&s.measuredEnglish&&!s.sysfont&&!s.customFont&&entries.some(([key])=>key===s.fonttype)&&!['outline','dashed','kxz','kxxx'].includes(s.syxx)){
      // Let the browser use the original hinted typeface for print and preview.
      let runsText='';
      runs(font,value,size,spacing,(part,dx)=>{runsText+='<tspan x="'+(x+dx)+'">'+esc(part)+'</tspan>';});
      content='<text y="'+baseline+'" font-family="'+family(s.fonttype)+'" font-size="'+size+'" fill="'+esc(color)+'" letter-spacing="'+spacing+'" font-style="'+(s.enfstyle?'italic':'normal')+'" font-weight="'+(s.enfweight?'bold':'normal')+'">'+runsText+'</text>';
    }else if(font){
      let d='';runs(font,value,size,spacing,(part,dx,options)=>{d+=font.getPath(part,x+dx,baseline,size,options).toPathData(4)});
      const outline=['outline','dashed','kxz','kxxx'].includes(s.syxx);
      content=`<path d="${d}" fill="${outline?'none':esc(color)}" ${outline||s.enfweight?`stroke="${esc(color)}" stroke-width="${size*(outline?.012:.018)}" stroke-linejoin="round"`:''} ${['dashed','kxxx'].includes(s.syxx)?'stroke-dasharray=".5 .4"':''}/>`;
      if(s.enfstyle)content=`<g transform="translate(0 ${baseline}) skewX(-12) translate(0 ${-baseline})">${content}</g>`;
    }else content=`<text x="${x}" y="${baseline}" font-size="${size}" font-family="${esc(s.sysfont||family(s.fonttype))}" fill="${esc(color)}" letter-spacing="${spacing}" font-style="${s.enfstyle?'italic':'normal'}" font-weight="${s.enfweight?'bold':'normal'}">${esc(value)}</text>`;
    return `<g class="english-glyphs" data-font="${esc(s.sysfont||s.fonttype)}" data-text="${esc(value)}" aria-label="${esc(value)}">${content}</g>`;
  }
  // CSS baseline readings from the bundled fonts at 96 dpi. Snap to the
  // half-pixel baseline used by the reference browser for line-height: 1.
  function lineBaseline(s,pixels){
    if(s.sysfont)return null;
    const factor={'HengShuiTi1.woff':.805,'hwyHengShuiTi.woff':.805,'SegoeUIItalic.woff':.906,
      'xuminH.woff':.75,'HengShuiTi.woff':.69,'Alibaba Sans.woff':.91,'nxbbt.woff':.785,'mgt.woff':.73}[s.fonttype];
    return typeof factor==='number'?Math.round(pixels*factor*2)/2:null;
  }
  window.LocalFonts={lineBaseline,entries,family,css,prepare,measure,draw,size,fonts};
})();
