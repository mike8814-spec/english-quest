// Present sister's second math stage as choices without rewriting the question bank.
function sisterMathFormulaQuestion(q) {
 const norm=v=>String(v??'').normalize('NFKC').replace(/,/g,'').trim();
 const answer=norm(q.answer), prompt=String(q.prompt??'').normalize('NFKC');
 const existing=[...new Set([q.answer,...(Array.isArray(q.options)?q.options:[])].filter(v=>typeof v==='string'&&v.trim()))];
 const isFormula=v=>/\d\s*[+＋−\-×*÷/]\s*[\d(（]/.test(String(v));
 const choice=(correct,options,formula=false)=>({...q,type:'choice',answer:correct,options,formulaChoice:formula,prompt:formula?'請選出正確的算式。\n'+q.prompt:q.prompt});
 if(isFormula(q.answer)&&existing.length===4&&existing.every(isFormula))return choice(q.answer,existing,true);
 const match=answer.match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?([^\d.]*)$/)||answer.split(/[=＝]/).slice(1).at(-1)?.trim().match(/^(-?\d+(?:\.\d+)?)(?:\/(\d+(?:\.\d+)?))?([^\d.]*)$/);
 const target=match?Number(match[1])/(match[2]?Number(match[2]):1):NaN;
 if(Number.isFinite(target)){
  const values=(prompt.match(/\d+(?:,\d{3})*(?:\.\d+)?/g)||[]).slice(0,4).map(v=>Number(v.replace(/,/g,'')));
  const originalCount=values.length;
  const constants=[];
  if(/公里|公尺|公分|毫米|換算/.test(prompt+' '+answer))constants.push(10,100,1000,100000);
  if(/角|度/.test(prompt+' '+answer))constants.push(90,180,360);
  if(/小時|分鐘|秒/.test(prompt+' '+answer))constants.push(60,24);
  if(/打/.test(prompt))constants.push(12);
  for(const n of constants)if(!values.includes(n))values.push(n);
  const ops=['＋','−','×','÷'], nodes=values.map((v,i)=>({v,text:String(v),mask:1<<i,ops:[]})), pairs=[], candidates=[];
  const combine=(a,b,op)=>{if(a.mask&b.mask||op==='÷'&&b.v===0)return null;const v=op==='＋'?a.v+b.v:op==='−'?a.v-b.v:op==='×'?a.v*b.v:a.v/b.v;if(!Number.isFinite(v)||Math.abs(v)>1e12)return null;return {v,text:a.text+' '+op+' '+b.text,mask:a.mask|b.mask,ops:[...a.ops,op,...b.ops]}};
  for(const a of nodes)for(const b of nodes)for(const op of ops){const p=combine(a,b,op);if(p){p.text='('+p.text+')';pairs.push(p);candidates.push(p)}}
  for(const p of pairs)for(const n of nodes)for(const op of ops){const a=combine(p,n,op),b=combine(n,p,op);if(a)candidates.push(a);if(b)candidates.push(b)}
  const close=(a,b)=>Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b));
  const bits=n=>{let k=0;for(;n;n&=n-1)k++;return k};
  const preferred=[];if(/剩|少了|差|減|外角/.test(prompt))preferred.push('−');if(/每|平均|平分|幾倍|幾組|幾盤/.test(prompt))preferred.push('÷','×');if(/一共|合計|合起來|接起來|又|總共/.test(prompt))preferred.push('＋');
  const score=n=>bits(n.mask&((1<<originalCount)-1))*5-bits(n.mask>>originalCount)*2-n.ops.length+n.ops.filter(op=>preferred.includes(op)).length*1.5;
  const matches=candidates.filter(n=>close(n.v,target)).sort((a,b)=>score(b)-score(a));
  if(matches.length){
   const best=matches[0], wrong=[], seen=new Set([String(target)]);
   const alternatives=candidates.filter(n=>!close(n.v,target)).sort((a,b)=>(b.mask===best.mask?1:0)-(a.mask===best.mask?1:0)||score(b)-score(a));
   for(const n of alternatives){const key=String(Math.round(n.v*1e8)/1e8);if(seen.has(key))continue;seen.add(key);wrong.push(n.text);if(wrong.length===3)break}
   if(wrong.length===3)return choice(best.text,[best.text,...wrong],true);
  }
  if(existing.length!==4){const wrong=[target+1,target-1,target+2].filter(n=>n!==target).map(n=>String(n)+(match[3]||''));return choice(q.answer,[q.answer,...wrong])}
 }
 if(existing.length===4)return choice(q.answer,existing,existing.every(isFormula));
 const peers=(subjectCurrentPack()?.questions||[]).map(item=>item.answer).filter(v=>typeof v==='string'&&v.trim()&&v!==q.answer);
 const options=[...new Set([q.answer,...existing,...peers,'以上皆非','題目資料不足','無法判斷'])].filter(v=>typeof v==='string'&&v.trim()).slice(0,4);
 return choice(q.answer,options,options.every(isFormula));
}
const sisterMathTypedBase=subjectIsTyped;
subjectIsTyped=function(q,m){if(m.who==='sis'&&m.stage===1&&subjectCurrentPack()?.subject==='math')return false;return sisterMathTypedBase(q,m)};
const sisterMathShowBase=subjectShow;
subjectShow=function(...args){
 const m=subjectSession;
 if(m&&m.who==='sis'&&m.stage===1&&subjectCurrentPack()?.subject==='math'&&m.index<m.rows.length){
  const q=m.rows[m.index];if(!q.sisterMathPrepared){const prepared=sisterMathFormulaQuestion(q);if(prepared!==q)m.rows[m.index]={...prepared,sisterMathPrepared:true}}
 }
 return sisterMathShowBase.apply(this,args);
};

