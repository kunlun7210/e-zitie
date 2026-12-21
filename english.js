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
    const inset=number(offset[1],10,0,100)*PX;
    const pixels=Math.round((parseFloat(s.gsize)<3?12:height)/PX),rowHeight=(pixels+2*outer/PX)*PX;
    const factor=window.LocalFonts.entries.find(x=>x[0]===s.fonttype)?.[2]||2.8;
    const fitted=Math.round(pixels/3*factor*100)/100*PX*number(s.fsize,100)/100;
    // Match the browser's line box before drawing an OpenType outline.
    const divisor=({'HengShuiTi1.woff':3.9,'hwyHengShuiTi.woff':3.9,'xuminH.woff':3.9,'SegoeUIItalic.woff':3.7,
      'Alibaba Sans.woff':4,'nxbbt.woff':2.8,'mgt.woff':2.3})[s.fonttype]||3.3;
    const top=Math.round(pixels/3*10)/10+outer/PX-Math.round(pixels/divisor*100)/100;
    const baseline=window.LocalFonts.lineBaseline(s,fitted/PX);
    const shift=baseline==null?0:(top+baseline)*PX-rowHeight*2/3;
    return {height:rowHeight,rowHeight,outer,inner:inner||PX,size:fitted,inset,offset:shift+number(offset[0],0,-100,100)*PX};
  }
  function dashLengths(value){
    const parts=(value||'').trim().split(/[ ,]+/);
    return parts.length<=8&&parts.every(n=>/^(?:\d+\.?\d*|\.\d+)$/.test(n))?parts.map(n=>number(n,0,0,500)*PX).join(' '):'';
  }
  function ruling(x,y,w,s,g,highlight=false){
    const rawOpacity=number(s.bjtmd,100,0,100.9),opacity=Math.floor(rawOpacity)/100;
    const guideOpacity=Math.round(rawOpacity%1*10)/10||1,fill=highlight&&s.lizifill?s.lizifill:s.gezifill||'white';
    let out=`<g class="english-ruling" data-height="${g.height}" data-style="${esc(s.fgxxx)}"><rect x="${x}" y="${y}" width="${w}" height="${g.rowHeight}" fill="${esc(fill)}" fill-opacity="${opacity}"/>`;
    const color=s.gc||'#13b061',baseline=s.jxcolor||'#ff3d00',second=s.excolor||color;
    const [,inside,edge='']=String(s.gsize).replaceAll('，',',').split('|');
    const third=Math.round(g.height/PX/3*100)/100*PX;
    out+=line(`M${x},${y+g.outer/2}h${w} M${x},${y+g.height-g.outer/2}h${w}`,color,g.outer,dashLengths(edge.replace(/^r/,'')),edge.startsWith('r'));
    const type=s.fgxxx||'solid';
    if(type!=='0'){
      const normalDash=['on','dashed','dashedsolid'].includes(type)?`${3*PX} ${2*PX}`:['dotted','dottedsolid'].includes(type)?`0 ${2*PX}`:'';
      const upperDash=normalDash&&(dashLengths(inside)||normalDash);
      const lowerDash=['on','dashed','dotted'].includes(type)?upperDash:'';
      if(upperDash&&guideOpacity!==1)out+='<g opacity="'+guideOpacity+'">';
      out+=line(`M${x},${y+third}h${w}`,second,g.inner,upperDash,type.startsWith('dotted'));
      if(upperDash&&!lowerDash&&guideOpacity!==1)out+='</g>';
      out+=line(`M${x},${y+third*2}h${w}`,baseline,g.inner,lowerDash,!!lowerDash&&type.startsWith('dotted'));
      if(lowerDash&&guideOpacity!==1)out+='</g>';
    }
    if(s.dwxys){
      const [c,angle,dash,thickness,space]=String(s.dwxys).split(',');
      const autoStep=(Math.round(number(s.zckd,100)/PX)/10+1)*PX;
      const step=Math.max(1,number(space,autoStep,1,500)),delta=g.rowHeight/2*Math.sin(number(angle,0,-75,75)*Math.PI/180);
      const white=c==='#ffffff',pad=white?-PX:g.outer,pattern=white?0:number(dash,2,0,50);
      const round=v=>Math.round(v/PX*10)/10*PX;
      for(let xx=step+PX;xx<=w-10*PX;xx+=step)out+=line(`M${x+round(xx+delta)},${y+pad}L${x+round(xx-delta)},${y+g.rowHeight-pad}`,c||'#bbb',number(thickness,.5,.1,10)*PX,pattern?String(pattern*PX):'');
    }
    return out+'</g>';
  }
  function description(value,x,y,w,s,g){
    if(!value)return '';
    const fs=number(s.hzfsize,18,6,80)*PX;
    const fit=Math.min(fs,(w-2*g.inset)/Math.max(1,Array.from(value).length));
    return `<text class="english-translation" x="${x+g.inset}" y="${y+fs*.85+2*PX}" font-family="${s.measuredEnglish?'PingFang SC,Microsoft YaHei,sans-serif':'LocalKai,Songti SC,serif'}" font-size="${Math.max(.1,fit)}" fill="${esc(s.cncolor||(s.measuredEnglish?'#000':'#222'))}">${esc(value)}</text>`;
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
  // Preserve paragraph indents, punctuation spacing and word boundaries.
  function articleLines(str,width,size,s){
    const indent=str.match(/^ */)[0].length;
    const rest=str.slice(indent).replace(/([,.;!?])( +)/g,(_,mark,spaces)=>mark+' '.repeat(2*spaces.length+1));
    return wrap(' '.repeat(2*indent)+rest.trimEnd(),width,size,s);
  }
  function createRow(items,cn,s,g,width,options={}){
    const descHeight=cn&&!s.smwznoheight?number(s.hzfsize,18,6,80)*PX+4*PX:0;
    return {height:g.rowHeight+descHeight,draw(x,y){
      const above=cn&&s.smwzwz==='sf',gy=y+(above?descHeight:0);
      let out=ruling(x,gy,width,s,g,options.highlight);
      if(cn)out+=description(cn,x,above?gy-(number(s.hzfsize,18)+4)*PX:gy+g.rowHeight,width,s,g);
      for(const item of items)if(item.kind!=='i')out+=window.LocalFonts.draw(item.en,x+item.x,gy+g.height*2/3+g.offset,g.size,item.kind==='l'?(s.ybzc||'#000'):(s.tc||'#ccc'),s);
      return out;
    }};
  }
  // Measured in the rendered editor at 96 CSS pixels per inch.
  function styledRows(s,t,width,g,spaceY,env){
    const {layout:mode,styleId:id}=s,F=window.LocalFonts,blocks=[],ink=s.ybzc,pen=s.tc;
    // The reference lays out tenths of a CSS pixel on a 1/64 px grid.
    const tenth=v=>Math.floor(Math.round(number(v,0,0,1000)/PX)*6.4)/64*PX;
    const gap=tenth(s.gzhjj),within=tenth(String(s.gzhjj).split('-')[1]);
    const sans='PingFang SC,Microsoft YaHei,Arial,sans-serif';
    const h=g.rowHeight,fs=number(s.hzfsize,18,6,80)*PX,desc=fs+4*PX;
    const cols=number(s.yhjgz,1,1,30)|0,space=number(s.zkljj,20,0,500)/10;
    const slot=(width-space*(cols-1))/cols,indent=g.inset;
    const copies=number(s.mzcs,3,0,200)|0,traceRows=number(s.mh,1,0,30)|0,empty=number(s.kh,0,0,20)|0;
    const colGap=Math.round(number(s.cgjj,10,0,100)/PX)*PX,P=(v)=>v*PX;
    if(mode==='plain'||mode==='guide')g={...g,offset:g.offset-P(.65)};
    if(id==='37989')g={...g,offset:g.offset+P(.3)};
    const label=(v,x,y,w,size=fs,color='#111',center=false,font=sans)=>{
      if(!v||w<=0)return '';
      const phonetic=font.startsWith('Times New Roman');
      const units=Array.from(v).reduce((sum,c)=>sum+(phonetic?(/[iɪlɹˈˌ:.ː/ ]/.test(c)?.28:.51):/[^\x00-\xff]/.test(c)?1:.57),0);
      const fit=Math.min(size,w/Math.max(1,units));
      return '<text xml:space="preserve" x="'+(x+(center?w/2:0))+'" y="'+y+'" text-anchor="'+(center?'middle':'start')+'" font-family="'+esc(font)+'" font-size="'+fit+'" fill="'+esc(color)+'">'+esc(v)+'</text>';
    };
    const measure=v=>F.measure(v,g.size,s);
    const write=(v,x,y,w,color=ink,center=false)=>{
      if(!v||w<=0)return '';
      const scale=Math.min(1,w/Math.max(.1,measure(v)));
      return F.draw(v,x+(center?Math.max(0,w-measure(v)*scale)/2:0),y+g.height*2/3+g.offset,g.size*scale,color,s);
    };
    const read=v=>{
      const [raw,...fields]=v.split('|'),p=splitDescription(raw);
      return {en:p.en.trim()==='_'?'':p.en.trim(),cn:(p.cn||(mode==='examples'?'':fields[0])||'').trim(),fields};
    };
    const row=(height,draw,after=gap)=>({height,draw,gap:after});
    function bundle(rows){
      if(!rows.length)return;
      const height=rows.reduce((n,r)=>n+r.height+r.gap,0)-rows.at(-1).gap;
      blocks.push({...row(height,(x,y)=>rows.map(r=>{const result=r.draw(x,y);y+=r.height+r.gap;return result;}).join('')),children:rows});
    }
    const blank=()=>mode==='translate'&&!s.smwznoheight?row(h+desc,(x,y)=>ruling(x,y+desc,width,s,g)):row(h,(x,y)=>ruling(x,y,width,s,g));

    if(width<6||spaceY<h||slot<4)throw Error('当前边距或列距过大，请减小边距、列数或格子大小。');
    function sectionTitle(v){
      const m=v.slice(1).match(/^(\d+(?:\.\d+)?)[,，]?(.*)$/),str=m?m[2]:v.slice(1);
      const titleMm=number(m?.[1],number(s.khgd,number(s.gsize,12)),0,1000);
      const height=P(Math.round(titleMm/PX*(mode==='phrases'?10:1))/(mode==='phrases'?10:1))+(v.startsWith('#')&&mode==='phrases'?P(6.8):0);
      const blue=mode==='phrases',size=Math.min(height,P(blue?18:id==='59975'?28:22));
      blocks.push(row(height,(x,y)=>{
        if(!blue&&/^[ -~]+$/.test(str)){
          const scale=Math.min(1,width/Math.max(.01,F.measure(str,size,s)));
          return F.draw(str,x+(width-F.measure(str,size*scale,s))/2,y+height*.81,size*scale,'#111',s);
        }
        return label(str,x,y+height*.85,width,size,blue?s.gc:'#111',false,'Arial,PingFang SC,sans-serif');
      }));
    }
    function vocabulary(v){
      const [raw,phonetic='',meaning='',...examples]=v.split('|').map(p=>p.trim());
      const first=splitDescription(raw),parts=mode==='split'||first.en.includes('+')?first.en.split(/[+/]/).filter(Boolean):[first.en];
      const word=parts.join(''),wordW=measure(word),translation=meaning||first.cn||(!phonetic.startsWith('/')?phonetic:'');
      const sound=meaning||phonetic.startsWith('/')?phonetic:'';
      const [spec,pitch]=String(s.zckd).split('-'),pad=P(number(String(s.wzsxpy).split(/[,，]/)[1],6,0,100)),between=P(number(s.ljj,8,0,100));
      const fixed=/^\d+(?:\.\d+)?$/.test(spec),minWidth=number(spec)?P(Math.round(number(spec)/10/PX)):P(130);
      const box=Math.min(width*.6,fixed?minWidth+2*pad:Math.max(minWidth,P(Math.ceil((wordW+2*pad)/PX))));
      const left=Math.max(P(1),box-P(1)),right=P(Math.round(width/PX)-box/PX-between/PX);
      if(right<2*pad)throw Error('练习区过窄，请调整字词宽度或列间距');
      const single=empty+traceRows<2,lines=Math.max(1,traceRows+empty),rh=lines*h+(lines-1)*within;
      const noteHeight=single?(s.smwznoheight?0:sound||translation?desc:P(4)):desc+P(22);
      const height=Math.max(rh,h+noteHeight);
      const group=[row(height,(x,y)=>{
        const rx=x+box+between-(single?P(.5):0);
        x+=single?P(.5):P(1);
        let out=ruling(x,y,left,s,g,true);
        if(!single)out+=line('M'+x+','+y+'h'+left+'v'+height+'h-'+left+'Z',s.gc,g.outer||.18);
        if(parts.length>1){
          const scale=Math.min(1,(left-pad*2)/Math.max(.1,wordW));
          let xx=x+(left-wordW*scale)/2;
          parts.forEach((v,i)=>{out+=F.draw(v,xx,y+h*2/3+g.offset,g.size*scale,[s.splitFirst||'#e73562',s.splitSecond||'#1c76cc'][i%2],s);xx+=scale*measure(v)});
        }else out+=write(word,x+pad,y,left-2*pad,ink,true);
        if(single){
          out+=label(sound,x+pad,y+h+fs,left-2*pad,fs,'#111',true,'Times New Roman,serif');
          out+=label(translation,rx+pad,y+h+fs,right-2*pad);
        }else{
          const remaining=height-h;
          out+=label(sound,x+1,y+h+remaining*(id==='59975'?.40:.39),left-2,P(18),s.phoneticColor||s.gc,true,'Times New Roman,serif');
          out+=label(translation,x+1,y+h+remaining*.85+P(id==='59975'?.75:0),left-2,fs,'#111',true);
        }
        const step=Math.max(wordW+colGap,P(Math.round(number(pitch,0)/10/PX)),.2);
        for(let r=0;r<lines;r++){
          let printed=0;
          const yy=y+r*(h+within);out+=ruling(rx,yy,right,s,g);
          if((r>=traceRows&&!single)||!word)continue;
          for(let delta=pad;printed<copies&&(delta===pad||delta+wordW<=right-pad+.01);delta+=step,printed++){
            out+=write(word,rx+delta,yy,right-delta-pad,pen);
          }
        }
        return out;
      },within)];
      for(let j=0;j<examples.length;j+=2){
        const pair=splitDescription(examples[j]),tr=examples[j+1]||pair.cn;
        const lines=wrap(pair.en,width-2*pad,g.size,s);
        lines.forEach((val,k)=>{
          const translation=k===lines.length-1?tr:'';
          group.push(row(h+(translation&&!s.smwznoheight?desc:0),(x,y)=>ruling(x,y,width,s,g)+write(val,x+pad,y,width-2*pad,pen)+label(translation,x+pad+P(4),y+h+fs,width-2*pad-P(4)),within));
        });
      }
      bundle(group);
    }
    function mixed(v){
      const p=read(v),values=v.split('|'),paired=values.length>1&&(!values[0]||/[\u3400-\u9fff]/.test(values[0]));
      const cn=paired?values[0]:p.cn,en=paired?values[1]:p.en;
      const chars=[...cn],unique=[...new Set(chars)],n=Math.max(chars.length,number(s.n,12,2,40)|0),cell=Math.min((width-2.15)/n,number(s.gsize,15)),offset=(width-cell*n)/2;
      const py=s.pytype!=='none'&&s.pytype!==' ',ph=py?cell/2:0,top=ph+cell;
      const eg=geometry({...s,gsize:12}),practiceRows=traceRows+empty;
      const extraPinyin=py&&(s.pytype==='every'||s.pytype==='first');
      const body=top+practiceRows*cell+(extraPinyin?ph*(s.pytype==='every'?practiceRows:1):0);
      const end=body+Math.max(0,gap-eg.rowHeight-1.4);
      blocks.push(row(end+eg.rowHeight,(x,y)=>{
        let out='';x+=offset;
        const han={...s,sysfont:'',fonttype:'LocalKai',fsize:number(s.fsize,100)*.91};
        y-=P(2.9);
        out+=line('M'+x+','+y+'h'+cell*n+'v'+top+'h-'+cell*n+'Z',s.gc,.18);
        const readings=cn&&py?window.pinyinPro.pinyin(cn).split(' '):[];
        chars.forEach((v,i)=>{
          const xx=x+i*cell;
          if(py)out+=env.grid(xx,y,cell,ph,'pinyin',s)+label(s.pyOverrides?.[v]||readings[i],xx,y+ph*.76,cell,ph*.65,ink,true,'LocalPinyin');
          out+=env.grid(xx,y+ph,cell,cell,s.t,s)+env.glyph(v,xx,y+ph,cell,cell,ink,han);
          const count=window.Worksheet.cache.get(v)?.strokes?.length;
          if(!count||n<=chars.length+1||chars.indexOf(v)!==i)return;
          const lineHeight=top/unique.length,b=Math.min(lineHeight*.85,(n-chars.length-1)*cell/count,6.4),yy=y+lineHeight*unique.indexOf(v);
          const info=window.CharacterData?.info(v,s)||{},show=s.xsxm??'bhs',meta=[];
          if(show.includes('bhs')&&s.showCount!==false)meta.push(count+'画');
          if(show.includes('bs')&&info.radical)meta.push(info.radical);
          if(show.includes('jg')&&info.structure)meta.push(info.structure.replace('结构',''));
          const metaHeight=lineHeight/Math.max(1,meta.length);
          meta.forEach((str,index)=>{out+=label(str,x+chars.length*cell,yy+metaHeight*(index+.5)+Math.min(1.15,metaHeight*.21),cell,Math.min(4.2,metaHeight*.8),ink,true,'LocalKai,serif');});
          if(!s.bsxs)return;
          for(let j=0;j<count;j++)out+=env.glyph(v,x+(chars.length+1)*cell+b*j,yy+(lineHeight-b)/2,b,b,ink,han,j+1,true);
        });
        let yy=y+top;
        const repeats=number(s.mzcgsl,1,0,40)|0;
        for(let r=0;r<practiceRows;r++){
          const withPy=extraPinyin&&(!r||s.pytype==='every');
          for(let i=0;i<n;i++){
            const xx=x+i*cell,j=i%Math.max(1,chars.length);
            const visible=r<traceRows&&i<chars.length*repeats&&i-j+chars.length<=n;
            if(withPy){
              out+=env.grid(xx,yy,cell,ph,'pinyin',s);
              if(visible)out+=label(s.pyOverrides?.[chars[j]]||readings[j],xx,yy+ph*.76,cell,ph*.65,pen,true,'LocalPinyin');
            }
            const gy=yy+(withPy?ph:0);
            out+=env.grid(xx,gy,cell,cell,s.t,s);
            if(visible)out+=env.glyph(chars[j],xx,gy,cell,cell,pen,han);
          }
          yy+=cell+(withPy?ph:0);
        }
        y+=P(2.9);
        out+='<g data-part="english-region">'+ruling(x,y+end,cell*n,s,eg);
        if(!en)return out+'</g>';
        const tw=F.measure(en,eg.size,s);
        for(let k=0;k<copies;k++){
          const dx=indent+k*(tw+colGap);if(k&&dx+tw>cell*n)break;
          out+=F.draw(en,x+dx,y+end+eg.height*2/3+eg.offset,eg.size*Math.min(1,(cell*n-indent)/Math.max(tw,.01)),k?pen:ink,s);
        }return out+'</g>';
      },1.4));
    }
    let noteContext;
    function wordRow(v){
      const {en,cn,fields}=read(v),isAlpha=mode==='letters',isParts=mode==='parts',above=s.smwzwz==='sf';
      const fixed=number(s.zckd,0)/10,center=!!(fixed&&s.dwxys),offset=center?0:indent,tw=measure(en);
      const trailing=mode==='examples'&&/^\S+\s+[\u3400-\u9fff]/.test(v)?g.size/3:0;
      const fixedPitch=fixed?P(Math.round(fixed/PX*10)/10+1):0;
      const pitch=Math.max(tw+trailing+colGap,fixedPitch);
      const per=Math.max(1,Math.floor((width-2*offset+Math.max(colGap,pitch-tw-trailing)+(isAlpha?.5:.1))/Math.max(.1,pitch)));
      const rules=String(s.mkgz||'lj').split('-'),pattern=(s.ycybz?'l':'')+rules.at(-1);
      const total=copies+(s.ycybz?1:0);
      const lines=Math.min(Math.max(1,traceRows),Math.max(1,Math.ceil(total/per)));
      const group=[];
      for(let j=0;j<lines;j++){
        const labelText=j?'':cn,extra=labelText&&!s.smwznoheight?(isParts?P(22):desc):0;
        group.push(row(h+extra,(x,y)=>{
          const yy=y+(above?extra:0);
          let out=ruling(x,yy,width,s,g);
          for(let k=0;k<per&&k+j*per<total&&en;k++){
            const i=j*per+k,kind=pattern[i]||'j';
            if(kind==='i')continue;
            const xx=offset+k*pitch,limit=Math.min(width-xx,isAlpha?pitch:width-xx-indent);
            out+=write(en,x+xx,yy,limit,kind==='l'?ink:pen,center);
          }
          if(isParts&&fields.length&&!j){
            // Place each note from the actual advance of the preceding run.
            const rows=fields.filter(Boolean),font='Cambria,PingFang SC,Arial,sans-serif';
            const spans=rows.map((value,i)=>'<tspan dx="'+P(i?10:0)+'" font-size="'+P(i?16:18)+'" fill="'+['#ca0915','#000000','#1c76cc','#4aad7c'][i%4]+'">'+esc(value)+'</tspan>').join('');
            const approx=rows.reduce((sum,v,i)=>sum+P((i?10:0)+Array.from(v).reduce((n,c)=>n+(/[\u3000-\u9fff，；]/.test(c)?1:/[ ;:.,ilɪː]/.test(c)?.29:.54),0)*(i?16:18)),0);
            let noteWidth=approx;
            if(typeof document!=='undefined'){
              const ctx=noteContext??=document.createElement('canvas').getContext('2d');
              if(ctx)noteWidth=rows.reduce((sum,v,i)=>{
                ctx.font=(i?16:18)+'px '+font;
                return sum+P((i?10:0)+ctx.measureText(v).width);
              },0);
            }
            const fit=Math.min(1,(width-2*indent)/Math.max(.1,noteWidth));
            const baseline=above?yy-P(4):yy+h+P(18);
            out+='<text transform="translate('+(x+indent)+' '+baseline+') scale('+Math.max(.01,fit)+')" xml:space="preserve" font-family="'+font+'">'+spans+'</text>';
          }else if(labelText)out+=description(labelText,x,above?yy-desc:yy+h,width,s,g);
          return out;
        },within||gap));
      }
      for(let k=0;k<empty;k++)group.push(blank());
      if(mode==='examples')for(const value of fields){
        const parts=splitDescription(value.trim()),lines=wrap(parts.en,Math.max(1,width-2*indent),g.size,s);
        lines.forEach((en,k)=>group.push({...createRow([{en,x:indent,kind:rules.at(-2)?.startsWith('l')?'l':'j'}],k===0?parts.cn:'',s,g,width),gap:within||gap}));
      }
      if(within&&group.length>1)bundle(group);else blocks.push(...group);
    }
    function columnRow(items,full=false){
      const count=full?1:cols,cell=full?width:slot,side=mode==='side',answer=mode==='answer',blue=mode==='phrases';
      const offset=blue?P(24):0;
      const extra=!s.smwznoheight&&items.some(x=>x.cn)?desc:0;
      return row(h+extra,(x,y)=>{
        let out='';
        for(let j=0;j<count;j++){
          const {en='',cn=''}=items[j]||{},xx=x+j*(cell+space),yy=y+(s.smwzwz==='sf'?extra:0);
          out+=ruling(xx,yy,cell,s,g);
          if(side){
            const dx=Math.min(id==='32950'?P(110):P(127),j?space:xx);
            out+=label(cn,xx-dx,yy+(h+fs*.69)/2+P(.45),dx-P(3),fs,'#000',false,'PingFang SC,sans-serif');
            if(!en)continue;
            if(id==='32950'){
              const fixed=number(s.zckd)/10,center=!!(fixed&&s.dwxys),pad=center?0:indent;
              const pitch=Math.max(measure(en)+colGap,fixed+PX,.1);
              const pattern=String(s.mkgz||'lj').split('-').at(-1);
              for(let k=0;k<copies;k++){
                const pos=pad+k*pitch;
                if(k&&pos+measure(en)>cell-pad+.01)break;
                const kind=pattern[k]||'j';
                if(kind!=='i')out+=write(en,xx+pos,yy,Math.min(cell-pos-pad,center?pitch:cell),kind==='l'?ink:pen,center);
              }
            }else out+=write(en,xx+indent,yy,cell-indent*2);
          }else{
            const pad=P(number(String(s.wzsxpy).split(/[,，]/)[1],blue?0:8,0,100));
            if(en)out+=write(en,xx+pad,yy,cell-pad*2);
            if(answer){
              const len=Math.min(j<count-1?space-6:number(String(s.ppd).split('-')[1],48)-5,cell*.65);
              if(len>0){
                const start=xx+cell+P(8)-(j?P(1):0);
                out+='<g data-part="answer-line">'+line('M'+start+','+(yy+h-P(.45))+'h'+Math.min(len,P(119)),s.gc,P(1))+'</g>';
              }
            }else if(cn)out+=label(cn,xx+pad,(s.smwzwz==='sf'?yy-(offset||desc):yy+h)+fs*.85+P(2),cell-pad*2,fs,'#000',false,'PingFang SC,sans-serif');
          }
        }
        return out;
      });
    }
    function dictation(section){
      const split=section.split(/^#.*(?:句子|短语).*$/m);
      const right=mode==='correct',maxH=env.sheetH-env.startY-(right?16:51);
      if(maxH<2*h+16)throw Error('听写纸高度不足，请降低格子大小或改为纵向。');
      const firstArea=Math.min(spaceY,maxH*.49);
      const origin=Math.min(maxH-h,Math.max(firstArea+4,Math.min(maxH*.54,right?P(472.44):P(406.3))));
      // Each region paginates its own variable-height rows and optional headings.
      function region(text,full,limit){
        const pages=[[]],count=full?1:cols;
        let pending=[],y=0;
        const append=r=>{
          if(r.height>limit+.01)throw Error('内容高度超过听写区，请减小空段高度或格子大小。');
          if(y+r.height>limit+.01){pages.push([]);y=0;}
          pages.at(-1).push({r,y});y+=r.height+gap;
        };
        const flush=()=>{if(pending.length)append(columnRow(pending,full));pending=[];};
        for(const raw of text.split('\n')){
          const v=raw.trim();if(!v)continue;
          if(v.startsWith('□')){
            flush();
            const m=v.slice(1).match(/^(\d+(?:\.\d+)?)[,，]?(.*)$/);
            const height=number(m?.[1],number(s.khgd,10),0,1000);
            append(row(height,(x,y)=>label(m?m[2]:v.slice(1),x,y+height*.8,width,Math.min(fs,height),ink)));
          }else{pending.push(read(v));if(pending.length===count)flush();}
        }
        flush();
        return index=>{
          const entries=pages[index]||[];
          if(s.tcwy){
            const last=entries.at(-1);
            let next=last?last.y+last.r.height+gap:0;
            for(;next+h<=limit+.01;next+=h+gap)entries.push({r:columnRow([],full),y:next});
          }
          return {more:index+1<pages.length,draw:(x,y)=>entries.map(item=>item.r.draw(x,y+item.y)).join('')};
        };
      }
      const words=region(split[0],false,firstArea);
      const sentences=region(split.slice(1).join('\n'),true,Math.min(maxH-origin,right?P(430):P(360)));
      for(let page=0;;page++){
        if(page)blocks.push({break:true});
        const sections=words(page),answers=sentences(page);
        blocks.push(row(spaceY,(x,y)=>{
          let out=sections.draw(x,y);
          const top=origin;
          out+='<g data-part="sentence-region">';
          out+='<g data-part="wordCaption">'+label(s.wordCaption,x+(right?P(2):0),y-P(right?12:15),width,P(18),'#555')+'</g><g data-part="sentenceCaption">'+label(s.sentenceCaption,x,y+top-P(5),width,P(18),'#555')+'</g>';
          return out+answers.draw(x,y+top)+'</g>';
        },0));
        if(!sections.more&&!answers.more)break;
      }
    }
    // A page contains two independent writing areas. Continue each area at
    // its own capacity, keeping the section titles and unused ruled lines.
    function pairedPhrases(section){
      const rows=section.split('\n'),cut=rows.findIndex(str=>str.startsWith('#'));
      const unit=rows.slice(0,cut<0?rows.length:cut),sentences=cut<0?[]:rows.slice(cut+1);
      const title=unit[0]?.startsWith('□')?unit.shift().slice(1).replace(/^\d+(\.\d+)?[,，]/,''):s.wordCaption;
      const sub=cut<0?s.sentenceCaption:rows[cut].slice(1);
      const parse=v=>{const p=read(v);if(p.cn&&!v.includes('|')){p.en='';p.cn=v.trim();}return p;};
      const words=unit.map(parse),items=sentences.map(parse);
      const head=P(Math.round(number(s.khgd,5,1,100)/PX*10)/10)+gap,pitch=h+gap+(!s.smwznoheight?desc:0);
      const reserve=head*2+P(6.8),rowsPerPage=Math.floor((spaceY-reserve+gap+.01)/pitch);
      if(rowsPerPage<2)throw Error('当前页面无法放下两个练习区，请减小字号、格高或行距。');
      const topRows=Math.max(1,Math.round(rowsPerPage*6/11)),bottomRows=rowsPerPage-topRows;
      const pages=Math.max(1,Math.ceil(words.length/(cols*topRows)),Math.ceil(items.length/bottomRows));
      for(let index=0;index<pages;index++){
        if(index)blocks.push({break:true});
        blocks.push(row(reserve+rowsPerPage*pitch-gap,(x,y)=>{
          const caption=(value,at)=>label(value,x,at+P(17),width,P(18),s.gc,false,'Arial,PingFang SC,sans-serif');
          let out=caption(title,y);
          for(let j=0;j<topRows;j++){
            const start=(index*topRows+j)*cols;
            out+=columnRow(words.slice(start,start+cols)).draw(x,y+head+j*pitch);
          }
          const split=y+head+topRows*pitch;
          out+='<g data-part="sentence-region">'+caption(sub,split+P(6.8));
          for(let j=0;j<bottomRows;j++){
            const item=items[index*bottomRows+j];
            out+=columnRow(item?[item]:[],true).draw(x,split+head+P(6.8)+j*pitch);
          }
          return out+'</g>';
        },0));
      }
    }
    const sections=String(s.words||'').replace(/\r/g,'').split(/\n?@@\n?/);
    for(const [sectionNo,section] of sections.entries()){
      if(sectionNo)blocks.push({break:true,physical:true});
      if(['dictation','correct'].includes(mode)){dictation(section);continue;}
      if(id==='50193'&&mode==='phrases'){pairedPhrases(section);continue;}
      let pending=[],full=false;
      function flush(){if(!pending.length)return;blocks.push(columnRow(pending,full));pending=[];}
      const rows=section.split('\n');
      for(const raw of rows){
        const v=raw.trim();
        if(!v){
          if(['side','answer','phrases'].includes(mode)){pending.push({});if(pending.length===(full?1:cols))flush();}
          else blocks.push(blank());
          continue;
        }
        if(v.startsWith('□')||v.startsWith('#')){
          flush();full=/句子|例句/.test(v);sectionTitle(v);continue;
        }
        if(['word','split'].includes(mode)){
          if(v.startsWith('\\')){
            const [value,...note]=v.slice(1).split('|'),group=[];
            for(let k=0;k<=traceRows;k++)group.push({...createRow([{en:value,x:P(6),kind:k?'j':'l'}],k?'':note.find(Boolean),s,g,width),gap:within});
            for(let k=0;k<empty;k++)group.push({...blank(),gap:within});
            bundle(group);
          }else vocabulary(v);
          continue;
        }
        if(mode==='bilingual'){for(const part of (v.includes('|')?[v]:v.split(/[，,]/)))if(part)mixed(part);continue;}
        if(['side','answer','phrases'].includes(mode)){
          const value=read(v);
          if(mode==='phrases'&&value.cn&&!v.includes('|')){value.en='';value.cn=v;}
          pending.push(value);if(pending.length===(full?1:cols))flush();continue;
        }
        if(mode==='plain'||mode==='guide'){
          const p=splitDescription(raw);
          const lines=articleLines(p.en,width-2*indent,g.size,s);
          lines.forEach((line,i)=>{
            const group=[];
            for(let r=0;r<Math.max(1,traceRows)+(s.ycybz?1:0);r++)group.push({...createRow([{en:line,x:indent,kind:!r&&s.ycybz?'l':'j'}],!i&&!r?p.cn:'',s,g,width),gap:within||gap});
            for(let j=0;j<empty;j++)group.push({...blank(),gap:within||gap});
            if(within)bundle(group);else blocks.push(...group);
          });continue;
        }
        wordRow(v);
      }
      flush();
    }
    return {blocks,geometry:g,blank:()=>['side','answer','phrases'].includes(mode)?columnRow([]):blank(),gap};
  }

  async function build(s,t,width,spaceY=260,env={}){
    await window.LocalFonts.prepare(s);
    const g=geometry(s),blocks=[],outerGap=String(s.gzhjj||'88').split('-'),gap=Math.round(number(outerGap[0],88,0,3000)/PX)/10*PX,innerGap=Math.round(number(outerGap[1],0,0,3000)/PX)/10*PX;
    if(s.measuredEnglish)return styledRows(s,t,width,g,spaceY,env);
    const colGap=Math.round(number(s.cgjj,10,0,200)/PX)*PX;
    const fixed=number(s.zckd)>0?Math.round(number(s.zckd)/PX)/10*PX+PX:0;
    if(fixed&&s.dwxys&&t.id==='endclj')g.inset=0;
    const max=width-2*g.inset;
    const mode=String(s.mkgz||'l-l').split('-'),mh=Math.round(number(s.mh,1,0,100)),empty=Math.round(number(s.kh,0,0,100));
    const push=(row,group,gapValue=gap)=>{row.gap=gapValue;group.push(row);};
    function repetition(en,cn,count,pattern,maxRows,group,highlight=false){
      const measured=window.LocalFonts.measure(en,g.size,s),step=Math.max(measured+colGap,fixed);
      let current=[],x=g.inset,rowNo=0;
      const flush=()=>{if(current.length||!rowNo){push(createRow(current,cn,s,g,width,{highlight}),group,innerGap||gap);cn='';rowNo++;current=[];x=g.inset;}};
      for(let i=0;i<count;i++){
        if(current.length&&x+measured>width-g.inset+.01){flush();if(rowNo>=maxRows)break;}
        const kind=pattern[i]||(i===0&&t.id!=='endclj'?'l':'j'),center=s.dwxys&&fixed>measured+colGap?(fixed-measured)/2:0;
        current.push({en,x:x+center,kind});x+=step;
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
          const parts=input.split('|'),word=splitDescription(parts[0]);
          const en=word.en.replaceAll('+','').replaceAll('/',''),notes=[parts[1]||word.cn,parts[2]||''];
          const inset=number(String(s.wzsxpy||'').split(/[,，]/)[1],6,0,100)*PX;
          const cell={...g,inset},font=window.LocalFonts,ink=s.ybzc||'#000',pen=s.tc||'#ccc';
          if(en.startsWith('\\')){
            const value=en.slice(1);
            for(let row=0;row<=mh;row++)push(createRow([{en:value,x:inset,kind:row?'j':'l'}],row?'':notes.find(Boolean),s,cell,width),group);
            for(let row=0;row<empty;row++)push(createRow([], '',s,cell,width),group);
          }else{
            const [leftSpec,rightSpec]=String(s.zckd||'350自动-自动').split('-');
            const tw=font.measure(en,g.size,s),space=Math.min(width*.2,number(s.ljj,8)*PX);
            const min=number(leftSpec)?Math.round(number(leftSpec)/10/PX)*PX:130*PX;
            const left=Math.min(width*.85,/^\d+(\.\d+)?$/.test(leftSpec)?min+2*inset:Math.max(min,tw+2*inset));
            const right=width-left-space,step=Math.max(tw+colGap,Math.round(number(rightSpec)/10/PX)*PX);
            const copies=Math.round(number(s.mzcs,5,0,200)),rows=Math.max(1,mh+empty),single=rows===1;
            const stack=rows*g.rowHeight+(rows-1)*innerGap,desc=single&&notes.some(Boolean)&&!s.smwznoheight?(number(s.hzfsize,18)+4)*PX:0;
            const centerNote=(v,x,y,w,fs)=>v?`<text x="${x+w/2}" y="${y}" text-anchor="middle" font-family="LocalKai,serif" font-size="${Math.min(fs,Math.max(1,w-2*PX)/[...v].length)}" fill="${esc(s.cncolor||'#222')}">${esc(v)}</text>`:'';
            group.push({height:stack+desc,gap,draw(x,y){
              const above=single&&s.smwzwz==='sf',top=y+(above?desc:0),yy=top+g.height*2/3+g.offset;
              const scale=Math.min(1,Math.max(PX,left-2*inset)/Math.max(PX,tw)),start=x+(left-tw*scale)/2;
              let out=ruling(x,top,left-PX,s,cell,true);
              if((word.en.includes('+')||s.layout==='split')&&scale===1)out+=splitWord(word.en.replaceAll('+','/'),start,yy);
              else out+=font.draw(en,start,yy,g.size*scale,ink,s);
              const rx=x+left+space;
              for(let row=0;row<rows;row++){
                const ry=top+row*(g.rowHeight+innerGap);
                out+=ruling(rx,ry,right,s,cell);
                if(!single&&row>=mh)continue;
                for(let k=0;k<copies&&2*inset+k*step+tw<=right+.01;k++)out+=font.draw(en,rx+inset+k*step,ry+g.height*2/3+g.offset,g.size,pen,s);
              }
              if(single){
                const noteY=above?top-(number(s.hzfsize,18)+4)*PX:top+stack;
                out+=centerNote(notes[0],x,noteY+17*PX,left,18*PX)+description(notes[1],rx,noteY,right,s,cell);
              }else{
                const labels=notes.filter(Boolean),rest=stack-g.rowHeight;
                labels.forEach((v,k)=>{out+=centerNote(v,x,top+g.rowHeight+rest*(k+1)/(labels.length+1)+5*PX,left,16*PX);});
              }
              return out;
            }});
            for(let j=3;j<parts.length;j+=2){
              const example=splitDescription(parts[j]);
              wrap(example.en,width-2*inset,g.size,s).forEach((en,k)=>push(createRow([{en,x:inset,kind:'j'}],k?'':parts[j+1]||example.cn,s,cell,width),group));
            }
          }
        }else{
          const parts=input.split('|'),word=splitDescription(parts[0]);
          const count=Math.round(number(s.mzcs,t.id==='endzm'?12:3,0,200));
          const extra=t.id==='endclj'&&!!s.ycybz;
          repetition(word.en,word.cn,count+Number(extra),(extra?'l':'')+mode.at(-1),Math.max(1,mh),group);
          if(t.id==='endclj')for(let k=0;k<empty;k++)push(createRow([], '',s,g,width),group);
          for(let j=1;j<parts.length;j++){
            const p=splitDescription(parts[j]);
            const kind=mode.at(-2)?.startsWith('l')?'l':'j';
            wrap(p.en,max,g.size,s).forEach((en,index)=>push(createRow([{en,x:g.inset,kind}],index?'':p.cn,s,g,width),group));
          }
        }
        if(!['endclj','danci'].includes(t.id))for(let k=0;k<empty;k++)push(createRow([], '',s,g,width),group);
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
