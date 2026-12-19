/* Independent four-line layout. Measurements are in millimetres. */
(function(){
  'use strict';
  const PX=25.4/96, esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const number=(v,d=0,min=0,max=10000)=>Math.min(max,Math.max(min,Number.isFinite(parseFloat(v))?parseFloat(v):d));
  function splitDescription(value){const i=value.search(/[\u3400-\u9fff　（《〖【『「〈]/);return i<0?{en:value,cn:''}:{en:value.slice(0,i),cn:value.slice(i).replace(/^　/,'')};}
  function line(d,color,width,dash='',round=false){return width<=0?'':`<path d="${d}" fill="none" stroke="${esc(color)}" stroke-width="${width}" ${dash?`stroke-dasharray="${dash}"`:''} ${round?'stroke-linecap="round"':''}/>`;}
  function geometry(s){
    const height=number(s.gsize,12,3,100),[outer,inner]=String(s.xtcx||'2-0.5').split('-').map(x=>number(x,.5,0,20)*PX);
    const offset=String(s.wzsxpy||'0').replace('，',',').split(',');
    const size=window.LocalFonts.size(s,height),inset=number(offset[1],10,0,100)*PX;
    return {height,outer:outer??2*PX,inner:inner??PX,size,inset,offset:number(offset[0],0,-100,100)*PX,rowHeight:height+2*(outer??2*PX)};
  }
  function ruling(x,y,w,s,g,highlight=false){
    const opacity=number(s.bjtmd,100,0,100)/100,fill=highlight&&s.lizifill?s.lizifill:s.gezifill||'white';
    let out=`<g class="english-ruling" data-height="${g.height}" data-style="${esc(s.fgxxx)}"><rect x="${x}" y="${y}" width="${w}" height="${g.rowHeight}" fill="${esc(fill)}" fill-opacity="${opacity}"/>`;
    const color=s.gc||'#13b061',baseline=s.jxcolor||'#ff3d00',second=s.excolor||color;
    out+=line(`M${x},${y+g.outer/2}h${w} M${x},${y+g.height-g.outer/2}h${w}`,color,g.outer);
    const type=s.fgxxx||'solid';
    if(type!=='0'){
      const upperDash=['on','dashed','dashedsolid'].includes(type)?`${3*PX} ${2*PX}`:['dotted','dottedsolid'].includes(type)?`0 ${2*PX}`:'';
      const lowerDash=['on','dashed','dotted'].includes(type)?upperDash:'';
      out+=line(`M${x},${y+g.height/3}h${w}`,second,g.inner,upperDash,type.startsWith('dotted'));
      out+=line(`M${x},${y+g.height*2/3}h${w}`,baseline,g.inner,lowerDash,type.startsWith('dotted'));
    }
    if(s.dwxys){
      const [c,angle,dash,thickness,space]=String(s.dwxys).split(',');
      const step=number(space,number(s.zckd,100)/10,1,500),delta=g.rowHeight/2*Math.sin(number(angle,0,-75,75)*Math.PI/180);
      for(let xx=step;xx<w;xx+=step)out+=line(`M${x+xx+delta},${y}L${x+xx-delta},${y+g.rowHeight}`,c||'#bbb',number(thickness,.5,.1,10)*PX,number(dash,2,0,50)?String(number(dash,2)*PX):'');
    }
    return out+'</g>';
  }
  function description(value,x,y,w,s,g){
    if(!value)return '';
    const fs=number(s.hzfsize,18,6,80)*PX;
    return `<text class="english-translation" x="${x+g.inset}" y="${y+fs*.85+2*PX}" font-family="LocalKai,Songti SC,serif" font-size="${fs}" fill="${esc(s.cncolor||'#222')}">${esc(value)}</text>`;
  }
  function wrap(value,max,size,s){
    const lines=[];let current='';
    for(const word of value.split(/(\s+)/)){
      if(window.LocalFonts.measure(current+word,size,s)<=max){current+=word;continue;}
      if(current.trim()){lines.push(current.trimEnd());current='';}
      if(window.LocalFonts.measure(word,size,s)<=max)current=word.trimStart();
      else for(const char of word){if(current&&window.LocalFonts.measure(current+char,size,s)>max){lines.push(current);current='';}current+=char;}
    }
    if(current||!lines.length)lines.push(current.trimEnd());return lines;
  }
  function createRow(items,cn,s,g,width,options={}){
    const descHeight=cn&&!s.smwznoheight?number(s.hzfsize,18,6,80)*PX+4*PX:0;
    return {height:g.rowHeight+descHeight,draw(x,y){
      const above=cn&&s.smwzwz==='sf',gy=y+(above?descHeight:0);
      let out=ruling(x,gy,width,s,g,options.highlight);
      if(cn)out+=description(cn,x,above?y:gy+g.rowHeight,width,s,g);
      for(const item of items)if(item.kind!=='i')out+=window.LocalFonts.draw(item.en,x+item.x,gy+g.height*2/3+g.offset,g.size,item.kind==='l'?(s.ybzc||'#000'):(s.tc||'#ccc'),s);
      return out;
    }};
  }
  async function build(s,t,width){
    await window.LocalFonts.prepare(s);
    const g=geometry(s),blocks=[],outerGap=String(s.gzhjj||'88').split('-'),gap=number(outerGap[0],88,0,3000)/10,innerGap=number(outerGap[1],0,0,3000)/10;
    const colGap=number(s.cgjj,10,0,200),max=width-2*g.inset,fixed=number(s.zckd,0,0,10000)/10;
    const mode=String(s.mkgz||'l-l').split('-'),mh=Math.round(number(s.mh,1,0,100)),empty=Math.round(number(s.kh,0,0,100));
    const push=(row,group,gapValue=gap)=>{row.gap=gapValue;group.push(row);};
    function repetition(en,cn,count,pattern,maxRows,group,highlight=false){
      const measured=window.LocalFonts.measure(en,g.size,s),slot=Math.max(measured,fixed),available=Math.max(1,max);
      let current=[],x=g.inset,rowNo=0;
      const flush=()=>{if(current.length||!rowNo){push(createRow(current,cn,s,g,width,{highlight}),group,innerGap||gap);cn='';rowNo++;current=[];x=g.inset;}};
      for(let i=0;i<count;i++){
        if(current.length&&x+measured>width-g.inset+.01){flush();if(rowNo>=maxRows)break;}
        const kind=pattern[i]||(i===0?'l':'j'),center=s.dwxys&&fixed?Math.max(0,(slot-measured)/2):0;
        current.push({en,x:x+center,kind});x+=slot+colGap;
      }
      if(current.length||!count)flush();
    }
    if(s.layout && !['word','examples','split'].includes(s.layout)){
      const mode=s.layout, ink=s.ybzc||'#111', pen=s.tc||'#ccc', color=s.gc||'#333';
      const cols=Math.round(number(s.yhjgz,1,1,8)),space=Math.min(width/(2*cols),number(s.zkljj,40)/10);
      const label=(v,x,y,w,fill=ink,fs=4)=>'<text x="'+x+'" y="'+y+'" fill="'+esc(fill)+'" font-family="LocalKai, serif" font-size="'+Math.min(fs,w/Math.max(1,[...v].length))+'">'+esc(v)+'</text>';
      function write(v,x,y,w,fill){
        const scale=Math.min(1,w/Math.max(1,window.LocalFonts.measure(v,g.size,s)));
        return window.LocalFonts.draw(v,x,y+g.height*2/3+g.offset,g.size*scale,fill,s);
      }
      let pending=[],full=false;
      function flush(){
        if(!pending.length)return;
        const items=pending; pending=[];
        const correction=mode==='correct'&&!full, usable=width*(correction?.83:1),count=full?1:cols,slot=(usable-space*(count-1))/count;
        const h=g.rowHeight,extra=['translate','meaning','repeat','parts'].includes(mode)?7:mode==='bilingual'?h+8:0;
        const repeats=1+empty+Math.max(0,mh-1);
        for(let r=0;r<repeats;r++)blocks.push({height:h+(r?0:extra),gap,draw(x,y){
          let out='';
          if(correction)out+=line('M'+(x+usable+1)+','+y+'v'+(h+gap),color,.2)+label('订正',x+usable+3,y+4,width-usable-4,color,3);
          items.forEach((item,i)=>{
            const xx=x+i*(slot+space),p=item.split('|'),part=splitDescription(p[0]),en=part.en==='_'?'':part.en,cn=part.cn||p[1]||'';
            const left=slot*.38, yy=y+(mode==='translate'&&!r?extra:0),show=r===0||r<mh;
            if(mode==='plain'||mode==='guide'){
              out+=line('M'+xx+','+(y+g.height*2/3)+'h'+slot,color,.22);
              if(mode==='guide')out+=line('M'+xx+','+(y+g.height/3)+'h'+slot,color,.12,'1 1');
              if(show)out+=write(en,xx+1,y,slot-2,r?pen:ink);return;
            }
            if(mode==='bilingual'){
              const chars=[...cn],n=Math.floor(slot/g.height);
              if(!r)out+=label(en+'   '+window.pinyinPro.pinyin(cn),xx,y+5,slot,ink,4);
              for(let k=0;k<n;k++){
                const px=xx+k*g.height,py=y+(r?0:7);
                out+=line('M'+px+','+py+'h'+g.height+'v'+g.height+'h-'+g.height+'Z',color,.18);
                if(show&&chars.length)out+=label(chars[k%chars.length],px+1,py+g.height*.82,g.height-2,k<chars.length?ink:pen,g.height*.8);
              }
              if(!r){let at=xx;for(const c of chars){const strokes=window.Worksheet.cache.get(c)?.strokes||[],size=Math.min(g.height,slot/Math.max(1,chars.length*strokes.length));for(let j=0;j<strokes.length;j++){out+='<g transform="translate('+at+','+(y+7+h+size*.88)+') scale('+size/1024+','+(-size/1024)+')">'+strokes.slice(0,j+1).map(d=>'<path fill="'+esc(ink)+'" d="'+d+'"/>').join('')+'</g>';at+=size;}}}return;
            }
            if(mode==='side'){if(!r)out+=label(cn||en,xx,yy+h*.6,left-1);out+=ruling(xx+left,yy,slot-left,s,g);return;}
            if(mode==='answer'){out+=ruling(xx,yy,slot*.59,s,g)+line('M'+(xx+slot*.63)+','+(yy+g.height)+'h'+slot*.37,color,.2);if(!r)out+=write(en,xx+1,yy,slot*.59-2,ink);return;}
            out+=ruling(xx,yy,slot,s,g);
            if(!show)return;
            if(mode==='translate'){if(!r)out+=label(cn||en,xx+1,y+5,slot-2);return;}
            if(mode==='dictation'||mode==='correct'){if(cn)out+=label(cn,xx+1,y+h*.6,slot-2);return;}
            if(mode==='meaning'){out+=write(en,xx+1,y,slot-2,ink)+line('M'+xx+','+(y+h+6)+'h'+slot,color,.15);return;}
            const copies=Math.round(number(s.mzcs,3,1,40)),dx=slot/copies;
            for(let j=0;j<copies;j++){
              if(mode==='letters'&&cols===1&&j)out+=line('M'+(xx+j*dx)+','+y+'v'+g.height,color,.1,'.7 .7');
              if(mode==='letters'&&cols===1&&j>1&&j!==Math.floor(copies/2))continue;
              out+=write(en,xx+j*dx+1,y,Math.max(1,dx-2),j||r?pen:ink);
            }
            if(!r&&mode==='repeat')out+=label(cn,xx+1,y+h+4,slot-2);
            if(!r&&mode==='parts'){const parts=p.length>1?p.slice(1):[cn];parts.forEach((v,k)=>{const w=slot/parts.length;out+=label(v,xx+k*w+1,y+h+4,w-2,['#be3825',ink,'#246eba'][k%3]);});}
          });return out;
        }});
      }
      for(const section of String(s.words||'').split('@@').entries()){
        if(section[0])blocks.push({break:true});full=false;
        for(const raw of section[1].split('\n')){
          const v=raw.trim();if(!v)continue;
          if(v.startsWith('#')){flush();full=/句子|例句/.test(v);blocks.push({height:7,gap:2,draw:(x,y)=>label(v.slice(1),x,y+5,width,color,4.5)});continue;}
          if(v.startsWith('□')){flush();blocks.push({height:number(v.slice(1),10),gap:0,draw:()=>''});continue;}
          const lines=['plain','guide'].includes(mode)?wrap(v,max,g.size,s):[v];
          for(const word of lines){pending.push(word);if(pending.length===(full?1:cols))flush();}
        }flush();
      }
      return {blocks,geometry:g,blank:()=>createRow([], '',s,g,width),gap};
    }
    function splitWord(raw,x,y){
      let pieces=raw.split('/');if(pieces.length===1)pieces=[...raw];
      let out='';pieces.forEach((part,i)=>{out+=window.LocalFonts.draw(part,x,y,g.size,i%2?'#1478dc':'#ec325c',s);x+=window.LocalFonts.measure(part,g.size,s);});return out;
    }
    const sections=String(s.words||'').split('@@');
    for(let section=0;section<sections.length;section++){
      if(section)blocks.push({break:true});
      const inputs=t.id==='endzm'?[...sections[section].replace(/\s/g,'')]:sections[section].split('\n');
      if(t.id==='endldc'){
        const cols=Math.round(number(s.yhjgz,4,1,30)),space=number(s.zkljj,20,0,500)/10,slot=Math.max(1,(width-space*(cols-1))/cols);
        let pending=[];
        const flush=()=>{if(!pending.length)return;const rows=pending.map(raw=>{const p=splitDescription(raw);return createRow([{en:p.en,x:g.inset,kind:'l'}],p.cn,s,g,slot);});const height=Math.max(...rows.map(r=>r.height));blocks.push({height,gap,draw(x,y){let out='';for(let j=0;j<cols;j++)out+=(rows[j]||createRow([],'',s,g,slot)).draw(x+j*(slot+space),y);return out;}});pending=[];};
        for(const raw of inputs){const input=raw.trim();if(input.startsWith('□')){flush();blocks.push({height:number(input.slice(1).split(/[，,]/)[0],g.rowHeight,0,1000),gap:0,draw:()=>''});}else if(input){pending.push(input);if(pending.length===cols)flush();}}
        flush();continue;
      }
      for(const raw of inputs){
        const input=raw.trim();
        if(input.startsWith('□')){blocks.push({height:number(input.slice(1).split(/[，,]/)[0],number(s.khgd,g.rowHeight),0,1000),draw:()=>'',gap:0});continue;}
        if(!input){if(raw===''&&sections[section].includes('\n'))blocks.push({...createRow([], '',s,g,width),gap});continue;}
        const group=[];
        if(t.id==='endzm'){
          const cols=Math.round(number(s.n,12,1,50)),cell=width/cols,gg={...g,height:cell,rowHeight:cell,size:window.LocalFonts.size(s,cell)};
          const rows=Math.max(1,mh+1)+empty;
          for(let r=0;r<rows;r++)group.push({height:cell,gap:r===rows-1?gap:0,draw(x,y){let out=ruling(x,y,width,s,gg);for(let i=0;i<=cols;i++)out+=line(`M${x+i*cell},${y}v${cell}`,s.gc||'#13b061',.15);for(let i=0;i<cols;i++){if(r>mh||i>0&&i%2===1&&s.cellPattern==='alternate')continue;const kind=r===0&&i===0?'l':'j';out+=window.LocalFonts.draw(input,x+i*cell+(cell-window.LocalFonts.measure(input,gg.size,s))/2,y+cell*2/3+g.offset,gg.size,kind==='l'?s.ybzc:s.tc,s);}return out;}});
        }else if(t.id==='enarc'){
          const part=splitDescription(input),lines=wrap(part.en,max,g.size,s);
          for(let i=0;i<lines.length;i++){
            const sample=s.ycybz?1:0,total=sample+Math.max(1,mh);
            for(let r=0;r<total;r++)push(createRow([{en:lines[i],x:g.inset,kind:r===0&&sample?'l':'j'}],i===0&&r===0?part.cn:'',s,g,width),group);
          }
        }else if(t.id==='danci'){
          const parts=input.split('|');let word=splitDescription(parts[0]),phonetic='',translation=word.cn,example='';
          if(s.layout==='split')word.en=word.en.replaceAll('/','');if(parts.length>=3){phonetic=parts[1];translation=parts[2];example=parts[3]||'';if(parts[4])example+=parts[4];}
          const leftSpec=String(s.zckd||'350自动-自动').split('-')[0],left=Math.min(width*.6,Math.max(number(leftSpec,350)/10,window.LocalFonts.measure(word.en,g.size,s)+2*g.inset)),space=number(s.ljj,8)*PX,right=Math.max(10,width-left-space);
          const rows=Math.max(1,mh),height=rows*g.rowHeight+(rows-1)*innerGap;
          group.push({height:Math.max(height,g.rowHeight+11),gap,draw(x,y){
            let out=ruling(x,y,left,s,g,true)+(s.layout==='split'?splitWord(parts[0],x+g.inset,y+g.height*2/3+g.offset):window.LocalFonts.draw(word.en,x+g.inset,y+g.height*2/3+g.offset,g.size,s.ybzc||'#000',s));
            out+=description([phonetic,translation].filter(Boolean).join(' '),x,y+g.rowHeight,left,s,g);
            const tw=window.LocalFonts.measure(word.en,g.size,s),copies=Math.max(0,Math.round(number(s.mzcs,5,0,200))),step=tw+colGap;let ci=0;
            for(let r=0;r<rows;r++){
              const yy=y+r*(g.rowHeight+innerGap);out+=ruling(x+left+space,yy,right,s,g);
              for(let xx=g.inset;ci<copies&&xx+tw<=right-g.inset+.01;xx+=Math.max(step,1),ci++)out+=window.LocalFonts.draw(word.en,x+left+space+xx,yy+g.height*2/3+g.offset,g.size,s.tc||'#ccc',s);
            }return out;
          }});
          if(example){const p=splitDescription(example);for(const en of wrap(p.en,max,g.size,s))push(createRow([{en,x:g.inset,kind:'l'}],p.cn,s,g,width),group);}
        }else{
          const parts=input.split('|'),word=splitDescription(parts[0]);
          const count=Math.round(number(s.mzcs,t.id==='endzm'?12:3,0,200));
          repetition(word.en,word.cn,count,mode[1]||mode[0]||'l',Math.max(1,mh),group);
          for(let j=1;j<parts.length;j++){
            const p=splitDescription(parts[j]);
            for(const en of wrap(p.en,max,g.size,s))push(createRow([{en,x:g.inset,kind:mode[0]?.[0]==='j'?'j':mode[0]?.[0]==='i'?'i':'l'}],p.cn,s,g,width),group);
          }
        }
        for(let k=0;k<empty;k++)push(createRow([], '',s,g,width),group);
        if(innerGap>0&&group.length>1){
          const height=group.reduce((a,b)=>a+b.height,0)+innerGap*(group.length-1);
          blocks.push({height,gap,children:group,draw(x,y){let out='';for(const row of group){out+=row.draw(x,y);y+=row.height+innerGap;}return out;}});
        }else blocks.push(...group);
      }
    }
    return {blocks,geometry:g,blank:()=>createRow([], '',s,g,width),gap};
  }
  window.EnglishLayout={build,geometry,ruling,splitDescription};
})();
