'use strict';

const milestoneTypes=['毕业','升学','实习','语言考试','项目','学业','交流'];
const opportunityTypes=['竞赛','科研','实习','交流','课程资源','社会实践','其他'];
const incomeSources=['家教','自媒体','内容制作','视觉设计','交互与开发','专业实习','奖学金与资助','其他个人收入','家庭支持'];
function extendedFields(group,item){
  const labels={
    plan:[['study','学业'],['tech','技术与作品'],['research','科研与实践'],['career','职业与经济']],
    projects:[['contribution','个人贡献'],['stack','技术栈'],['result','成果']],
    review:[['learned','学会了什么'],['missed','错过了什么'],['next','下周最值得做什么']],
    opportunities:[['value','能带来什么'],['asset','能积累的长期能力'],['alternative','更好的替代方案'],['miss','错过的代价']]
  };
  return (labels[group]??[]).filter(([field])=>item[field]).map(([field,label])=>'<p><strong>'+label+'</strong>　'+safe(item[field])+'</p>').join('');
}

function dateDistance(date){
  if(!date) return '待定日期';
  const days=Math.round((Date.parse(date)-Date.parse(today()))/86400000);
  if(days===0) return '今天';
  return days>0?'剩 '+days+' 天':'已过 '+Math.abs(days)+' 天';
}
function milestonePanel(){
  const milestones=data.milestones.slice().sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  return '<section class="panel feature"><div class="section"><h2>四年里程碑与倒计时</h2><button class="quiet" data-group="milestones">新增里程碑</button></div><div class="timeline">'+
    (milestones.map(item=>itemRow('milestones',item)).join('')||'<p class="empty">添加毕业、升学、实习或语言考试日期，开始倒计时。</p>')+'</div></section>';
}
function strategyPanel(){
  return '<details class="panel feature"><summary>长期战略 V2.0 · 五项资产与 90 天计划</summary><div class="section"><h2>我的成长战略</h2><button class="quiet" data-group="strategy">新增条目</button></div>'+data.strategy.map(item=>itemRow('strategy',item)).join('')+'</details>';
}
function budgetPanel(){
  return '<details class="panel feature"><summary>经济独立三阶段与收入分配参考</summary><div class="section"><h2>经济规划</h2><button class="quiet" data-group="budget">新增条目</button></div>'+data.budget.map(item=>itemRow('budget',item)).join('')+'</details>';
}
function savingsSummary(){
  const month=today().slice(0,7);
  const thisMonth=data.money.filter(item=>item.date?.startsWith(month));
  const sum=(entries,status)=>entries.filter(item=>item.status===status).reduce((total,item)=>total+(item.amount||0),0);
  const income=sum(thisMonth,'收入');
  const cost=sum(thisMonth,'支出');
  const saving=sum(data.money,'储蓄存入')-sum(data.money,'储蓄取出');
  const goals=data.money.filter(item=>item.status==='目标'&&item.amount>0);
  const earned=thisMonth.filter(item=>item.status==='收入'&&item.source&&item.source!=='家庭支持');
  const family=sum(thisMonth.filter(item=>item.source==='家庭支持'),'收入');
  const essential=sum(thisMonth.filter(item=>item.expenseType==='必要生活支出'),'支出');
  const net=earned.reduce((total,item)=>total+(item.amount||0)-(item.cost||0),0);
  const coverage=essential>0?Math.round(net/essential*100)+'%':'待记录';
  const tracked=earned.filter(item=>item.hours>0);
  const rate=tracked.length?tracked.reduce((total,item)=>total+((item.amount||0)-(item.cost||0)),0)/tracked.reduce((total,item)=>total+item.hours,0):null;
  const yuan=(value)=>'¥'+value.toFixed(2);
  const stats=[['本月收入',yuan(income)],['本月支出',yuan(cost)],['本月收支结余',yuan(income-cost)],['必要开支覆盖率',coverage],['本月家庭支持',yuan(family)],['储蓄净存入',yuan(saving)],['本月时薪（已记工时）',rate===null?'待记录':yuan(rate)+'/小时']];
  return '<div class="metrics money-metrics">'+stats.map(([label,value])=>'<div class="metric"><small>'+label+'</small><strong>'+value+'</strong></div>').join('')+'</div>'+
    '<section class="panel feature"><h2>经济自主进度</h2><p>本月个人净收入 '+yuan(net)+' · 必要生活支出 '+yuan(essential)+'。开支覆盖率按已分类个人收入减去直接成本后计算，家庭支持单独记录。</p><p>实际时薪 =（收入 − 直接成本）÷ 总耗时，计入备课、通勤、沟通和制作。</p>'+
    (earned.length?'<div class="tag-list">'+[...new Set(earned.map(x=>x.source))].map(source=>'<span class="tag">'+safe(source)+' '+yuan(sum(earned.filter(x=>x.source===source),'收入'))+'</span>').join('')+'</div>':'')+
    '<h3>储蓄目标</h3>'+(goals.length?goals.map(goal=>{
      const progress=Math.max(0,Math.min(100,Math.round(saving/goal.amount*100)));
      return '<div class="goal"><span>'+safe(goal.title)+'</span> <span class="meta">'+yuan(saving)+' / '+yuan(goal.amount)+' · '+progress+'%</span><progress value="'+progress+'" max="100" aria-label="'+safe(goal.title)+'进度"></progress></div>';
    }).join(''):'<p>新增「目标」并填写目标金额，再记一笔「储蓄存入」开始追踪。</p>')+'</section>'+budgetPanel();
}

