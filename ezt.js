/* Local document interchange. Only recognised scalar controls are imported. */
(()=>{
  'use strict';
  const fields={
  "sxydszt": [
    "字",
    "组词",
    "书写要点",
    "拼音",
    "部首结构",
    "格子文字"
  ],
  "kpyxzzc": [
    "字",
    "拼音",
    "隐藏"
  ],
  "zdyszlx": [
    "字",
    "拼音",
    "组词",
    "部首",
    "结构"
  ],
  "dgszt": [
    "字",
    "拼音",
    "组词",
    "部首",
    "结构"
  ],
  "hskbishun": [
    "字",
    "拼音",
    "译文",
    "例句"
  ],
  "kpyxz": [
    "字",
    "拼音",
    "隐藏"
  ],
  "zczhtgxl": [
    "字",
    "拼音"
  ],
  "bhlzlzt": [
    "字",
    "书写说明",
    "拼音",
    "组词",
    "部首",
    "结构"
  ],
  "kbxl": [
    "字",
    "书写说明"
  ],
  "dzqhxl": [
    "字",
    "拼音",
    "书写说明"
  ],
  "pyzdyszlx": [
    "字",
    "拼音",
    "组词",
    "部首",
    "结构"
  ],
  "szcylx": [
    "字",
    "拼音",
    "组词"
  ],
  "pywz": [
    "字",
    "拼音"
  ],
  "dyzszt": [
    "字",
    "书写说明",
    "部首",
    "结构",
    "拼音"
  ],
  "pyhz": [
    "字",
    "拼音"
  ],
  "bhlzydewm": [
    "字",
    "组词",
    "书写要点",
    "拼音",
    "部首结构"
  ],
  "fmmb": [
    "字",
    "拼音"
  ],
  "jdszt": [
    "字",
    "拼音",
    "部首名称",
    "结构名称",
    "组词",
    "空行文字"
  ],
  "ppbsllzt": [
    "字",
    "部首名称",
    "结构名称"
  ],
  "bishumlianxi": [
    "字",
    "拼音",
    "书写说明"
  ],
  "ppbsszt": [
    "字",
    "拼音",
    "部首名称",
    "结构名称",
    "组词"
  ],
  "pinyin": [
    "字",
    "拼音"
  ],
  "hpcylx": [
    "字",
    "拼音"
  ],
  "ciyusz": [
    "字",
    "拼音",
    "组词",
    "译文"
  ],
  "diyszmb": [
    "字",
    "拼音",
    "结构",
    "部首",
    "组词",
    "造句",
    "自定义"
  ],
  "kkt": [
    "字",
    "拼音",
    "部首",
    "结构",
    "组词",
    "造句"
  ],
  "diyszt": [
    "字",
    "拼音",
    "书写说明",
    "组词",
    "部首",
    "结构",
    "自定义"
  ],
  "dyzzclx": [
    "字",
    "拼音",
    "组词"
  ],
  "xingmingzdzt": [
    "字",
    "拼音"
  ],
  "kjztc": [
    "字",
    "拼音"
  ],
  "hanzibishunlizi": [
    "字",
    "拼音",
    "部首笔画",
    "缺笔笔画"
  ],
  "bihuabuqi": [
    "字",
    "缺笔笔画",
    "拼音",
    "组词",
    "部首",
    "结构"
  ],
  "bihuajializi": [
    "字",
    "书写说明"
  ],
  "sptzgzt": [
    "字",
    "注音",
    "隐藏"
  ],
  "szpyzcmx": [
    "字",
    "拼音",
    "部首",
    "结构",
    "左侧要点",
    "右侧要点"
  ]
};
  const keys={'译文':'translation','拼音':'py','部首':'radical','结构':'structure','组词':'words','造句':'sentence','书写说明':'note','书写要点':'note','说明':'note','例句':'sentence'};
  const scalar=v=>['string','boolean','number'].includes(typeof v);
  function json(raw){
    if(typeof raw!=='string')return raw;
    raw=raw.replace(/^\uFEFF/,'');
    if(raw.trimStart()[0]==='{')return JSON.parse(raw);
    const data=window.LZString.decompressFromUTF16(raw);
    if(!data)throw Error('未识别的字帖文件或文件已损坏');
    return JSON.parse(data);
  }
  function guide(value,reverse){
    const parts=String(value).split(',');
    if(Number(parts[4])>0){
      const v=Number(parts[4]),px=25.4/96;
      parts[4]=reverse?Math.round((v/px-1)*px*10000)/1000:(Math.round(v/px)/10+1)*px;
    }
    return parts.join(',');
  }
  function decode(raw){
    const obj=json(raw);
    if(!obj||typeof obj!=='object'||Array.isArray(obj))throw Error('无效的字帖文件');
    if(obj.state||!obj.mobanfile){
      if(!obj.state&&typeof obj.words!=='string')throw Error('文件中没有字帖内容');
      if(obj.template&&!window.TEMPLATES.some(t=>t.id===obj.template))throw Error('未找到对应模板');
      return obj;
    }
    const id=obj.mobanfile;
    const matches=window.STYLES.filter(x=>x.url===id&&/^umoban\d+$/.test(id));
    const preset=matches.length===1?matches[0]:matches.find(x=>x.id===(obj.yzy==='1,2'||obj.mzztjy?'17914':'31375'));
    const t=window.TEMPLATES.find(t=>t.id===(preset?window.StylePresets.target(preset):id));
    if(!t)throw Error('没有匹配的本地模板，未更改当前内容');
    const details=json(obj.okwords||{}),state=preset?window.StylePresets.settings(preset):{};
    if(!details||typeof details!=='object')throw Error('字帖附加数据损坏');
    for(const f of t.fields){
      const k=f.name,v=obj[k];
      if(!k||['mobanfile','zttitle','newwin','words'].includes(k))continue;
      if(f.type==='checkbox')state[k]=scalar(v)&&!['0','false','off',''].includes(String(v));
      else if(scalar(v))state[k]=String(v);
    }
    state.englishLayoutVersion=2;
    if(state.fonttype==='楷体')state.fonttype='LocalKai';
    if(state.dwxys)state.dwxys=guide(state.dwxys,false);
    const rows=Array.isArray(details.words)?details.words.filter(Array.isArray):[];
    state.words=String(obj.words||details.cds||rows.map(row=>scalar(row[0])?row[0]:'').join(''));
    const labels=Array.isArray(details.title)?details.title.map(v=>Array.isArray(v)?v[0]:v):fields[id]||[];
    state.charData={};
    for(const [char,...values] of rows){
      if(typeof char!=='string'||[...char].length!==1)continue;
      const entry=state.charData[char]||={};
      values.forEach((v,i)=>{
        const key=Object.hasOwn(keys,labels[i+1])?keys[labels[i+1]]:null;
        if(key&&scalar(v)&&v!=='')entry[key]=String(v);
      });
    }
    const complex=obj.bimg||details.bimg||details.bimgs||details.gconfig||preset;
    state.importNote=complex?'已导入基础参数，图片和组合版式请另行核对':'已导入兼容文件，请核对字形与排版';
    return {template:t.id,state};
  }
  function encode(t,s){
    const out={mobanfile:t.id},details={cds:s.words};
    for(const f of t.fields){
      const k=f.name,v=s[k];
      if(!k||['mobanfile','zttitle','newwin','words'].includes(k)||!scalar(v))continue;
      if(f.type==='checkbox'){if(v)out[k]=f.value||'on';}
      else out[k]=String(v);
    }
    if(out.fonttype==='LocalKai')out.fonttype='楷体';
    if(out.dwxys)out.dwxys=guide(out.dwxys,true);
    const labels=fields[t.id];
    if(labels){
      details.title=labels.map(label=>[label]);
      details.words=[...s.words].filter(c=>/[\u3400-\u9fff]/.test(c)).map(c=>[c,...labels.slice(1).map(k=>s.charData?.[c]?.[keys[k]]||'')]);
    }
    out.okwords=JSON.stringify(details);
    return window.LZString.compressToUTF16(JSON.stringify(out));
  }
  async function read(file){
    if(file.size>32*1024*1024)throw Error('文件超过 32 MB');
    return decode(await file.text());
  }
  window.EztFiles={decode,encode,read};
})();
