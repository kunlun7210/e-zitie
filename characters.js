(function(){
  let data={},teaching={},pending;
  const structures={'⿰':'左右结构','⿱':'上下结构','⿲':'左中右结构','⿳':'上中下结构','⿴':'全包围结构','⿵':'上三包围结构','⿶':'下三包围结构','⿷':'左三包围结构','⿸':'左上包围结构','⿹':'右上包围结构','⿺':'左下包围结构','⿻':'镶嵌结构'};
  const canonical=c=>({'忄':'心','扌':'手','氵':'水','灬':'火','犭':'犬','艹':'艸','衤':'衣','礻':'示','讠':'言','纟':'糸','钅':'金','饣':'食','⺮':'竹','⻊':'足','牜':'牛','亻':'人'}[c]||c);
  async function ready(){
    const request=window.SheetAssets?.asset||fetch;
    if(!pending)pending=Promise.all(['characters','teaching-data'].map(async name=>{
      const r=await request('data/'+name+'.json');
      if(!r.ok)throw Error('汉字字典加载失败');
      return r.json();
    })).then(([d,t])=>{data=d;teaching=t;}).catch(err=>{pending=null;throw err;});
    await pending;
  }
  function radicalStrokes(c,s={}){
    const d=data[c];if(!d?.matches)return [];
    const chars=[...(d.decomposition||'')];let index=0,target=null;
    const radical=info(c,s).radical||d.radical;
    function walk(path){const char=chars[index++];if(!char)return;const arity=structures[char]?(char==='⿲'||char==='⿳'?3:2):0;if(!arity&&canonical(char)===canonical(radical))target ||= path;for(let i=0;i<arity;i++)walk([...path,i]);}
    walk([]);if(!target)return [];
    return d.matches.map((p,i)=>Array.isArray(p)&&target.every((x,j)=>p[j]===x)?i:-1).filter(i=>i>=0);
  }
  function info(c,s={}){
    const d=data[c]||{},custom=s.charData?.[c]||{};
    let pinyin=teaching[c]?.pinyin||d.pinyin?.join('、')||'';
    if(s.jxsdyz==='on')pinyin=pinyin.split(/[、,]/)[0];
    if(s.jxsdyz==='hide')pinyin='';
    return {radical:teaching[c]?.radical||d.radical||'',structure:teaching[c]?.structure||(d.decomposition==='？'?'':structures[[...(d.decomposition||'')][0]]||(d.decomposition?'独体结构':'')),pinyin,strokes:d.matches?.length||0,...custom};
  }
  window.CharacterData={ready,info,radicalStrokes,get data(){return data;}};
})();
