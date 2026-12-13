/* cnchar and cnchar-radical 3.2.6, MIT. Rebuild the local teaching metadata. */
const fs=require('fs'),path=require('path'),cn=require('./cnchar/cnchar.min.js');cn.use(require('./cnchar/cnchar.radical.min.js'));
const characters=JSON.parse(fs.readFileSync(path.join(__dirname,'characters.json'),'utf8')),result={};
for(const char of Object.keys(characters)){
 const item=cn.radical(char)[0]||{},reading=cn.spell(char,'low','tone');
 if(item.struct||item.radical||reading!==char)result[char]={radical:item.radical||'',structure:item.struct||'',pinyin:reading!==char?reading:''};
}
// Directly checked against the original site's ordinary generated lesson table,
// 2026-10-25, screenshot Chrome-原站课课贴.jpg. Teaching classifications differ
// from raw IDS decompositions and between dictionaries.
result['天']={...result['天'],radical:'一',structure:'独体结构'};
for(const char of ['人','日','月'])result[char]={...result[char],structure:'独体结构'};
fs.writeFileSync(path.join(__dirname,'teaching-data.json'),JSON.stringify(result));
console.log(JSON.stringify({entries:Object.keys(result).length,sample:Object.fromEntries([... '天地人日月'].map(c=>[c,result[c]]))}));
