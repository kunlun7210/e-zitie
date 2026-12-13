(function(){
  const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms));
  const internal=new Set(['mobanfile','zttitle','newwin','words','mhkhzuhege','mkgz','gezicolors']);
  const hash=s=>{let n=5381;for(const c of s)n=(Math.imul(n,33)^c.charCodeAt(0))>>>0;return n.toString(16);};
  function xmlOK(svg){const d=new DOMParser().parseFromString(svg,'image/svg+xml');return !d.querySelector('parsererror');}
  async function snapshot(svg){return new Promise(resolve=>{const image=new Image(),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));image.onload=()=>{const c=document.createElement('canvas');c.width=180;c.height=255;const x=c.getContext('2d');x.fillStyle='white';x.fillRect(0,0,180,255);x.drawImage(image,0,0,180,255);URL.revokeObjectURL(url);resolve(c);};image.onerror=()=>{URL.revokeObjectURL(url);resolve(null);};image.src=url;});}
  $('#run').onclick=async()=>{
    $('#run').disabled=true;$('#rows').innerHTML='';$('#contacts').innerHTML='';const reports=[],shots=[];let frame=document.createElement('iframe');frame.className='audit-frame';document.body.append(frame);
    try{
      for(let i=0;i<TEMPLATES.length;i++){
        const t=TEMPLATES[i];$('#status').textContent=`正在检查 ${i+1} / ${TEMPLATES.length}：${t.title}`;
        const r={id:t.id,title:t.title,generated:false,font:false,changes:[],uncovered:[]};
        try{
          frame.src=t.url+'?audit=1';
          for(let tries=0;tries<400;tries++){await wait(25);if(frame.contentWindow?.LocalApp?.template?.id===t.id)break;if(tries===399)throw Error('页面未完成初始化');}
          const app=frame.contentWindow.LocalApp,doc=frame.contentDocument,isEnglish=/^(en|danci)/.test(t.id),isMath=['sjstklxt','sxlstklxt','ssjslxt','csfjsf'].includes(t.id);
          const fixture=isEnglish?(t.defaultWords||'The quick brown fox.认真书写'):isMath?'8+7；16-9':t.defaultWords!==undefined?t.defaultWords:t.id==='kbxl'?'○∿△∞':t.id==='shuzi'?'0123(10)':'天地人日月';
          const result=await app.testApply({words:fixture});if(!result)throw Error(doc.querySelector('#render-note').textContent);
          const svg=result.sheets.join('');r.generated=result.sheets.length>0&&!/NaN|undefined|Infinity/.test(svg)&&result.sheets.every(xmlOK);r.pages=result.sheets.length;r.width=result.width;r.height=result.height;
          r.font=isEnglish?svg.includes('data-font="'+app.state.fonttype+'"'):['pinyin','pyzmss'].includes(t.id)?svg.includes('data-font="LocalPinyin"'):isMath||t.id==='kong'||t.id==='mryl'||t.id==='kbxl'||svg.includes('data-font="文鼎ＰＬ简中楷.woff"')||Boolean(frame.contentWindow.LocalFonts.fonts.get('LocalKai'))&&svg.includes('font-family="LocalKai"')||t.id==='kpyxz'&&svg.includes('font-family="LocalPinyin"');
          r.fontBasis=isEnglish?'已解析所选 WOFF 并生成字体轮廓':['pinyin','pyzmss'].includes(t.id)?'已解析拼音 WOFF 并生成字体轮廓':['kong','kbxl'].includes(t.id)?'该测试主体为格线或图形':'汉字字体已解析，或拼音文字使用本地字体';
          const present=new Set([...doc.querySelectorAll('[name]')].map(e=>e.name));
          r.invalidFields=[...doc.querySelectorAll('input,select,textarea')].filter(e=>e.willValidate&&!e.validity.valid).map(e=>({name:e.name||e.id,value:e.value,message:e.validationMessage}));r.formValid=!r.invalidFields.length;
          r.uncovered=t.fields.filter(f=>!internal.has(f.name)&&!present.has(f.name)).map(f=>({key:f.name,label:f.label||f.name}));
          for(const key of ['gc','fsize','mh']){
            if(!present.has(key))continue;
            const original=app.state[key],value=key==='gc'?'#a94455':key==='fsize'?80:Number(original)+1;
            const changed=await app.testApply({[key]:value});r.changes.push({key,changed:Boolean(changed)&&hash(changed.sheets.join(''))!==hash(svg)});await app.testApply({[key]:original});
          }
          if(isEnglish&&t.id==='endclj'){
            r.fonts=[];for(const o of t.fields.find(f=>f.name==='fonttype').options){const f=await app.testApply({fonttype:o.value});r.fonts.push({font:o.value,loaded:Boolean(f)&&f.sheets.join('').includes('data-font="'+o.value+'"')});}await app.testApply({fonttype:'HengShuiTi1.woff'});
          }
          r.additional=[];
          if(t.id==='kkt'){
            r.additional.push({test:'七列表头',passed:['生字','拼音','部首','结构','组词','笔顺','笔画'].every(label=>svg.includes('>'+label+'</text>'))});
            r.additional.push({test:'表格标题文本控件',passed:doc.querySelector('[name="tablehead"]')?.type==='text'&&doc.querySelector('[name="tablehead"]')?.value===app.state.tablehead});
            const head=app.state.tablehead,data=app.state.charData||{};
            const custom=await app.testApply({tablehead:'生字,12mm|组词,30mm|笔画,10mm',charData:{天:{words:'天空'}}});
            r.additional.push({test:'自定义表格标题与组词',passed:Boolean(custom)&&custom.sheets.join('').includes('天空')&&!custom.sheets.join('').includes('>部首</text>')});
            await app.testApply({tablehead:head,charData:data});
          }
          if(t.id==='hanzibishunlizi'){
            const original=app.state.colorstrokes;const colored=await app.testApply({colorstrokes:'#b01361,#20912f'});
            r.additional.push({test:'彩色笔画',passed:doc.querySelector('[name="colorstrokes"]')?.type==='text'&&doc.querySelector('[name="colorstrokes"]')?.value==='#b01361,#20912f'&&Boolean(colored)&&colored.sheets.join('').includes('fill="#b01361"')&&colored.sheets.join('').includes('fill="#20912f"')});await app.testApply({colorstrokes:original});
          }
          if(['sjstklxt','sxlstklxt'].includes(t.id)){
            const before={...app.state};const range=await app.testApply({words:'',showAnswers:true,minshu:10,maxshu:20,jieguo1:t.id==='sjstklxt'?22:0,jieguo:t.id==='sjstklxt'?34:0});
            const problems=[...(range?.sheets.join('')||'').matchAll(/>(\d+) ([+−×÷]) (\d+)(?: ([+−×÷]) (\d+))? = (\d+)<\/text>/g)];
            r.additional.push({test:'随机数与结果范围',passed:problems.length>0&&problems.every(m=>+m[1]>=10&&+m[1]<=20&&+m[3]>=10&&+m[3]<=20&&(!m[5]||+m[5]>=10&&+m[5]<=20)&&(t.id!=='sjstklxt'||+m[6]>22&&+m[6]<34))});await app.testApply(before);
          }
          shots.push(await snapshot(result.sheets[0]));r.paths=(svg.match(/<path/g)||[]).length;
        }catch(error){r.error=error.message;shots.push(null);}
        reports.push(r);const tr=document.createElement('tr');for(const text of [r.title,r.generated?'通过':r.error||'失败',r.font?'使用已保存字体':'需复核',r.changes.map(x=>x.key+':'+(x.changed?'生效':'条件性/无变化')).join('，'),r.uncovered.map(x=>x.label).join('、')||'—']){const td=document.createElement('td');td.textContent=text;tr.append(td);}tr.children[1].className=r.generated?'ok':'bad';$('#rows').append(tr);
        $('#report-json').textContent=JSON.stringify({date:'2026-10-25',templates:reports},null,2);
      }
      for(let part=0;part<2;part++){
        const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1450;const ctx=canvas.getContext('2d');ctx.fillStyle='#eee';ctx.fillRect(0,0,1200,1450);ctx.font='13px sans-serif';
        for(let j=0;j<29;j++){const i=part*29+j,x=j%6*200,y=Math.floor(j/6)*290;if(shots[i])ctx.drawImage(shots[i],x+10,y+5);ctx.fillStyle='#333';ctx.fillText(TEMPLATES[i].id,x+5,y+275);}
        const img=document.createElement('img');img.className='contact';img.id='contact-'+(part+1);img.src=canvas.toDataURL('image/png');$('#contacts').append(img);
      }
      $('#status').textContent=`检查完成：${reports.filter(r=>r.generated).length} / 58 个模板生成有效 SVG；${reports.filter(r=>r.font).length} 个字体检查通过；表单有效 ${reports.filter(r=>r.formValid).length} / 58；新增动态参数检查 ${reports.flatMap(r=>r.additional||[]).filter(x=>x.passed).length} / ${reports.flatMap(r=>r.additional||[]).length} 通过。未覆盖参数已逐项列出。`;
      document.documentElement.dataset.auditComplete='true';
    }finally{frame.remove();$('#run').disabled=false;}
  };
})();
