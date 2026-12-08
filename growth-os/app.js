'use strict';
const $ = (s) => document.querySelector(s);
const pages = {home:['⌂','成长总览'],skills:['◈','能力地图'],plan:['≋','四年路线'],courses:['▥','课程与学分'],assessment:['▧','综测行动细则'],submission:['☷','申报材料清单'],projects:['▤','项目与作品'],achievements:['◇','成果档案'],tasks:['✓','行动清单'],review:['◷','每周成长复盘'],money:['¥','经济独立'],opportunities:['◎','机会雷达'],advisor:['✧','AI 成长顾问'],settings:['⚙','数据管理']};
const embeddedLabels={samples:'月度能力评分',milestones:'里程碑',strategy:'战略',budget:'经济规划',assessmentRecords:'参与记录',materials:'作品文件',submissionItems:'申报材料'};
const schemas = {
  skills:[['title','能力','text'],['score','初始自评（1—5，可留空）','score'],['note','实践证据与下一步','long']],
  plan:[['title','阶段','text'],['note','阶段概览','long'],['study','学业','long'],['tech','技术与作品','long'],['research','科研与实践','long'],['career','职业与经济','long']],
  projects:[['title','项目 / 成果','text'],['status','状态',['在推进','待启动','已完成','已归档']],['note','项目概况与下一步','long'],['contribution','个人贡献','long'],['stack','技术栈','text'],['result','成果','long'],['url','作品或证据链接','url']],
  tasks:[['title','行动','text'],['date','截止日期','date'],['projectId','关联项目','project'],['note','说明','long']],
  review:[['title','复盘标题','text'],['date','复盘日期','date'],['projectId','关联项目','project'],['note','本周做了什么','long'],['learned','学会了什么','long'],['missed','错过了什么','long'],['next','下周最值得做什么','long']],
  money:[['title','记录名称','text'],['status','类型',['目标','收入','支出','储蓄存入','储蓄取出']],['amount','金额（元）','amount'],['date','日期','date'],['source','收入来源（收入记录适用）',incomeSources],['expenseType','支出类别（支出记录适用）',['必要生活支出','发展与学习','其他支出']],['hours','总耗时（小时，计入通勤、备课和沟通）','amount'],['cost','直接成本（元）','amount'],['note','说明','long']],
  opportunities:[['title','机会名称','text'],['status','状态',['待筛选','准备申请','已申请','已报名','已结束']],['category','类别',opportunityTypes],['date','截止日期','date'],['url','来源链接','url'],['hours','预计投入（小时）','amount'],['value','能给我带来什么','long'],['asset','能积累哪些长期能力','long'],['alternative','有没有更好的替代方案','long'],['miss','错过的代价是什么','long'],['note','申请条件与下一步','long']],
  courses:[['title','课程名称','text'],['amount','学分','amount'],['note','学时和考核说明','long']],
  materials:[['title','文件名称','text'],['status','文件类型',['链接','PDF','PPTX','ZIP','MP4','图片','其他']],['projectId','关联项目','project'],['url','文件链接','url'],['note','版本或说明','text']],
  submissionItems:[['title','材料名称','text'],['year','学年（例如 2026—2027）','academicYear'],['recordId','关联综测记录','assessmentRecord'],['status','准备状态',submissionStates],['url','材料文件链接','url'],['note','要求或备注','long']],
  assessmentRecords:[['title','活动或成果名称','text'],['year','学年（例如 2026—2027）','academicYear'],['date','活动日期','date'],['category','计分归类',recordCategories],['status','参与进度',participationStages],['filing','申报状态',filingStages],['points','计分（G22 填计入分，G43 填原始分）','points'],['organizer','主办单位','text'],['role','本人角色','text'],['result','成果或获奖等级','text'],['proof','证书、签到或证明材料','long'],['url','材料链接','url'],['note','参与过程与备注','long']],
  assessment:[['title','行动细则','text'],['status','进度',assessmentStages],['category','计分部分',assessmentGroups],['note','具体行动','long'],['proof','所需材料','long'],['basis','细则出处','text']],
  achievements:[['title','成果或实践名称','text'],['status','成果类别',evidenceTypes],['date','日期（可留空）','date'],['term','阶段（例如大一上）','text'],['skillId','关联能力','skillOptional'],['projectId','关联项目','project'],['note','贡献与证据','long'],['url','证据或作品链接','url']],
  samples:[['skillId','能力','skill'],['date','评分月份','month'],['score','评分（1—5）','score'],['note','本月实践证据','long']],
  milestones:[['title','里程碑','text'],['status','类型',milestoneTypes],['date','目标日期（待定可留空）','date'],['note','准备事项','long']],
  strategy:[['title','战略条目','text'],['note','内容','long']],
  budget:[['title','经济规划条目','text'],['note','内容','long']]
};
const seed=Object.fromEntries(Object.keys(schemas).map(group=>[group,[]]));
seed.skills=['专业学习','技术实践','创意表达','研究与信息素养','英语沟通'].map(title=>({title}));
seed.plan=[
  {title:'大一 · 打基础',note:'熟悉专业课程，建立学习与作品记录。'},
  {title:'大二 · 做作品',note:'深化技能，持续记录项目成果。'},
  {title:'大三 · 验证方向',note:'用科研、实习和交流检验发展方向。'},
  {title:'大四 · 准备升学或就业',note:'完成作品集、申请材料和毕业安排。'}
];
seed.assessment=structuredClone(assessmentSeed);
for(const list of Object.values(seed)) list.forEach((item,index)=>item.id=String(index+1));
seed.submissionItems=defaultSubmissionItems();
seed.achievements.push({id:'achievement-physical-fitness-pass-2026',title:'体质健康测试合格',status:'校园实践',term:'大一上',note:'体测达到合格标准，综测认定 1.5 分。'});
seed.g43Defaults=1;
seed.radarDefaults=1;
const key='growth-os-v1';
const blank=()=>structuredClone(seed);
const newId=()=>globalThis.crypto?.randomUUID?.()??String(Date.now());
let data=blank();
try {const saved=localStorage.getItem(key); if(saved){data=validate(JSON.parse(saved));const recordId='achievement-physical-fitness-pass-2026';if(!data.achievements.some(item=>item.id===recordId||item.title==='体质健康测试合格')){data.achievements.push({id:recordId,title:'体质健康测试合格',status:'校园实践',term:'大一上',note:'体测达到合格标准，综测认定 1.5 分。'});localStorage.setItem(key,JSON.stringify(data));}}} catch {notice('读取浏览器记录失败，当前显示初始内容。');}
let current='home', active=null, filter='全部', opportunityCategory='', projectId='', chartMonth='', trendSkill='', recordYear='';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
const safe=(value='')=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function validate(source){
  if(!source||typeof source!=='object') throw Error('无效记录');
  const result=Object.create(null);
  const legacy=!Object.hasOwn(source,'samples');
  for(const [group, fields] of Object.entries(schemas)){
    const entries=source[group]??(['achievements','assessment','assessmentRecords','courses','materials','submissionItems'].includes(group)||(legacy&&Object.hasOwn(embeddedLabels,group))?seed[group]:undefined);
    if(!Array.isArray(entries)) throw Error('备份缺少模块');
    const ids=new Set();
    result[group]=entries.map(item=>{
      if(!item||typeof item.id!=='string'||ids.has(item.id)||typeof item.title!=='string'||!item.title.trim()) throw Error('记录格式无效');
      ids.add(item.id);
      const cleaned={id:item.id};
      for(const [name,,type] of fields){
        const value=item[name];
        if(value==null||value==='') continue;
        if(['score','amount','points'].includes(type)){
          if(typeof value!=='number'||!Number.isFinite(value)||value<0||(type==='score'&&(!Number.isInteger(value)||value<1||value>5))) throw Error('无效数值');
        }else if(typeof value!=='string'||(Array.isArray(type)&&!type.includes(value))||(['date','month'].includes(type)&&!validDate(value))||(type==='url'&&!safeUrl(value))||(type==='academicYear'&&!validAcademicYear(value))) throw Error('无效字段');
        cleaned[name]=value;
      }
      if(group==='tasks'){
        cleaned.done=item.done===true;
        for(const key of ['priorityWeek','plannedWeek','doneDate']){
          if(typeof item[key]==='string'&&validDate(item[key])) cleaned[key]=item[key];
        }
        for(const key of ['reviewSource','assessmentId']){
          if(typeof item[key]==='string') cleaned[key]=item[key];
        }
      }
      if(group==='assessmentRecords'&&typeof item.activityId==='string') cleaned.activityId=item.activityId;
      if(group==='plan'&&item.current===true) cleaned.current=true;
      if(group==='opportunities'&&item.favorite===true) cleaned.favorite=true;
      if(group==='opportunities'&&typeof item.radarId==='string') cleaned.radarId=item.radarId;
      if(group==='samples'&&(!cleaned.skillId||!cleaned.date||!cleaned.score||!cleaned.date.endsWith('-01'))) throw Error('月度评分格式无效');
      return cleaned;
    });
  }
  if(legacy){
    for(const skill of seed.skills.slice(-2)){
      if(!result.skills.some(item=>item.title===skill.title)){
        const id=result.skills.some(item=>item.id===skill.id)?'growth-os-'+skill.id:skill.id;
        result.skills.push({...skill,id});
      }
    }
    for(const group of ['plan','projects']){
      for(const item of result[group]){
        const example=seed[group].find(entry=>entry.id===item.id&&entry.title===item.title);
        if(!example) continue;
        for(const [name] of schemas[group]){
          if(!Object.hasOwn(item,name)&&Object.hasOwn(example,name)) item[name]=example[name];
        }
      }
    }
  }
  result.g43Defaults=1;
  result.radarDefaults=1;
  if(!Object.hasOwn(source,'submissionItems')) result.submissionItems=defaultSubmissionItems();
  const samples=new Set();
  for(const item of result.samples){
    const pair=JSON.stringify([item.skillId,item.date]);
    if(samples.has(pair)) throw Error('月度评分重复');
    samples.add(pair);
  }
  return result;
}
function validDate(value){
  return /^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
}
function notice(message){
  const box=$('#toast'); box.textContent=message;
  clearTimeout(notice.timer); notice.timer=setTimeout(()=>box.textContent='',3200);
}
function commit(next,message){
  try {localStorage.setItem(key,JSON.stringify(next));} catch {notice('保存失败，请检查浏览器存储空间或权限。');return false;}
  data=next; render(); if(message) notice(message); return true;
}
function editButton(group,item){return '<button class="quiet" data-group="'+group+'" data-id="'+safe(item.id)+'">编辑</button>';}
function currentPlan(){
  return data.plan.find(item=>item.current) ?? data.plan.find(item=>item.title.includes('大一')) ?? data.plan[0];
}
function safeUrl(value){try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'';}catch{return '';}}
function itemRow(group,item){
  const note=item.note?'<p>'+safe(item.note)+'</p>':'';
  const status=item.status?'<span class="tag">'+safe(item.status)+'</span> ':'';
  const date=item.date?'<span class="meta">'+safe(item.date)+'</span>':'';
  const amount=item.amount!==undefined?'<span class="meta">'+(group==='courses'?safe(item.amount)+' 学分':'¥'+safe(item.amount.toLocaleString('zh-CN')))+'</span> ':'';
  const url=safeUrl(item.url);
  const link=url?'<a class="quiet" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">打开来源</a>':'';
  const score=group==='skills'&&item.score?'<div class="meta">自评 '+item.score+' / 5</div><div class="meter" aria-label="自评 '+item.score+' 分"><i style="width:'+item.score*20+'%"></i></div>':'';
  const check=group==='tasks'?'<input type="checkbox" class="check" aria-label="完成 '+safe(item.title)+'" data-done="'+safe(item.id)+'" '+(item.done?'checked':'')+'>':'';
  const planControls=group==='plan'&&current==='plan';
  const isCurrent=planControls&&currentPlan()?.id===item.id;
  const archive=group==='projects'&&!projectId?'<a class="quiet" href="#projects/'+encodeURIComponent(item.id)+'">查看档案</a>':'';
  const related=item.projectId&&group!=='samples'?data.projects.find(project=>project.id===item.projectId):null;
  const relatedLink=related&&projectId!==related.id?'<a class="tag" href="#projects/'+encodeURIComponent(related.id)+'">'+safe(related.title)+'</a> ':'';
  const skill=group==='achievements'?data.skills.find(entry=>entry.id===item.skillId):null;
  const skillLink=skill?'<a class="tag" href="#skills">'+safe(skill.title)+'</a> ':'';
  const term=item.term?'<span class="tag">'+safe(item.term)+'</span> ':'';
  const planned=group==='tasks'&&item.plannedWeek?'<span class="tag">计划周 · '+safe(item.plannedWeek)+'</span> ':'';
  const priority=group==='tasks'&&availableThisWeek(item)&&(item.priorityWeek===currentWeek()||(!item.done&&current!=='home'))?'<button class="quiet" data-priority="'+safe(item.id)+'" aria-pressed="'+(item.priorityWeek===currentWeek())+'">'+(item.priorityWeek===currentWeek()?'移出重点':'设为重点')+'</button>':'';
  const nextSteps=group==='review'&&current!=='home'?reviewActionButtons(item):'';
  const evidence=group==='skills'?skillEvidence(item.id):'';
  const assessmentDetail=group==='assessment'?assessmentActions(item):group==='assessmentRecords'?assessmentRecordDetails(item):'';
  const awardUrl=group==='achievements'?achievementHref(item):'';
  const rowTitle=awardUrl?'<a class="award-link" href="'+safe(awardUrl)+'" '+(awardUrl.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"')+'>'+safe(item.title)+'</a>':safe(item.title);
  const favorite=group==='opportunities'?'<button class="quiet" data-favorite="'+safe(item.id)+'" aria-pressed="'+Boolean(item.favorite)+'">'+(item.favorite?'已收藏':'收藏')+'</button>':'';
  const countdown=group==='milestones'?'<span class="tag">'+dateDistance(item.date)+'</span> ':'';
  const category=item.category?'<span class="tag">'+safe(item.category)+'</span> ':'';
  const details=current==='home'?'':extendedFields(group,item);
  const source=group==='money'&&item.status==='收入'&&item.source?'<span class="tag">'+safe(item.source)+'</span> ':'';
  const rate=group==='money'&&item.status==='收入'&&item.hours>0&&item.amount!==undefined?'<p class="meta">'+item.hours+' 小时 · 直接成本 ¥'+(item.cost??0)+' · 实际收益 ¥'+((item.amount-(item.cost??0))/item.hours).toFixed(2)+'/小时</p>':'';
  const sampleValue=group==='samples'?'<span class="tag">'+item.score+' / 5</span> ':'';
  const effort=group==='opportunities'&&item.hours!==undefined?'<span class="meta">预计 '+item.hours+' 小时</span> ':'';
  const stageTag=isCurrent?'<span class="tag">当前阶段</span>':'';
  const setCurrent=planControls&&!isCurrent?'<button class="quiet" data-stage="'+safe(item.id)+'" aria-label="将 '+safe(item.title)+' 设为当前阶段">设为当前</button>':'';
  return '<div class="row">'+check+'<div style="flex:1"><h3 class="'+(item.done?'done':'')+'">'+rowTitle+'</h3>'+stageTag+status+category+source+countdown+relatedLink+skillLink+term+planned+sampleValue+amount+date+effort+score+rate+note+details+link+nextSteps+evidence+assessmentDetail+'</div><div class="row-controls">'+favorite+setCurrent+archive+priority+editButton(group,item)+'</div></div>';
}
function panel(title,group,list,empty){
  return '<section class="panel focus"><div class="section"><h2>'+title+'</h2><a class="quiet" href="#'+group+'">查看全部</a></div>'+ (list.length?list.map(item=>itemRow(group,item)).join(''):'<p class="empty">'+empty+'</p>')+'</section>';
}
const descriptions={courses:'大一上课程清单。选课学分和考核说明可随实际教学安排更新。',assessment:'按学院 2026 年修订细则，把提分重点、申报材料和需要确认的事项放进一张清单。',achievements:'记录获奖、作品和实践。关联项目与能力，为每项成长留下具体证据。',skills:'记录自评、实践证据和下一步。',plan:'根据实践反馈，随时调整大学四年的目标与行动。',projects:'收录项目、竞赛成果和作品集进度。',tasks:'把学习目标和项目计划拆成可完成的行动。',review:'按周或按项目记录行动、收获和调整。',money:'记录经济独立目标、实际收入与支出。',opportunities:'把「个人成长机会雷达」每周报告里值得跟进的机会加入这里，记录截止日期和申请进度。'};
function ordered(group){
  const list=data[group].slice();
  if(group==='review') return list.reverse().sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  if(group==='opportunities'||group==='tasks') return list.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
  return list;
}
function collection(group){
  const filters={tasks:['本周重点','待完成','已完成','未来安排'],projects:schemas.projects[1][2],achievements:evidenceTypes,assessment:assessmentGroups,opportunities:['已收藏',...schemas.opportunities[1][2]],money:schemas.money[1][2]}[group];
  const list=ordered(group).filter(item=>{
    const matches=filter==='全部'||(group==='assessment'?item.category===filter:group==='opportunities'&&filter==='已收藏'?item.favorite:(group==='tasks'?filter==='本周重点'?item.priorityWeek===currentWeek():filter==='未来安排'?!item.done&&!availableThisWeek(item):filter===(item.done?'已完成':'待完成'):item.status===filter));
    return matches&&(group!=='opportunities'||!opportunityCategory||item.category===opportunityCategory);
  });
  let summary='';
  if(group==='money') summary=financeChart()+savingsSummary();
  if(group==='achievements') summary=evidenceChart();
  if(group==='courses') summary=creditsChart();
  if(group==='opportunities') summary=radarPanel();
  if(group==='assessment') summary='<div class="filing-links"><a class="primary" href="#submission">打开申报材料清单</a></div>'+assessmentPanel();
  if(group==='tasks'&&filter==='本周重点') summary='<p class="meta intro">本周从 '+currentWeek()+' 开始，最多选择三项重点。</p>';
  if(group==='plan') summary='<p class="course-shortcut"><a class="quiet" href="#courses">查看大一上课程与学分</a></p>'+milestonePanel()+strategyPanel();
  if(group==='skills') summary=skillPanel();
  const categorySelect=group==='opportunities'?'<select id="opportunity-category" aria-label="筛选机会类别"><option value="">全部类别</option>'+opportunityTypes.map(value=>'<option '+(value===opportunityCategory?'selected':'')+'>'+value+'</option>').join('')+'</select>':'';
  const filtersHtml=categorySelect+(filters?'<select id="filter" aria-label="筛选记录">'+['全部',...filters].map(value=>'<option '+(value===filter?'selected':'')+'>'+value+'</option>').join('')+'</select>':'');
  const isRadar=group==='opportunities';
  const personalHeading=isRadar?'<div class="section"><h2>我的机会记录</h2><div class="toolbar">'+filtersHtml+'</div></div>':'';
  return '<div class="section"><h1>'+pages[group][1]+'</h1><div class="toolbar">'+(isRadar?'':filtersHtml)+'<button class="primary" data-group="'+group+'">'+(group==='review'?'写每周复盘':isRadar?'添加机会':'新增记录')+'</button></div></div><p class="intro">'+descriptions[group]+'</p>'+summary+personalHeading+'<div class="'+(group==='plan'?'stack':'grid')+'">'+(list.length?list.map(item=>'<article class="card '+(group==='plan'?'plan':'')+'">'+itemRow(group,item)+'</article>').join(''):'<div class="card empty">暂无符合条件的记录。</div>')+'</div>';
}
function settings(){
  return '<h1>数据管理</h1><p class="intro">导入和编辑保存在这台设备的浏览器。已有电脑版备份可以直接在这里导入。</p><section class="panel feature"><h2>备份与恢复</h2><p>上次导出备份 · <span id="last-backup">'+lastBackup()+'</span></p><p>导入会替换当前浏览器中的全部 Growth OS 记录。</p><div class="toolbar actions"><button class="quiet" id="upload">导入备份</button><button class="primary" id="download">导出备份</button></div></section>'+semesterPanel();
}
function render(){
  $('#crumb').textContent=pages[current][1];
  $('#today').textContent=new Intl.DateTimeFormat('zh-CN',{dateStyle:'full',timeZone:'Asia/Shanghai'}).format(new Date());
  $('#nav').innerHTML=navGroups.map(([title,links])=>'<div class="nav-group"><p>'+title+'</p>'+links.map(name=>{
    const [icon,label]=pages[name];
    return '<a href="#'+name+'" '+(name===current?'aria-current="page"':'')+'><span aria-hidden="true">'+icon+'</span>'+label+'</a>';
  }).join('')+'</div>').join('');
  $('#mobile-nav').innerHTML=navGroups.map(([title,links])=>'<optgroup label="'+title+'">'+links.map(name=>'<option value="'+name+'" '+(name===current?'selected':'')+'>'+pages[name][1]+'</option>').join('')+'</optgroup>').join('');
  $('#page').innerHTML=current==='home'?homeOverview():current==='settings'?settings():current==='advisor'?advisorPage():current==='submission'?submissionPage():projectId?projectArchive(projectId):collection(current);
  if(current==='skills') plotSkills();
}
function route(){
  const [page,...parts]=location.hash.slice(1).split('/');
  try{projectId=page==='projects'&&parts.length?decodeURIComponent(parts[0]):'';}catch{projectId='';}
  current=Object.hasOwn(pages,page)?page:'home';
  filter='全部'; opportunityCategory=''; render();
  if(projectId&&parts[1]==='materials'){
    const section=$('#project-materials');
    section?.scrollIntoView({block:'start'});
    section?.querySelector('h2').focus({preventScroll:true});
  }else window.scrollTo(0,0);
}
function openEditor(group,id,linkedProject,linkedActivity){
  const item=data[group].find(entry=>entry.id===id);
  const activity=group==='assessmentRecords'?data.assessment.find(entry=>entry.id===linkedActivity):null;
  active={group,item,activity};
  $('#dialog-title').textContent=(item?'编辑':'新增')+(pages[group]?.[1]??embeddedLabels[group]);
  $('#remove').hidden=!item;
  $('#fields').innerHTML=schemas[group].map(([name,label,type])=>{
    const moneyDate=group==='money'&&!item;
    const defaultRecord=group==='assessmentRecords'?{title:activity?.title??'',year:recordYear||academicYear()}:
      group==='submissionItems'?{year:submissionYear||academicYear(),recordId:linkedActivity??''}:{};
    const fallbackYear=group==='submissionItems'&&name==='year'&&item?submissionYearOf(item,data.assessmentRecords):undefined;
    const value=fallbackYear??item?.[name]??defaultRecord[name]??(name==='date'&&(group==='review'||moneyDate)?today():name==='date'&&group==='samples'?chartMonth+'-01':name==='projectId'?linkedProject??'':name==='skillId'?trendSkill??'':'');
    let field;
    if(Array.isArray(type)||type==='project'||type==='skill'||type==='skillOptional'||type==='assessmentRecord'){
      const options=Array.isArray(type)?type.map(option=>({id:option,title:option})):data[type==='project'?'projects':type==='assessmentRecord'?'assessmentRecords':'skills'];
      const allowBlank=type==='project'||type==='skillOptional'||type==='assessmentRecord'||['category','source','expenseType'].includes(name);
      const emptyLabel=type==='assessmentRecord'?'通用申报材料':type==='project'?'不关联':name==='category'?'待分类':'未分类';
      const blank=allowBlank?'<option value="">'+emptyLabel+'</option>':'';
      field='<select name="'+name+'" '+(type==='skill'?'required':'')+'>'+blank+options.map(option=>'<option value="'+safe(option.id)+'" '+(value===option.id?'selected':'')+'>'+safe(option.title+(type==='assessmentRecord'&&option.year?' · '+option.year:''))+'</option>').join('')+'</select>';
    }else if(type==='long') field='<textarea name="'+name+'">'+safe(value)+'</textarea>';
    else{
      const attrs={score:'min="1" max="5" step="1"',amount:'min="0" step="0.01"',points:'min="0" step="0.01"'}[type]||'';
      const required=(name==='title'||type==='academicYear'||group==='samples')?' required':'';
      field='<input type="'+(attrs?'number':type==='academicYear'?'text':type)+'" name="'+name+'" value="'+safe(type==='month'?value.slice(0,7):value)+'" '+attrs+required+(name==='title'?' maxlength="160"':'')+'>';
    }
    return '<label class="field">'+label+field+'</label>';
  }).join('');
  $('#editor').showModal();
}
$('#close').onclick=()=>$('#editor').close();
$('#form').onsubmit=(event)=>{
  event.preventDefault();
  const {group,item,activity}=active;
  const form=new FormData(event.currentTarget);
  const proposed={id:item?.id??newId()};
  for(const [name,,type] of schemas[group]){
    const value=form.get(name).trim();
    if(value) proposed[name]=['score','amount','points'].includes(type)?Number(value):type==='month'?value+'-01':type==='academicYear'?value.replace(/\s/g,'').replace(/[–-]/,'—'):value;
  }
  if(group==='samples') proposed.title=data.skills.find(skill=>skill.id===proposed.skillId)?.title;
  if(!proposed.title){notice('请填写名称或选择能力。');return;}
  if(group==='samples'&&(!validDate(proposed.date)||!proposed.score)){notice('请选择有效月份并填写评分。');return;}
  if(proposed.url&&!safeUrl(proposed.url)){notice('请填写有效的 HTTP 或 HTTPS 链接。');return;}
  if(group==='materials'&&(!proposed.projectId||!proposed.url)){notice('请选择项目并填写文件链接。');return;}
  if(group==='courses'&&proposed.amount===undefined){notice('请填写课程学分。');return;}
  if(group==='submissionItems'){
    if(!proposed.year||!validAcademicYear(proposed.year)){notice('请输入连续学年，例如 2026—2027。');return;}
    if(proposed.recordId) proposed.year=submissionYearOf(proposed,data.assessmentRecords);
    submissionYear=proposed.year;
  }
  if(group==='assessmentRecords'){
    if(!proposed.year||!validAcademicYear(proposed.year)){notice('请输入连续学年，例如 2026—2027。');return;}
    if(item?.activityId||activity) proposed.activityId=item?.activityId??activity.id;
    recordYear=proposed.year;
  }
  if(group==='tasks'){
    proposed.done=item?.done??false;
    for(const key of ['plannedWeek','priorityWeek','reviewSource','doneDate','assessmentId']){
      if(item?.[key]) proposed[key]=item[key];
    }
  }
  if(group==='plan'&&item?.current) proposed.current=true;
  if(group==='opportunities'&&item?.favorite) proposed.favorite=true;
  if(group==='opportunities'&&item?.radarId) proposed.radarId=item.radarId;
  const next=structuredClone(data);
  const sameMonth=group==='samples'?next.samples.find(entry=>entry.skillId===proposed.skillId&&entry.date===proposed.date&&entry.id!==item?.id):null;
  if(sameMonth&&item){notice('该能力在所选月份已有评分。');return;}
  const existing=item??sameMonth;
  if(existing){
    proposed.id=existing.id;
    next[group][next[group].findIndex(entry=>entry.id===existing.id)]=proposed;
  }else next[group].push(proposed);
  if(group==='samples'){chartMonth=proposed.date.slice(0,7);trendSkill=proposed.skillId;}
  if(commit(next,sameMonth?'已更新该月评分':'已保存')) $('#editor').close();
};
$('#remove').onclick=()=>{
  const {group,item}=active;
  if(!item||!confirm('删除「'+item.title+'」？')) return;
  const next=structuredClone(data);next[group]=next[group].filter(x=>x.id!==item.id);
  if(commit(next,'已删除')) $('#editor').close();
};
$('#page').addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button.dataset.radarFilter){
    radarFilter=button.dataset.radarFilter;
    render();
    [...document.querySelectorAll('[data-radar-filter]')].find(el=>el.dataset.radarFilter===radarFilter)?.focus({preventScroll:true});
    return;
  }
  if(button.dataset.radarSave){saveRadarOpportunity(button.dataset.radarSave);return;}
  if(button.dataset.evidenceFilter){
    const selected=button.dataset.evidenceFilter;
    filter=filter===selected?'全部':selected;
    render();
    [...document.querySelectorAll('[data-evidence-filter]')].find(item=>item.dataset.evidenceFilter===selected)?.focus({preventScroll:true});
    return;
  }
  if(button.hasAttribute('data-cal-reset')||button.dataset.calShift||button.dataset.calDay){
    if(button.dataset.evidenceFilter){
    const selected=button.dataset.evidenceFilter;
    filter=filter===selected?'全部':selected;
    render();
    [...document.querySelectorAll('[data-evidence-filter]')].find(item=>item.dataset.evidenceFilter===selected)?.focus({preventScroll:true});
    return;
  }
  if(button.hasAttribute('data-cal-reset')){calendarMonth='';calendarDay=today();}
    if(button.dataset.calShift)calendarShift(Number(button.dataset.calShift));
    if(button.dataset.calDay)calendarDay=button.dataset.calDay;
    const selector=button.dataset.calDay?'[data-cal-day="'+calendarDay+'"]':button.dataset.calShift?'[data-cal-shift="'+button.dataset.calShift+'"]':'[data-cal-reset]';
    render();
    $(selector)?.focus({preventScroll:true});
    return;
  }
  if(button.dataset.group) openEditor(button.dataset.group,button.dataset.id,button.dataset.project,button.dataset.activity);
  if(button.dataset.priority) changePriority(button.dataset.priority);
  if(button.dataset.assessmentAction) addAssessmentAction(button.dataset.assessmentAction);
  if(button.dataset.reviewAction) addReviewStep(button.dataset.reviewAction,Number(button.dataset.step));
  if(button.dataset.favorite){
    const next=structuredClone(data);
    const item=next.opportunities.find(entry=>entry.id===button.dataset.favorite);
    item.favorite=!item.favorite;
    if(commit(next,item.favorite?'已收藏':'已取消收藏')){
      [...document.querySelectorAll('[data-favorite]')].find(el=>el.dataset.favorite===item.id)?.focus();
    }
  }
  if(button.id==='copy-submission') await copySubmissionLink();
  if(button.id==='export-submission')downloadFile('综测申报材料清单-'+submissionYear+'.md',submissionExport(submissionYear),'text/markdown;charset=utf-8');
  if(button.id==='copy-advisor'){
    const output=$('#advisor-output');
    if(!output.value.trim()){notice('请先生成简报。');return;}
    try{await navigator.clipboard.writeText(output.value);notice('已复制简报');}
    catch{output.focus();output.select();notice('简报已选中，可以手动复制。');}
  }
  if(button.dataset.stage){
    const next=structuredClone(data);
    for(const stage of next.plan){
      if(stage.id===button.dataset.stage) stage.current=true;
      else delete stage.current;
    }
    if(commit(next,'已更新当前阶段')){
      [...document.querySelectorAll('button[data-group="plan"]')].find(el=>el.dataset.id===button.dataset.stage)?.focus();
    }
  }
  if(button.id==='upload') $('#import').click();
  if(button.id==='download'){
    downloadFile('Growth-OS-'+today()+'.json',JSON.stringify({version:1,data},null,2),'application/json');
    try{
      localStorage.setItem(lastBackupKey,new Date().toISOString());
      $('#last-backup').textContent=lastBackup();
    }catch{notice('已发起下载，浏览器无法记录导出时间。');}
  }
});
$('#page').addEventListener('change',event=>{
  const target=event.target;
  if(target.id==='submission-year'){submissionYear=target.value;render();$('#submission-year')?.focus();}
  if(target.id==='submission-filter'){submissionFilter=target.value;render();$('#submission-filter')?.focus();}
  if(target.dataset.submissionCheck){
    const next=structuredClone(data);
    const item=next.submissionItems.find(entry=>entry.id===target.dataset.submissionCheck);
    if(!item)return;
    item.status=target.checked?submissionStates[1]:submissionStates[0];
    if(!commit(next,'已更新材料状态'))target.checked=!target.checked;
    else ([...document.querySelectorAll('[data-submission-check]')].find(el=>el.dataset.submissionCheck===item.id)??$('#submission-filter'))?.focus({preventScroll:true});
  }
  if(target.id==='assessment-year'){recordYear=target.value;render();$('#assessment-year')?.focus();}
  if(target.id==='filter'){filter=target.value;render();$('#filter')?.focus();}
  if(target.id==='opportunity-category'){opportunityCategory=target.value;render();$('#opportunity-category')?.focus();}
  if(target.id==='chart-month'){chartMonth=target.value;render();$('#chart-month')?.focus();}
  if(target.id==='trend-skill'){trendSkill=target.value;render();$('#trend-skill')?.focus();}
  if(target.dataset.done){
    const next=structuredClone(data);
    const task=next.tasks.find(item=>item.id===target.dataset.done);
    task.done=target.checked;
    if(task.done) task.doneDate=today();
    else delete task.doneDate;
    const assessment=next.assessment.find(item=>item.id===task.assessmentId);
    if(assessment) assessment.status=task.done?'已完成':'在办理';
    if(!commit(next,target.checked?'已完成':'已恢复为待完成')) target.checked=!target.checked;
    else [...document.querySelectorAll('[data-done]')].find(el=>el.dataset.done===target.dataset.done)?.focus();
  }
});
$('#page').addEventListener('submit',event=>{
  if(event.target.id==='prioritize-form'){
    event.preventDefault();
    changePriority(new FormData(event.target).get('task'));
    return;
  }
  if(event.target.id==='semester-form'){
    event.preventDefault();
    const {start,end}=Object.fromEntries(new FormData(event.target));
    if(start>end){notice('结束日期应晚于或等于起始日期。');return;}
    downloadFile('Growth-OS-Semester-'+start+'-'+end+'.md',semesterReport(start,end),'text/markdown;charset=utf-8');
    return;
  }
  if(event.target.id!=='advisor-form') return;
  event.preventDefault();
  const selection=Object.fromEntries(new FormData(event.target));
  if(selection.start>selection.end){notice('结束日期应晚于或等于开始日期。');return;}
  $('#advisor-output').value=advisorBrief(selection);
  $('#advisor-output').focus();
});
$('#import').addEventListener('change',async event=>{
  const file=event.target.files[0];event.target.value='';
  if(!file)return;
  try{
    const backup=JSON.parse(await file.text());
    if(backup.version!==1) throw Error('版本不符');
    const next=validate(backup.data);
    if(confirm('用这份备份替换当前记录？')) commit(next,'备份已恢复');
  }catch{notice('无法导入，请选择有效的 Growth OS JSON 备份。');}
});
$('#mobile-nav').addEventListener('change',event=>{location.hash=event.target.value;});
window.addEventListener('hashchange',route);
window.addEventListener('storage',event=>{
  if(event.key!==key)return;
  try{data=event.newValue?validate(JSON.parse(event.newValue)):blank();render();}catch{notice('无法读取其他标签页更新。');}
});
route();