function projectArchive(id){
  const item=data.projects.find(project=>project.id===id);
  if(!item) return '<h1>项目档案</h1><p>该项目已归档或移除。</p><a class="quiet" href="#projects">返回项目列表</a>';
  const actions=ordered('tasks').filter(entry=>entry.projectId===id);
  const reviews=ordered('review').filter(entry=>entry.projectId===id);
  const done=actions.filter(entry=>entry.done).length;
  return '<div class="section"><h1>项目档案</h1><a class="quiet" href="#projects">返回项目列表</a></div><section class="panel feature">'+itemRow('projects',item)+'</section>'+projectMaterials(id)+projectEvidence(id)+
    '<div class="grid"><section class="panel"><div class="section"><h2>关联行动 · '+done+'/'+actions.length+'</h2><button class="quiet" data-group="tasks" data-project="'+safe(id)+'">新增行动</button></div>'+
    (actions.map(entry=>itemRow('tasks',entry)).join('')||'<p>暂无关联行动。</p>')+'</section><section class="panel"><div class="section"><h2>项目复盘</h2><button class="quiet" data-group="review" data-project="'+safe(id)+'">新增复盘</button></div>'+
    (reviews.map(entry=>itemRow('review',entry)).join('')||'<p>暂无关联复盘。</p>')+'</section></div>';
}

function advisorPage(){
  return '<h1>AI 成长顾问</h1><p class="intro">选好日期，生成一份可以自行检查、编辑并带到普通聊天的阶段简报。</p><section class="panel"><form id="advisor-form"><div class="grid">'+
    '<label class="field">开始日期<input type="date" name="start" value="'+today().slice(0,7)+'-01" required></label><label class="field">结束日期<input type="date" name="end" value="'+today()+'" required></label></div>'+
    '<label><input type="checkbox" name="includeMoney"> 在简报中加入收入、支出和实际时薪记录</label><div class="actions"><button class="primary" type="submit">生成简报</button></div></form>'+
    '<label class="field">可编辑简报<textarea id="advisor-output" rows="12" placeholder="生成后在这里检查和编辑"></textarea></label><div class="actions"><button class="quiet" id="copy-advisor">复制简报</button></div></section>';
}
function advisorBrief({start,end,includeMoney}){
  const within=(value)=>value&&value>=start&&value<=end;
  const lines=(entries,format)=>entries.map(format).join('\n')||'（暂无）';
  const money=data.money.filter(item=>within(item.date));
  return [
    '请做我的成长顾问。根据以下阶段记录，判断我在学术、技术、创造、经济自主和全球流动五项资产上的进展。指出可能偏离目标的地方，给出下阶段三个优先行动，并区分已有证据和需要补充的信息。',
    '复盘区间：'+start+' 至 '+end,
    '当前路线：'+(currentPlan()?.title??'待设定'),
    '能力记录：\n'+lines(data.samples.filter(item=>within(item.date)),item=>item.date.slice(0,7)+' · '+(data.skills.find(skill=>skill.id===item.skillId)?.title??'历史能力')+' '+item.score+'/5 '+(item.note??'')),
    '行动（区间内到期，或未设日期且仍待完成）：\n'+lines(data.tasks.filter(item=>within(item.date)||(!item.date&&!item.done)),item=>(item.done?'已勾选完成 ':'待完成 ')+item.title+' '+(item.date??'')),
    '当前项目：\n'+lines(data.projects.filter(item=>item.status!=='已归档'),item=>item.title+' · '+(item.status??'')+' '+(item.result??'')),
    '成长复盘：\n'+lines(ordered('review').filter(item=>within(item.date)),item=>item.date+' '+item.title+'｜做了 '+(item.note??'')+'｜学会 '+(item.learned??'')+'｜错过 '+(item.missed??'')+'｜下周 '+(item.next??'')),
    includeMoney?'经济记录：\n'+lines(money,item=>item.date+' '+item.status+' '+item.title+' ¥'+(item.amount??0)+(item.hours?' · '+item.hours+' 小时 · 直接成本 ¥'+(item.cost??0):'')):''
  ].filter(Boolean).join('\n\n');
}
