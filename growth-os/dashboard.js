'use strict';

const navGroups=[
  ['工作台',['home','tasks','projects','review']],
  ['成长档案',['skills','plan','courses','assessment','submission','achievements']],
  ['资源与管理',['opportunities','money','advisor','settings']]
];
let calendarMonth='', calendarDay='';
const deadlineGroups=[['tasks','行动'],['milestones','里程碑'],['opportunities','机会']];
function deadlines(){
  return deadlineGroups.flatMap(([group,label])=>data[group]
    .filter(item=>item.date&&!item.done&&(group!=='opportunities'||item.status!=='已结束'))
    .map(item=>({group,label,...item}))).sort((a,b)=>a.date.localeCompare(b.date));
}
function calendarShift(delta){
  const [year,month]=(calendarMonth||today().slice(0,7)).split('-').map(Number);
  const next=new Date(Date.UTC(year,month-1+delta,1));
  calendarMonth=next.toISOString().slice(0,7);
  calendarDay='';
}
function stateTag(status){
  const tone={'在推进':'lilac','已完成':'mint','待启动':'amber','已归档':'muted'}[status]??'muted';
  return '<span class="tag tone-'+tone+'">'+safe(status??'待定')+'</span>';
}
function calendarPanel(){
  const todayDate=today();
  const period=calendarMonth||todayDate.slice(0,7);
  const [year,month]=period.split('-').map(Number);
  const start=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
  const days=new Date(Date.UTC(year,month,0)).getUTCDate();
  const entries=deadlines();
  const dayMap=Map.groupBy?Map.groupBy(entries,item=>item.date):entries.reduce((map,item)=>{
    if(!map.has(item.date))map.set(item.date,[]);
    map.get(item.date).push(item);
    return map;
  },new Map());
  const cells=Array.from({length:Math.ceil((start+days)/7)*7},(_,index)=>{
    const day=index-start+1;
    if(day<1||day>days)return '<span aria-hidden="true"></span>';
    const date=period+'-'+String(day).padStart(2,'0');
    const count=dayMap.get(date)?.length??0;
    return '<button type="button" class="cal-day'+(date===todayDate?' cal-today':'')+'" data-cal-day="'+date+'" aria-label="'+month+'月'+day+'日'+(count?'，'+count+'项安排':'')+'" aria-pressed="'+(calendarDay===date)+'"'+(date===todayDate?' aria-current="date"':'')+'>'+day+(count?'<span class="cal-dot" aria-hidden="true"></span>':'')+'</button>';
  }).join('');
  const focused=calendarDay?(dayMap.get(calendarDay)??[]):entries.filter(item=>item.date>=todayDate).slice(0,3);
  return '<section class="panel calendar-panel"><div class="section"><h2>成长日历</h2><button type="button" class="quiet compact" data-cal-reset>今天</button></div>'+
    '<div class="calendar-head"><strong>'+year+' 年 '+month+' 月</strong><div class="toolbar"><button type="button" class="quiet compact" data-cal-shift="-1">上月</button><button type="button" class="quiet compact" data-cal-shift="1">下月</button></div></div>'+
    '<div class="calendar-grid">'+['一','二','三','四','五','六','日'].map(day=>'<span class="cal-weekday">'+day+'</span>').join('')+cells+'</div>'+
    '<div class="calendar-events"><h3>'+(calendarDay?safe(calendarDay)+' 的安排':'最近安排')+'</h3>'+
    (focused.length?focused.map(item=>'<button type="button" class="calendar-event" data-group="'+item.group+'" data-id="'+safe(item.id)+'"><span class="event-kind">'+item.label+'</span><span>'+safe(item.title)+'</span><time datetime="'+safe(item.date)+'">'+safe(item.date.startsWith(todayDate.slice(0,4))?item.date.slice(5):item.date)+'</time></button>').join(''):'<p class="meta">暂无到期事项</p>')+'</div></section>';
}
function projectsPanel(){
  const projects=data.projects.slice().sort((a,b)=>(a.status==='在推进'?0:1)-(b.status==='在推进'?0:1)).slice(0,5);
  const rows=projects.map(item=>{
    const tasks=data.tasks.filter(task=>task.projectId===item.id);
    const completed=tasks.filter(task=>task.done).length;
    const meter=tasks.length?'<div class="project-meter"><progress value="'+completed+'" max="'+tasks.length+'" aria-label="'+safe(item.title)+'行动进度"></progress><small>'+completed+' / '+tasks.length+'</small></div>':'<span class="meta">待关联行动</span>';
    return '<tr><th scope="row"><a href="#projects/'+encodeURIComponent(item.id)+'">'+safe(item.title)+'</a></th><td>'+stateTag(item.status)+'</td><td>'+meter+'</td></tr>';
  }).join('');
  return '<section class="panel project-summary"><div class="section"><h2>项目进展</h2><a class="quiet compact" href="#projects">全部项目</a></div>'+
    (rows?'<div class="table-scroll"><table><thead><tr><th scope="col">项目</th><th scope="col">状态</th><th scope="col">关联行动</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p class="empty">暂无项目</p>')+'</section>';
}
function homeOverview(){
  const active=ordered('tasks').filter(item=>!item.done&&availableThisWeek(item));
  const additional=active.filter(item=>item.priorityWeek!==currentWeek());
  const phase=currentPlan();
  const graduation=data.milestones.find(item=>item.status==='毕业'&&item.date);
  const stats=[
    ['tasks','◎',active.length,'本期待办','mint'],
    ['projects','▤',data.projects.filter(item=>item.status==='在推进').length,'推进中的项目','lilac'],
    ['achievements','◇',data.achievements.length,'成果与实践','amber'],
    ['plan','≋',graduation?dateDistance(graduation.date):'待定','毕业倒计时','blue']
  ];
  const cards=stats.map(([group,icon,value,label,tone])=>'<a href="#'+group+'" class="metric overview-stat"><span class="stat-icon tone-'+tone+'" aria-hidden="true">'+icon+'</span><div><small>'+label+'</small><strong>'+value+'</strong></div></a>').join('');
  const showcases=data.achievements.slice(0,4);
  const highlights='<section class="panel highlight-panel"><div class="section"><h2>代表成果</h2><a class="quiet compact" href="#achievements">打开档案</a></div>'+
    (showcases.length?'<ul class="highlight-list">'+showcases.map(item=>'<li><span aria-hidden="true">◇</span><a href="'+safe(achievementHref(item)||'#achievements')+'">'+safe(item.title)+'</a></li>').join('')+'</ul>':'<p class="empty">暂无成果记录</p>')+'</section>';
  return '<section class="welcome"><div><p class="welcome-kicker">Growth OS · 手机免登录版</p><h1>我的成长总览</h1><p>'+safe(phase?.title??'我的成长总览')+'</p></div><div class="welcome-actions"><a class="quiet" href="#settings">导入电脑版备份</a><button type="button" data-group="tasks" class="primary"><span aria-hidden="true">＋</span> 新增行动</button></div></section>'+
    '<div class="metrics overview-stats">'+cards+'</div><div class="overview-columns">'+
    '<div class="overview-stack">'+weeklyPanel()+projectsPanel()+panel('其他待办','tasks',additional.slice(0,3),'当前没有其他待办。')+'</div>'+
    '<div class="overview-stack">'+calendarPanel()+highlights+panel('最近复盘','review',ordered('review').slice(0,2),'暂无复盘记录。')+'</div></div>';
}
