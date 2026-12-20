/* Independent layout engine. Position measurements use 96 dpi, rendering uses mm.
   Profiles contain only frame geometry, appearance and cell roles. Content, strokes,
   readings, practice groups and page breaks are built locally for each document. */
(()=>{
'use strict';
const mm=25.4/96, han=/[\u3400-\u9fff]/, clear=x=>String(x||'').replace(/\s+/g,'');
const vocab='春天 春风 夏天 夏日 秋天 中秋 冬天 冬雪 山川 高山 河流 江河 湖水 湖边 海洋 大海 日月 日出 月亮 明月 星空 星光 清风 风雨 雨水 雨点 花朵 开花 树木 绿树 天空 蓝天 白云 云朵 大地 地球 朋友 友情 学校 学习 生活 生日 汉字 写字 书本 读书 水果 水田 小鸟 飞鸟 阳光 太阳 森林 树林 田野 田地';
const match=c=>vocab.split(' ').filter(w=>w.includes(c));
const poem='白日依山尽黄河入海流欲穷千里目更上一层楼';
const poem7='朝辞白帝彩云间千里江陵一日还两岸猿声啼不住轻舟已过万重山';
const prose='清晨，我推开窗户。山脚下的小河映着淡蓝的天空，几只小鸟飞过水面。远处的树梢上，阳光透过层层绿叶，落在弯弯的小路上。我们背上书包，迎着晨风走向校园。';
const phrase='春暖花开 山清水秀 鸟语花香 风和日丽 一心一意 井井有条 绿水青山 万里无云';
const lines='春天 春风 夏天 夏日\n秋天 中秋 冬天 冬雪\n山川 高山 河流 江河\n湖水 湖边 海洋 大海\n日月 日出 月亮 明月\n星空 星光 清风 风雨';
const sample='春夏秋冬山川河海日月星风雨花树天云地朋友学生字书水鸟阳林田';
const exams={
 6380:['词语','括号','成语','临写','诗句','方格','文章'],59011:['词语','括号','成语','临写','诗句','方格','文章'],
 59180:['单字','括号','词语','成语','诗句','文章'],13439:['单字','拼音','组词','诗句','方格','横线'],
 23690:['单字','括号','成语','方格','横线'],59266:['单字','括号','成语','诗句','方格','横线'],
 58280:['拼音','读音','查字典','填空','组词','连线','仿写','补句']
};
const answers={单字:sample.slice(0,24),词语:vocab.slice(0,60),括号:vocab.slice(0,60),成语:phrase,临写:phrase,诗句:'白日依山尽，黄河入海流。\n欲穷千里目，更上一层楼。',文章:prose+'路旁有一片花圃，花瓣上还留着晶莹的露珠。',方格:prose,横线:prose,组词:'木 林 人 入 日 目 水 冰',拼音:vocab.slice(0,72),读音:'音乐 快乐 还书 还有 长大 长江',查字典:'春 林',填空:'山、河、湖，这三个字的意思都和________有关。 日、月、星，这三个字的意思都和________有关。',连线:'踢 足球 拍 皮球 打 篮球',仿写:'金灿灿 白茫茫 高高兴兴',补句:'我喜欢读书，也喜欢画画。 你喜欢什么，也喜欢什么？'};
function defaults(x,old){
 const id=+x.id,p=window.SheetPlans?.[id];if(!p)return old;
 const name=p.name, t=window.StylePresets.target(x);
 let words=sample.slice(0,12);
 if(/词语|括号|组词|填词|拼音写|看词|词汇/.test(name)&&t!=='diyszmb')words=vocab;
 if(/古诗|诗词|五言|七言|7言/.test(name))words=/七言|7言/.test(name)?poem7:poem;
 if(/文章|横线格临写|多语言/.test(name))words=prose;
 if(/成语/.test(name))words=phrase;
 if(/作文格/.test(name))words='';
 if(/姓名|名字|全名/.test(name))words=/2字/.test(name)?'李明':'张林羽';
 if(/笔画|偏旁/.test(name))words='一二三十木禾八人大小日田';
 if(t==='shuzi'||t==='kbxl'||t==='pinyin'||t==='pyzmss')words=old.words;
 if(t==='kkt')words='春夏秋冬山川河海日月星光';
 if([47773,47770].includes(id))words=lines;
 if(id===2669)words='春「春天 春风」\n夏「夏天 夏日」\n秋「秋天 中秋」\n冬「冬天 冬雪」\n山「山川 高山」\n河「河流 江河」\n湖「湖水 湖边」';
 if(id===20238)words='春满人间春风送暖花千树瑞雪迎春福万家';
 if(id===24786)words='长横|一二三十土|起笔稍顿，向右行笔，收笔轻按。\n悬针竖|丨十干千中|自上而下行笔，末端逐渐提笔出锋。';
 if(id===23778)words='我的练字本';
 if(id===23822)words='生字|春|夏|秋|冬|山|川|水\n组词|春天|夏天|秋天|冬天|高山|山川|水田';
 if(id===7793)words='37×78\n32×56\n89×22\n123×23\n56×26\n26×15\n78×12\n59×95\n324÷3\n286÷2\n384÷6\n884÷4\n255÷5\n169÷3';
 if(id===949)words='花石风铜欢杨枫松春夏秋冬山川日月';
 if(id===24595)words='河湖海洋树林朋友学校清风雨雪春天';
 if(id===43313)words='b p m f d t n l g k h j q x zh ch sh z c s r y w a o e i u ü ai ei ui ao';
 if(id===21677)words='a o e i u ü ai ei ui ao ou iu ie üe er an en in un ün ang eng ing ong b p m f d t n l g k h j q x zh ch sh r z c s y w';
 if(id===24632)words='b p m f d t n l g k h j q x zh ch sh r z c s y w';
 if(id===9384)words=prose+'\n清风吹过田野，稻穗轻轻摇动。小路在山坡上转了一个弯，穿过金色的麦田，通向远处的村庄。';
 if(id===47382)words='春夏秋冬山川海日月星风雨花树';
 if(id===43549)words='爱|love|我爱我的家。\n八|eight|今天是八月一日。\n书|book|我有一本书。\n水|water|我喜欢喝水。\n人|person|我们是一家人。\n大|big|这座山很大。\n花|flower|春天花开了。';
 if(id===13489)words='8 9 10';
 if(id===16464)words='第一单元：基本笔画|1\n第1节：长横|2\n第2节：短横|3\n第3节：垂露竖|4\n第4节：悬针竖|5\n第二单元：结构|6\n第1节：左右结构|7\n第2节：上下结构|8';
 if(id===24395)words='《清晨》\n清晨，我推开窗户。山脚下的小河映着淡篮的天空，几只小鸟飞过水面。远处的树梢上，阳光透过层层绿叶，落在弯弯的小路上。我们背上书包，迎着晨风走向校圆。@@《春日》\n春天来拉，小草悄悄探出头，清清的河水向东流去。岸边的柳树长出了嫩绿的新牙。';
 if(id===20034)words='天地人你我他一二三四日上年中';
 if(id===58996)words=vocab.split(' ').slice(0,40).join(' ');
 if([3382,35160,6045,6653,51321,43174,17074].includes(id))words=sample.slice(0,id===3382?7:id===51321||id===35160?9:12);
 if(id===948)words=vocab.split(' ').slice(0,13).join(' ');
 if(id===24557)words='永';
 if(id===17193)words=sample;
 if(id===26824)words='13-8\n14-6\n15-9\n12-7\n11-5\n16-8';
 if(exams[id])words=exams[id].map(k=>k+'|'+(id===13439&&k==='单字'?sample+'草木田园春风化雨山清水秀天高云淡':id===58280&&k==='拼音'?'们河走树回毛书话自己':id===58280&&k==='读音'?'音乐（yuè / lè）　快乐（yuè / lè）　还书（hái / huán）　还有（hái / huán）':answers[k]).replace(/\n/g,'')).join('\n');
 const ttl=({7793:'竖式乘除法计算题（自出题）',16464:'课 程 目 录',20034:'一年级笔画笔顺',58996:'阅读练习 · 看拼音写词语',948:'组词括号临写练习',2669:'练字字帖',47773:'标注部首颜色',47770:'标注部首颜色',18325:'语文课课贴',6380:'书法测试卷',59011:'书法测试卷',59180:'书法测试卷',13439:'写字课综合检测试卷',23690:'一年级书写质量检测卷',59266:'书写质量检测卷',58280:'第三单元巩固练习（A卷）'})[id];
 return {...old,...p.cfg,...(id===47382?{ybzc:p.cfg.tc,tc:p.cfg.ybzc}:{}),measuredChinese:true,planVersion:5,words,exam:!!exams[id],fonttype:'LocalKai',t:p.cfg.t,pygxs:false,tcwy:p.cfg.tcwy||false,
  titlestr:p.h.titlestr||exams[id]?ttl||name:'',headcont:p.h.headcont?'[姓名：][班级：][        年    月    日]':'',footcont:p.h.footcont?'[ ][- #页码# -][ ]':'',titleInk:p.h.titlestr?.[5]||'#333333',bushoucolor:p.cfg.bushoucolor||'',colorstrokes:id===33500?'#e84973,#00a878,#ee983a,#168dd1,#9d4edd':'',showNotes:true};
}
function render(s,t,e){
 const id=+s.styleId,plan=window.SheetPlans[id],{grid,glyph,path,text,cache,pinyin,grouped,pageField,pattern,num:N,esc}=e;
 const [pw,ph]=plan.p,src=plan.cfg,ink=[59266,23690].includes(id)?'#333333':s.ybzc||'#333333',pen=s.tc||'#ccc',gc=s.gc||'#666',name=plan.name;
 const line=(a,b,c,d,color=gc,w=.75)=>path('M'+a*mm+' '+b*mm+'L'+c*mm+' '+d*mm,color,w*mm);
 const rect=(x,y,w,h,color=gc,thick=.85,round=0,fill='none')=>'<rect x="'+x*mm+'" y="'+y*mm+'" width="'+w*mm+'" height="'+h*mm+'" stroke="'+esc(color)+'" stroke-width="'+thick*mm+'" rx="'+round*mm+'" fill="'+esc(fill)+'"/>';
 const sans='Arial,PingFang SC,Microsoft YaHei,sans-serif';
 const label=(v,x,y,w,h,fs,c=ink,f='LocalKai',align='middle')=>{
  if(!v||w<=0||h<=0)return '';
  const units=Array.from(String(v)).reduce((n,x)=>n+(/[^\x00-\xff]/.test(x)?1:.57),0);
  const size=Math.max(.5,Math.min(fs,w/Math.max(units,.1),h*.95));
  return text(v,(x+(align==='middle'?w/2:align==='end'?w:0))*mm,(y+h*.5+size*.33)*mm,size*mm,c,align,f);
 };
 const py=(v,x,y,w,h,c=ink)=>label(v&&han.test(v)?pinyin(v):v,x+1,y,w-2,h,h*.64,c,'LocalPinyin');
 const char=(v,x,y,w,h,c=ink,progress=null,last=false,omit=null,opts=s)=>v?glyph(v,x*mm,y*mm,w*mm,h*mm,c,opts,progress,last,omit):'';
 const cell=(x,y,w,h,k)=>grid((x+.45)*mm,(y+.45)*mm,(w-.9)*mm,(h-.9)*mm,k,{...s,fjtype:'',gzyj:N(s.gzyj)*200/w});
 const box=(a,b,w,h,cols,rows,lineColor=gc)=>{
  let out=rect(a,b,w,h,lineColor);for(let j=1;j<cols;j++)out+=line(a+w*j/cols,b,a+w*j/cols,b+h,lineColor);
  for(let j=1;j<rows;j++)out+=line(a,b+h*j/rows,a+w,b+h*j/rows,lineColor);return out;
 };
 const list=[],unique=a=>[...new Set(a)],sorted=a=>unique(a).sort((a,b)=>a-b);
 const wrap=(v,x,y,w,h,fs,lh,ruled=false,c=ink,skip=1)=>{
  const max=Math.max(1,Math.floor(w/fs)),n=Math.floor(h/lh+.08);
  let out='',arr=[...v];for(let i=0;i<n;i++){
   if(i%skip===0)out+=label(arr.splice(0,max).join(''),x+2,y+i*lh,w-4,lh,fs,c,'LocalKai','start');
   if(ruled)out+=line(x,y+(i+1)*lh,x+w,y+(i+1)*lh);
  }return out;
 };
 const read=c=>window.CharacterData.info(c,s),strokes=c=>cache.get(c)?.strokes.length||read(c).strokes||0;
 const border=(x,y,w,h)=>{const [v,,r]=String(s.cborder||0).split('-');return N(v)>0?rect(x,y,w,h,gc,N(v)*.378,N(r)):''};
 const pageHeader=n=>{
  let out='';
  for(const k of ['titlestr','headcont','footcont']){
   const v=pageField(s[k],n).replaceAll('#页码#',N(s.showpageon,1,1)+n);
   if(!v||k==='titlestr'&&(exams[id]||id===24395||id===59454))continue;
   const [x,y,w,h,fs,c]=plan.h[k]||[45,k==='footcont'?ph-32:k==='titlestr'?5:33,pw-90,24,k==='titlestr'?23:16,gc];
   out+='<g data-part="'+k+'">';
   if(k==='titlestr')out+=label(v,x,y,w,h,fs,s.titleInk||c,sans);
   else out+=grouped(v,x*mm,(y+h*.5+fs*.36)*mm,w*mm,fs*mm,c===src.gc?gc:c);
   out+='</g>';
  }
  if(+s.showpageon&&!s.footcont)out+=label(String(+s.showpageon+n),0,ph-28,pw,22,14);
  return out;
 };
 const frame=(content,n)=>{
  const margin=v=>{let a=String(v||15).split('-').map(z=>N(z));return a.length===1?Array(4).fill(a[0]):a.length===2?[...a,...a]:a};
  const a=margin(src.ppd),b=margin(s.ppd);
  const sw=(e.width/mm-b[3]/mm-b[1]/mm)/(pw-(a[3]+a[1])/mm),sh=(e.height/mm-b[0]/mm-b[2]/mm)/(ph-(a[0]+a[2])/mm);
  if(String(s.ppd)===String(src.ppd))return '<g transform="scale('+e.width/mm/pw+' '+e.height/mm/ph+')">'+pageHeader(n)+content+'</g>';
  if(!(sw>0&&sh>0))throw Error('纸张边距过大，请减小边距。');
  return '<g transform="translate('+(b[3]-a[3]*sw)+' '+(b[0]-a[0]*sh)+') scale('+sw+' '+sh+')">'+pageHeader(n)+content+'</g>';
 };
 const entries=String(s.words||'').replace(/\r/g,'').split('@@');
 const draw=(html)=>{if(list.length>=300)throw Error('当前内容超过 300 个分区，请分批生成');list.push(frame(html,list.length))};
 const title=(i,txt,x,y,w,size=17)=>label('一二三四五六七八九十'[i]+'、'+txt,x,y,w,32,size,ink,sans,'start');
 const vocabulary=v=>v.trim().split(/[\s，、,]+/).filter(Boolean);
 const table=(x,y,w,h,labels,rows=2)=>{
  const col=w/labels.length;return box(x,y,w,h,labels.length,rows)+labels.map((v,i)=>label(v,x+i*col,y,col,h/rows,Math.min(17,h/rows*.65))).join('');
 };

 function exam(str){
  const rows=str.split('\n');
  const parts=exams[id].map((key,i)=>{
   const v=rows.find(row=>row.startsWith(key+'|'))??(rows[i]?.includes('|')?'':rows[i]||'');
   return v.includes('|')?v.slice(v.indexOf('|')+1):v;
  });
  const get=i=>parts[i]||'',red=s.ybzc||'#dd375b',two=[59266,23690].includes(id);
  const large=pw>1200,left=large?116:24,wide=large?438:348;
  let out='';
  if(large){
   const seam=id===13439?44:84;
   out+=line(seam,27,seam,ph-25)+line(seam+14,27,seam+14,ph-25);
   ['学校','班级','姓名','学号'].forEach((v,i)=>{out+='<g transform="translate('+(id===13439?0:4)+' '+(245+i*238)*mm+') rotate(-90)">'+label(v+'：________________',0,0,205,id===13439?36:50,id===13439?15:19)+'</g>'});
  }
  const heading=(x,y,w)=>label(s.titlestr,x,y,w,47,large?34:30,s.titleInk,sans)+label('总分：100 分　　时间：'+([6380,59011,23690].includes(id)?90:60)+' 分钟',x,y+47,w,25,16);
  const ruled=(v,x,y,w,h,size,step,skip=2)=>wrap(v,x,y,w,h,size,step,true,ink,skip);
  const notes=(str,x,y,w,h,sz=20,c=ink)=>wrap(str,x,y,w,h,sz,sz*1.35,false,c);
  const tasks=(idx,x,y,w,cols,rows,step,mode,unit=2)=>{
   let z='',vals=vocabulary(get(idx)),cw=w/cols;
   const stride=two?1:id===59180?cols:cols===4?2:3;
   if(vals.length===1)vals=vals[0].match(new RegExp('.{1,'+unit+'}','gu'))||[];
   for(let j=0;j<rows;j++)for(let k=0;k<cols;k++){
    const xx=x+k*cw,yy=y+step*j,sz=Math.min(31,step*.72),h=sz+2;
    const row=two?Math.floor(j/2):j;
    const entry=vals[row*Math.ceil(cols/stride)+Math.floor(k/stride)]||'';
    const value=two?(j%2?'':entry):k%stride===0||id===59180&&k===1&&unit===2?entry:'';
    const color=two?red:id===59180&&k===1?pen:ink;
    if(mode==='bracket'){
     z+=label('(',xx,yy,10,h,sz*.83,gc,sans)+label(')',xx+cw-10,yy,10,h,sz*.83,gc,sans);
     z+=label(value,xx+10,yy,cw-20,h,sz*.94,color);
    }else{
     z+=label(value,xx+2,yy,cw-6,h,sz*.9,color);
     z+=line(xx+3,yy+h,xx+cw-4,yy+h);
     if(id===59180)z+=path('M'+(xx+cw/2)*mm+' '+yy*mm+'v'+h*mm,gc,.10,'.45 .6');
    }
   }return z;
  };
  const cells=(idx,j,mode='plain',repeat=0)=>{
   let z='',v=[...clear(get(idx))],n=0,pr=plan.b[j][4],ys=sorted(pr.filter(a=>a[4]).map(a=>a[1]));
   for(const [x,y,w,h,k,r] of pr){
    if(r===3){z+=py(v[n++],x,y,w,h);continue}
    if(!k&&mode!=='sample')continue;
    if(k)z+=cell(x,y,w,h,k);
    if(mode==='blank'||mode==='py')continue;
    if(mode==='sample'){z+=char(v[n++],x,y,w,h);continue}
    if(mode==='above'){z+=char(v[n++],x,y-h*.84,w,h*.78,red);continue}
    if(mode==='alternate'&&(ys.indexOf(y)%2||!r))continue;
    if(repeat&&r===2)z+=char(v[n-1],x,y,w,h,pen);
    else if(r||mode==='alternate')z+=char(v[n++],x,y,w,h,two?red:r===2?pen:ink);
   }
   return z;
  };
  if([6380,59011,59180].includes(id)){
   const hard=id===59180,B=plan.b;
   out+=heading(left,large?43:21,wide);
   const score=B[hard?5:7],names=['题序','一','二','三','四','五','六'];if(!hard)names.push('七');
   out+=table(...score.slice(0,4),[...names,'卷面','总分'])+label('得分',score[0],score[1]+30,42,30,15);
   const start=(n,b,msg)=>title(n,msg,b[0]+3,b[1]-(large?43:35),b[2]-4,large?18:15);
   if(hard){
    out+=start(0,B[0],'字距居中，注意大小（14分）')+cells(0,0,'plain',true);
    out+=start(1,B[3],'注意大小，间距均匀（16分）')+tasks(1,114,706,445,5,8,48,'bracket');
    out+=start(2,B[4],'注意大小、间距，格式排列整齐')+tasks(2,609,86,433,5,8,48,'both');
    out+=start(3,B[2],'注意格式和重心')+tasks(3,602,526,444,3,4,46,'bracket',4);
    out+=start(4,B[1],'工整抄写诗句')+ruled(get(4),609,747,438,326,26,40);
    out+=start(5,B[6],'注意字形居中，格式排列整齐')+cells(5,6);
   }else{
    for(const [n,j,cols,rows,mode] of [[0,6,6,8,'line'],[1,5,4,large?10:8,'bracket'],[2,3,3,3,'bracket'],[3,4,3,large?4:3,'line']]){
     const b=B[j],g=b[4],ys=sorted(g.map(z=>z[1])),xx=g[0][0];
     out+=start(n,b,'注意大小、间距，格式排列整齐')+tasks(n,xx,ys[0],b[2]-2*(xx-b[0]),cols,rows,ys[1]-ys[0],mode,n>1?4:2);
    }
    out+=start(4,B[2],'注意上下排列整齐')+ruled(get(4),...B[2].slice(0,4),large?28:23,large?44:38);
    out+=start(5,B[0],'注意占格，书写工整')+cells(5,0,'alternate');
    out+=start(6,B[1],'注意大小、高低，书写工整')+rect(...B[1].slice(0,4))+ruled(get(6),...B[1].slice(0,4),large?29:25,large?43:36);
   }
  }else if(two){
   const a=id===59266,B=plan.b;
   out+=heading(166,45,590)+table(...B[2].slice(0,4),['题序','一','二','三','四','五','卷面','总分'])+label('得分',B[2][0],B[2][1]+26,53,26,14);
   out+=title(0,'田字格练习，注意字的占格及重心',151,a?239:223,650,21)+cells(0,0,a?'above':'plain');
   out+=title(1,'词语练习，注意字的大小和间距',150,a?492:403,650,21)+tasks(1,156,B[1][1],640,a?6:5,a?2:4,a?56:60,'bracket');
   if(a)out+=tasks(1,156,665,640,6,2,56,'line');
   out+=title(2,'成语练习，注意字距',150,a?782:691,650,21)+tasks(2,151,B[3][1],640,a?4:3,a?4:6,51,'line',4);
   if(a)out+=title(3,'古诗临写',850,51,640,22)+label(get(3),853,110,651,52,24,red)+cells(3,6,'blank');
   out+=title(a?4:3,'将下列内容写在作文格内',850,a?298:64,650,22)+notes(get(a?4:3),853,a?342:111,645,110,21,red)+cells(a?4:3,a?7:5,'blank');
   out+=title(a?5:4,'将下列内容写在横线上',850,a?668:537,650,22)+notes(get(a?5:4),852,a?721:592,650,105,21,red);
   for(let y=a?852:741;y<1060;y+=52)out+=line(853,y,1509,y);
  }else if(id===13439){
   for(let x of [78,577,1077])out+=rect(x,36,470,1045,'#777',1,10);
   out+=label(s.titlestr,92,43,440,46,30,s.titleInk,sans)+label('（综合练习卷）',92,87,440,24,16)+title(0,'将下面的字写在田字格中',95,108,420,14)+cells(0,0,'sample')+cells(0,1,'blank');
   out+=title(1,'看拼音，写词语',95,604,420,14)+cells(1,2,'py');
   out+=title(2,'根据偏旁写汉字并组词',595,42,420,16);
   vocabulary(get(2)).slice(0,8).forEach((c,j)=>{let a=611+j%2*202,b=79+Math.floor(j/2)*144;out+=label(c,a,b,32,98,26)+label('{',a+22,b,32,98,72);for(let k=0;k<3;k++)out+=label('(     ) (          )',a+47,b+k*33,140,32,24)});
   out+=title(3,'把句子工整地抄写在横线上',595,644,430)+ruled(get(3),596,697,435,345,25,42);
   out+=title(4,'把短文抄写在方格内',1090,41,430)+notes(get(4),1095,79,433,134,17)+box(1095,219,435,406,15,14);
   out+=title(5,'把短文抄写在横线上',1090,642,430)+notes(get(5),1095,685,435,92,16)+box(1095,778,435,260,1,6);
  }else{
   const qs=['看拼音，写汉字。','给加点字选择正确的读音。','查字典，填表。','想一想，填一填。','比一比，再组词。','连一连。','照样子，写一写。','照样子，补充句子。'];
   out+=rect(140,74,595,169,'#c3dfe4',1,5,'#effafd')+label(s.titlestr,150,84,575,61,30,s.titleInk,sans)+label('时间　40 分钟　　　满分　100 分　　　评价 __________',154,151,565,74,18,'#3989b0');
   [1,2,4,6,7,8,9,10].forEach((j,i)=>{let b=plan.b[j];out+=title(i,qs[i],b[0],b[1],660,23)});
   out+=cells(0,0,'py');
   const sentences=['我□沿着□边□，一路上有□有花。','我放学□家，看到哥哥在用□笔练习□法。','这幅□是我□□独立完成的，我非常骄傲。'].map(v=>v.replaceAll('□',''));
   let row=-1,col=0,prev=0;for(const [x,y,w,h] of plan.b[0][4])if(w===24){if(y!==prev){row++;col=0;prev=y}out+=label(sentences[row]?.[col++],x,y+22,w,46,20)}
   out+=notes(get(1),143,696,650,120,23)+table(166,941,529,102,['要查的字','大写字母','音节','组词'],3);
   vocabulary(get(2)).slice(0,2).forEach((v,i)=>out+=label(v,166,975+i*34,131,34,19));
   get(3).trim().split(/\s+/).slice(0,2).forEach((v,i)=>{out+=label((i+1)+'．'+v,854,108+49*i,624,41,22,ink,'LocalKai','start')});
   vocabulary(get(4)).slice(0,8).forEach((v,i)=>{out+=label(v+'（　　　 ）',858+155*Math.floor(i/2),265+i%2*42,150,36,22)});
   const pairs=vocabulary(get(5)),count=Math.min(6,Math.ceil(pairs.length/2));
   for(let i=0;i<count;i++){
    const x=860+310*Math.floor(i/3),y=403+(i%3)*54;
    out+=rect(x+14,y,57,42,'#aaaaaa',.7,20)+label(pairs[i*2],x+14,y,57,42,23);
    const j=Math.floor(i/3)*3+((i+1)%3)%Math.min(3,count-Math.floor(i/3)*3);
    out+=label(pairs[j*2+1],x+159,y,117,42,23);
   }
   vocabulary(get(6)).slice(0,2).forEach((v,i)=>{out+=label(v+'　　　 __________　　 __________',858,640+i*47,625,41,22,ink,'LocalKai','start')});
   get(7).trim().split(/\s+/).slice(0,3).forEach((v,i)=>{out+=label(v,859,811+i*71,621,40,22,ink,'LocalKai','start');out+=line(863,878+i*71,1480,878+i*71)});
  }
  return out;
 }

 function steps(v,x,y,w,h){
  const n=strokes(v),a=Math.min(h,w/Math.max(n,1));
  let z='';for(let j=0;j<n;j++)z+=char(v,x+a*j,y+(h-a)/2,a,a,ink,j+1,true);
  return z;
 }
 function lesson(chars){
  const simple=id===37419,first=simple?141:150,left=simple?63:61,h=simple?30.3:67,width=simple?668:671;
  let out=rect(left,simple?77:105,width,simple?34:45)+label('识字练习　'+chars.slice(0,4).join(''),left+9,simple?77:105,width-18,simple?34:45,21,ink,'LocalKai','start');
  if(!simple)out+=rect(left,596,width,45)+label('识字练习　'+chars.slice(6,10).join(''),left+9,596,width-18,45,21,ink,'LocalKai','start');
  const widths=[34,57,92,48,56,85,296];
  if(simple){let x=left;['序号','汉字','拼音','笔画','部首','结构','笔顺'].forEach((v,i)=>{out+=rect(x,111,widths[i],30)+label(v,x,111,widths[i],30,16);x+=widths[i]})}
  for(let i=0;i<(simple?30:12);i++){
   let y=simple?first+i*h:plan.b[0][4].filter(a=>a[4]==='tzg')[i][1],v=chars[i]||'',info=read(v),sound=pinyin(v)||'',count=strokes(v),r=info.radical||'',st=info.structure||'';
   if(simple){let x=left;[i+1,v,sound,count||'',r,st,''].forEach((a,k)=>{out+=rect(x,y,widths[k],h)+label(String(a),x,y,widths[k],h,k===1?23:16,ink,k===2?'LocalPinyin':'LocalKai');x+=widths[k]});out+=steps(v,374,y,293,28);continue}
   out+=cell(left,y,68,68,s.t)+char(v,left,y,68,68)+rect(128,y,604,h)+line(128,y+34,732,y+34);
   for(const x of [229,296,430])out+=line(x,x===430?y+34:y,x,y+h);
   if(!v)continue;
   out+=py(v,128,y,102,34)+label(count+'画',229,y,67,34,18)+steps(v,296,y,435,30);
   const initial=sound.normalize('NFD')[0]?.toUpperCase()||'';
   out+=label('音序：'+initial,128,y+34,102,33,17)+label(r+'部',229,y+34,67,33,17)+label(st,296,y+34,134,33,17);
   out+=label('组词：'+(info.words||match(v).join('  ')),441,y+34,282,33,18,ink,'LocalKai','start');
  }return out;
 }
 function specific(str){
  if(exams[id]){draw(exam(str));return true}
  if(id===24786){
   for(const row of str.split('\n').filter(Boolean).length?str.split('\n').filter(Boolean):['']){
    const [key,values='',notes='']=row.split('|'),cs=[...clear(values||key)];
    const c=({'长横':'一','横':'一','悬针竖':'丨','竖':'丨','撇':'丿','点':'丶','捺':'㇏'})[key]||cs[0];
    let z=border(38,57,486,694)+rect(46,65,469,104)+line(98,65,98,169)+line(202,65,202,169)+line(254,65,254,169);
    const vertical=(v,x,fs)=>[...v].slice(0,5).map((a,j)=>label(a,x,65+(104-v.length*fs)/2+fs*j,52,fs,fs,'#973e27')).join('');
    z+=vertical(key.slice(0,5),46,Math.min(25,98/Math.max(1,key.length)));
    z+=vertical('书写要领',202,21)+char(c,98,65,105,105)+wrap(notes,262,71,244,92,19,26);
    for(const [x,y,w,h,k] of plan.b[0][4])if(k){
     const j=Math.round((x-46)/52),r=y<288?0:1+Math.floor((y-288)/104),first=y===169||(y>=288&&(y-288)%104===0);
     z+=cell(x,y,w,h,s.t);
     if(j<=N(s.mh,2))z+=char(r?cs[r]||cs[r-1]:c,x,y,w,h,!j&&first?ink:pen);
    }draw(z);
   }return true;
  }
  if(id===18325||id===37419){
   let a=[...clear(str)].filter(c=>han.test(c)),k=id===18325?12:30;
   for(let i=0;i<Math.max(1,a.length);i+=k)draw(lesson(a.slice(i,i+k)));return true;
  }
  if(id===23822){
   let rows=str.split('\n').map(v=>v.split('|'));
   for(let i=0;i<rows.length;i+=17){
    let z='',cols=Math.max(2,...rows.slice(i,i+17).map(a=>a.length)),dx=(660-76)/(cols-1);
    for(let r=0;r<17;r++){let x=67;
     for(let j=0;j<cols;j++){const w=j?dx:76,y=155+46*r;z+=rect(x,y,w,46)+label(rows[i+r]?.[j],x+2,y,w-4,45,20);x+=w}
    }draw(z);
   }return true;
  }
  if(id===23778){
   let z=rect(64,65,pw-128,ph-130,gc,2,4)+rect(73,74,pw-146,ph-148,gc,1,4);
   z+=label(str,100,270,pw-200,164,77,gc)+label('姓名 ____________________',140,758,pw-280,70,28,gc)+label('班级 ____________________',140,856,pw-280,70,28,gc);draw(z);return true;
  }
    if(id===9384){
   const runs=str.split('\n').flatMap(v=>v.match(/.{1,148}/gu)||['']);
   for(let j=0;j<runs.length;j+=2){
    let z='';
    for(let i=0;i<2;i++){
     const y=i?560:57;
     z+=rect(67,y,193,34,'none',0,17,'#eeeeee')+label(i?'横线章法训练':'作文格训练',74,y,180,34,20,ink,sans,'start');
     z+=wrap('　　'+(runs[j+i]||''),65,y+41,670,177,22,26);
    }
    for(const [x,y,w,h,k] of plan.b[1][4])z+=cell(x,y,w,h,k);
    for(const [x,y,w,h] of plan.l)z+=line(x,y+h,x+w,y+h);
    draw(z);
   }return true;
  }
  if(id===59454){
   const arr=/\s/.test(str.trim())?vocabulary(str):window.ChineseLayout.tokens(str);
   const strokes=['M13 1C-1 1 -3 49 11 49S27 1 13 1','M4 12L16 1V49','M1 13C4 -8 30 -1 20 18Q17 24 1 48H25','M1 7Q6 1 13 1Q24 1 22 12Q21 20 10 23C31 22 23 60 1 45','M16 1L1 33H25M18 16V49','M24 1H5L3 21C25 5 32 52 10 49Q3 49 0 44','M19 1Q0 21 2 37C4 56 24 51 23 33C22 18 8 17 3 29','M1 1H24Q12 23 8 49','M12 1C-3 1 3 18 13 23C41 41 8 60 2 42C-3 24 22 23 22 10Q22 1 12 1','M20 21C20 40 -4 34 2 11C6 -5 22 -2 21 14Q21 33 6 49'];
   const numeral=(v,x,y,c)=>{
    if(!v||!/^[0-9]{1,2}$/.test(v))return label(v,x,y,60,60,44,c);
    return [...v].map((a,k)=>'<g transform="translate('+(x+(v.length===1?22:10+k*24))*mm+' '+(y+5)*mm+') scale('+mm+') skewX(-10)"><path d="'+strokes[a]+'" fill="none" stroke="'+esc(c)+'" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></g>').join('');
   };
   for(let off=0;off<Math.max(1,arr.length);off+=20){
    let z=label(pageField(s.titlestr,list.length)||'书写数字 1——20',50,35,654,51,32,ink,sans);
    for(let j=0;j<2;j++)z+=rect(50,102+j*198,128,32,gc,0,14,gc)+label(j?'写一写':'描一描',50,102+j*198,128,32,20,'#fff',sans);
    for(let j=0;j<20;j++){const x=50+j%10*66,y=145+Math.floor(j/10)*67;z+=cell(x,y,60,60,s.t)+numeral(arr[off+j],x,y,pen)}
    for(let j=0;j<2;j++){
     let k=0;
     for(const [x,y,w,h] of plan.b[0][4]){z+=cell(x,y,w,h,s.t);if(x===50)z+=numeral(arr[off+j*10+k++],x,y,ink)}
     draw(z);z='';
    }
   }return true;
  }
  if([21677,43313,24632].includes(id)){
   const arr=vocabulary(str),g=plan.b[0][4];
   if(id===24632){
    for(let off=0;off<Math.max(1,arr.length);off+=23){
     let z=label('幼升小暑假语文每日一练',22,31,680,44,25,ink,sans)+title(0,'按顺序临写声母。',22,71,680,20)+title(1,'写出韵母的四个声调。',22,202,680,20);
     for(let j=0;j<23;j++){let x=22+j*29;z+=cell(x,111,30,45,'pinyin')+py(arr[off+j],x,111,30,45)+cell(x,155,30,45,'pinyin')}
     for(let j=0;j<6;j++){
      for(let k=0;k<g.length;k++){
       const [x,y,w,h]=g[k];z+=cell(x,y,w,h,'pinyin');
       if(k%5===0)z+=py(['a','o','e','i','u','ü'][j%3*2+k/5],x,y,w,h);
      }
      if(j%3===0)z+=title(2,'练习拼读。',22,358,300,20);
      for(let r=0;r<3;r++)for(let col=0;col<5;col++){
       const x=22+44*col,y=400+r*46;z+=cell(x,y,45,45,'pinyin');if(!col)z+=py(arr[off+j*3+r],x,y,45,45);
      }
      draw(z);z='';
     }
    }return true;
   }
   const qty=id===21677?84:17;
   for(let off=0;off<Math.max(1,arr.length);off+=qty){
    let z=id===21677?border(58,95,678,961):off%34===0?label('姓名：__________________　　　　　　　　 日期：____________',34,53,667,34,18,gc):'';
    g.forEach(([x,y,w,h],i)=>{
     const c=arr[off+Math.floor(i/(id===43313?4:1))];
     z+=rect(x,y,w,h)+line(x,y+h/3,x+w,y+h/3,gc,.3)+line(x,y+2*h/3,x+w,y+2*h/3,gc,.3)+py(c,x,y,w,h,id===43313&&i%4===0?ink:pen);
    });draw(z);
   }return true;
  }
  if(id===16464){
   const entries=str.split('\n'),ys=sorted(plan.b[0][4].map(a=>a[1]));
   for(let offset=0;offset<entries.length;offset+=ys.length){
    let z='';entries.slice(offset,offset+ys.length).forEach((entry,i)=>{
     const [key,pn]=entry.split('|'),y=ys[i],len=Math.min(540,key.length*22+14);
     z+=label(key,76,y,len,36,22,ink,'LocalKai','start')+path('M'+(76+len)*mm+' '+(y+22)*mm+'H'+689*mm,gc,.18,'.3 .8')+label(pn||String(offset+i+1),691,y,40,36,22);
    });draw(z);
   }return true;
  }
  if(id===13489){
   const arr=str.trim().match(/\d+/g)||[''];
   const spiral=(x,y,c,dir)=>{let d='';for(let j=0;j<=100;j++){const a=j*.18,r=j*.26;d+=(j?'L':'M')+(x+r*Math.cos(a))*mm+' '+(y+dir*r*Math.sin(a))*mm}return path(d,c,.33)};
   for(let i=0;i<Math.ceil(arr.length/3)*3;i++){
    let z='',v=arr[i]||'';
    if(i%3===0)z+=rect(-12,32,734,1058,gc,4,4)+rect(4,49,702,1024,gc,1,4)+label('坐姿：☆☆☆☆☆',475,86,193,41,18);
    for(const [j,k] of ['控笔图形练习','笔画练习','数字练习'].entries()){
     const y=83+j*201;if(i%3===0)z+=rect(48,y-6,150,36,gc,1,14,'#faf9ef')+label(k,48,y-6,150,36,19);
     if(j<2&&i%3===0)for(let r=0;r<2;r++)for(let col=0;col<9;col++){
      const xx=48+col*69,yy=y+46+r*68,c=!col?ink:pen;
      z+=rect(xx,yy,63,63);
      if(!j)z+=spiral(xx+31,yy+31,c,r?1:-1);else z+=char(r?'一':'丨',xx,yy,55,55,c);
     }
    }
    for(const [x,y,w,h,k] of plan.b[0][4]){
     z+=cell(x,y,w,h,k);
     if(x<160)z+=label(v,x,y,w,h,54,x===48&&y===518?ink:pen,'cursive');
    }draw(z);
   }return true;
  }
  if(id===20034){
   const vals=[...clear(str)];
   for(let j=0;j<Math.max(1,vals.length);j+=14){
    let z='';vals.slice(j,j+14).forEach((c,i)=>{
     const y=sorted(plan.b[0][4].map(a=>a[1]))[i],n=Math.max(1,strokes(c)),w=Math.min(44,374/n);
     z+=label(c+'：',57,y,50,44,23);
     for(let k=0;k<n;k++)z+=cell(106+k*w,y,w+1,45,s.t);
     z+=label('共（　）笔，第 '+(1+i%n)+' 笔是',106+w*n,y,218,45,22)+cell(324+w*n,y,45,45,s.t)+label('。',369+w*n,y,20,45,20);
    });draw(z);
   }return true;
  }
  if(id===24395){
   const [heading,...rest]=str.split('\n'),arr=[...(rest.length?rest.join(''):heading)];
   do{
    let z=rect(61,121,673,438)+label(s.titlestr||'小小纠错师',62,30,673,63,34,gc);
    if(rest.length)z+=label(heading,72,146,650,56,32);
    z+=wrap(arr.splice(0,108).join(''),83,222,628,241,34,39)+label('改正',66,472,86,49,23);
    for(const [x,y,w,h,k] of plan.b[0][4])z+=cell(x,y,w,h,k);
    draw(z);
   }while(arr.length);return true;
  }
  if(id===58996){
   const vals=vocabulary(str);
   for(let j=0;j<Math.max(1,vals.length);j+=20){
    let z=label('一、看拼音写词语',57,71,480,38,21,ink,sans,'start')+label('二、给词语注音',57,326,480,38,21,ink,sans,'start');
    vals.slice(j,j+15).forEach((v,i)=>{
     let x=73+(i%6)*112,y=132+Math.floor(i/6)*75;
     for(let a=0;a<2;a++)z+=py(v[a],x+a*44,y-25,45,25)+cell(x+a*44,y,45,45,s.t)+char(v[a],x+a*44,y,45,45,pen);
    });
    const g=plan.b[0][4].filter(a=>a[4]);g.forEach(([x,y,w,h],i)=>{
     z+=cell(x,y,w,h,'pinyin');if(i===0||i===2||i>=4)z+=label(vals[j+15+(i<4?i/2:i-2)],x-48,y,46,31,22);
    });draw(z);
   }return true;
  }
  if(id===7793){
   const tasks=str.match(/\d+\s*[-+×÷*/]\s*\d+/g)||[];
   for(let off=0;off<Math.max(tasks.length,1);off+=14){
    let z='';
    for(const [x,y,w,h,k] of plan.b[0][4])if(k)z+=cell(x,y,w,h,k);
    const digits=(v,x,y,n,c=ink)=>[...v].reverse().map((d,j)=>label(d,x+34*(n-1-j),y,30,30,24,c,sans)).join('');
    tasks.slice(off,off+14).forEach((v,i)=>{
     const [a,op,b]=v.replace(/\s/g,'').match(/(\d+)(.)(\d+)/).slice(1);
     if(i<8){
      const x=94+(i%4)*158,y=165+212*Math.floor(i/4);
      z+=digits(a,x,y,4)+digits(b,x,y+29,4)+label(op,x,y+29,30,30,23)+line(x,y+63,x+134,y+63)+line(x,y+137,x+134,y+137);
      if(s.showAnswers)z+=digits(String(op==='+'?+a + +b:op==='-'?a-b:'×*'.includes(op)?a*b:b==='0'?'—':Math.floor(a/b)),x,y+143,4,pen);
     }else{
      const x=88+(i-8)%3*226,y=i<11?589:841;
      z+=digits(b,x,y+35,1)+digits(a,x,y+35,6)+line(x+47,y+34,x+202,y+34)+line(x+47,y+34,x+38,y+68);
      if(s.showAnswers&&+b)z+=digits(String(Math.floor(a/b)),x,y,6,pen);
     }
    });draw(z);
   }return true;
  }
  if(id===7706||id===26824){
   let tasks=str.match(/\d+\s*[-+×÷*/]\s*\d+/g)||[],count=id===26824?21:id===7706?N(s.problemCount,18,1,60):12;
   if(!tasks.length)tasks=Array.from({length:count},(_,i)=>String(11+(i*17+N(s.seed,0))%79)+(s.jjccysf||'×')+(2+i%8));
   const cols=Math.round(N(s.yhjt||s.mathCols,3,1,6)),rows=id===26824?7:6;
   for(let i=0;i<tasks.length;i+=cols*rows){
    let z='';tasks.slice(i,i+cols*rows).forEach((v,j)=>{
     let [a,op,b]=v.replace(/\s/g,'').match(/(\d+)(.)(\d+)/).slice(1);
     let x=57+j%cols*680/cols,y=155+Math.floor(j/cols)*890/rows,w=680/cols-24;
     const ans=op==='+'?+a + +b:op==='-'?a-b:'×*'.includes(op)?a*b:b==='0'?'—':a/b;
     if(id===26824){
      const g=plan.b[0][4][j];if(g)[x,y,w]=g;
      z+=label(v+' = '+(s.showAnswers?ans:'____'),x,y,w,43,28)+line(x+28,y+43,x+12,y+68)+line(x+28,y+43,x+61,y+68)+rect(x,y+70,35,35)+rect(x+44,y+70,35,35);
      if(s.showAnswers)z+=label(String(a-10),x,y+70,35,35,22)+label('10',x+44,y+70,35,35,22);
     }else{

      z+=label(a,x,y+10,w-19,31,25,ink,sans,'end')+label(op+'   '+b,x,y+41,w-19,31,25,ink,sans,'end')+line(x+10,y+75,x+w-10,y+75);
      if(s.showAnswers)z+=label(String(ans),x,y+79,w-19,32,25,pen,sans,'end');
     }
    });draw(z);
   }return true;
  }
  if([23779,24597,25180,25181,26718,47364,47934].includes(id)){
   let a=[...str.replace(/\n/g,'')],z='';
   if(id===24597){
    do{z=border(58,57,677,1003);for(let j=0;j<12;j++){
     const x=699-j*55;z+=line(x,72,x,1045);
     if(j%2===0)for(let r=0;r<20;r++)z+=char(a.shift(),x-24,76+r*48,47,47);
    }draw(z)}while(a.length);
   }else{
    const runs=plan.f.filter(v=>v[2]>140&&v[3]>20);
    do{z='';for(const [x,y,w,h,fs] of runs){
     const q=a.splice(0,Math.max(1,Math.floor(w/fs))).join('');
     z+=label(q,x,y,w,h,fs,ink,'LocalKai','start')+line(x,y+h,x+w,y+h);
     if([25180,25181,23779,26718].includes(id))z+=line(x,y+h*2,x+w,y+h*2);
     if(id===25181)z+=label(q,x,y+h,w,h,fs,pen,'LocalKai','start');
     if(id===47934)z+=label(window.pinyinPro.pinyin(q),x,y+h,w,h,18,pen,'LocalPinyin','start');
    }if(!runs.length){z+=wrap(a.splice(0,240).join(''),57,142,680,910,28,64,true)}
    draw(z)}while(a.length);
   }return true;
  }
  return false;
 }

 function practice(str){
  const isName=t.id==='xingmingzdzt',isPoem=t.id==='ybsf',diy=['diyszmb','szpyzcmx','zdyszlx','diyszt','sxydszt','bhlzlzt','szcylx','bihuajializi','bishumlianxi','hskbishun'].includes(t.id);
  const blanks=[960,25328,23780].includes(id),nums=t.id==='shuzi',rad=[47773,47770,24595,48122].includes(id);
  const lines=str.split('\n').filter(x=>x.trim()),groupedWords=lines.map(v=>v.match(/^(.)(?:「([^」]*)」|\|(.+))$/)).filter(Boolean);
  let chars=nums?window.ChineseLayout.tokens(str):[...clear(str).replace(/[「」|]/g,'')];
  if(groupedWords.length)chars=groupedWords.map(r=>r[1]);
  if(id===43549&&str.includes('|'))chars=lines.map(v=>v.split('|')[0][0]);
  const groups=plan.b.map(([x,y,w,h,g])=>{
   let rows=new Map();
   for(let a of g){let r=rows.get(a[1]);if(!r){r=[];rows.set(a[1],r)}r.push(a)}
   const ordered=[...rows.values()].sort((a,b)=>a[0][1]-b[0][1]);
   for(const row of ordered)row.sort((a,b)=>a[0]-b[0]);
   return {x,y,w,h,g,ordered};
  });
  let pos=0;
  const words=vocabulary(str),singleRow=[945,4131,19279,43549,1368,23781,55192,55193,55114,23541].includes(id);
  const memo=new Map();
  const getWord=v=>{if(!memo.has(v))memo.set(v,read(v).words?.split(/[ 、,，]+/)||match(v));return memo.get(v)};

  const sets=isName?words.length?words:['']:[''];
  for(const nm of sets){
   let page=0;
   do{
    const start=pos;
    let out='',head='',groupNo=0;
    const next=()=>chars[pos++]||'';
    for(const {x,y,w,h,g,ordered} of groups){
     const first=!groupNo++;
     if(!g.length){
      if(h>50&&str)out+=wrap([...str].slice(0,Math.floor(w/23)*Math.floor(h/49)).join(''),x,y,w,h,22,47,true,ink,2);
      continue;
     }
     if(first)out+=border(x,y,w,h);
     const annotations=[],slot=new Map();
     const dataRows=ordered.filter(row=>row.some(a=>a[5]!==3&&a[5]!==4&&a[2]>=30));
     const choose=(r,v)=>{slot.set(r,v);return v};
     const add=(a,v,c,prog=null,last=false,omit=null)=>{
      choose(a,v);if(!v)return '';
      const [xx,yy,ww,hh]=a;
      const opt=rad?{...s,bushoucolor:id===24595||id===48122?'':s.bushoucolor}:s;
      if(nums&&a[5]===2&&id===950)return text(v,(xx+ww/2)*mm,(yy+hh*.80)*mm,hh*.82*mm,pen,'middle',sans,'fill-opacity="0" stroke="'+esc(pen)+'" stroke-width=".24" stroke-linecap="round" stroke-dasharray=".1 .72"');
      if(t.id==='kbxl')return pattern(v,xx*mm,yy*mm,ww*mm,hh*mm,c);
      return char(v,xx,yy,ww,hh,c,prog,last,omit,opt);
     };
     const pyRows=ordered.filter(r=>r.some(z=>z[5]===3));
     for(const a of g){
      const [xx,yy,ww,hh,k,role]=a;
      if(!k)continue;
      const typ=k.endsWith('pyg')?'pinyin':k===src.t?s.t:k;
      if(typ==='pinyin'&&s.pyghideshow===false)continue;
      if(typ==='pinyin')out+=cell(xx,yy,ww,hh,'pinyin');
      else out+=cell(xx,yy,ww,hh,typ);
     }
     if(id===47382){
      let current=[];
      for(const row of ordered){
       if(row[0][5]===3){current=[];continue}
       const first=!current.length;
       row.forEach((a,j)=>{if(!a[5])return;if(first)current[j]=next();out+=add(a,current[j],first?ink:pen)});
      }
     }else if(id===48487||id===37053){
      for(const row of dataRows){
       if(!row.some(a=>a[5]))continue;
       const v=words[pos++]||'';
       row.forEach((a,k)=>{if(a[5]&&v)out+=add(a,v[k%v.length],k<v.length?ink:pen)});
      }
     }else if([3382,35160,6045,6653,25292].includes(id)){
      for(const row of dataRows){
       const main=row.filter(b=>b[4]==='tzg');if(!main.length)continue;
       const idx=pos,v=next(),info=read(v),ws=groupedWords[idx]?.slice(2).find(Boolean)?.split(/\s+/)||getWord(v);
       const split=main.findIndex((a,j)=>j>2&&a[5]&&!main[j-1][5]);
       const tail=id===25292?phrase.split(' ').find(w=>w.includes(v))||ws.join(''):ws.join('');
       main.forEach((a,j)=>{if(a[5])out+=add(a,split>=0&&j>=split?tail[j-split]:v,a[5]===1?ink:pen)});
       annotations.push([row[0][1],v]);
       if(id===3382){
        const top=row[0][1]-61;
        out+=box(60,top,168,33,3,1)+rect(228,top,504,33);
        if(v)out+=label((info.radical||'')+'部',60,top,56,33,16)+label((info.structure||'').replace('结构',''),116,top,56,33,16);
       }
      }
     }else if(id===43174){
      for(const a of g.filter(b=>b[4]==='tzg')){
       out+=add(a,next(),ink);
       for(let r=0;r<2;r++)out+=label('(　　　 )',a[0]+51,a[1]-21+r*36,105,35,25,gc);
      }
     }else if(id===31375&&page%2){
      const stride=nm.length+1;
      dataRows.forEach((row,r)=>row.forEach((a,j)=>{let v=nm[j%stride];if(v&&j-j%stride+nm.length<=row.length)out+=add(a,v,j<nm.length&&r===0?ink:pen)}));
     }else if(id===2669){
      for(const a of g.filter(z=>z[2]>90)){
       const i=pos,v=next(),ws=groupedWords[i]?.slice(2).find(Boolean)?.split(/\s+/)||getWord(v);
       const top=a[1];
       for(const b of g.filter(z=>Math.abs(z[1]-top)<5)){
        if(b[4]&&b[5])out+=add(b,v,b[5]===1?ink:pen);
        else if(!b[4]){
         const j=b[0]>600?1:0;out+=add(b,ws[j]?.[+((b[0]-(j?628:509))>24)],pen);
        }
       }
       out+=line(632,top+45,725,top+45)+line(632,top+102,725,top+102);
      }
     }else if(id===51321||id===17074){
      for(const a of g.filter(z=>z[2]>=85&&z[4]==='tzg')){
       const v=next(),[xx,yy,ww,hh]=a;out+=add(a,v,ink);
       if(id===17074){
        const X=xx-11,Y=yy-42;
        out+=rect(X,Y,291,270,'#cccccc',.7,11);
        if(!v)continue;
        const info=read(v),sound=pinyin(v);
        const fields=[['音序',sound.normalize('NFD')[0]?.toUpperCase()],['部首',info.radical],['结构',info.structure],['笔画',strokes(v)+'画'],['组词',getWord(v).join(' ')]];
        fields.forEach(([k,val],j)=>{out+=label(k+'：',xx+104,Y+9+j*26,52,26,16,gc)+label(val,xx+157,Y+9+j*26,116,26,16,ink,'LocalKai','start')});
        out+=wrap('造句：'+(info.sentence||'_________________________'),xx,yy+100,268,48,16,22);
        for(let j=0;j<9&&j<=strokes(v);j++)out+=char(v,xx+2+j*29,yy+157,30,30,ink,j||null,j>0);
        continue;
       }
       const X=xx-17,Y=yy-62;
       out+=rect(X,Y,224,323,gc,1,6);
       if(v){const info=read(v);
        out+=label((info.radical||'')+'部　'+strokes(v)+'画',X,yy+hh+4,224,26,17);
        out+=label(getWord(v).join('  '),X,yy+hh+30,224,28,18);

       }
      }
     }else if(rad){
      for(const row of dataRows)for(const a of row){
       if(!a[5])continue;
       const v=next();
       const omit=[24595,48122].includes(id)?window.CharacterData.radicalStrokes(v,s):null;
       out+=add(a,v,id===24595?pen:ink,null,false,omit);
      }
     }else if(isName){
      let k=-1;
      for(let r=0;r<dataRows.length;r++){
       const row=dataRows[r],idx=row.findIndex(a=>a[5]===1);
       if(idx===0&&(id===31375||row.slice(1,3).some(a=>a[5]===1)&&row[1]?.[4]&&s.bstype==='gezi'))k++;
       const full=id===17914||id===56007||id===17913||id!==31375&&k>=nm.length||id===2549&&r>=9;
       const part=nm[Math.max(0,k)%Math.max(1,nm.length)];
       for(let j=0;j<row.length;j++){
        const a=row[j];if(!a[5])continue;
        const c=full?nm[(id===17913?j%4:j)%Math.max(nm.length,1)]:part;
        const step=!full&&idx===0&&j>0&&j<=strokes(c);
        const progress=id===56007?Math.max(0,strokes(c)-Math.floor(r/2)-Math.floor(j/Math.max(nm.length,1))):step?j:null;
        out+=add(a,c,a[5]===1&&!step?ink:pen,progress,step);
       }
      }
      if(id===17914&&!s.titlestr)out+=label('全名练习',57,26,680,60,34,gc);
      if(id===2549)out+=label('全名描写练习',226,667,340,32,20);
     }else if(id===949){
      for(const [xx,yy,ww,hh] of g){
       if(ww===hh)out+=char(next(),xx,yy,ww,hh);
       else{
        out+=label('(',xx,yy,14,hh,33,gc,sans)+label(')',xx+ww-14,yy,14,hh,33,gc,sans);
        for(let k=1;k<4;k++)out+=path('M'+(xx+3+k*24)*mm+' '+yy*mm+'v'+hh*mm,gc,.13,'.3 .6');
       }
      }
     }else if([47245,47246].includes(id)){
      for(const [xx,yy,ww,hh] of g.filter(a=>a[3]===36)){
       const above=g.some(a=>a[0]===xx&&a[3]<24&&Math.abs(a[1]+a[3]-yy)<3);
       if(above){
        const v=words[pos++]||'';
        out+=label(window.pinyinPro.pinyin(v),xx,yy-20,ww,19,15,ink,'LocalPinyin')+label(v,xx+4,yy,ww-8,hh,34,pen);
       }
       if(id===47245)out+=label('(',xx,yy,12,hh,30,gc,sans)+label(')',xx+ww-12,yy,12,hh,30,gc,sans);
       else out+=line(xx,yy+hh,xx+ww,yy+hh);
      }
     }else if([948,29998].includes(id)&&first){
      for(const row of dataRows){
       const v=words[pos++]||'';
       row.forEach(([xx,yy,ww,hh],j)=>{
        if(ww>hh*1.25)out+=label('(',xx,yy,14,hh,hh*.87,gc,sans)+label(')',xx+ww-15,yy,14,hh,hh*.87,gc,sans);
        if(!j)out+=label(v,xx+9,yy,ww-18,hh,hh*.8,ink);
       });
      }
     }else if(isPoem){
      const vertical=/竖|春联/.test(name),orderedCells=[...g].sort((a,b)=>vertical?(b[0]-a[0]||a[1]-b[1]):(a[1]-b[1]||a[0]-b[0]));
      for(const a of orderedCells)if(a[5]||!g.some(z=>z[5]))out+=add(a,next(),a[5]===2?pen:ink);
      if(first&&y>168&&!s.titlestr)out+=label(name.includes('七')?'早发白帝城':name.includes('春联')?'新春':'登鹳雀楼',x,y-86,w,62,32,ink);
     }else if(nums){
      for(const row of dataRows){
       if(row.some(z=>z[5]===1))head=next();
       for(const a of row)if(a[5])out+=add(a,head,a[5]===1?ink:pen);
      }
     }else{
      let lastRow=[];
      for(const row of dataRows){
       const items=row.filter(a=>a[5]!==3&&a[5]!==4),filled=items.filter(a=>a[5]),rY=row[0][1];
       const base=items.filter(a=>a[4]&&a[2]>=38);
       const inked=base.filter(a=>a[5]===1);
       const one=diy&&![37122,43764,17193].includes(id)&&(singleRow||inked.length<=1||items.some(a=>a[2]>80))&&first;
       const isTrace=one&&['gezi','only'].includes(s.bstype);
       if(one&&filled.length){
        const begins=inked.length||!head||items.some(a=>a[2]>=80);
        if(begins)head=next();
        if(head&&begins&&id===43549){
         const [,gloss='',ex='']=lines[pos-1]?.split('|')||[];
         out+=label(pos+'. '+head,x,rY-24,44,24,18,ink)+py(head,x+44,rY-24,36,24)+label(gloss,x+85,rY-24,91,24,16,'#88334b',sans,'start')+label(ex?'例句：'+ex:'',x+182,rY-24,w-182,24,16,'#386380','LocalKai','start');
        }
        let stroke=0;
        for(const a of items){
         if(!a[5])continue;
         const show=isTrace&&begins&&a!==inked[0]&&a[2]<80&&stroke<strokes(head);
         let c=head;
         if(!a[4]&&a[2]<65&&a[0]>x+w*.55){let ws=getWord(head).join('');c=ws[items.filter(v=>!v[4]&&v[0]<a[0]).length]||head}
         out+=add(a,c,a[5]===1&&!show?ink:pen,show?++stroke:null,show);
        }
       }else if(blanks){
        for(const a of items)if(a[4])out+=add(a,next(),ink);
       }else{
        const underPy=pyRows.some(pr=>pr.some(b=>Math.abs(b[1]+b[3]-rY)<4));
        let sampleRow=[],tr=0;
        for(const a of items){
         const [xx,yy,ww,hh,k,role]=a;
         if(!k&&ww>hh*1.45){
          const v=words[pos++]||'';
          if(s.cgtype==='kh')out+=label('('+v+')',xx,yy,ww,hh,hh*.7);
          else out+=line(xx,yy+hh,xx+ww-3,yy+hh)+label(v,xx,yy,ww,hh,hh*.7,role===2?pen:ink);
          continue;
         }
         if(!role){
          if(underPy&&s.hidenr!=='py'&&(s.hidenr==='wz'||s.hidenr==='wzsj'||!filled.length))choose(a,next());
          continue;
         }
         let c=role===2&&sampleRow.length?sampleRow[tr++%sampleRow.length]:role===2&&lastRow.length&&!filled.some(b=>b[5]===1)?lastRow[tr++%lastRow.length]:next();
         if(role===1)sampleRow.push(c);
         out+=add(a,c,role===2?pen:ink);
        }
        if(sampleRow.length)lastRow=sampleRow;
       }
       const firstChar=items.map(a=>slot.get(a)).find(Boolean);
       if(firstChar)annotations.push([rY,firstChar]);
      }
     }
     const assigned=[...slot.entries()].filter(z=>z[1]);
     const below=(xx,yy,ww,hh)=>{
      let best=Infinity,v='';
      for(const [a,c] of assigned){
       const dist=Math.abs(a[0]+a[2]/2-xx-ww/2)+Math.abs(a[1]-yy-hh)*1.4;
       if(dist<best){best=dist;v=c}
      }
      return best<Math.max(ww*.7,22)?v:'';
     };
     for(const a of g.filter(a=>a[5]===3)){
      let [xx,yy,ww,hh]=a;
      const c=below(xx,yy,ww,hh);
      if(c&&s.hidenr!=='py'&&s.hidenr!=='pywz'&&!(s.pytype==='none'&&String(src.pytype).trim()))out+=py(c,xx,yy,ww,hh,id===17914&&xx>250||id===3382&&xx>65?pen:ink);
     }
     for(const row of ordered){
      const seq=row.filter(a=>a[5]===4);if(!seq.length)continue;
      const [xx,yy,ww,hh]=seq[0],v=annotations.find(d=>d[0]>=yy-1)?.[1]||assigned[0]?.[1]||nm[0];
      out+=steps(v,xx,yy,Math.min(w+x-xx,seq.length*ww),hh);
     }
     if(first&&s.showNotes!==false&&id!==43549){
      for(const [xx,yy,ww,hh,fs,k] of plan.f){
       let v=annotations.find(d=>d[0]>=yy-3)?.[1]||assigned[0]?.[1];
       if(!v)continue;
       if(['(',')','（','）'].includes(k))out+=label(k,xx,yy,ww,hh,fs,gc,sans);
       else if(k==='画')out+=label(strokes(v)+'画',xx,yy,Math.min(ww,65),hh,fs);
       else if(k==='py'&&ww<116&&hh>12)out+=py(v,xx,yy,ww,hh);
       else if(k==='no')out+=label(String(1+annotations.filter(o=>o[0]<yy-5).length),xx,yy,ww,hh,fs);
      }
      if(id!==2669)for(const [xx,yy,ww,hh] of plan.l)out+=line(xx,yy+hh,xx+ww,yy+hh);
     }
    }
    if(id===25328)out+=rect(639,148,97,903)+label('批注',639,148,97,42,20);
    if(id===2669)out+=label('____年级____班　　 姓名：________________',68,116,435,32,17,ink,sans,'start');

    if(!plan.h.titlestr&&plan.b.length===1&&plan.b[0][1]>178&&!isPoem&&id!==31375&&!s.titlestr)out+=label(name,28,68,pw-56,64,32,gc,sans);
    draw(out);page++;
    if(isName&&id===31375&&page===1)continue;
    if(pos===start||isName||pos>=([948,47245,47246,29998,48487,37053].includes(id)?words.length:chars.length))break;
   }while(true);
  }
 }
 for(const str of entries)if(!specific(str))practice(str);
 return list;
}
window.MeasuredSheets={defaults,render,exams};
})();
