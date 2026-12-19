(()=>{
const vocabulary='book书本\nschool学校\nruler尺子\nteacher老师\npencil铅笔\napple苹果\nstudent学生\nwater水\nmorning早晨\nfriend朋友\nflower花\nwindow窗户';
const alphabet=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>c+c.toLowerCase());
const examples='book书本|I have a book.我有一本书。\nrule规则|We follow the rules.我们遵守规则。\nname名字|What is your name?你叫什么名字？';
const phrases='save money存钱\npay for支付\nat the store在商店\non sale打折出售\nbuy a gift买礼物\nhow much多少钱';
const unit='Unit 1 What do you do with money?';
const blue={gc:'#42a4da',jxcolor:'#42a4da',titlestr:unit,headcont:'[重点单词]',gsize:10};
const list='name|/neɪm/|名字\nnice|/naɪs/|美好的\nschool|/skuːl/|学校\nstudent|/ˈstjuːdənt/|学生';
const english={
 1013:['letters',1,alphabet.join('\n'),{mzcs:10,tc:'#fa7777',gc:'#888888',jxcolor:'#888888',fgxxx:'dotted',gsize:12}],
 3871:['plain',1,'Practice makes perfect.\nA good beginning is half done.\nWhere there is a will, there is a way.',{titlestr:'英文脱格练习',gc:'#ba4937',ybzc:'#2a4875',gsize:10,kh:1}],
 10577:['translate',3,vocabulary,{titlestr:'单词默写：汉译英',gc:'#625650',smwzwz:'sf',gsize:11}],
 10578:['meaning',3,vocabulary,{titlestr:'英译汉默写',gc:'#625650',gsize:11}],
 17485:['repeat',2,vocabulary,{mzcs:3,gsize:9,gzhjj:32}],
 18320:['bilingual',1,'hello你好\nschool学校\nbook书本\nfriend朋友',{titlestr:'中英词对照练习',gsize:12,tc:'#bed9cf'}],
 23542:['letters',2,alphabet.slice(0,13).flatMap((c,i)=>[c,alphabet[i+13]]).join('\n'),{titlestr:'英文字母练习纸',mzcs:4,tc:'#ff9999',gc:'#999999',fgxxx:'on',gsize:11}],
 25295:['dictation',4,Array(24).fill('_').join('\n')+'\n#句子\n_\n_\n_\n_', {titlestr:'每日英语单词句子听写纸',gc:'#777777',cborder:'2-8',gsize:10}],
 25297:['correct',3,vocabulary+'\n#句子\n_\n_\n_', {titlestr:'每日英语单词句子听写纸',gc:'#777777',cborder:'2-8',gsize:10}],
 26929:['word',1,list,{mh:1,mzcs:6,titlestr:'英语单词表练字帖',headcont:'[Unit 1]',gsize:11}],
 27483:['guide',1,'Practice makes perfect.\nWe learn something new every day.\nNever give up.',{titlestr:'英文脱格练习',gc:'#ba4937',ybzc:'#2a4875',kh:1,gsize:10}],
 32950:['side',2,vocabulary,{titlestr:'单词默写：汉译英',gc:'#888888',kh:1}],
 37989:['word',1,list,{mh:2,mzcs:5,titlestr:'英语单词表练字帖',headcont:'[Unit 1]'}],
 39550:['examples',1,examples,{tc:'#f39494',gc:'#777777',mzcs:3,mkgz:'j-ljj',gsize:10,gzhjj:28}],
 42469:['side',2,vocabulary,{titlestr:'单词默写：汉译英',gsize:11}],
 42472:['answer',2,vocabulary,{titlestr:'单词英译汉',gsize:11}],
 49934:['parts',1,'name|/neɪm/|n. 名字|vt. 命名\nbook|/bʊk/|n. 书本|v. 预订\nlight|/laɪt/|n. 光|adj. 轻的',{gc:'#999999',mzcs:2,gsize:11}],
 50051:['translate',2,phrases,blue],
 50193:['translate',2,phrases+'\n#重点句子\nHow much is this book?这本书多少钱？\nI save money every week.我每周存钱。',blue],
 58127:['split',1,'stu/dent|/ˈstjuːdənt/|学生\nteach/er|/ˈtiːtʃə/|教师\npen/cil|/ˈpensəl/|铅笔',{mh:2,mzcs:4,gsize:10}],
 59975:['word',1,'doctor|/ˈdɒktə/|医生|She is a doctor.|她是一名医生。\nteacher|/ˈtiːtʃə/|教师|He is a teacher.|他是一名教师。',{titlestr:'英语词汇表同步练字帖',headcont:'[Unit 1 People at work]',mh:1,gsize:10}]
};
const target=x=>({'18320':'ensxsg','23778':'fmmb','17074':'zika','51321':'zika','18325':'kkt','47934':'wzlz','17914':'xingmingzdzt','31375':'xingmingzdzt','56007':'xingmingzdzt','25533':'xingmingzdzt','25560':'xingmingzdzt','31248':'xingmingzdzt','31371':'xingmingzdzt'}[x.id]||x.url);
function settings(x){
 const name=x.title,id=x.id,en=english[id],has=k=>x.tags.includes(String(k)),t=target(x);
 if(en){
 const [layout,cols,words,opts]=en;
 return {styleId:id,words,layout,yhjgz:cols,zkljj:45,mh:1,kh:0,gzhjj:40,tcwy:false,fgxxx:'solid',headcont:/1057|2529|32950/.test(id)?'[姓名：________][班级：________][日期：________][得分：____]':'[Name:    ][Class:    ][Date:    ]',...opts};
 }
 const s={styleId:id,titlestr:name.replace(/[（(]高级VIP[）)]/,''),words:'天地人日月山水田火',tcwy:false};
 if(/横/.test(name)&&/A[34]/.test(name))s.pagesize='297,210';
 if(/A3/.test(name))s.pagesize=name.includes('横')?'420,297':'297,420';
 if(has(11)||has(12))Object.assign(s,{headcont:'[姓名：________][班级：________][得分：________]',cborder:'2-15',gc:'#333333'});
 if(has(6)||['hpcylx','ciyusz','kpyxzzc','hskbishun','zczhtgxl'].includes(t))s.words='天空 大地 春天 学校 阳光 花朵 山川 河流';
 if(/成语/.test(name))s.words='风和日丽 春暖花开 山清水秀 鸟语花香';
 if(has(2))Object.assign(s,{pytype:'mh',pygxs:true,pyghideshow:true});
 if(has(5))s.bstype='gezi';
 if(/括号/.test(name))s.cgtype='kh';
 if(/横线|脱格/.test(name))Object.assign(s,{cgtype:'xhx',t:'shx'});
 if(/方格/.test(name))s.t='fg';
 if(/综合|方格括号|格子括号/.test(name))s.cigezuhe='all';
 if(/看拼音|填词/.test(name))s.hidenr='wz';
 if(/写拼音|注音练习/.test(name))s.hidenr='py';
 if(/圆角/.test(name))Object.assign(s,{gzyj:35,ljj:12});
 if(/擦除/.test(name))s.syxx='twl';
 if(/点阵/.test(name))s.syxx='ydx';
 if(/部首颜色/.test(name))s.bushoucolor='#db432d';
 if(/彩色/.test(name))s.colorstrokes='#ec5042,#2084c5,#269964,#e8a329';
 if(/补齐部首/.test(name))s.sjqbh='bs';
 if(/加宽|加大/.test(name))s.gsize=20;
 if(/8mm|8毫米/.test(name))s.gsize=8;
 if(/10毫米|10mm/.test(name))s.gsize=10;
 if(/作文格/.test(name))Object.assign(s,{t:'fg',tcwy:true,words:'春天来了，花开了。',gzhjj:10});
 if(/古诗|诗词|五言|七言|7言/.test(name))Object.assign(s,{words:/七言|7言/.test(name)?'两个黄鹂鸣翠柳\n一行白鹭上青天\n窗含西岭千秋雪\n门泊东吴万里船':'白日依山尽\n黄河入海流\n欲穷千里目\n更上一层楼',n:/七言|7言/.test(name)?7:5,wenzipl:name.includes('竖')?'sp':'hp',ycybz:true});
 if(/春联/.test(name))Object.assign(s,{words:'春回大地千山秀福满人间万户欢',wenzipl:'sp',gc:'#b32223',n:2,gsize:32});
 if(/文章/.test(name))s.words='春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。';
 if(/笔画|偏旁/.test(name))s.words='一丨丿人木水火土';
 const cols=name.match(/([234两双])列/);if(cols)s.yhjgz=Number(cols[1])||2;
 if(/竖排/.test(name))s.wenzipl='sp';
 if(t==='xingmingzdzt')Object.assign(s,{words:/2字/.test(name)?'李明':'张林羽',mzztjy:/全名/.test(name)?'0-1':'1-0',qmkhsl:1,pytype:has(2)?'mh':' ',tc:'#d6d6d6'});
 if(t==='shuzi')s.words=id==='59454'?'123456789(10)(11)(12)(13)(14)(15)(16)(17)(18)(19)(20)':'0123456789';
 if(t==='ssjslxt'||t==='csfjsf')s.words=id==='7793'?'25+36\n72-19\n36+49':id==='26824'?'13-5\n14-6\n12-7':'';
 if(t==='fmmb')s.words='我的练字本';
 if(t==='pinyin'||t==='pyzmss')s.words='a o e i u ü b p m f d t n l';
 if(t==='kkt')s.words=id==='23822'?'春|春天|9\n秋|秋天|9':'天地人日月';
 if(id==='23822')s.tablehead='生字,20mm|组词|笔画,20mm';
 if(t==='kjztc')s.words='【春天】来了，【花朵】开了。\n我在【学校】写字。';
 if(t==='kbxl')s.words='○∿△∞⌁╱';
 if(t==='diyszmb'){s.mh=1;s.kh=1;s.zkxh=/序号|目录/.test(name)?1:0;s.sktfillcolor='#eff9f5';s.autoheight=true;}
 if(has(13)){
   const sections={
     6380:'填表|春夏秋冬\n组词|花雨山水风云\n临写|山明水秀鸟语花香\n诗句|白日依山尽，黄河入海流。\n方格|欲穷千里目，更上一层楼。\n横线|少年易老学难成，一寸光阴不可轻。',
     13439:'拼音|美丽家乡朋友学习\n组词|春夏秋冬明亮\n填表|诗书画月\n临写|认真书写端正坐姿\n诗句|千山鸟飞绝，万径人踪灭。\n横线|我的家乡一年四季都有美丽的风景。',
     23690:'临写|日月水火山田人口\n拼音|春天白云太阳小鸟\n方格|上下左右东西南北\n诗句|春眠不觉晓，处处闻啼鸟。\n横线|春天来了，小草绿了。\n横线|小鱼在水里游来游去。',
     58280:'拼音|蓝天白云小河田野\n组词|天日月山水火\n填表|风雨云雪\n临写|天空飘着朵朵白云\n诗句|好雨知时节，当春乃发生。\n横线|请用自己的话写一写春天的景色。',
     59011:'临写|山清水秀风和日丽\n组词|勤学苦练\n方格|读书破万卷，下笔如有神。\n填表|山水书画\n诗句|两个黄鹂鸣翠柳，一行白鹭上青天。\n横线|书山有路勤为径，学海无涯苦作舟。',
     59180:'临写|横平竖直撇捺舒展\n方格|心正则笔正\n组词|诗书画印\n填表|笔墨纸砚\n诗句|空山新雨后，天气晚来秋。\n方格|明月松间照，清泉石上流。',
     59266:'拼音|阳光空气学校花朵\n临写|春回大地万物复苏\n组词|花鸟鱼虫\n诗句|小荷才露尖尖角，早有蜻蜓立上头。\n方格|我爱我的家乡\n横线|碧绿的荷叶像一把把撑开的小伞。'
   };
   if(sections[id])Object.assign(s,{words:sections[id],exam:true,tc:['23690','59266'].includes(id)?'#e47074':'#b5b5b5',ppd:'12',n:3,t:'tzg'});
   if(id==='31375')Object.assign(s,{mzztjy:'1-0',mh:2,kh:0,bstype:'gezi',pytype:'none',pygxs:false,tc:'#fb9696',bsmb:'#ef5d5d',gc:'#76aef5',gzhjj:12,n:12});
   if(id==='47773')Object.assign(s,{words:'春天 寻找 眉毛 野花\n解冻 脱掉 棉花 田野\n原来 大叔 太太 做客\n正在 书写 长河 美好\n动物 植树 碧空 如洗',bushoucolor:'#eb3939',kh:1,gsize:15,gc:'#33b880',pytype:'mh',t:'tzg'});
   if(id==='24786')Object.assign(s,{words:'横|一二三十土王|起笔稍顿，向右行笔，收笔轻按。\n竖|十干千中木下|行笔挺直，注意垂露和悬针的区别。',gc:'#333333',tc:'#b8b8b8',ppd:'12',t:'tzg'});
 }
 return s;
}
window.StylePresets={settings,target,english};
})();
