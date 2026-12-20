/* Distinct local layouts for character lessons, word exercises, cards, and tables. */
(function(){
  const aliases={'单人旁':'亻','两点水':'冫','三点水':'氵','女字旁':'女','宝盖头':'宀','秃宝盖':'冖','笔画提':'㇀','平捺':'㇏','戈钩':'㇂','横':'一','竖':'丨','撇':'丿','点':'丶'};
  function tokens(value){const a=[];let group='',inside=false;for(const c of String(value).replace(/（/g,'(').replace(/）/g,')')){if(c==='('){inside=true;group='';}else if(c===')'&&inside){a.push(aliases[group]||group);inside=false;}else if(inside)group+=c;else if(!/[\s,，、;；]/.test(c))a.push(c);}if(group&&inside)a.push(group);return a;}
  function build(s,t,e){
    if(String(s.words||'').includes('@@')){const pieces=String(s.words).split('@@'),all=[];for(let i=0;i<pieces.length;i++){const rows=build({...s,words:pieces[i]},t,e);if(rows===null)return null;if(i)all.push({break:true});all.push(...rows);}return all;}
    const {grid,glyph,text,path,cache,pinyin,qrSvg,number:N}=e,w=e.width,base=e.size,id=t.id;
    const info=c=>window.CharacterData?.info(c,s)||{},color=s.gc||'#13b061',ink=s.ybzc||'#000',trace=s.tc||'#ccc';
    const step=N(s.gzhjj,10)/10,blocks=[],small=N(s.fzwzsize,12,6,50)*25.4/96;
    const drawCell=(c,x,y,size,kind='j',py=false)=>{
      const ph=py?size*.34:0,hidePy=['py','pywz'].includes(s.hidenr)||s.charData?.[c]?.hidePy,hideChar=['wz','pywz'].includes(s.hidenr)||s.charData?.[c]?.hideChar;
      let out=py&&s.pyghideshow!==false?grid(x,y,size,ph,'pinyin',s):'';
      if(py&&c&&kind!=='i'&&!hidePy)out+=text(pinyin(c),x+size/2,y+ph*.76,ph*.65,kind==='l'?ink:trace,'middle','LocalPinyin');
      out+=grid(x,y+ph,size,size,s.t||'tzg',{...s,cellFill:kind==='l'?(s.sktfillcolor?.trim()||s.lizifill):''});
      if(c&&kind!=='i'&&!hideChar)out+=glyph(c,x,y+ph,size,size,kind==='l'?ink:trace,s);
      return out;
    };
    function tinyStrokes(c,x,y,maxWidth,maxHeight=3.5){const d=cache.get(c);if(!d)return '';const requested=Math.abs(N(s.bsfsize,0))*25.4/96,size=Math.min(maxHeight,requested||maxHeight,maxWidth/(d.strokes.length+1));return d.strokes.map((_,i)=>glyph(c,x+i*size,y,size,size,trace,{...s,syxx:'fill',fsize:100},i+1,true)).join('');}
    const characters=tokens(s.words);
    if(s.exam){
      const titles={拼音:'看拼音写汉字',组词:'读一读，组词',填表:'填写汉字信息',临写:'观察例字，描红并临写',诗句:'工整抄写诗句',方格:'在方格里抄写',横线:'在横线上抄写'};
      const columns=Math.max(1,Math.min(3,Math.floor(w/65))),cw=w/columns,h=e.pageHeight/2;
      const tasks=[];
      for(const line of String(s.words).split('\n').filter(v=>v.trim())){
        const [key,...rest]=line.split('|'),type=Object.hasOwn(titles,key)?key:'临写';
        const chars=[...(rest.length?rest.join('|'):line).replace(/\s/g,'')];
        const limit=({组词:6,填表:5,拼音:12,临写:12,横线:45})[type]||24;
        for(let j=0;j<chars.length;j+=limit)tasks.push({type,chars:chars.slice(j,j+limit)});
      }
      for(let off=0;off<tasks.length;off+=columns*2){
        if(off)blocks.push({break:true});
        blocks.push({height:e.pageHeight,gap:0,draw(x,y){
          let out='';
          tasks.slice(off,off+2*columns).forEach(({type,chars},i)=>{
            const left=x+Math.floor(i/2)*cw,top=y+(i%2)*h,xx=left+4,yy=top+13,width=cw-8,hh=h-17;
            const scale=Math.min(1,cw/70,h/80);
            out+=grid(left,top,cw,h,'fg',{...s,gzyj:0,fjtype:''})+text((off+i+1)+'．'+titles[type],xx,top+8*scale,4.5*scale,ink,'start','LocalKai');
            if(type==='填表'){
              const row=hh/(chars.length+1),unit=width/5;
              ['例字','拼音','部首','笔画','组词'].forEach((v,c)=>{
                for(let r=0;r<=chars.length;r++){
                  out+=grid(xx+c*unit,yy+r*row,unit,row,'fg',s);
                  if(!r||!c)out+=text(r?chars[r-1]:v,xx+(c+.5)*unit,yy+(r+.62)*row,Math.min(4*scale,row*.55),ink,'middle');
                }
              });
            }else if(type==='组词'){
              const row=hh/chars.length;
              chars.forEach((v,r)=>{out+=text(v+'（　　　　）（　　　　）',xx,yy+(r+.6)*row,Math.min(row*.64,width/14),ink);});
            }else if(type==='横线'){
              const fs=Math.min(5*scale,width/16);
              for(let r=0;r<3;r++){
                const dy=yy+(r*2+.7)*hh/6;
                out+=text(chars.slice(r*15,r*15+15).join(''),xx,dy,fs,ink)+path('M'+xx+','+(dy+hh/6)+'h'+width,color);
              }
            }else{
              const py=type==='拼音',copy=type==='临写',count=py||copy?6:8,rows=Math.ceil(chars.length/count);
              const size=Math.min(width/count,hh/(rows*(py?1.85:copy?3.4:2.4))),gap=hh/rows;
              chars.forEach((v,j)=>{
                const dx=xx+(j%count)*width/count+(width/count-size)/2,dy=yy+Math.floor(j/count)*gap;
                if(py)out+=text(pinyin(v),dx+size/2,dy+.34*size,.245*size,ink,'middle','LocalPinyin')+grid(dx,dy+size*.5,size,size,s.t,s);
                else{
                  const opt={...s,t:type==='方格'?'fg':s.t};
                  out+=glyph(v,dx,dy,size,size,ink,opt);
                  for(let r=1;r<=(copy?2:1);r++){
                    out+=grid(dx,dy+size*r,size,size,opt.t,opt);
                    if(copy&&r===1)out+=glyph(v,dx,dy+size*r,size,size,trace,opt);
                  }
                }
              });
            }
          });
          return out;
        }});
      }
      return blocks;
    }
    if(s.styleId==='47773'){
      const cols=Math.max(1,Math.floor(w/base)),cell=w/cols,blank=N(s.kh,1,0,10);
      for(const line of String(s.words).split('\n')){
        const chars=[...line.trim()];
        for(let pos=0;pos<chars.length;pos+=cols){
          blocks.push({height:cell*(1.34+blank),gap:step,draw(x,y){
            let out='';
            for(let j=0;j<cols;j++){
              const c=chars[pos+j]?.trim(),xx=x+cell*j;
              out+=drawCell(c,xx,y,cell,'l',s.pytype!=='none');
              for(let k=0;k<blank;k++)out+=drawCell('',xx,y+cell*(1.34+k),cell,'i');
            }return out;
          }});
        }
      }return blocks;
    }
    if(s.styleId==='24786'){
      const columns=w>150?2:1,cw=w/columns,lines=String(s.words).split('\n').filter(Boolean);
      for(let i=0;i<lines.length;i+=columns){
        const h=e.pageHeight;if(i)blocks.push({break:true});
        blocks.push({height:h,gap:0,draw(x,y){
          let out='';
          lines.slice(i,i+columns).forEach((line,k)=>{
            const parts=line.split('|'),[title,sample,note]=parts.length>1?parts:['例字',line,''];
            const xx=x+cw*k+3,width=cw-6,fs=Math.min(4,width/30),chars=[...sample],cell=Math.min(width/7,(h-30)/Math.max(1,chars.length));
            out+=text(title,xx,y+8,fs*1.45,ink)+text(note,xx,y+17,Math.min(fs,width/Math.max(1,[...note].length)),ink);
            chars.forEach((v,r)=>{
              const yy=y+23+cell*r;
              for(let j=0;j<7;j++)out+=drawCell(v,xx+j*cell,yy,cell,j===0?'l':j<3?'j':'i');
            });
          });return out;
        }});
      }return blocks;
    }
    if(id==='xingmingzdzt'){
      const counts=String(s.mzztjy).split('-').map(v=>Math.round(N(v,0,0,30)));
      if(counts.length===5){
        const names=String(s.words||'').trim().split(/[\s,，、]+/).filter(Boolean);
        const order=counts.flatMap((n,i)=>Array(n).fill(i));
        if(!order.length)throw Error('每种页数中至少一项需大于 0');
        if(names.length*order.length>300)throw Error('姓名练习请分批生成，每批最多 300 页');
        const dx=N(s.ljj,0,0,100)/10;
        const cols=Math.min(Math.floor((w+dx)/(base+dx)+.001),Math.round(N(s.n,11,1,50)));
        const inset=(w-cols*base-(cols-1)*dx)/2;
        const reps=Math.round(N(s.mh,2,1,30)),skip=Math.round(N(s.kh,0,0,30));
        const pitch=String(s.gzhjj).split('-'),inner=N(pitch[1],0,0,300)/10;
        const withPy=!!s.pytype?.trim()&&s.pytype!=='none';
        const pyHeight=N(String(s.gsize).split('-')[1],base*.5,1,base);
        for(const name of names)for(const kind of order){
          const chars=[...name];
          if(cols<chars.length)throw Error('请减小格子或增加每行格数，以容纳完整姓名');
          if(blocks.length)blocks.push({break:true});
          const individual=kind<=1,groups=kind===3,cycle=reps+skip;
          const space=Math.round(N(s.qmkhsl,1,0,10)),stride=chars.length+space;
          const copies=Math.floor((cols+space)/stride);
          const rows=[];
          let height=0;
          for(let r=0;r<150;r++){
            const first=kind===0?true:r%cycle===0,ph=withPy&&(s.pytype==='every'||first&&kind!==2||!r)?pyHeight:0;
            const gap=!r?0:(individual||groups)&&!first?inner:(pitch[0].includes('自动')?0:Math.max(0,step));
            if(height+gap+base+ph>e.pageHeight+.001)break;
            rows.push({r,ph,first,gap});height+=base+ph+gap;
          }
          if(!rows.length)throw Error('姓名格超出纸张，请调小格子或边距');
          if(groups)while(rows.length>cycle&&rows.length%cycle){const row=rows.pop();height-=base+row.ph+row.gap;}
          const extra=String(s.gzhjj).includes('自动')?(e.pageHeight-height)/(2+rows.filter(row=>row.r&&(!individual||row.first)).length):0;
          blocks.push({height:e.pageHeight,draw(x,y){
            let out='';y+=extra;
            for(const {r,ph,first,gap} of rows){
              y+=gap+(r&&(!individual||first)?extra:0);
              for(let i=0;i<cols;i++){
                const col=i%stride,xx=x+inset+i*(base+dx);
                const c=individual?chars[(kind===0?Math.floor(r*chars.length/rows.length):Math.floor(r/cycle))%chars.length]:col<chars.length&&i<copies*stride?chars[col]:'';
                const blank=kind===4||!c||((individual||groups)&&r%cycle>=reps);
                const sample=individual?first&&!i:(groups?first:!r)&&i<chars.length;
                const pen=sample?ink:trace;
                if(ph&&c){
                  out+=grid(xx,y,base,ph,'pinyin',s);
                  if(!blank)out+=text(pinyin(c),xx+base/2,y+ph*.76,ph*.65,pen,'middle','LocalPinyin');
                }
                if(groups&&!c)continue;
                out+=grid(xx,y+ph,base,base,s.t,s);
                if(blank)continue;
                const progress=individual&&first&&i>0&&i<=(cache.get(c)?.strokes.length||0);
                out+=progress?glyph(c,xx,y+ph,base,base,ink,s,i,true):glyph(c,xx,y+ph,base,base,pen,s);
              }
              y+=base+ph;
            }
            return out;
          }});
        }
        return blocks;
      }
      const [standard,whole]=String(s.mzztjy||'1-0').split('-').map(v=>Math.round(N(v,0,0,30)));
      if(!standard&&!whole)throw Error('每种页数至少有一项大于 0，如 1-1');
      const names=String(s.words||'').split(/\s+/).filter(Boolean);
      if(names.length*(standard+(whole||0))>300)throw Error('本次姓名练习超过 300 页，请分批生成');
      for(const name of names){
        const chars=[...name],py=!!s.pytype&&s.pytype!=='none',cell=Math.min(base,w/chars.length),cols=Math.floor(w/cell),rh=cell*(py?1.34:1),gap=Math.max(0,step);
        const rows=Math.max(1,Math.floor((e.pageHeight+gap)/(rh+gap)));
        for(let page=0;page<standard+(whole||0);page++){
          if(blocks.length)blocks.push({break:true});
          const single=page<standard?Math.min(rows-1,chars.length*(N(s.mh,1,1,20)+N(s.kh,0,0,20))):0;
          for(let r=0;r<rows;r++){
            const cycle=N(s.mh,1,1,20)+N(s.kh,0,0,20),individual=r<single,blank=individual?r%cycle>=N(s.mh,1,1,20):r>single&&r>=rows-N(s.qmkhsl,1,0,20);
            blocks.push({height:rh,gap:r===rows-1?0:gap,draw(x,y){
              let out='';for(let i=0;i<cols;i++){
                const c=individual?chars[Math.floor(r/cycle)]:chars[i%chars.length],xx=x+i*cell;
                const kind=blank||(!individual&&i>=cols-cols%chars.length)?'i':individual?(i===0?'l':'j'):(r===single&&i<chars.length?'l':'j');
                if(individual&&s.bstype==='gezi'&&r%cycle===0&&!blank&&i>0&&i<=cache.get(c)?.strokes.length)out+=drawCell(c,xx,y,cell,'i',py)+glyph(c,xx,y+rh-cell,cell,cell,ink,s,i,true);
                else if(s.styleId==='56007'&&kind==='j')out+=drawCell(c,xx,y,cell,'i',py)+glyph(c,xx,y+rh-cell,cell,cell,trace,s,Math.max(0,(cache.get(c)?.strokes.length||0)-Math.floor(i/chars.length)-r));
                else out+=drawCell(c,xx,y,cell,s.styleId==='31375'&&individual&&r%cycle>0&&!blank?'j':kind,py);
              }return out;
            }});
          }
        }
      }return blocks;
    }
    if(id==='diyszmb'&&s.styleId){
      const title=window.STYLES?.find(x=>x.id===s.styleId)?.title||'',cols=Math.round(N(s.yhjgz,1,1,5)),slot=w/cols;
      const doPy=s.pytype&&s.pytype!=='none',big=/加大|大格|图解/.test(title),meta=/偏旁|部首|结构/.test(title),writing=/要点|讲解|口诀|说明/.test(title),word=/组词|词语|成语/.test(title),sentence=/造句/.test(title);
      const cell=Math.min(base,slot/(big?4:3)),scale=big?2:1,ph=doPy?cell*.34:0,rows=Math.max(scale,N(s.mh,1,0,20)+N(s.kh,1,0,20)),extra=(meta?6:0)+(word?8:0)+(sentence?8:0)+(writing?8:0);
      const h=rows*cell+ph+extra+7;
      for(let k=0;k<characters.length;k+=cols){
        const group=characters.slice(k,k+cols);
        if(k&&/每字一页/.test(title))blocks.push({break:true});
        blocks.push({height:h,gap:s.autoheight?Math.max(2,step):step,draw(x,y){
          let out='';group.forEach((c,j)=>{
            const d=info(c),xx=x+j*slot,yy=y+7+ph,count=Math.floor(slot/cell);
            if(N(s.zkxh))out+=text(N(s.zkxh)+k+j,xx,y+4,3,ink);
            if(s.bstype!=='none')out+=tinyStrokes(c,xx+6,y,slot-7,6);
            if(doPy)out+=text(d.py||pinyin(c),xx+cell*scale/2,yy-1,ph*.72,ink,'middle','LocalPinyin');
            out+=drawCell(c,xx,yy,cell*scale,'l');
            for(let r=0;r<rows;r++)for(let i=r<scale?scale:0;i<count;i++)out+=drawCell(c,xx+i*cell,yy+r*cell,cell,r<N(s.mh,1)?'j':'i');
            let ty=yy+rows*cell;
            if(meta)out+=text('部首 '+d.radical+'    '+d.structure,xx,ty+=5,3.5,ink);
            if(word)out+=text('组词  '+(d.words||'（            ）（            ）'),xx,ty+=7,3.8,ink);
            if(sentence)out+=text('造句  '+(d.sentence||'____________________________'),xx,ty+=7,3.8,ink);
            if(writing)out+=text('书写要点  '+(d.note||'________________'),xx,ty+=7,3.5,ink);
          });return out;
        }});
      }return blocks;
    }
    const lessons=new Set(['zdyszlx','jdszt','pyzdyszlx','diyszmb','dyzszt','dgszt','diyszt','sxydszt','ppbsszt','bhlzlzt','bhlzydewm','szpyzcmx']);
    if(lessons.has(id)){
      const large=['dyzszt','dgszt','diyszt','sxydszt','bhlzlzt','bhlzydewm'].includes(id);
      const rows=Math.max(1,Math.round(N(s.mh,large?2:1,0,30))+Math.round(N(s.kh,1,0,30)));
      const leftCells=large?N(s.szgs,2,1,4):0,cell=Math.min(e.size,w/Math.max(3,leftCells+1)),left=leftCells*cell;
      let characterIndex=0;for(const c of characters){
        if(c==='□'){blocks.push({height:N(s.khgd,cell),gap:step,draw:()=>''});continue;}
        const firstPy=id==='bhlzlzt'&&s.pytype==='first',py=id==='pyzdyszlx'||id==='bhlzlzt'&&s.pytype==='every';
        const d=info(c),meta=5.5,rh=cell+(py?cell*.34:0),height=Math.max(large?cell*3:0,meta+rows*rh+(firstPy?cell*.34:0)),index=characterIndex++;
        blocks.push({height,gap:step,draw(x,y){
          let out='';const right=x+left,available=w-left;
          if(large){
            out+=grid(x,y,left,left,s.t,s)+glyph(c,x,y,left,left,ink,{...s,fsize:N(s.szdx,s.fsize||100)});
            out+=text('部首：'+(d.radical||'____'),x+1,y+left+3,small*.85,ink);
            out+=text(d.structure||'结构：____',x+1,y+left+6.5,small*.85,ink);
            if(d.note)out+=text(d.note,x+left+1,y+height-1,2.6,ink);
          }
          const title=[d.py||d.pinyin||pinyin(c),`${cache.get(c)?.strokes.length||d.strokes||'—'}画`];
          if(id==='bhlzlzt'&&s.pytype!==undefined&&s.pytype!=='single')title.shift();
          if(!large)title.unshift(c);
          if(s.xsxm?.includes('bs')&&d.radical)title.push(d.radical);if(s.xsxm?.includes('jg')&&d.structure)title.push(d.structure);
          out+=text(title.join('  '),right+1,y+3.7,3,ink);
          if(N(s.zkxh)>0)out+=text(N(s.zkxh)+index,x+w-1,y+3.7,3,ink,'end');
          const headerWidth=Math.min(available*.5,Math.max(15,title.join('').length*1.7));out+=tinyStrokes(c,right+headerWidth,y+.5,available-headerWidth);
          const columns=Math.max(1,Math.floor(available/cell));
          for(let r=0;r<rows;r++)for(let i=0;i<columns;i++){
            let kind=r>=Math.max(1,N(s.mh,1))?'i':'j';
            if(id==='diyszmb')kind=i===0?'l':'i';
            else if(!large&&r===0&&i===0)kind='l';
            if(s.interval==='alternate'&&i%2)kind='i';
            if(i>=columns-N(s.mhlk))kind='i';
            if(s.cellPattern)kind=s.cellPattern[i%s.cellPattern.length]||kind;
            out+=drawCell(c,right+i*cell,y+meta+r*rh+(firstPy&&r?cell*.34:0),cell,kind,py||firstPy&&r===0);
          }
          if(id==='bhlzydewm')out+=qrSvg((s.qrTemplate||'#字#').replaceAll('#字#',c),x+left-10,y+height-10,10);
          if(id==='sxydszt'&&!d.note)out+=text('书写要点：________________',right+1,y+height-1,2.7,ink);
          if(id==='szpyzcmx'){const count=N(s.zczgs,4,1,20),words=tokens(d.words||'');for(let i=0;i<count;i++)out+=drawCell(words[i],right+i*cell,y+height-cell,cell,words[i]?'j':'i',false);}
          return out;
        }});
      }
    }else if(id==='mryl'){
      const rows=Math.max(1,Math.floor(e.pageHeight/base)),cols=Math.max(1,Math.floor(w/base)),lines=String(s.words||'').split('\n'),pages=String(s.yzy||'1,1').split(',').map(Number).reduce((a,b)=>a*b,1)*N(s.yeshu,1,1,100);
      for(let p=0;p<pages;p++){if(p)blocks.push({break:true});for(let r=0;r<rows;r++){const cs=tokens(lines[p*rows+r]||'');blocks.push({height:base,gap:0,draw(x,y){let out='';for(let c=0;c<cols;c++)out+=drawCell(cs[c],x+c*base,y,base,cs[c]?'j':'i');return out;}});}}
    }else if(['dzqhxl','szcylx','ppbsllzt'].includes(id)){
      const count=Math.round(N(s.yhjgz||s.wzmhjz,2,1,6)),space=N(s.zkljj,20)/10,slot=(w-space*(count-1))/count,cell=slot/6,h=cell*3.7;
      for(let k=0;k<characters.length;k+=count){const group=characters.slice(k,k+count);blocks.push({height:h,gap:step,draw(x,y){let out='';for(let j=0;j<group.length;j++){
        const c=group[j],d=info(c),xx=x+j*(slot+space);
        out+=drawCell(id==='ppbsllzt'&&s.szxspp?d.radical||c:c,xx,y,cell*2,'l');out+=text(d.radical||'',xx+1,y+cell*2+3,3,ink);
        out+=text(d.py||d.pinyin||pinyin(c),xx+cell*2+1,y+3.5,3,ink);
        out+=tinyStrokes(c,xx+cell*2+1,y+4,slot-cell*2-2);
        for(let r=0;r<2;r++)for(let i=2;i<6;i++)out+=drawCell(c,xx+i*cell,y+cell+r*cell,cell,r===0?'j':'i');
        if(d.words)out+=text(d.words,xx+1,y+h-1,3,ink);else out+=text('组词：（        ）（        ）',xx+1,y+h-1,2.8,ink);
      }return out;}});}
    }else if(id==='kkt'){
      const specs=String(s.tablehead||'生字,9mm|拼音,15mm|部首,9mm|结构,15mm|组词,25mm|笔顺|笔画,9mm').split('|').filter(Boolean).slice(0,30).map(part=>{
        const [label,dim='']=part.split(/[,，]/),value=parseFloat(dim),unit=dim.match(/mm|px|pt|gz/)?.[0]||'mm';
        return {label:label.trim(),width:value>0?value*({mm:1,px:25.4/96,pt:25.4/72,gz:base}[unit]):0};
      });
      if(!specs.length)return [];
      const fixed=specs.reduce((a,c)=>a+c.width,0),flex=specs.filter(c=>!c.width).length;
      let widths=specs.map(c=>c.width||Math.max(3,(w-fixed)/Math.max(1,flex)));
      const sum=widths.reduce((a,b)=>a+b,0);if(sum>w)widths=widths.map(v=>v*w/sum);
      const strokeWidth=Math.max(.05,N(s.cborder,1)*25.4/96),fontSize=N(s.fzwzsize,16,6,50)*25.4/96;
      const splitLines=(value,width,size)=>{const lines=[];let line='',advance=0;for(const c of String(value??'')){const unit=/[\u2e80-\u9fff]/.test(c)?size:size*.55;if(c==='\n'||advance+unit>width-.4&&line){lines.push(line);line='';advance=0;}if(c!=='\n'){line+=c;advance+=unit;}}if(line||!lines.length)lines.push(line);return lines;};
      function tableRow(values,character,header=false){
        const cells=specs.map((spec,i)=>{const value=String(values[i]??''),showPy=!header&&((spec.label.includes('组词')&&['1','2'].includes(String(s.zucipinyin)))||(spec.label==='造句'&&['1','3'].includes(String(s.zucipinyin))))&&value;return {lines:splitLines(value,widths[i],fontSize),reading:showPy?pinyin(value):'',stroke:!header&&spec.label==='笔顺'&&character};});
        const height=Math.max(base,...cells.map(c=>c.lines.length*fontSize*1.15+(c.reading?fontSize*.75:0)+1));
        return {height,gap:0,draw(x,y){let out=`<g data-table-row="${header?'header':'body'}">`;for(let i=0;i<specs.length;i++){
          const c=cells[i],width=widths[i];
          if(header){const opacity=(N(s.bjtmd,100)%1)||0;out+=`<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}" fill-opacity="${opacity}"/>`;}
          out+=path(`M${x},${y}h${width}v${height}h${-width}Z`,color,strokeWidth);
          if(c.stroke)out+=tinyStrokes(character,x+.5,y+.5,width-1,height-1);
          else{let yy=y+(height-(c.lines.length*fontSize*1.15+(c.reading?fontSize*.75:0)))/2+fontSize*.9;if(c.reading){out+=text(c.reading,x+.2,yy-fontSize*.35,fontSize*.6,ink,'start','LocalPinyin');yy+=fontSize*.75;}for(const line of c.lines){out+=text(line,x+.2,yy,fontSize,ink,'start',specs[i].label==='拼音'?'LocalPinyin':s.sysfont||'LocalKai');yy+=fontSize*1.15;}}
          x+=width;
        }return out+'</g>';}};
      }
      const headers=specs.map(c=>c.label);let used=0;
      const addHeader=()=>{const row=tableRow(headers,'',true);blocks.push(row);used=row.height;};
      const pipe=String(s.words||'').includes('|'),groups=pipe?[String(s.words)]:String(s.words||'').split('\n').filter(line=>line.trim());
      for(const group of groups){addHeader();const rows=pipe?group.split('\n').filter(line=>line.trim()).map(line=>line.split('|')):tokens(group).map(c=>{
        const d=info(c),values=specs.map(spec=>{const head=spec.label;if(head==='生字')return c;if(head==='拼音')return d.py||d.pinyin||pinyin(c);if(head==='部首')return d.radical||'';if(head==='结构')return (d.structure||'').replace(/结构$/,'');if(head==='笔画'||head==='笔画数')return cache.get(c)?.strokes.length||d.strokes||'';if(head==='音序')return (d.py||d.pinyin||pinyin(c))[0]?.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()||'';if(head==='造句')return d.sentence||'';if(head.includes('组词')){const index=Number(head.match(/\d+/)?.[0]||0);return index?String(d.words||'').split(/[，,、\s]+/)[index-1]||'':d.words||'';}return '';});return {values,character:c};
      });
        for(const raw of rows){const row=tableRow(pipe?raw:raw.values,pipe?'':raw.character);if(used+row.height>e.pageHeight&&used>0){blocks.push({break:true});addHeader();}blocks.push(row);used+=row.height;}
        used+=step;blocks.push({height:step,gap:0,draw:()=>''});
      }
    }else if(id==='dyzzclx'){
      const cols=Math.round(N(s.wzmhjz,3,1,6)),slot=w/cols,h=30;
      for(let k=0;k<characters.length;k+=cols){const group=characters.slice(k,k+cols);blocks.push({height:h,gap:step,draw(x,y){let out='';for(let j=0;j<group.length;j++){
        const c=group[j],d=info(c),readings=(d.pinyin||pinyin(c)).split(/[、,]/).filter(Boolean);const xx=x+j*slot;out+=glyph(c,xx,y+3,10,15,ink,s);
        readings.slice(0,5).forEach((p,i)=>{out+=text(p,xx+12,y+4+i*5,3,ink,'start','LocalPinyin')+text('（     ）'.repeat(N(s.ygzjgc,2,1,8)),xx+26,y+4+i*5,3.5*N(s.khfsize,75,20,200)/100,ink);});
      }return out;}});}
    }else if(id==='zika'){
      const dims=String(s.myjl||'6-8').split(/[-,，]/),cols=Math.round(N(dims[0],6,1,20)),rows=Math.round(N(dims[1],8,1,40)),cell=w/cols,h=Math.min(cell*1.4,e.pageHeight/rows),pad=N(s.zkbj,1);
      for(let k=0;k<characters.length;k+=cols){const group=characters.slice(k,k+cols);blocks.push({height:h,gap:0,draw(x,y){let out='';for(let j=0;j<group.length;j++){
        const c=group[j],xx=x+j*cell;out+=grid(xx+pad,y+pad,cell-2*pad,h-2*pad,'fg',s)+glyph(c,xx+pad,y+pad,cell-2*pad,h*.75,s.tc||ink,s);
        if(N(s.dkzj)>0)out+=`<circle cx="${xx+cell/2}" cy="${y+h-pad-2}" r="${N(s.dkzj)/2}" fill="none" stroke="${color}" stroke-width=".2"/>`;
        if(s.zhuyinge==='1')out+=text(pinyin(c),xx+cell/2,y+h-3,3,ink,'middle','LocalPinyin');
      }return out;}});}
    }else if(['hpcylx','zczhtgxl','kpyxzzc'].includes(id)){
      const units=String(s.words||'').split(/[\s,，、;；]+/).filter(Boolean),py=Boolean(s.pygxs)||id==='kpyxzzc',height=base*(py?1.34:1),space=N(s.cgjj,0)*25.4/96;
      for(const word of units){
        const letters=tokens(word),length=Math.max(1,letters.length),unitWidth=length*base+2*space;
        const pattern=(s.showyc===false?'':'l')+'j'.repeat(N(s.mzcgsl,2,0,100))+'i'.repeat(N(s.kcgsl,3,0,100)),parts=pattern||'i';
        const per=Math.max(1,Math.floor(w/Math.max(1,unitWidth))),types=s.cigezuhe==='all'?['tg','fg','hx','kh']:(s.cigezuhe?.match(/tg|fg|hx|kh/g)||[]);
        for(let start=0;start<parts.length;start+=per){const row=parts.slice(start,start+per);blocks.push({height,gap:step,draw(x,y){let out='';const offset=s.justifyContent==='center'?(w-row.length*unitWidth)/2:s.justifyContent==='flex-end'?w-row.length*unitWidth:0,spread=s.justifyContent==='space-between'&&row.length>1?(w-row.length*unitWidth)/(row.length-1):0;x+=offset;for(let j=0;j<row.length;j++){
          const kind=row[j],type=types[(start+j)%types.length]||s.cgtype||'glg',xx=x+j*(unitWidth+spread)+space,pyh=py?base*.34:0;
          if(py){for(let i=0;i<length;i++){if(s.pyghideshow!==false)out+=grid(xx+i*base,y,base,pyh,'pinyin',s);if(s.hidenr!=='py'&&(kind!=='i'||id==='kpyxzzc'))out+=text(pinyin(letters[i]),xx+(i+.5)*base,y+pyh*.76,pyh*.64,kind==='l'?ink:trace,'middle','LocalPinyin');}}
          for(let i=0;i<length;i++){
            if(['glg','tg','fg'].includes(type))out+=grid(xx+i*base,y+pyh,base,base,type==='fg'?'fg':s.t,{...s,cellFill:kind==='l'?(s.sktfillcolor?.trim()||s.lizifill):''});
            if(kind!=='i'&&!(id==='kpyxzzc'&&s.hidenr==='wz'))out+=glyph(letters[i],xx+i*base,y+pyh,base,base,kind==='l'?ink:trace,s);
          }
          if(type==='xhx'||type==='hx')out+=path(`M${xx},${y+height-.6}h${length*base}`,color,.2);
          if(type==='kh')out+=text('（',xx-1,y+height*.8,base,ink)+text('）',xx+length*base-base*.5,y+height*.8,base,ink);
          if(['kh','hx','xhx'].includes(type)&&s.fzxlx?.trim()){const yy=N(s.fzxlx)===1?.5:.15;out+=path(`M${xx},${y+pyh+base*yy}h${length*base}`,color,.1,'.6 .6');if(s.fzxlx==='3')out+=path(`M${xx},${y+pyh+base*.85}h${length*base}`,color,.1,'.6 .6');}
        }return out;}});}
      }
    }else if(id==='kjztc'){
      const fs=N(s.hzfsize,26,12,50)*25.4/96,spacing=N(s.lspacing,2,-20,30)*25.4/96,pyh=s.pygxs?base*.34:0,height=Math.max(base+pyh,fs*1.5);
      const re=/【([^】]*)】|〔([^〕]*)〕|⟬([^⟭]*)⟭|「([^」]*)」|〖([^〗]*)〗|./gu;
      const segments=[];
      for(const line of String(s.words||'').split('\n')){let current=[],used=0;for(const match of line.matchAll(re)){
        let type='text',value=match[0];if(match[1]!==undefined){type='blank';value=match[1];}else if(match[2]!==undefined){type='py';value=match[2];}else if(match[3]!==undefined){type='pygrid';value=match[3];}else if(match[4]!==undefined){type='textpy';value=match[4];}else if(match[5]!==undefined){type='dot';value=match[5];}
        const length=[...value].length,width=type==='blank'||type==='pygrid'?length*base:Math.max(fs*.55,length*(fs+spacing));
        if(used+width>w&&current.length){segments.push(current);current=[];used=0;}current.push({type,value,width});used+=width;
      }if(current.length)segments.push(current);}
      for(const items of segments)blocks.push({height,gap:step,draw(x,y){let out='';for(const item of items){const {type,value,width}=item;
        if(type==='blank'){const letters=[...value];for(let i=0;i<letters.length;i++){
          if(s.cgtype==='kh')out+=text(i===0?'（':i===letters.length-1?'）':'',x+i*base,y+height*.8,base,ink);
          else if(s.cgtype==='xhx')out+=path(`M${x+i*base},${y+height-.5}h${base}`,color,.2);
          else out+=grid(x+i*base,y+pyh,base,base,s.t,s);
          if(s.pygxs)out+=text(pinyin(letters[i]),x+(i+.5)*base,y+pyh*.8,pyh*.6,ink,'middle','LocalPinyin');
        }}else if(type==='py'||type==='pygrid'){out+=text(pinyin(value),x+width/2,y+height*.65,fs*.6,ink,'middle','LocalPinyin');if(type==='pygrid')out+=grid(x,y,width,height*.8,'pinyin',s);}
        else if(type==='dot'){
          const chars=[...value],advance=width/chars.length;
          chars.forEach((c,i)=>{
            const reading=info(c).py??info(c).pinyin??'',multi=/[,，、]/.test(reading)&&reading.trim();
            const tint=multi&&/^#[0-9a-f]{6}$/i.test(s.dydzcolor)?s.dydzcolor:ink;
            const center=x+(i+.5)*advance;
            out+=text(c,center,y+height*.72,fs,tint,'middle',s.sysfont||'LocalKai');
            out+=`<circle cx="${center}" cy="${y+height*.9}" r=".6" fill="${window.Worksheet.esc(tint)}"/>`;
          });
        }else{out+=text(value,x,y+height*.72,fs,ink,'start',s.sysfont||'LocalKai');if(type==='textpy')out+=text(pinyin(value),x+width/2,y+fs*.4,fs*.4,ink,'middle','LocalPinyin');}
        x+=width;
      }return out;}});
    }else return null;
    if(s.dzgezi?.trim()&&blocks.length){
      const [label,rawCols,rawRows]=String(s.dzgezi).split('-'),nc=N(rawCols,2,1,30),nr=N(rawRows,1,1,20),h=nr*base;
      const original=blocks.splice(0);for(const block of original){blocks.push(block);if(block.break)continue;blocks.push({height:h,gap:step,draw(x,y){let out=text(label,x,y+base*.7,base*.5,ink);for(let r=0;r<nr;r++)for(let c=nc;c<Math.floor(w/base);c++)out+=grid(x+c*base,y+r*base,base,base,s.t,s);return out;}});}
    }
    return blocks;
  }
  window.ChineseLayout={build,tokens};
})();