// Older math banks use the separate math session screen.
const sisterLegacyMathShow=mathShowQuestion;
mathShowQuestion=function(...args){
 const m=mathSession;if(!m||m.stage!==2||actualProfile()!=='sis'||m.index>=m.qs.length)return sisterLegacyMathShow.apply(this,args);
 cancelNextTimer();const row=m.qs[m.index];
 const q=sisterMathFormulaQuestion({prompt:row[0],answer:row[1],options:row.slice(1)});
 m.answered=false;m.formulaAnswer=q.answer;m.options=shuffle(q.options);
 $('content').innerHTML=`<div class="question"><div class="qtype">🔢 第 2 關｜選擇題 · 第 ${m.index+1} / ${m.qs.length} 題</div><div class="progress"><div style="width:${100*m.index/m.qs.length}%"></div></div><div class="prompt">${esc(q.prompt)}</div><div class="choices">${m.options.map((v,i)=>`<button class="choice" onclick="mathAnswer(${i})">${esc(v)}</button>`).join('')}</div><button class="btn secondary" onclick="if(mathSession)readQuestionText(mathSession.qs[mathSession.index][0])">🔊 重聽題目</button><div id="mathFeedback" class="feedback">${q.formulaChoice?'請選出正確的算式。':'請選出正確答案。'}</div><div class="actions" style="justify-content:center"><button id="mathNext" class="btn hide" onclick="mathNext()">下一題 ➜</button><button class="btn secondary" onclick="mathQuit()">返回地圖</button></div></div>`;
 autoRead(()=>readQuestionText(row[0]));setLearningLayout();
};
const sisterLegacyMathAnswer=mathAnswer;
mathAnswer=function(i){
 const m=mathSession;if(!m||m.stage!==2||actualProfile()!=='sis')return sisterLegacyMathAnswer(i);
 if(m.answered)return;const right=m.options[i]===m.formulaAnswer;
 document.querySelectorAll('.choice').forEach((b,j)=>{b.disabled=true;if(m.options[j]===m.formulaAnswer)b.classList.add('correct');else if(i===j)b.classList.add('wrong')});
 mathRecordAnswer(right);if(!right)$('mathFeedback').textContent='💪 正確答案：'+m.formulaAnswer;
};
const sisterLegacyMap=mapPage;
mapPage=function(...args){
 const result=sisterLegacyMap.apply(this,args);
 if(actualProfile()==='sis'&&isMathPack()){
  const label=document.querySelector('#content button[onclick="startMathQuiz(2)"] b');if(label)label.textContent='第二關｜算式選擇題';
  const hint=document.querySelector('#content > .hint');if(hint)hint.textContent=hint.textContent.replace('姊姊自己輸入數字答案','姊姊點選算式或答案');
 }
 return result;
};
