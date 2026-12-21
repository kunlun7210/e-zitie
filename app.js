/* Local app UI; all rendering and storage are performed in this browser. */
(async function () {
  'use strict';
  const $ = s => document.querySelector(s), E=Worksheet.esc, N=Worksheet.num;
  const form=$('#form'), modal=$('#modal');
  const auditMode=new URLSearchParams(location.search).has('audit');
  const assets=window.SheetAssets;
  try{await assets.ready;}catch(err){$('#preview').textContent=err.message;document.documentElement.dataset.ready='error';return;}
  const grids=[['tzg','田字格'],['mzg','米字格'],['jcg','交叉格'],['fg','方格'],['hgg','回宫格'],['mhg','米回格'],['thg','田回格'],['chg','长回宫'],['tch','田长回'],['mch','米长回'],['jgg','九宫格'],['shx','双横线'],['hxdwg','定位格'],['none','无格']];
  let template=TEMPLATES.find(t=>location.pathname.split('/').pop()===t.url)||TEMPLATES[0], state, result, page=0, all=false, version=0, timer, undo=[],redo=[],drag=null;
  const requestedStyle=new URLSearchParams(location.search).get('style');
  const preset=STYLES.find(x=>x.id===requestedStyle&&StylePresets.target(x)===template.id);
  const defaultKey='ezt-default-'+template.id+(preset?'-'+preset.id:'');
  const originalId=template.id;
  const englishTemplate=t=>/^(en|danci)/.test(t.id);
  const englishKeys=new Set(['ybzc','tc','fgxxx','mzcs','mh','kh','gzhjj','zckd','dwxys','fonttype','sysfont','wzsxpy','excolor','jxcolor','xtcx','lspacing','cgjj','mkgz','khgd','smwzwz','smwznoheight','enfstyle','enfweight','gezifill','tcwy','lizifill','ljj','ycybz','hzfsize','n','zin','showyc','kcgsl','yhjgz','zkljj','syxx']);
  const chineseKeys=new Set(['biaodianfuhao','yiwenwidth','dydzcolor','n','mh','kh','mhlk','ybzc','tc','bsmb','bsqbys','fonttype','sysfont','gzhjj','bstype','bsxs','pytype','pygxs','pygt','bshsl','pylk','pyfontcs','wzsxpy','bsfsize','syxx','hidenr','xsxm','jxsdyz','khgd','tcwy','talign','ljj','wenzipl','qbsl','qbys','sjqbh','mhpb','yhjgz','wzmhjz','szgs','szdx','zktype','myjl','zkbj','dkzj','zhuyinge']);
  for(const key of ['qdsd','bslkys','lizifill','ycybz','yn','hgtype','fzxlx','zin','lspacing','wzsxwz','zkljj','yeshu','pyghideshow','hzfsize','cgtype','cgjj','showyc','mzcgsl','kcgsl','cigezuhe','khfsize','tchwkg','direction','qbmh','dzgezi','fzwzsize','ygzjgc'])chineseKeys.add(key);
  for(const key of ['bushoucolor','xsszbs','bhjtcolor','bhxtype','jtbhcx','szxspp','showdaewm','justifyContent','xsxhx','zczgs','zkxh','gzbsmb','cchqdcolor'])chineseKeys.add(key);
  for(const key of ['tablehead','colorstrokes','zucipinyin','qmkhsl','mzztjy','autoheight','sktfillcolor','fjtype','syzdbh'])chineseKeys.add(key);
  function read(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
  function store(key,val){try{localStorage.setItem(key,JSON.stringify(val));return true;}catch{toast('浏览器存储已满，请下载 .ezt 文件保存。');return false;}}
  function defaultWords(t){
    if(t.defaultWords!==undefined)return t.defaultWords;
    if(t.id==='kong')return '';
    if(t.id==='kbxl')return '○∿△∞⌁╱';
    if(t.id==='fmmb')return '我的练字本';
    if(englishTemplate(t))return t.id==='endzm'?'Aa\nBb\nCc\nDd\nEe':'';
    if(t.id==='pinyin'||t.id==='pyzmss')return 'a\no\ne\ni\nu\nü\nb\np\nm\nf';
    if(t.id==='shuzi')return '0123456789';
    if(/xingming/.test(t.id))return '张林羽';
    if(['wenzlx','wzlz','ybsf','wenzhxg','spwzzt','sptzgzt','pywz'].includes(t.id))return '春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。';
    if(['ciyusz','hpcylx','hskbishun','kpyxzzc'].includes(t.id))return '你好 学习 认真 书写';
    return '';
  }
  function defaults(t){
    const d={pagesize:'210,297',yzy:'1,1',showpageon:0,cborder:'0',ppd:'15-15-17-15',gc:'#13b061',t:'tzg',gsize:'自动',gzyj:0,bjtmd:100,fsize:100,n:12,mh:1,kh:0,mhlk:0,tc:'#cccccc',ybzc:'#000000',bsmb:'#ff9999',gzhjj:'自动',syxx:'fill',bstype:'none',bshsl:0,pytype:'none',fonttype:'LocalKai',sysfont:'',titlestr:'',headcont:'',footcont:'',overlays:[],seed:Date.now()%2147483647,problemCount:30,mathCols:3,mathMax:20,mathOp:'+',englishSize:8,interval:'all'};
    Object.assign(d,{papercx:'0',toolbc:false,yzyns:0,yzynszx:0,secondfont:''});
    if(englishTemplate(t))Object.assign(d,{englishLayoutVersion:2,fgxxx:'solid',xtcx:'2-0.5',excolor:'',jxcolor:'#ff3d00',cgjj:10,mzcs:3,mkgz:'l-l',zckd:'自动',dwxys:'',wzsxpy:'0',lspacing:0,enfstyle:false,enfweight:false,smwznoheight:false,smwzwz:'xf',hzfsize:18,lizifill:'',gezifill:'',tcwy:false,khgd:'默认',ljj:8,ycybz:false,showyc:true,kcgsl:0,zin:3});
    for(const f of t.fields){
      if(['words','fonttype','mobanfile','zttitle','newwin'].includes(f.name))continue;
      if(f.tag==='select'){const o=f.options.find(x=>Object.hasOwn(x,'selected'))||f.options[0];if(o)d[f.name]=o.value;}
      else if(f.type==='checkbox')d[f.name]=Object.hasOwn(f,'checked');
      else if(f.value!==undefined)d[f.name]=f.value;
      else if(f.tag==='textarea')d[f.name]=f.text;
    }
    if(['kpyxz','pyhz','hpcylx','kpyxzzc','pyzdyszlx','szpyzcmx','pywz'].includes(t.id)&&(!d.pytype||d.pytype.trim()===''))d.pytype='first';
    if(englishTemplate(t)){const opts=t.fields.find(f=>f.name==='fonttype')?.options||[];d.fonttype=(opts.find(o=>Object.hasOwn(o,'selected'))||opts[0])?.value||'HengShuiTi1.woff';}
    if(t.id==='bhlzlzt')d.mh=2;
    if(t.id==='danci'&&d.gsize==='自动')d.gsize='12';
    if(t.id==='wzlz')d.t='shx';
    if(t.id==='csbsqh'){d.gc='#82b1d0';d.tc='#d6a8b5';}
    d.words=defaultWords(t);if(preset&&t.id===template.id)Object.assign(d,StylePresets.settings(preset));return d;
  }
  function normalize(s){
    if(!s||typeof s!=='object')throw Error('字帖文件格式错误');
    const d={...defaults(template),...s};
    if(preset&&s.styleId&&!s.measuredChinese&&!s.planVersion&&!d.measuredEnglish)d.measuredChinese=false;
    if(preset&&StylePresets.english[preset.id]&&s.styleId&&!s.measuredEnglish&&s.layout){
      d.measuredEnglish=false; // Keep older .ezt files on their original layout.
    }
    if(englishTemplate(template)&&!s.englishLayoutVersion){d.englishLayoutVersion=2;if(!s.sysfont&&!s.customFont)d.fonttype=defaults(template).fonttype;}
    if(!/^\d+(\.\d+)?,\d+(\.\d+)?$/.test(String(d.pagesize)))throw Error('纸张格式应为：210,297（毫米）');
    const wh=String(d.pagesize).split(',').map(Number);if(wh.some(x=>x<50||x>1200))throw Error('纸张宽高须为 50–1200 毫米');
    for(const key of ['words','titlestr','headcont','footcont','sysfont'])d[key]=String(d[key]||'');
    for(const key of ['gc','tc','ybzc','bsmb'])if(/^#[\da-f]{3}$/i.test(d[key]))d[key]='#'+d[key].slice(1).split('').map(c=>c+c).join('');
    d.overlays=Array.isArray(d.overlays)?d.overlays.slice(0,100).filter(x=>['text','image','grid','qr'].includes(x.type)):[];
    return d;
  }
  let savedDefaults=auditMode?{}:read(defaultKey,{});
  if(preset&&window.SheetPlans?.[preset.id]&&!savedDefaults.planVersion)savedDefaults={};
  if(preset&&StylePresets.english[preset.id]&&!savedDefaults.measuredEnglish)savedDefaults={};
  if(englishTemplate(template)&&!savedDefaults.englishLayoutVersion)delete savedDefaults.fonttype;
  state=normalize({...defaults(template),...savedDefaults});
  const pending=auditMode?null:sessionStorage.getItem('ezt-import');
  if(pending){try{const p=JSON.parse(pending);if(p.template===template.id){state=normalize(p.state);sessionStorage.removeItem('ezt-import');}}catch{}}
  function field(name,label,opts={}){
    let control='', value=state[name]??'';
    if((state.measuredChinese||state.measuredEnglish)&&opts.options&&!opts.options.some(o=>String(o[0])===String(value)))opts={...opts,options:[[value,String(value).trim()||'默认'],...opts.options]};
    if(opts.options)control=`<select name="${name}" aria-label="${E(label)}">${opts.options.map(o=>`<option value="${E(o[0])}" ${String(o[0])===String(value)?'selected':''}>${E(o[1])}</option>`).join('')}</select>`;
    else if(opts.type==='checkbox')control=`<input type="checkbox" name="${name}" aria-label="${E(label)}" ${value?'checked':''}>`;
    else control=`<input name="${name}" type="${opts.type||'text'}" aria-label="${E(label)}" value="${E(value)}" ${opts.min!==undefined?`min="${opts.min}"`:''} ${opts.max!==undefined?`max="${opts.max}"`:''} ${opts.step?`step="${opts.step}"`:''} ${opts.list?`list="${opts.list}"`:''}>`;
    return `<label class="control ${opts.class||''}" ${opts.help?`title="${E(opts.help)}"`:''}><span>${E(label)}</span>${control}${opts.help?'<i class="help-dot">?</i>':''}</label>`;
  }
  function englishControls(){
    const labels={mkgz:'间隔描字',dwxys:'定位线',fonttype:'英文字体',sysfont:'系统字体',hzfsize:'汉字字号'};
    const colorKeys=new Set(['ybzc','tc','jxcolor','excolor','gezifill','lizifill']);
    const seen=new Set(),basic=[],more=[];
    for(const f of template.fields){
      const key=f.name;if(!englishKeys.has(key)||seen.has(key))continue;seen.add(key);
      let html;
      if(key==='dwxys')html=`<div class="control"><span>定位线</span><button type="button" id="guideline-settings">设置</button><input type="hidden" name="dwxys" value="${E(state.dwxys)}"></div>`;
      else{
        const opts={help:f.help,type:f.type==='checkbox'?'checkbox':colorKeys.has(key)?(['excolor','gezifill','lizifill'].includes(key)?'text':'color'):f.type==='number'?'number':'text',min:f.min,max:f.max};
        if(f.tag==='select')opts.options=f.options.map(o=>[o.value,o.text]);
        html=field(key,labels[key]||f.label||key,opts);
      }
      (f.advanced?more:basic).push(html);
    }
    if(!seen.has('hzfsize'))more.push(field('hzfsize','汉字字号',{type:'number',min:6,max:80,help:'译文和音标的字号，单位像素。'}));
    $('#main-controls').innerHTML=basic.join('');
    $('#more-controls').innerHTML=more.join('')+'<button type="button" id="font-import">导入字体文件</button>';
    if($('#guideline-settings'))$('#guideline-settings').onclick=guidelineDialog;
    const wordField=template.fields.find(f=>f.name==='words');if(wordField?.placeholder)$('#words').placeholder=wordField.placeholder;
  }
  function measuredControls(){
    const mode=state.layout;
    if(mode==='bilingual')state.showCount??=true;
    const hints={
      letters:'每行一个字母组，例如 A a。间隔描字中的 l 是样字，j 是描字，i 留空。',
      split:'输入 stu+dent|/ˈstjuːdənt/|学生。加号或斜杠分色，练习区自动合并。',
      word:'每行输入 单词|音标|释义|英文例句|例句翻译。例句可省略。用 □Unit 1 新建单元。',
      examples:'每行输入 单词释义|例句译文。多个例句用 | 隔开，例如 book书本|I have a book.我有一本书。',
      bilingual:'每行输入 中文词语|英文，例如 你好|hello。也可用逗号分隔纯中文词语。',
      parts:'用 | 分隔单词、音标和多组词性与释义，例如 book|/bʊk/|n. 书|v. 预订。',
      phrases:'□ 开头为小标题。输入 |中文 显示提示，#重点句子 以下改用通栏。每行一项。',
      side:'只输入中文可留空练习区，输入 book书本 可在格内显示英文。',
      meaning:'每行一个英文单词，下方留白写中文。',
      translate:'每行一个中文词语，先从上往下排列，填满后换栏。',
      answer:'每行一个单词。同一行左右排列，每个单词右侧留出译文横线。',
      repeat:'每行一个英文单词，后接中文释义。左栏写满后再排右栏。',
      guide:'输入英文段落，超长内容自动换行。每个示范行后可加空行。',
      plain:'输入英文段落，按实际字宽换行。将格子颜色设为白色可仅保留基线。'
    };
    const fields=[];
    if(!state.titleColor)state.titleColor=['guide','plain'].includes(mode)?'#952727':state.gc;
    if(['dictation','correct'].includes(mode)){
      hints[mode]='单词和短语分区填写。□ 开头插入空段或小标题。每行一个单词或中文提示，_ 表示空位，#句子 后面的内容单独排版。';
      for(const [key,label] of [['wordCaption','单词栏名'],['sentenceCaption','句子栏名'],['correctionCaption','订正栏名']])fields.push(field(key,label));
    }
    if(mode==='split'){
      fields.push(field('splitFirst','分色一',{type:'color'}),field('splitSecond','分色二',{type:'color'}));
    }
    if(mode==='bilingual'){
      const source=TEMPLATES.find(t=>t.id==='ciyusz');
      for(const name of ['n','mzcgsl','pytype','xsxm','syxx','bsxs']){
        if(form.elements.namedItem(name))continue;
        const f=source.fields.find(f=>f.name===name);
        const opts=f.tag==='select'?{options:f.options.map(o=>[o.value,o.text])}:name==='bsxs'?{type:'checkbox'}:{type:'number',min:name==='n'?2:0,max:40};
        fields.push(field(name,f.label||name,opts));
      }
      if(!$('#pinyin-edit'))fields.push('<button type="button" id="pinyin-edit">校正拼音</button>');
    }
    if(state.styleId==='17485')fields.push(field('titleFirstOnly','首页标题',{type:'checkbox',help:'只在第一张纸上显示标题。使用 @@ 设置分页面标题时按输入内容显示。'}));
    if('subheading' in state)fields.push(field('subheading','附加标题'));
    if(state.titlestr!==undefined)fields.push(field('titleColor','标题颜色',{type:'color'}));
    $('#main-controls').insertAdjacentHTML('beforeend',fields.join(''));
    $('.hint').textContent=(hints[mode]||'每行输入一项。')+' 输入 @@ 分页。';
    const info=$('#style-info');
    const select=document.createElement('select');
    select.setAttribute('aria-label','切换英文样式');
    select.style.cssText='max-width:100%;height:32px;padding:0 6px;background:white;border:1px solid #ddd;border-radius:3px';
    for(const item of STYLES.filter(x=>x.tags.includes('4'))){
      const option=new Option(item.title,item.id,false,item.id===state.styleId);
      select.add(option);
    }
    select.oninput=e=>e.stopPropagation();
    select.onchange=e=>{
      e.stopPropagation();
      const item=STYLES.find(x=>x.id===select.value);
      if(!item)return;
      const link='zitie-'+StylePresets.target(item)+'.html?style='+item.id;
      const defaultsForStyle=preset?StylePresets.settings(preset):{};
      if(state.words!==defaultsForStyle.words||state.overlays?.length||state.background||undo.length){
        select.value=state.styleId;
        showModal('切换至「'+item.title+'」','<p>当前内容已修改。可以保留原文套用新样式，或载入新样式的示例。切换会重置排版设置和附加图层。</p><div class="modal-actions"><button id="switch-keep">保留文字</button><button id="switch-new">使用示例</button><button id="switch-cancel">取消</button></div>');
        $('#switch-cancel').onclick=()=>modal.close();
        $('#switch-new').onclick=()=>location.href=link;
        $('#switch-keep').onclick=()=>{sessionStorage.setItem('ezt-import',JSON.stringify({template:StylePresets.target(item),state:{...StylePresets.settings(item),words:state.words}}));location.href=link;};
      }else location.href=link;
    };
    info.querySelector('strong')?.replaceWith(select);
    if(['dictation','correct','phrases','bilingual'].includes(mode)){
      const paired=mode==='bilingual';
      const edit=document.createElement('button');
      edit.type='button';edit.textContent=paired?'中英对照编辑':'分区编辑';info.append(' ',edit);
      edit.id='edit-regions';
      edit.onclick=()=>{
        sync();
        if(state.styleId==='50193'){
          const groups=state.words.replace(/\r/g,'').split(/\n?@@\n?/);
          const parse=content=>{
            const lines=content.split('\n'),cut=lines.findIndex(v=>v.startsWith('#'));
            const left=lines.slice(0,cut<0?lines.length:cut),right=cut<0?[]:lines.slice(cut+1);
            return [left[0]?.startsWith('□')?left.shift().slice(1):state.wordCaption,left.join('\n'),cut<0?state.sentenceCaption:lines[cut].slice(1),right.join('\n')];
          };
          const section=(data,i)=>'<fieldset style="border:1px solid #ddd;margin:12px 0"><legend>第 '+(i+1)+' 组</legend><div class="modal-grid">'+
            dataInput('heading','词语栏标题',data[0])+dataInput('sub','句子栏标题',data[2])+
            dataInput('terms','单词和短语',data[1],'textarea')+dataInput('sentences','句子',data[3],'textarea')+'</div></fieldset>';
          showModal('分区编辑','<p>每行一项。每组另起一页，单词和句子独立续页。用 _ 留空。</p><div id="sections">'+groups.map((v,i)=>section(parse(v),i)).join('')+'</div><div class="modal-actions"><button id="append-section" type="button">新增一组</button><button type="button" class="primary" id="apply-parts">应用并预览</button></div>');
          const host=$('#sections');
          for(const el of host.querySelectorAll('textarea'))el.rows=7;
          $('#append-section').onclick=()=>{
            host.insertAdjacentHTML('beforeend',section([state.wordCaption,'',state.sentenceCaption,''],host.children.length));
            host.lastElementChild.querySelector('textarea').focus();
          };
          $('#apply-parts').onclick=()=>{
            const content=[...host.children].map(el=>{
              const [heading,sub,terms,sentences]=[...el.querySelectorAll('[data-key]')].map(input=>input.value);
              return ['□'+heading,terms,'#'+(sub||'重点句子'),sentences].filter(Boolean).join('\n');
            }).join('\n@@\n');
            checkpoint();state.words=content;$('#words').value=content;modal.close();refreshCount();renderNow();
          };
          return;
        }
        const lines=state.words.split('\n');
        const cut=lines.findIndex(v=>/^#.*(?:句子|短语)/.test(v));
        const marker=cut<0?(mode==='phrases'?'#重点句子':'#句子'):lines[cut];
        const left=paired?lines.map(v=>v.split('|')[0]):cut<0?lines:lines.slice(0,cut);
        const right=paired?lines.map(v=>v.split('|').slice(1).join('|')):cut<0?[]:lines.slice(cut+1);
        showModal(edit.textContent,'<p>'+(paired?'中英文按行配对，可留空。':'每行一项，句子区使用通栏。可用 _ 留空。')+'</p><div class="modal-grid">'+dataInput('first',paired?'中文':'单词和短语',left.join('\n'),'textarea',!paired)+dataInput('second',paired?'英文':'句子',right.join('\n'),'textarea',!paired)+'</div><div class="modal-actions"><button type="button" id="apply-parts">应用并预览</button></div>');
        const [a,b]=modal.querySelectorAll('textarea');
        a.rows=b.rows=7;
        $('#apply-parts').onclick=()=>{
          const l=a.value.split('\n'),r=b.value.split('\n');
          checkpoint();
          state.words=paired?Array.from({length:Math.max(l.length,r.length)},(_,i)=>(l[i]||'')+(r[i]?'|'+r[i]:'')).join('\n'):[a.value,b.value?marker+'\n'+b.value:''].filter(Boolean).join('\n');
          $('#words').value=state.words;modal.close();refreshCount();renderNow();
        };
      };
    }
    const back=info.querySelector('a');if(back)back.href='styles.html?tags=4';
  }

  function chineseControls(){
    const aliases={fonttype:'描字字体',sysfont:'系统字体',bsqbys:'笔顺前笔',pygt:'拼音格',pygxs:'显示拼音'};
    const basic=[],more=[],seen=new Set();
    for(const f of template.fields){
      const key=f.name;if(!chineseKeys.has(key)||seen.has(key))continue;seen.add(key);
      const opts={help:f.help,type:f.type==='checkbox'?'checkbox':!['lizifill','bushoucolor','bslkys','bhjtcolor','gzbsmb','cchqdcolor'].includes(key)&&/^#[\da-f]{3,8}$/i.test(state[key])?'color':f.type==='number'?'number':'text',min:f.min,max:f.max,class:['tablehead','colorstrokes'].includes(key)?'full-control':''};
      if(f.tag==='select')opts.options=f.options.map(o=>[o.value,o.text]);
      if(key==='mzztjy')opts.help='两项为单字、全名。五项依次为单字笔顺、按姓名顺序笔顺、全名描写、分列描写和空白页数。';
      const html=field(key,aliases[key]||f.label||key,opts);(f.advanced?more:basic).push(html);
    }
    if(template.fields.some(f=>f.name==='mkgz'))more.push(field('cellPattern','间隔描字',{help:'本地逐格规则：l为样字、j为描字、i为空格，按每行循环。留空使用模板默认。'}));
    more.push('<button type="button" id="font-import">导入字体文件</button><button type="button" id="pinyin-edit">校正拼音</button><button type="button" id="extra-data">编辑附加数据</button>');
    $('#main-controls').innerHTML=basic.join('');$('#more-controls').innerHTML=more.join('');
    const sourceWord=template.fields.find(f=>f.name==='words');if(sourceWord?.placeholder)$('#words').placeholder=sourceWord.placeholder;
  }
  function mathControls(){
    const wanted=new Set(['jjccysf','tkwz','yeshu','myhs','yhjt','tc','justifyContent','scts','sysfont','ybzc','ljj','gzhjj','zkljj','ssljj','minshu','maxshu','jieguo','jieguo1']);
    const main=[];for(const f of template.fields){if(!wanted.has(f.name))continue;const opts={type:f.type==='number'?'number':f.name==='tc'?'color':'text',help:f.help,min:f.min,max:f.max};if(f.tag==='select')opts.options=f.options.map(o=>[o.value,o.text]);main.push(field(f.name,f.label||f.name,opts));}
    if(!template.fields.some(f=>f.name==='maxshu'))main.push(field('mathMax','数值上限',{type:'number',min:2,max:10000}));
    main.push(field('showAnswers','显示答案',{type:'checkbox'}),'<button type="button" id="randomize">重新出题</button>');
    $('#main-controls').innerHTML=main.join('');
    $('#more-controls').innerHTML='<button type="button" id="font-import">导入字体文件</button>';
  }
  function paintUI(){
    const current=STYLES.find(x=>x.id===state.styleId&&StylePresets.target(x)===template.id);
    $('#style-info').innerHTML=current?'<a href="styles.html?tags='+current.tags[0]+'">‹ 样式字帖</a>　<strong>'+E(current.title)+'</strong>　<button type="button" id="compare">查看原样张</button>':'';
    if(current)$('#compare').onclick=()=>showModal(current.title+' · 原站公开样张','<p>可对照样张修改内容和设置，示例文字和部分布局有差异。</p><img style="width:100%" src="'+E(current.pic)+'">');
    document.title=(current?.title||template.title)+' · H字帖本地版';
    $('#template-name').textContent=current?.title||template.title;
    $('#paper-tools').innerHTML=`<b>纸张</b>${field('pagesize','尺寸',{list:'page-sizes',help:'宽,高，单位毫米。支持自定义尺寸。'})}<datalist id="page-sizes">${[['210,297','A4纵'],['297,210','A4横'],['297,420','A3纵'],['420,297','A3横'],['148,210','A5纵'],['210,148','A5横'],['182,257','B5纵'],['195,270','16K纵']].map(o=>`<option value="${o[0]}">${o[1]}</option>`).join('')}</datalist><button type="button" class="teal" id="add-image">加图</button><button type="button" class="teal" id="add-text">加字</button><button type="button" class="teal" id="add-grid">加格</button><button type="button" class="teal" id="add-qr" title="二维码">▦</button>${field('yzy','页中页',{options:[['1,1','不分页'],['1,2','横1竖2'],['2,1','横2竖1'],['2,2','横2竖2'],['2,3','横2竖3'],['3,1','横3竖1']]})}${field('showpageon','页码',{type:'number',min:0})}${field('cborder','边框',{help:'粗细-内距-圆角，数值单位为0.1毫米。0为无边框。'})}<button type="button" id="paper-more-btn" class="more-paper" title="纸张边距与背景">＋</button>`;
    $('#paper-more').innerHTML=field('ppd','纸张边距',{class:'wide',help:'上-右-下-左，单位毫米；一个数字代表四边相同。'})+'<button type="button" id="background-image">背景图</button><button type="button" id="remove-background">清除背景</button>'+field('yeshu','空纸页数',{type:'number',min:1,max:100});
    $('#paper-more').innerHTML=field('ppd','纸张边距',{class:'wide',help:'上-右-下-左，单位毫米。'})+field('papercx','纸张出血',{help:'四边扩展尺寸，毫米；例如3或3-3-3-0。'})+field('yzyns','横向内缩',{type:'number',min:0,max:50,step:'any'})+field('yzynszx','纵向内缩',{type:'number',min:0,max:50})+field('secondfont','次字体',{class:'wide'})+field('toolbc','显示标尺',{type:'checkbox'})+(template.id==='kong'?field('yeshu','生成页数',{type:'number',min:1,max:100}):'')+'<button type="button" id="background-image">背景图</button><button type="button" id="remove-background">清除背景</button>';
    const splitControl=form.elements.namedItem('yzy');splitControl.insertAdjacentHTML('beforeend','<option value="1,3">横1竖3</option><option value="3,2">横3竖2</option>');splitControl.value=state.yzy;
    $('#grid-tools').innerHTML=`<b>格子</b>${field('gc','',{type:'color'})}${field('t','',{options:grids})}${field('gsize','大小',{help:'单位毫米，输入“自动”按每行格数计算。英文 12|3,2|r0,3 依次指定格高、内线与外线虚线。中文 15|0.6|r3 指定格高、辅助线粗细和圆点间隔。'})}${field('gzyj','圆角',{type:'number',min:0,max:50})}${field('bjtmd','透明度',{type:'number',min:0,max:100.9,step:'0.1',help:'整数为背景不透明度百分比，小数控制虚线不透明度。例如 50.6 表示背景 50%、虚线 60%。'})}${field('fsize','字号',{type:'number',min:30,max:180})}<button type="button" id="combo" class="teal">组合格</button>`;
    $('#main-controls').innerHTML=[
      field('n','每行格数',{type:'number',min:1,max:50}),field('mh','描字行数',{type:'number',min:0,max:30}),field('kh','空行数量',{type:'number',min:0,max:30}),
      field('interval','间隔描字',{options:[['all','连续描写'],['alternate','间隔留空']]}),field('tc','描字颜色',{type:'color'}),field('gzhjj','行间距',{help:'10代表1毫米；自动按1毫米间隔。'}),
      field('syxx','描字类型',{options:[['fill','填充描字'],['outline','空心字'],['dashed','空心虚线'],['thin','细实线'],['line','细虚线'],['dots','圆点画']]}),
      field('bstype','笔顺类型',{options:[['none','不显示'],['gezi','格子笔顺']]}),field('bsmb','笔顺末笔',{type:'color'}),
      field('pytype','显示拼音',{options:[['none','否'],['first','首行'],['every','每行']]}),field('bshsl','重复笔顺',{type:'number',min:0,max:10}),
      field('fonttype','描字字体',{options:[['LocalKai','文鼎简中楷'],['Kaiti SC','系统楷体'],['Songti SC','宋体'],['Xingkai SC','行楷'],['PingFang SC','苹方'],['Georgia','Georgia'],['Times New Roman','Times'],['Arial','Arial']]})
    ].join('');
    if(['sjstklxt','sxlstklxt','ssjslxt','csfjsf'].includes(template.id))$('#main-controls').innerHTML+=
      field('problemCount','题目数量',{type:'number',min:1,max:2000})+field('mathCols','每行题数',{type:'number',min:1,max:6})+field('mathMax','数值范围',{type:'number',min:2,max:10000})+field('mathOp','运算类型',{options:[['+','加法'],['−','减法'],['×','乘法'],['÷','除法'],['mixed','随机混合']]})+field('showAnswers','显示答案',{type:'checkbox'})+'<button type="button" id="randomize">重新出题</button>';
    if(/^pinyin$|^pyzmss$/.test(template.id))$('#main-controls').innerHTML+=field('englishSize','字母字号',{type:'number',min:2,max:20,help:'单位毫米。长句可降低字号。'});
    $('#more-controls').innerHTML=field('mhlk','描行留空',{type:'number',min:0,max:50})+field('ybzc','样字颜色',{type:'color'})+field('sysfont','本地字体',{class:'font-field',help:'输入本机已安装的字体名称，或导入自己的字体文件。'})+'<button type="button" id="font-import">导入字体文件</button><button type="button" id="pinyin-edit">校正拼音</button>';
    if(englishTemplate(template))englishControls();
    else if(!['sjstklxt','sxlstklxt','ssjslxt','csfjsf'].includes(template.id))chineseControls();
    else mathControls();
    if(current&&state.layout){
      const extra=[];
      if(!state.measuredEnglish&&!form.elements.namedItem('yhjgz')&&!['word','split','examples'].includes(state.layout))extra.push(field('yhjgz','每行列数',{type:'number',min:1,max:8}));
      $('#main-controls').insertAdjacentHTML('beforeend',extra.join(''));
      $('#words').placeholder='每行一项，请参考示例输入';
      $('.hint').textContent=({split:'用 / 分隔不同颜色的字母组，如 stu/dent|/ˈstjuːdənt/|学生',word:'每行输入 单词|音标|释义|例句|例句翻译',examples:'每行输入 单词释义|英文例句中文翻译',parts:'每行输入 单词|音标|词性与释义|其他释义',dictation:'每行一个下划线 _ 表示一个空位，#句子 开始整行听写。',correct:'每行输入英文和中文提示，_ 表示空位，#句子 开始整行听写。'})[state.layout]||'每行一项，英文后可直接接中文释义。@@ 可分页。';
    }
    if(state.measuredEnglish)measuredControls();
    if(current&&state.exam)$('.hint').textContent='每行一道题，格式为 题型|内容。可选拼音、组词、填表、临写、诗句、方格、横线。用 @@ 分页。';
    if(current?.id==='24786')$('.hint').textContent='每行输入 笔画名称|例字|书写要点。每页并排两组。';
    if(current?.id==='47773')$('.hint').textContent='每行一组，词语间用空格分隔。可调整部首颜色和空行数量。';
    if(state.planVersion===5&&window.SheetPlans?.[state.styleId])planTools();
    extraTools();
    for(const name of ['words','titlestr','headcont','footcont'])form.elements.namedItem(name).value=state[name];
    $('#template-select').innerHTML=TEMPLATES.map(t=>`<option value="${E(t.id)}" ${t.id===template.id?'selected':''}>${E(t.title)}</option>`).join('');
    $('#add-text').onclick=()=>editOverlay({type:'text',content:'认真书写',x:20,y:20,w:65,h:15,size:6});
    $('#add-grid').onclick=()=>editOverlay({type:'grid',x:20,y:20,w:60,h:30,cols:4,rows:2,grid:state.t});
    $('#add-qr').onclick=()=>editOverlay({type:'qr',content:'https://g.nqez.com',x:170,y:255,w:25,h:25});
    $('#add-image').onclick=()=>pickImage(false);
    $('#background-image').onclick=()=>pickImage(true);
    $('#remove-background').onclick=()=>{checkpoint();delete state.background;schedule();};
    $('#paper-more-btn').onclick=()=>$('#paper-more').classList.toggle('hidden');
    $('#combo').onclick=comboDialog;
    $('#font-import').onclick=()=>$('#font-picker').click();
    if($('#pinyin-edit'))$('#pinyin-edit').onclick=pinyinDialog;
    if($('#extra-data'))$('#extra-data').onclick=extraDataDialog;
    if($('#randomize'))$('#randomize').onclick=()=>{checkpoint();state.seed=Date.now()%2147483647;schedule();};
    refreshCount();overlayList();
  }
  function refreshCount(){ $('#word-count').textContent=englishTemplate(template)?`已输入 ${state.words.split('\n').filter(x=>x.trim()).length} 组内容`:`已输入 ${[...state.words].filter(c=>!/[\s@]/.test(c)).length} 个字符`; }
  function planTools(){
    const keys=window.MeasuredSheets.exams[state.styleId];
    const bar=$('#style-info');
    bar.insertAdjacentHTML('beforeend',' <button type="button" id="switch-plan"></button>');
    const button=$('#switch-plan');
    button.textContent=state.measuredChinese?'自由排版':'恢复实测版式';
    button.onclick=()=>{checkpoint();state.measuredChinese=!state.measuredChinese;paintUI();renderNow();};
    if(!state.measuredChinese)return;
    const hints={9384:'第一段用于作文格，第二段用于横线练习。',43549:'每行输入 生字|译文|例句。',59454:'用空格分隔数字，或用括号包住两位数。',13489:'用空格分隔数字，每张纸练习三个数字。',16464:'每行输入 章节名|页码。',24395:'首行输入篇名，另起一行输入含错字的短文。',7793:'每页前八道为乘法，后六道为除法，一行一道题。',3382:'每行输入 生字「词语」，例如 春「春天」。',2669:'每行一个生字，例：春「春天 春风」。',23822:'每行一个表格行，用 | 分隔各列。',24786:'每行输入 笔画名称|例字|书写要点。每页并排两组。',47773:'每行一组，词语间用空格分隔。可更改部首颜色。'};
    $('.hint').textContent=(keys?'每行输入 题型|内容。可用「分题编辑」分别修改各题。':hints[state.styleId]||'输入文字后自动更新预览。')+' 实测版式保留原有题区与格位，调整格数、行距等请切换到自由排版。';
    if(state.titlestr)$('#main-controls').insertAdjacentHTML('beforeend',field('titleInk','标题颜色',{type:'color'}));
    for(const key of ['n','gsize','gzhjj','ljj','interval','mh','kh','bshsl','mzztjy']){
      if(key==='mh'&&state.styleId==='24786')continue;
      const control=form.elements.namedItem(key);
      if(!control)continue;
      control.disabled=true;control.closest('label').title='切换到自由排版后调整';
    }
    if(!keys)return;
    bar.insertAdjacentHTML('beforeend',' <button type="button" id="edit-sections">分题编辑</button>');
    $('#edit-sections').onclick=()=>{
      const values=state.words.split('@@')[0].split('\n');
      showModal(state.words.includes('@@')?'分题编辑 · 第一页':'分题编辑','<div class="modal-grid">'+keys.map((k,i)=>dataInput('exam'+i,k,(values.find(row=>row.startsWith(k+'|'))??(values[i]?.includes('|')?'':values[i]||'')).replace(/^[^|]*\|/,''),'textarea',true)).join('')+'</div><div class="modal-actions"><button id="apply-exam">应用并预览</button></div>');
      $('#apply-exam').onclick=()=>{
        checkpoint();
        const sections=state.words.split('@@');
        sections[0]=keys.map((k,i)=>k+'|'+$('[data-key="exam'+i+'"]').value.replace(/\n/g,' ')).join('\n');
        state.words=sections.join('@@');
        $('#words').value=state.words;modal.close();refreshCount();renderNow();
      };
    };
  }
  function sync(){
    for(const el of form.elements){if(!el.name||el.disabled)continue;state[el.name]=el.type==='checkbox'?el.checked:el.value;}
    refreshCount();
  }
  function checkpoint(){undo.push(JSON.stringify(state));if(undo.length>40)undo.shift();redo=[];}
  function history(action){const from=action==='undo'?undo:redo,to=action==='undo'?redo:undo;if(!from.length)return;to.push(JSON.stringify(state));state=JSON.parse(from.pop());paintUI();schedule();}
  async function registerFont(){
    if(!state.customFont)return;
    try{const f=new FontFace(state.customFont.name,`url(${state.customFont.data})`);await f.load();document.fonts.add(f);}catch{toast('导入字体无法载入，使用默认字体。');}
  }
  async function renderNow(persist=true){
    const v=++version;clearTimeout(timer);$('#render-note').textContent='正在生成…';
    try{
      state=normalize(state);await registerFont();const r=await Worksheet.render(state,template);if(v!==version)return;
      result=r;page=Math.min(page,r.sheets.length-1);drawPreview();
      $('#render-note').textContent=`${r.width} × ${r.height} mm · ${r.sheets.length} 张纸 · 矢量预览${r.missing.length?' · '+r.missing.join('')+' 缺少笔顺，已用字体显示':''}`+(state.importNote?' · '+state.importNote:'');
      if(persist&&!auditMode){const draft={template:template.id,state:{...state}};store('ezt-draft',draft);}
      document.documentElement.dataset.ready='true';
      return r;
    }catch(e){if(v!==version)return;result=null;$('#render-note').textContent=e.message;toast(e.message);document.documentElement.dataset.ready='error';}
  }
  function schedule(){
    ++version;
    clearTimeout(timer);
    timer=setTimeout(renderNow,englishTemplate(template)?80:350);
  }
  function drawPreview(){
    if(!result)return;
    $('#preview').classList.toggle('all-pages',all);
    const sample=!state.measuredEnglish&&!state.measuredChinese&&!state.words.trim()&&!['kong','sjstklxt','sxlstklxt','ssjslxt','csfjsf','mryl'].includes(template.id);
    $('#preview').innerHTML=sample?`<img class="template-sample" src="${E(template.image)}" alt="${E(template.title)} 原版公开示例"><div class="sample-caption">原版公开示例；输入内容后显示本地生成结果。</div>`:all?result.sheets.join(''):result.sheets[page];
    $('#preview').classList.toggle('show-ruler',Boolean(state.toolbc));
    $('#page-controls').innerHTML=`<button type="button" id="prev-page" ${page===0?'disabled':''}>上一页</button><span>第 <input id="page-index" type="number" value="${page+1}" min="1" max="${result.sheets.length}" aria-label="预览页码"> / ${result.sheets.length} 页</span><button type="button" id="next-page" ${page===result.sheets.length-1?'disabled':''}>下一页</button>`;
    $('#prev-page').onclick=()=>{page=Math.max(0,page-1);all=false;drawPreview();};
    $('#next-page').onclick=()=>{page=Math.min(result.sheets.length-1,page+1);all=false;drawPreview();};
    $('#page-index').onchange=e=>{page=Math.round(N(e.target.value,1,1,result.sheets.length))-1;all=false;drawPreview();};
    $('#show-all').textContent=all?'只看当前页':'查看全部页面';
  }
  function toast(msg){$('#toast').textContent=msg;$('#toast').style.display='block';clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').style.display='none',3500);}
  function showModal(title,html){$('#modal-title').textContent=title;$('#modal-content').innerHTML=html;if(!modal.open)modal.showModal();}
  $('#close-modal').onclick=()=>modal.close();
  function dataInput(key,label,val,type='text',full=false){return `<label class="${full?'full':''}">${label}${type==='textarea'?`<textarea data-key="${key}" rows="3">${E(val)}</textarea>`:`<input data-key="${key}" type="${type}" value="${E(val)}">`}</label>`;}
  function editOverlay(obj){
    const existing=Boolean(obj.id),e={id:'el-'+Date.now().toString(36),color:'#333333',rotation:0,opacity:1,page:0,...obj};
    let fields=dataInput('content',e.type==='qr'?'二维码文字或链接':'文字内容',e.content||'','textarea',true);
    if(['image','grid'].includes(e.type))fields='';
    fields+=dataInput('x','X 位置 / mm',e.x,'number')+dataInput('y','Y 位置 / mm',e.y,'number')+dataInput('w','宽度 / mm',e.w,'number')+dataInput('h','高度 / mm',e.h,'number');
    if(e.type==='text')fields+=dataInput('size','字号 / mm',e.size,'number')+dataInput('color','文字颜色',e.color,'color');
    if(e.type==='grid')fields+=dataInput('cols','列数',e.cols,'number')+dataInput('rows','行数',e.rows,'number')+`<label>格子<select data-key="grid">${grids.map(o=>`<option value="${o[0]}" ${o[0]===e.grid?'selected':''}>${o[1]}</option>`).join('')}</select></label>`;
    fields+=dataInput('rotation','旋转角度',e.rotation,'number')+dataInput('opacity','透明度（0–1）',e.opacity,'number')+dataInput('page','应用页码（0=全部）',e.page,'number');
    showModal(({text:'文字',image:'图片',grid:'格子',qr:'二维码'})[e.type]+'设置',`<div class="modal-grid">${fields}</div><p class="muted">保存后可在预览中拖动元素，双击重新编辑。</p><div class="modal-actions">${existing?'<button id="delete-overlay">删除元素</button>':''}<button class="primary" id="apply-overlay">保存</button></div>`);
    $('#apply-overlay').onclick=()=>{checkpoint();for(const input of modal.querySelectorAll('[data-key]'))e[input.dataset.key]=input.type==='number'?N(input.value):input.value;if(existing)state.overlays=state.overlays.map(x=>x.id===e.id?e:x);else state.overlays.push(e);modal.close();overlayList();schedule();};
    if(existing)$('#delete-overlay').onclick=()=>{checkpoint();state.overlays=state.overlays.filter(x=>x.id!==e.id);modal.close();overlayList();schedule();};
  }
  function overlayList(){ $('#overlay-list').innerHTML=state.overlays.map(e=>`<button type="button" data-edit-overlay="${E(e.id)}">${{text:'文字',image:'图片',grid:'格子',qr:'二维码'}[e.type]} · ${E((e.content||'').slice(0,8))} ✎</button>`).join('');for(const b of document.querySelectorAll('[data-edit-overlay]'))b.onclick=()=>editOverlay(state.overlays.find(x=>x.id===b.dataset.editOverlay)); }
  function pickImage(background){$('#image-picker').dataset.background=background?'1':'';$('#image-picker').click();}
  $('#image-picker').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;if(!/^image\/(png|jpeg|webp|gif)$/.test(f.type)){toast('请选择 PNG、JPG、WebP 或 GIF 图片');return;}const data=await readDataURL(f);if(e.target.dataset.background){checkpoint();state.background=data;schedule();}else editOverlay({type:'image',data,x:20,y:20,w:60,h:40});};
  $('#font-picker').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const data=await readDataURL(f),name='Imported-'+Date.now();const face=new FontFace(name,`url(${data})`);await face.load();document.fonts.add(face);checkpoint();state.customFont={name,data,file:f.name};state.sysfont=name;paintUI();schedule();toast('已导入字体：'+f.name);}catch{toast('无法读取此字体，请选择有效的字体文件');}};
  function readDataURL(f){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(f);});}
  function comboDialog(){
    showModal('组合格设置',`<p>每列可设置不同的格子与颜色，按顺序循环应用。留空恢复默认。</p><textarea id="combo-text" rows="8" style="width:100%;font-family:monospace">${E(JSON.stringify(state.combo||[{grid:'tzg',color:'#333333'},{grid:'mzg',color:'#cccccc'},{grid:'none',color:'#cccccc'}],null,2))}</textarea><div class="modal-actions"><button id="clear-combo">清除组合</button><button id="apply-combo" class="primary">应用</button></div>`);
    $('#clear-combo').onclick=()=>{checkpoint();delete state.combo;modal.close();schedule();};
    $('#apply-combo').onclick=()=>{try{const c=JSON.parse($('#combo-text').value);if(!Array.isArray(c)||!c.length||c.some(x=>!grids.some(g=>g[0]===x.grid)||!/^#[\da-f]{6}$/i.test(x.color)))throw Error();checkpoint();state.combo=c;modal.close();schedule();}catch{toast('请输入有效的组合数组，每项需要 grid 和 #RRGGBB 格式的 color。');}};
  }
  function guidelineDialog(){
    const [color='#b9b9b9',angle='0',dash='2',width='.5',space='10']=String(state.dwxys||'').split(',');
    showModal('定位线设置',`<div class="modal-grid">${dataInput('guide-color','线条颜色',color||'#b9b9b9','color')}${dataInput('guide-angle','倾斜角度',angle,'number')}${dataInput('guide-dash','虚线长度 / px（0=实线）',dash,'number')}${dataInput('guide-width','线条粗细 / px',width,'number')}${dataInput('guide-space','线条间距 / mm',space,'number')}</div><div class="modal-actions"><button id="clear-guides">取消定位线</button><button id="apply-guides" class="primary">应用</button></div>`);
    for(const input of modal.querySelectorAll('input[type="number"]'))input.step='any';
    const apply=value=>{checkpoint();state.dwxys=value;const hidden=form.elements.namedItem('dwxys');if(hidden)hidden.value=value;modal.close();schedule();};
    $('#clear-guides').onclick=()=>apply('');
    $('#apply-guides').onclick=()=>apply(['guide-color','guide-angle','guide-dash','guide-width','guide-space'].map(k=>modal.querySelector(`[data-key="${k}"]`).value).join(','));
  }
  async function pinyinDialog(){
    try{await assets.need('pinyin');}catch(err){return toast(err.message);}
    const chars=[...new Set([...state.words].filter(c=>/[\u3400-\u9fff]/.test(c)))];
    showModal('校正拼音',`<p>可为多音字指定读音；这些标注只用于当前字帖。</p><div class="modal-grid">${chars.map(c=>`<label>${E(c)}<input data-char="${E(c)}" value="${E(state.pyOverrides?.[c]||pinyinPro.pinyin(c))}"></label>`).join('')}</div><div class="modal-actions"><button class="primary" id="apply-pinyin">保存</button></div>`);
    $('#apply-pinyin').onclick=()=>{checkpoint();state.pyOverrides=Object.fromEntries([...modal.querySelectorAll('[data-char]')].map(el=>[el.dataset.char,el.value]));modal.close();schedule();};
  }
  function extraDataDialog(){
    const chars=[...new Set(window.ChineseLayout.tokens(state.words).filter(c=>c.length===1&&/[\u2e80-\u9fff]/.test(c)))];
    const fields=[['py','拼音'],['radical','部首'],['structure','结构'],['words','组词'],['sentence','造句'],['note','书写说明']];
    if(template.id==='ciyusz')fields.push(['translation','译文']);
    showModal('编辑汉字附加数据',`<p class="muted">拼音、部首和结构可由开源字典补充。组词、书写说明可填入你自己的内容，随 .ezt 一起保存。</p><div style="overflow:auto"><table class="extra-table"><thead><tr><th>字</th>${fields.map(x=>`<th>${x[1]}</th>`).join('')}</tr></thead><tbody>${chars.map(c=>{const d=CharacterData.info(c,state);return `<tr><td>${E(c)}</td>${fields.map(([key])=>`<td><input data-char="${E(c)}" data-info="${key}" aria-label="${E(c+key)}" value="${E(state.charData?.[c]?.[key]||(key==='py'?d.pinyin:d[key])||'')}"></td>`).join('')}</tr>`;}).join('')}</tbody></table></div><div class="modal-actions"><button class="primary" id="save-extra-data">保存附加数据</button></div>`);
    $('#save-extra-data').onclick=()=>{checkpoint();state.charData ||= {};for(const el of modal.querySelectorAll('[data-info]')){state.charData[el.dataset.char] ||= {};state.charData[el.dataset.char][el.dataset.info]=el.value;}modal.close();schedule();};
  }
  function presets(){
    const groups=[['常用汉字','天地人你我他金木水火土日月山川田禾上下口耳目手足'],['基本笔画','一丨丿丶乛亅乚乙'],['偏旁部首','亻彳氵冫忄扌讠纟钅饣礻衤犭阝艹辶宀穴竹攵灬'],['控笔图形','○∿△∞⌁╱'],['拼音字母','āáǎàōóǒòēéěèīíǐìūúǔùǖǘǚǜ']];
    showModal('快速输入',`<div class="preset-group"><button id="poem-preset">古诗：春晓</button> <button id="number-preset">数字 0–9</button> <button id="alphabet-preset">英文字母 A–Z</button></div>${groups.map(([title,chars])=>`<div class="preset-group"><h4>${title}</h4><div class="presets">${[...chars].map(c=>`<button data-insert="${E(c)}">${E(c)}</button>`).join('')}</div></div>`).join('')}`);
    for(const b of modal.querySelectorAll('[data-insert]'))b.onclick=()=>insertWords(b.dataset.insert);
    $('#poem-preset').onclick=()=>insertWords('春眠不觉晓，处处闻啼鸟。\n夜来风雨声，花落知多少。');
    $('#number-preset').onclick=()=>insertWords('0123456789');
    $('#alphabet-preset').onclick=()=>insertWords('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  }
  function insertWords(s){checkpoint();const el=$('#words'),p=el.selectionStart||el.value.length;state.words=el.value.slice(0,p)+s+el.value.slice(el.selectionEnd||p);el.value=state.words;el.setSelectionRange(p+s.length,p+s.length);refreshCount();schedule();}
  function extraTools(){
    const bar=$('#extra-tools');
    bar.innerHTML='<button type="button" id="xlsx-out">导出 Excel</button><button type="button" id="mix">混合打印</button><button type="button" id="font-out">导出自备字体</button><button type="button" id="stamp">页脚标识</button>'+(!englishTemplate(template)?'<button type="button" id="animate">笔顺动画 / GIF</button>':'');
    bar.insertAdjacentHTML('beforeend','<button type="button" id="compatible-out">导出兼容 .ezt</button>');
    $('#compatible-out').onclick=()=>{
      sync();
      showModal('导出兼容文件','<p>保留基础模板、文字、常用参数与可匹配的汉字附加数据。组合版式、图片、自备字体及独立题区无法完整导出。完整备份请用「保存」。</p><div class="modal-actions"><button class="primary" id="confirm-export">导出兼容 .ezt</button></div>');
      $('#confirm-export').onclick=()=>{
        download(new Blob([EztFiles.encode(template,state)],{type:'application/octet-stream'}),'兼容-'+exportName('ezt'));
        modal.close();
      };
    };
    $('#xlsx-out').onclick=async()=>{
      try{await assets.need('excel');}catch(err){return toast(err.message);}
      sync();const book=XLSX.utils.book_new(),rows=state.words.split('\n').map(line=>[line,...line.split('|')]);
      XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet(rows),'字帖内容');
      const data=Object.entries(state.charData||{}).map(([c,d])=>[c,d.py,d.radical,d.structure,d.words,d.sentence,d.note,d.translation]);
      if(data.length)XLSX.utils.book_append_sheet(book,XLSX.utils.aoa_to_sheet([['字','拼音','部首','结构','组词','造句','要点','译文'],...data]),'附加数据');
      XLSX.writeFile(book,exportName('xlsx'));
    };
    $('#stamp').onclick=()=>editOverlay({type:'text',content:'每日练习',x:15,y:parseFloat(state.pagesize.split(',')[1])-10,w:55,h:7,size:4,color:'#888888'});
    $('#font-out').onclick=async()=>{
      const font=state.customFont;if(!font||!String(font.data).startsWith('data:'))return toast('请先在全部配置中导入自己的字体文件');
      download(await (await fetch(font.data)).blob(),font.file);
    };
    $('#mix').onclick=()=>{
      const lib=read('ezt-library',[]);
      showModal('混合打印','<p>先保存其他模板，再勾选要追加到当前字帖后面的文件。纸张尺寸须一致。</p>'+lib.map((x,i)=>'<p><label><input type="checkbox" data-mix="'+i+'"> '+E(x.name)+'</label></p>').join('')+'<button class="primary" id="print-mix">打印所选字帖</button>');
      $('#print-mix').onclick=()=>{const docs=Array.from(modal.querySelectorAll('[data-mix]:checked'),el=>lib[el.dataset.mix]);if(!docs.length)return toast('请先勾选保存的字帖');modal.close();printDoc(docs);};
    };
    if($('#animate'))$('#animate').onclick=async()=>{
      const chars=[...new Set([...state.words].filter(c=>/[一-鿿]/.test(c)))];if(!chars.length)chars.push('永');
      showModal('笔顺动画','<canvas width="400" height="400" id="stroke-film" style="display:block;width:min(100%,320px);margin:8px auto"></canvas><div class="modal-grid"><label>汉字<select id="stroke-char">'+chars.map(c=>'<option>'+c+'</option>').join('')+'</select></label><label>每笔毫秒<input id="speed" type="number" min="80" max="3000" value="450"></label><label>笔画颜色<input type="color" id="pen" value="#242424"></label><label>水印<input id="watermark" maxlength="20"></label></div><div class="modal-actions"><button id="play">重播</button><button class="primary" id="save-gif">导出 GIF</button></div>');
      const canvas=$('#stroke-film'),ctx=canvas.getContext('2d');let timer,seq=0;
      function frame(paths,n){
        ctx.fillStyle='white';ctx.fillRect(0,0,400,400);ctx.strokeStyle=state.gc;ctx.lineWidth=2;ctx.strokeRect(10,10,380,380);
        ctx.save();ctx.setLineDash([5,5]);ctx.beginPath();ctx.moveTo(10,200);ctx.lineTo(390,200);ctx.moveTo(200,10);ctx.lineTo(200,390);ctx.stroke();ctx.restore();
        ctx.save();ctx.translate(24,333);ctx.scale(352/1024,-352/1024);
        paths.forEach((p,i)=>{ctx.fillStyle=i>=n?'#e6e6e6':i===n-1?state.bsmb:$('#pen').value;ctx.fill(new Path2D(p));});ctx.restore();
        ctx.fillStyle='#777';ctx.font='16px sans-serif';ctx.fillText($('#watermark').value,20,380,350);
      }
      async function play(save=false){
        clearInterval(timer);const key=++seq,c=$('#stroke-char').value,delay=N($('#speed').value,450,80,3000);
        await Worksheet.loadChars(c);if(key!==seq||!canvas.isConnected)return;
        const paths=Worksheet.cache.get(c)?.strokes;if(!paths){ctx.clearRect(0,0,400,400);return toast('字库暂无该字笔顺');}
        if(save){
          await assets.need('gif');
          if(key!==seq||!canvas.isConnected)return;
          const gif=gifenc.GIFEncoder();
          for(let i=0;i<=paths.length;i++){frame(paths,i);const rgba=ctx.getImageData(0,0,400,400).data,palette=gifenc.quantize(rgba,64);gif.writeFrame(gifenc.applyPalette(rgba,palette),400,400,{palette,delay:i===paths.length?delay*3:delay,repeat:0});}
          gif.finish();download(new Blob([gif.bytes()],{type:'image/gif'}),c+'-笔顺.gif');return;
        }
        let i=0;frame(paths,i);timer=setInterval(()=>{if(!canvas.isConnected||!modal.open||i>=paths.length){clearInterval(timer);return;}frame(paths,++i);},delay);
      }
      modal.addEventListener('close',()=>{seq++;clearInterval(timer)},{once:true});
      $('#stroke-char').onchange=$('#speed').onchange=$('#pen').onchange=$('#watermark').onchange=$('#play').onclick=()=>play();
      $('#save-gif').onclick=()=>play(true).catch(err=>toast(err.message));play();
    };
  }
  function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);}
  function exportName(ext){return (state.titlestr?.split('@@')[0]||STYLES.find(x=>x.id===state.styleId)?.title||template.title).replace(/[\\/:*?"<>|]/g,'_')+'.'+ext;}
  function saveFile(){sync();const data={format:'ezt-local',version:1,template:template.id,savedAt:new Date().toISOString(),state};download(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),exportName('ezt'));let library=read('ezt-library',[]);library=library.filter(x=>x.name!==exportName('ezt'));library.unshift({...data,name:exportName('ezt')});store('ezt-library',library);toast('已下载本地字帖文件');}
  async function readWorksheet(file){
    // Legacy compressed sheets may use defaults from a different template.
    await assets.need('plans','sheets');
    return EztFiles.read(file);
  }
  function loadDocument(data){
    if(!data||typeof data!=='object')throw Error('文件内容不是有效字帖');
    const target=TEMPLATES.find(x=>x.id===(data.template||data.mobanfile));
    const sid=(data.state||data).styleId;if(target&&(target.id!==template.id||(sid||null)!==requestedStyle)){sessionStorage.setItem('ezt-import',JSON.stringify({template:target.id,state:data.state||data}));location.href=target.url+(sid?'?style='+encodeURIComponent(sid):'');return;}
    checkpoint();state=normalize(data.state||data);paintUI();page=0;all=false;renderNow();modal.close();
  }
  $('#file-picker').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    try{
      if(/\.(xlsx?|csv)$/i.test(f.name)){
        await assets.need('excel');
        if(!window.XLSX)throw Error('本地表格库未加载');
        const wb=XLSX.read(await f.arrayBuffer(),{type:'array',...(/\.csv$/i.test(f.name)?{codepage:65001}:{})}),sheet=wb.Sheets[wb.SheetNames[0]],rows=XLSX.utils.sheet_to_json(sheet,{header:1,defval:''});
        const merge=state.measuredEnglish&&['word','split','parts','examples','bilingual'].includes(state.layout);
        showModal('导入表格内容',`<p>${E(f.name)} · ${rows.length} 行，选择要导入的列（从 1 开始）。</p><label>列号 <input id="import-column" type="number" min="1" value="1" style="width:80px"></label><label> <input id="skip-heading" type="checkbox"> 跳过首行</label>${merge?'<p><label><input id="import-many" type="checkbox"> 从所选列开始合并后续各列，用 | 分隔</label></p>':''}<pre style="max-height:200px;overflow:auto;white-space:pre-wrap">${E(rows.slice(0,8).map(r=>r.join(' | ')).join('\n'))}</pre><div class="modal-actions"><button class="primary" id="apply-import">导入内容</button></div>`);
        $('#apply-import').onclick=()=>{const c=Math.round(N($('#import-column').value,1,1))-1;checkpoint();state.words=rows.slice($('#skip-heading').checked?1:0).map(r=>$('#import-many')?.checked?r.slice(c).join('|').replace(/\|+$/,''):r[c]??'').join('\n');$('#words').value=state.words;modal.close();refreshCount();schedule();};
      }else if(/\.txt$/i.test(f.name)){checkpoint();state.words=await f.text();$('#words').value=state.words;refreshCount();schedule();}
      else loadDocument(await readWorksheet(f));
    }catch(err){toast('打开失败：'+err.message);}
  };
  async function embedFonts(svg){
    const request=typeof window!=='undefined'&&window.SheetAssets?window.SheetAssets.asset:fetch;
    const [kai,py]=await Promise.all(['文鼎ＰＬ简中楷.woff','HwyPinyin.woff'].map(file=>
      request('font/'+file).then(r=>r.blob()).then(readDataURL)));
    let css=`@font-face{font-family:LocalKai;src:url('${kai}')}@font-face{font-family:LocalPinyin;src:url('${py}')}`;
    for(const [file] of LocalFonts.entries){
      const family=LocalFonts.family(file);
      if(!svg.includes('font-family="'+family+'"'))continue;
      const data=await request('font/'+encodeURIComponent(file)).then(r=>{
        if(!r.ok)throw Error('无法加载英文字体 '+file);
        return r.blob();
      }).then(readDataURL);
      css+="@font-face{font-family:'"+family+"';src:url('"+data+"') format('woff')}";
    }
    if(state.customFont)css+=`@font-face{font-family:'${state.customFont.name}';src:url('${state.customFont.data}')}`;
    return svg.replace(/<defs>[\s\S]*?<\/defs>/,`<defs><style>${css}</style></defs>`).replace(/<rect class="overlay-hit"[^>]*\/>/g,'');
  }
  function hasContent(){if(!state.measuredEnglish&&!state.measuredChinese&&!state.words.trim()&&!['kong','sjstklxt','sxlstklxt','ssjslxt','csfjsf','mryl'].includes(template.id)){toast('请先输入字帖内容；当前图片是模板示例。');return false;}return true;}
  async function exportSVG(){if(!result||!hasContent())return;try{const svg=await embedFonts(result.sheets[page]);download(new Blob([svg],{type:'image/svg+xml'}),exportName('svg'));toast('已导出当前页 SVG（含本地字体）');}catch(e){toast('导出失败：'+e.message);}}
  async function exportPNG(){
    if(!result||!hasContent())return;
    try{toast('正在生成 300 DPI 图片…');const svg=await embedFonts(result.sheets[page]),blob=new Blob([svg],{type:'image/svg+xml'}),url=URL.createObjectURL(blob),img=new Image();
      img.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=Math.round(result.width/25.4*300);canvas.height=Math.round(result.height/25.4*300);const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height);canvas.toBlob(b=>{if(b){download(b,exportName('png'));toast('已导出 300 DPI PNG');}else toast('图片生成失败');},'image/png');}catch(e){toast(e.message);}finally{URL.revokeObjectURL(url);}};
      img.onerror=()=>{URL.revokeObjectURL(url);toast('当前浏览器无法导出此页图片，请使用 SVG 或打印。');};img.src=url;
    }catch(e){toast(e.message);}
  }
  async function printDoc(docs=[]){
    if(!hasContent())return;
    const w=window.open('','_blank');if(!w){toast('请允许本地页面打开打印窗口');return;}
    sync();const rendered=await renderNow();if(!rendered){w.close();return;}
    const printSheets=[...rendered.sheets];
    try{for(const doc of docs){
      const other=TEMPLATES.find(t=>t.id===doc.template);
      if(!other)throw Error('无法识别追加的模板');
      const rr=await Worksheet.render(doc.state,other);
      if(rr.width!==rendered.width||rr.height!==rendered.height)throw Error('请选用相同纸张尺寸的字帖');
      printSheets.push(...rr.sheets);
    }}catch(err){w.close();toast(err.message);return;}
    let sheets=printSheets.map(svg=>'<div class="print-page">'+svg+'</div>').join('');
    const imported=state.customFont?`@font-face{font-family:'${state.customFont.name}';src:url('${state.customFont.data}')}`:'';
    w.document.write(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><base href="${E(new URL('.',location.href).href)}"><title>${E(exportName(''))}</title><style>@font-face{font-family:LocalKai;src:url('font/文鼎ＰＬ简中楷.woff')}@font-face{font-family:LocalPinyin;src:url('font/HwyPinyin.woff')}${imported}@page{size:${rendered.width}mm ${rendered.height}mm;margin:0}html,body{margin:0;padding:0}body{background:#eee;line-height:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}.print-page{margin:12px auto;width:${rendered.width}mm;height:${rendered.height}mm;overflow:hidden;break-inside:avoid;break-after:page;page-break-after:always}.print-page:last-child{break-after:auto;page-break-after:auto}.sheet{display:block;margin:0;width:${rendered.width}mm;height:${rendered.height}mm;background:white}.overlay-hit{display:none}button{display:block;margin:20px auto;padding:12px 28px;font-size:16px}@media print{body{background:white}button{display:none}.print-page{margin:0}}</style></head><body><button onclick="window.print()">打印 / 另存为 PDF</button>${sheets}</body></html>`);w.document.close();
    // Wait for the new document's font and image loads before opening print preview.
    const doc=w.document;
    if(doc.readyState==='loading')await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));
    if(doc.body)void doc.body.offsetHeight;
    await doc.fonts.ready;
    if(!w.closed){w.focus();w.print();}
  }
  function showLibrary(){
    const lib=read('ezt-library',[]),draft=read('ezt-draft',null);
    showModal('本地保存列表',`<p class="muted">此列表仅保存在当前浏览器。下载的 .ezt 文件可通过“打开”恢复。</p>${draft?'<button id="restore-draft">恢复最近的自动草稿</button>':''}<div>${lib.length?lib.map((x,i)=>`<div class="library-item"><span>${E(x.name)}<br><small class="muted">${new Date(x.savedAt).toLocaleString('zh-CN')}</small></span><button data-load="${i}">打开</button><button data-remove="${i}">移除</button></div>`).join(''):'<p>还没有保存的字帖。</p>'}</div>`);
    if(draft)$('#restore-draft').onclick=()=>loadDocument(draft);
    for(const b of modal.querySelectorAll('[data-load]'))b.onclick=()=>loadDocument(lib[Number(b.dataset.load)]);
    for(const b of modal.querySelectorAll('[data-remove]'))b.onclick=()=>{lib.splice(Number(b.dataset.remove),1);store('ezt-library',lib);showLibrary();};
  }
  form.addEventListener('input',event=>{
    checkpoint();
    if(event.target.name==='xsxm'&&state.layout==='bilingual')state.showCount=true;
    sync();schedule();
  });
  form.addEventListener('change',e=>{if(e.target.id==='template-select')location.href=TEMPLATES.find(t=>t.id===e.target.value).url;else if(e.target.name){sync();schedule();}});
  form.onsubmit=e=>{e.preventDefault();sync();renderNow();toast('已在本地生成字帖');};
  $('#advanced').onclick=()=>{$('#more-controls').classList.toggle('hidden');$('#advanced').textContent=$('#more-controls').classList.contains('hidden')?'▦ 全部配置':'▦ 收起配置';};
  $('#save-config').onclick=()=>{sync();const d={...state};delete d.words;delete d.overlays;delete d.background;if(d.customFont)d.sysfont='';delete d.customFont;if(store(defaultKey,d))toast('已保存此模板的默认配置');};
  $('#reset-config').onclick=()=>{checkpoint();state=normalize(defaults(template));paintUI();renderNow();toast('已恢复模板默认配置');};
  $('#save-file').onclick=saveFile;$('#open-file').onclick=()=>$('#file-picker').click();$('#import-excel').onclick=()=>$('#file-picker').click();
  $('#clear-words').onclick=()=>{checkpoint();state.words='';$('#words').value='';refreshCount();schedule();};
  $('#presets').onclick=presets;$('#shape-input').onclick=presets;$('#template-gallery').onclick=()=>location.href='styles.html';
  $('#undo').onclick=()=>history('undo');$('#redo').onclick=()=>history('redo');$('#library').onclick=e=>{e.preventDefault();showLibrary();};
  $('#print').onclick=()=>printDoc();$('#svg-export').onclick=exportSVG;$('#png-export').onclick=exportPNG;$('#show-all').onclick=()=>{all=!all;drawPreview();};
  $('#preview').addEventListener('click',e=>{
    if(state.styleId==='17485'&&e.target.closest('[data-part="titlestr"]')){
      const title=form.elements.namedItem('titlestr');
      if(title){title.focus();title.select();}
    }
  });
  $('#preview').addEventListener('dblclick',e=>{
    const part=e.target.closest('[data-part]')?.dataset.part;
    if(part&&state.measuredEnglish){
      if(part==='sentence-region'||part==='english-region'){$('#edit-regions')?.click();return;}
      const control=form.elements.namedItem(part);
      if(control){if(control.closest('#more-controls'))$('#more-controls').classList.remove('hidden');control.focus();control.select?.();return;}
    }
    const g=e.target.closest('[data-overlay]');if(g)editOverlay(state.overlays.find(x=>x.id===g.dataset.overlay));});
  $('#preview').addEventListener('pointerdown',e=>{
    const g=e.target.closest('[data-overlay]');if(!g)return;const item=state.overlays.find(x=>x.id===g.dataset.overlay);if(!item)return;
    checkpoint();const svg=g.closest('svg'),rect=svg.getBoundingClientRect();drag={g,item,x:e.clientX,y:e.clientY,ox:N(item.x),oy:N(item.y),ratio:result.width/rect.width};g.setPointerCapture(e.pointerId);e.preventDefault();
  });
  $('#preview').addEventListener('pointermove',e=>{if(!drag)return;const dx=(e.clientX-drag.x)*drag.ratio,dy=(e.clientY-drag.y)*drag.ratio;drag.item.x=Math.round((drag.ox+dx)*10)/10;drag.item.y=Math.round((drag.oy+dy)*10)/10;drag.g.setAttribute('transform',`translate(${dx},${dy})`);});
  $('#preview').addEventListener('pointerup',()=>{if(drag){drag=null;schedule();}});
  $('#words').addEventListener('dragover',e=>e.preventDefault());$('#words').addEventListener('drop',async e=>{if(e.dataTransfer.files.length){e.preventDefault();try{loadDocument(await readWorksheet(e.dataTransfer.files[0]));}catch(err){toast('打开失败：'+err.message);}}});
  paintUI();await renderNow(false);if(location.hash==='#library')showLibrary();
  window.LocalApp={get state(){return state;},get result(){return result;},get template(){return template;},defaults,render:renderNow,loadDocument,saveFile,capabilities:{english:[...englishKeys],chinese:[...chineseKeys]}};
  if(auditMode)window.LocalApp.testApply=async patch=>{state=normalize({...state,...patch});paintUI();return renderNow(false);};
})();
