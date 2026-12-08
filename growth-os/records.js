'use strict';

const evidenceTypes=['竞赛与荣誉','数字作品','内容与写作','科研与课程','校园实践'];
function morningOfWeek(date,offset=0){
  const day=new Date(date+'T00:00:00Z');
  const weekday=(day.getUTCDay()+6)%7;
  day.setUTCDate(day.getUTCDate()-weekday+offset*7);
  return day.toISOString().slice(0,10);
}
function currentWeek(){return morningOfWeek(today());}
function availableThisWeek(item){return !item.plannedWeek||item.plannedWeek<=currentWeek();}
function weeklyPriorities(){return ordered('tasks').filter(item=>item.priorityWeek===currentWeek());}
function weeklyPanel(){
  const priorities=weeklyPriorities();
  const candidates=ordered('tasks').filter(item=>!item.done&&availableThisWeek(item)&&item.priorityWeek!==currentWeek());
  return '<section class="panel feature weekly"><div class="section"><div><h2>本周最重要的三件事</h2></div><span class="tag">'+priorities.filter(item=>item.done).length+' / '+priorities.length+' 已完成</span></div>'+priorityChart(priorities)+
    (priorities.map(item=>itemRow('tasks',item)).join('')||'<p>从行动清单选出本周要优先推进的事。</p>')+
    (priorities.length<3&&candidates.length?'<form id="prioritize-form" class="priority-form"><label class="field">选择现有行动<select name="task" required><option value="">请选择</option>'+candidates.map(item=>'<option value="'+safe(item.id)+'">'+safe(item.title)+'</option>').join('')+'</select></label><button class="quiet" type="submit">加入本周重点</button></form>':'')+
    '<div class="toolbar priority-links"><a class="quiet" href="#tasks">查看行动清单</a><a class="quiet" href="#review">写每周复盘</a></div></section>';
}
function changePriority(id){
  const item=data.tasks.find(entry=>entry.id===id);
  if(!item||!availableThisWeek(item)) return;
  const active=item.priorityWeek===currentWeek();
  if(!active&&(item.done||weeklyPriorities().length>=3)){notice('本周重点已有三项，请先移除一项。');return;}
  const next=structuredClone(data);
  const task=next.tasks.find(entry=>entry.id===id);
  if(active) delete task.priorityWeek;
  else task.priorityWeek=currentWeek();
  if(commit(next,active?'已从本周重点移除':'已设为本周重点')){
    [...document.querySelectorAll('[data-priority]')].find(el=>el.dataset.priority===id)?.focus();
  }
}
function reviewNextSteps(review){
  return (review.next??'').split('\n').map(line=>line.replace(/^\s*(?:[-*•]|\d+[.)、])\s*/,'').trim()).filter(Boolean);
}
function reviewActionKeys(review){
  return reviewNextSteps(review).map(text=>JSON.stringify([review.id,text]));
}
function reviewActionButtons(review){
  const existing=new Set(data.tasks.map(item=>item.reviewSource));
  const steps=reviewNextSteps(review);
  const keys=reviewActionKeys(review);
  return steps.length?'<div class="tag-list">'+steps.map((text,index)=>'<button class="quiet" data-review-action="'+safe(review.id)+'" data-step="'+index+'" aria-label="'+(existing.has(keys[index])?'已加入下周行动':'加入下周行动')+'：'+safe(text)+'" '+(existing.has(keys[index])?'disabled':'')+'>'+(existing.has(keys[index])?'已加入':'加入下周行动')+' · '+safe(text.length>22?text.slice(0,22)+'…':text)+'</button>').join('')+'</div>':'';
}
function addReviewStep(id,index){
  const review=data.review.find(item=>item.id===id);
  if(!review)return;
  const text=reviewNextSteps(review)[index];
  const reviewSource=reviewActionKeys(review)[index];
  if(!text||data.tasks.some(item=>item.reviewSource===reviewSource))return;
  const next=structuredClone(data);
  next.tasks.push({id:newId(),title:text.slice(0,160),note:'来自复盘：'+review.title,projectId:review.projectId,plannedWeek:morningOfWeek(review.date??today(),1),reviewSource,done:false});
  commit(next,'已加入下周行动清单');
}

