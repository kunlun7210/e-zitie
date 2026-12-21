(()=>{
// Local examples and measurements from the rendered worksheet controls (mm, px).
const words='book书本\nruler尺子\npencil铅笔\nschoolbag书包\npen钢笔\nteacher老师\nschool学校\nclass班级\nfriend朋友\nwindow窗户\nflower花朵\napple苹果\nwater水\ncat猫\ndog狗\nmonkey猴子\nrabbit兔子\ntiger老虎\nmother母亲\nfather父亲\nred红色\nblue蓝色\nyellow黄色\ngreen绿色';
const zh=words.split('\n').map(x=>x.replace(/^[a-z]+/,'')).join('\n'),latin=words.replace(/[\u3400-\u9fff]/g,'');
const letters=Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>c+' '+c.toLowerCase()).join('\n');
const article='    Learning a little every day makes a big difference. We read, write and ask questions. When we make mistakes, we try again.\n    A good book can open a window to the world.';
const list='□Unit 1\nname|/neɪm/|名字\nnice|/naɪs/|友好的\nschool|/skuːl/|学校\nstudent|/ˈstjuːdənt/|学生\nfriend|/frend/|朋友\nteacher|/ˈtiːtʃə/|老师\nclass|/klɑːs/|班级\npencil|/ˈpensəl/|铅笔\nruler|/ˈruːlə/|尺子\nbook|/bʊk/|书本';
const examples='name 名字|What is your name?你叫什么名字？\nnice 友好的|Nice to meet you.很高兴见到你。\nbook 书本|I have a book.我有一本书。|This is his English book.这是他的英语书。\nruler 尺子|This is my ruler.这是我的尺子。|My ruler is blue.我的尺子是蓝色的。\nclass 班级|We are in the same class.我们在同一个班。\nfriend 朋友|She is my friend.她是我的朋友。';
const phrases='□🖋 重点单词\n|1.储蓄，存钱\n|2.花费\n|3.商店\n|4.礼物\n|5.销售\n|6.零用钱\n|7.节约用水\n|8.买一本书\n|9.为……付款\n|10.多少钱\n|11.去购物\n|12.在商店里';
const head='[Name：][Class：][Date：        ]',school='[姓名：#40_#][班级：#35_#][评分：#25_#][日期：#35_#]',ruled='[Name：#40_#][Class：#40_#][Date：#30_#]';
const hand='xuminH.woff',sea='hwyHengShuiTi.woff';
const lookup={fonttype:hand,gsize:12,gzhjj:'50-30',khgd:8,lizifill:'#ebfeed',ljj:8,mh:1,mzcs:5,zckd:'380自动-自动',titlestr:'英语单词表练字帖',hzfsize:16};
const phrase={titlestr:'Unit 1 What do you do with money?',fgxxx:'dashedsolid',gc:'#2eaad0',jxcolor:'#0d5280',gsize:10,gzhjj:100,khgd:5,smwzwz:'sf',smwznoheight:true,wzsxpy:'0,0',hzfsize:16,zkljj:100};
const plain={titlestr:'英文脱格练习',headcont:'[Name:#40_#][Date:#25_#]',fonttype:sea,gsize:10,gzhjj:0,kh:1,xtcx:'0',jxcolor:'#c23a3a',tc:'#595959',ycybz:false,tcwy:true};
const moreWords='desk书桌\nchair椅子\npaper纸\nclock时钟\npupil学生\nbag书包\nmap地图\nbike自行车\ntrain火车\nkite风筝\nfarm农场\nsheep绵羊\nbread面包\nmilk牛奶\nwatermelon西瓜\nbasket篮子\ngarden花园';
const extraChinese=moreWords.replace(/^[a-z]+/gm,'');
const termList=list+'\npark|/pɑːk/|公园\nlake|/leɪk/|湖泊\nboat|/bəʊt/|小船\nriver|/ˈrɪvə/|河流\ntree|/triː/|树\nleaf|/liːf/|树叶\nbird|/bɜːd/|鸟\nsun|/sʌn/|太阳\n|\n|\n';
const phrasePractice='\n□4.8,🖋 重点短语\n|13.一双鞋\n|14.一杯水\n|15.在家里\n|16.去上学\n|17.在周末\n|18.打篮球\n|19.看电影\n|20.做作业\n|21.早起';
const jobs="\nfarmer|/ˈfɑːmə/|农民|A farmer grows rice.|农民种水稻。\ndriver|/ˈdraɪvə/|司机|The driver stops the bus.|司机停下公交车。\nprogrammer|/ˈprəʊɡræmə/|程序员|The programmer writes code.|程序员编写代码。\nnurse|/nɜːs/|护士|My sister is a nurse.|我姐姐是护士。\npilot|/ˈpaɪlət/|飞行员|The pilot flies a plane.|飞行员驾驶飞机。\ncook|/kʊk/|厨师|The cook makes soup.|厨师做汤。\nartist|/ˈɑːtɪst/|艺术家|The artist paints trees.|艺术家画树。";
const meanings='\nplay|/pleɪ/|v. 玩耍|n. 戏剧\nwatch|/wɒtʃ/|v. 观看|n. 手表\nwater|/ˈwɔːtə/|n. 水|v. 浇水\npark|/pɑːk/|n. 公园|v. 停车\nwork|/wɜːk/|n. 工作|v. 工作\ncook|/kʊk/|n. 厨师|v. 烹饪\nmatch|/mætʃ/|n. 比赛|v. 匹配\nwell|/wel/|adv. 好地|n. 井\nright|/raɪt/|adj. 正确的|n. 右边\nclean|/kliːn/|adj. 干净的|v. 打扫\nopen|/ˈəʊpən/|adj. 开着的|v. 打开\nfall|/fɔːl/|n. 秋天|v. 落下\nplant|/plɑːnt/|n. 植物|v. 种植\nfast|/fɑːst/|adj. 快的|adv. 快速地\nwalk|/wɔːk/|v. 走路|n. 散步';
const english={
 1013:['letters',1,letters.replace(/^([MTWY]) /gm,'$1'),{fonttype:hand,cgjj:0,fgxxx:'on',gc:'#999999',gzhjj:75,headcont:'[Name：][Class：][Date：              ]',jxcolor:'#ff9999',mkgz:'ljiiijiiiii',mzcs:10,tc:'#ff9999',tcwy:true,xtcx:'1',zckd:176,dwxys:'#c1c1c1,0,2,0.5,17.86'}],
 3871:['plain',1,article,{...plain,gc:'#ffffff'}],
 10577:['translate',1,zh+'\n'+extraChinese.split('\n').slice(0,9).join('\n'),{yzy:'3,1',yzyns:10,ppd:'35-8-15-8',gc:'#4f4f4f',jxcolor:'#895634',xtcx:'2',gzhjj:38,smwzwz:'sf',tcwy:true,titlestr:'单词默写：汉译英',headcont:school}],
 10578:['meaning',1,latin+'\ndesk\nchair\npaper',{yzy:'3,1',yzyns:10,ppd:'38-8-17-8',fonttype:sea,gsize:10,gzhjj:140,gc:'#4f4f4f',jxcolor:'#895634',xtcx:'2',mh:0,mzcs:1,tcwy:true,titlestr:'英译汉默写',headcont:school,subheading:'把单词意思写在下方'}],
 17485:['repeat',1,words+'\ndesk书桌',{yzy:'2,1',yzyns:6,ppd:'35-8-17-8',fgxxx:'dotted',xtcx:'2',gzhjj:88,smwznoheight:true,tcwy:true,titlestr:'点击标题文字可修改',titleFirstOnly:true,headcont:'[name:][class:                    ]'}],
 18320:['bilingual',1,'您好|hello\n请坐|sit down please\n谢谢|thank you\n不客气|You are welcome\n对不起|I\'m sorry',{fonttype:hand,titlestr:'中英词对照练习',headcont:'[姓名：][班级：][日期：             ]',ppd:'8-15-17-15',gsize:15,gzhjj:140,n:12,bsxs:true,xsxm:'bhs',syxx:' ',mzcgsl:1,pytype:'dz',mzcs:2,bsmb:'#ff9999'}],
 23542:['letters',1,letters,{yzy:'2,1',yzyns:6,ppd:'38-7-15-7',fonttype:sea,cgjj:0,fgxxx:'on',gc:'#999999',gzhjj:65,jxcolor:'#777777',mkgz:'ljjjiiiiii',mzcs:10,tc:'#f9c1c1',tcwy:true,xtcx:'1',zckd:180,dwxys:'#ffffff,0,0,5,18.26',titlestr:'英文字母练习纸',headcont:school}],
 25295:['dictation',4,'ruler尺子\nname\nbook\nhand\n苹果\n老师\n学校\n班级\n#句子\nI like reading.我喜欢阅读。\n_\n_\n_\n_',{ppd:'18-18-150-18',titlestr:'每日英语单词句子听写纸',wordCaption:'单词:',sentenceCaption:'短语/句子:',headcont:'[姓名：#40_# 班级：#30_# 学号：#20_#][第#20_#天]',gc:'#4f4f4f',gsize:10,gzhjj:96,smwznoheight:true,zkljj:20,tcwy:true}],
 25297:['correct',3,zh.split('\n').slice(0,18).join('\n')+'\n#句子\n|请打开这本书。\n|这是我的老师。\n_\n_\n_\n_',{ppd:'41-46-137-17',correctionCaption:'订 正 栏',titlestr:'每日英语单词句子听写纸',wordCaption:'单词:',sentenceCaption:'短语/句子:',headcont:'[姓名：#40_#班级：#30_#学号：#20_#][第#15_#天]',gc:'#4f4f4f',gsize:10,gzhjj:90,smwznoheight:true,zkljj:20,tcwy:true}],
 26929:['word',1,termList,{...lookup,hzfsize:18}],
 27483:['guide',1,article,{...plain,gc:'#aaaaaa',fgxxx:'dottedsolid'}],
 32950:['side',1,zh+'\n'+extraChinese,{titlestr:'单词默写：汉译英',headcont:'[姓名：#40_#][班级：#30_#][日期：#25_#][评分：#20_#]',yzy:'2,1',ppd:'38-15-15-45',gc:'#777777',fgxxx:'dotted',gzhjj:80,smwznoheight:true,hzfsize:20,tcwy:true}],
 37989:['word',1,termList,{...lookup,fgxxx:'on',gzhjj:'50-40',kh:1,zckd:'380自动-280'}],
 39550:['examples',1,examples,{fonttype:hand,headcont:head,footcont:'[ ][第 #页码# 页][ ]',fgxxx:'on',gc:'#777777',tc:'#feb2b2',gzhjj:88,mkgz:'j-l',smwznoheight:true}],
 42469:['side',2,zh+'\n'+extraChinese,{titlestr:'单词默写：汉译英',headcont:ruled,ppd:'15-15-17-48',gzhjj:80,smwznoheight:true,zkljj:460,tcwy:true}],
 42472:['answer',2,latin+'\ndesk\nchair\npaper',{titlestr:'单词英译汉',headcont:ruled,ppd:'15-48-17-15',fgxxx:'dotted',gzhjj:80,zkljj:500,khgd:10}],
 49934:['parts',1,'name|/neɪm/|n. 名字|vt. 命名|adj. 著名的\nbook|/bʊk/|n. 书本|v. 预订\nlight|/laɪt/|n. 光|adj. 轻的|v. 点亮'+meanings,{headcont:'[Name：][Class：][Date：            ]',fgxxx:'dottedsolid',fonttype:sea,gc:'#666666',gsize:10,gzhjj:94,mzcs:2,smwznoheight:true,tcwy:true}],
 50051:['phrases',2,phrases+phrasePractice,{...phrase,tcwy:true}],
 50193:['phrases',2,phrases+'\n#重点句子\n|1. 你存钱了吗？\n|2. 我每周都会存钱。\n|3. 这本书多少钱？\n@@\n'+phrasePractice.trim().replace('□4.8,','□')+'\n#重点句子\n|4. 我打算买一份生日礼物。\n|5. 我们一起去购物吧。',{...phrase,wordCaption:'🖋 重点单词',sentenceCaption:'🖋 重点句子'}],
 58127:['split',1,'stu+dent|/ˈstjuːdənt/|学生\ntea+cher|/ˈtiːtʃə/|教师\npen+cil|/ˈpensəl/|铅笔\nwin+dow|/ˈwɪndəʊ/|窗户\nair+plane|/ˈeəpleɪn/|飞机\nfoot+ball|/ˈfʊtbɔːl/|足球\nrain+bow|/ˈreɪnbəʊ/|彩虹\nre+cep+tion+ist|/rɪˈsepʃənɪst/|接待员',{...lookup,titlestr:'',fonttype:sea,cgjj:6,fgxxx:'dotted',gzhjj:'60-30',kh:1,tc:'#cccccc',ybzc:'#000000',zckd:'350自动-330',hzfsize:18}],
 59975:['word',1,"□Unit 1 People at work\ndoctor|/ˈdɒktə/|医生|What does he do? He's a doctor.|他是做什么的？他是一名医生。\nteacher|/ˈtiːtʃə/|教师|She is my teacher.|她是我的老师。"+jobs,{...lookup,titlestr:'英语词汇表同步练字帖',subheading:'外研版',headcont:'[Name:#45_#][Class:#35_#][Date:#35_#]',footcont:'[][#页码#][]',ppd:'12-15-12-15',fonttype:sea,cgjj:8,fgxxx:'on',gc:'#44b87e',gsize:10,gzhjj:'30-30',kh:1,ljj:6,mzcs:6}]
};

const target=x=>({'18320':'ensxsg','23778':'fmmb','17074':'zika','51321':'zika','18325':'kkt','47934':'wzlz','17914':'xingmingzdzt','31375':'xingmingzdzt','56007':'xingmingzdzt','25533':'xingmingzdzt','25560':'xingmingzdzt','31248':'xingmingzdzt','31371':'xingmingzdzt'}[x.id]||x.url);
function settings(x){
 const name=x.title,id=x.id,en=english[id],has=k=>x.tags.includes(String(k)),t=target(x);
 if(en){
 const [layout,cols,words,opts]=en;
 return {styleId:id,words,layout,measuredEnglish:true,englishLayoutVersion:5,yhjgz:cols,zkljj:20,ppd:'15-15-17-15',yzy:'1,1',yzyns:0,yzynszx:0,
   titlestr:'',headcont:'',footcont:'',cborder:'0',fonttype:'HengShuiTi1.woff',mkgz:'lj',gsize:12,fsize:100,tcwy:false,fgxxx:'solid',xtcx:'1-0.5',smwznoheight:false,smwzwz:'xf',
   mh:1,kh:0,gzhjj:88,zckd:'自动',mzcs:3,cgjj:10,hzfsize:18,tc:'#cccccc',gc:'#13b061',jxcolor:'#ff3d00',ybzc:'#333333',wzsxpy:'0',
   splitFirst:'#e73562',splitSecond:'#1c76cc',wordCaption:'单词：',sentenceCaption:'短语 / 句子：',correctionCaption:'订正栏',
   titleColor:({25295:'#000000',25297:'#000000',10577:'#666666',10578:'#666666',23542:'#000000',32950:'#666666',50051:'#666666',50193:'#666666'})[id],
   ...opts};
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
   if(id==='31375')Object.assign(s,{yzy:'1,2',ppd:'28-18-18-18',mzztjy:'0-1-1-0-0',mh:2,kh:0,bstype:'gezi',pytype:' ',pygxs:false,tc:'#f9c1c1',bsmb:'#ff9999',gc:'#118ae7',gzhjj:'自动-12',n:11,gsize:'自动',ljj:4,gzyj:3,titlestr:'',headcont:'',cborder:'0'});
   if(id==='47773')Object.assign(s,{words:'春天 寻找 眉毛 野花\n解冻 脱掉 棉花 田野\n原来 大叔 太太 做客\n正在 书写 长河 美好\n动物 植树 碧空 如洗',bushoucolor:'#eb3939',kh:1,gsize:15,gc:'#33b880',pytype:'mh',t:'tzg'});
   if(id==='24786')Object.assign(s,{words:'横|一二三十土王|起笔稍顿，向右行笔，收笔轻按。\n竖|十干千中木下|行笔挺直，注意垂露和悬针的区别。',gc:'#333333',tc:'#b8b8b8',ppd:'12',t:'tzg'});
 }
 if(id==='17914')Object.assign(s,{ppd:'25-15-15-15',gc:'#13b061',tc:'#f9c1c1',n:11,gsize:'15-8',gzhjj:40,mh:2,kh:0,mzztjy:'0-0-0-1-0',pytype:'sh',cborder:'2-20-8',titlestr:'',headcont:'',gzyj:5,ljj:0});
 return window.MeasuredSheets?.defaults(x,s)||s;
}
window.StylePresets={settings,target,english};
})();