function projectEvidence(id){
  const entries=data.achievements.filter(item=>item.projectId===id);
  return entries.length?'<section class="panel feature"><h2>成果与能力证据</h2>'+entries.map(item=>itemRow('achievements',item)).join('')+'</section>':'';
}
function skillEvidence(id){
  const entries=data.achievements.filter(item=>item.skillId===id);
  return entries.length?'<details class="evidence-list"><summary>'+entries.length+' 条成果证据</summary><ul>'+entries.map(item=>'<li>'+safe(item.title)+'</li>').join('')+'</ul><a class="quiet" href="#achievements">查看成果档案</a></details>':'';
}

const lastBackupKey='growth-os-last-backup';
function lastBackup(){
  try{
    const at=localStorage.getItem(lastBackupKey);
    return at?new Intl.DateTimeFormat('zh-CN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Shanghai'}).format(new Date(at)):'暂无记录';
  }catch{return '暂无记录';}
}
function downloadFile(name,content,type){
  const link=document.createElement('a');
  const url=URL.createObjectURL(new Blob([content],{type}));
  link.href=url;link.download=name;link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function semesterStart(){
  const now=today();
  const year=Number(now.slice(0,4));
  const month=Number(now.slice(5,7));
  return month>=9?year+'-09-01':month>=3?year+'-03-01':(year-1)+'-09-01';
}
function semesterPanel(){
  return '<section class="panel feature"><h2>可阅读的学期总结</h2><p>导出 Markdown，汇总所选期间的成果、能力评分、行动和复盘，以及当前项目档案。</p>'+
    '<form id="semester-form"><div class="grid"><label class="field">起始日期<input name="start" type="date" value="'+semesterStart()+'" required></label>'+
    '<label class="field">结束日期<input name="end" type="date" value="'+today()+'" required></label></div><div class="actions"><button class="quiet" type="submit">导出学期总结</button></div></form></section>';
}
function semesterReport(start,end){
  const within=(value)=>Boolean(value&&value>=start&&value<=end);
  const markdown=(value)=>String(value??'').replace(/[\\`*_{}\[\]<>]/g,'\\$&');
  const bullet=(value)=>'- '+markdown(value).split('\n').join('\n  ');
  const list=(entries,format)=>entries.map(item=>bullet(format(item))).join('\n')||'（暂无记录）';
  const inFirstTerm=start<='2027-01-10'&&end>='2026-09-01';
  const included=(item)=>item.date?within(item.date):inFirstTerm&&item.term==='大一上';
  const joinParts=(...parts)=>parts.filter(Boolean).join('｜');
  return [
    '# 成长学期总结',
    start+' 至 '+end,
    '## 成果与实践\n'+list(data.achievements.filter(included),item=>joinParts(item.title,item.status,item.date||item.term,item.note)),
    '## 其他未标日期的成果\n'+list(data.achievements.filter(item=>!item.date&&!included(item)),item=>joinParts(item.title,item.term,item.note)),
    '## 当前项目档案\n'+list(data.projects,item=>joinParts(item.title,item.status,item.result,item.contribution)),
    '## 月度能力评分\n'+list(data.samples.filter(item=>within(item.date)),item=>joinParts(item.date.slice(0,7),item.title,item.score+'/5',item.note)),
    '## 行动清单\n'+list(data.tasks.filter(item=>within(item.date)||within(item.plannedWeek)||within(item.doneDate)),item=>joinParts(item.done?'已完成':'待完成',item.title,item.date||item.plannedWeek||item.doneDate)),
    '## 每周复盘\n'+list(data.review.filter(item=>within(item.date)),item=>joinParts(item.date,item.title,item.note,item.learned&&'学会：'+item.learned,item.missed&&'错过：'+item.missed,item.next&&'下一步：'+item.next)),
    '## 综测参与与计分记录\n'+list(data.assessmentRecords.filter(item=>item.date?within(item.date):item.year===academicYear(start)||item.year===academicYear(end)),item=>joinParts(item.date||item.year,item.title,item.category,item.points===undefined?'':item.points+' 分',item.status,item.filing,item.result)),
  ].join('\n\n')+'\n';
}
