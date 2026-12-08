'use strict';

const assessmentGroups=['G2 学业与创新','G1 思想品德','G3 体育','G4 实践拓展','申报核验'];
const assessmentStages=['待推进','在办理','已完成'];
const assessmentSeed=[
  {title:'期末先保高学分课与培养方案学分',status:assessmentStages[0],category:assessmentGroups[0],note:'列出本学年已修、在修和必修课程，核对最低学分要求。按“学分 × 可提升分数”排复习顺序，每周处理两门最能拉动学年均分的课。学业均分每提高 1 分，正常修满学分时综测加权约增 0.8 分。',proof:'课表、培养方案、期末成绩单、学分核对表',basis:'细则第 8—9 页'},
  {title:'整理获奖材料并核验竞赛目录',status:assessmentStages[0],category:assessmentGroups[0],note:'核对证书、获奖公示和参赛名单，以作品为单位整理。',proof:'获奖证书、官方获奖名单、适用目录',basis:'细则第 9—11 页'},
  {title:'核对各奖项计分归类',status:assessmentStages[0],category:assessmentGroups[4],note:'记录主办单位、比赛层级、获奖时间和团队名单，核对当年学院口径。',proof:'获奖公示、名单或证书',basis:'细则第 2、14—16 页'},
  {title:'跟进一个可提供立项或排名材料的科研项目',status:assessmentStages[0],category:assessmentGroups[0],note:'明确本人分工与计划交付物。有意参加大创时先核对方向、导师和项目可行性。涉及国家级或省级研究项目申报 G22 时，收齐批准立项材料和本人排名。',proof:'正式立项申报书或立项证明、成员及排名页、本人贡献材料',basis:'细则第 9—10 页'},
  {title:'每周核对党团学习、学院活动与基础要求',status:assessmentStages[0],category:assessmentGroups[1],note:'把要求参加的党团学习、学院讲座或集体活动加入日历，按通知签到，按规定办理请假并留存记录；完成学校要求的安全、心理测试等事项。',proof:'学校或学院通知、签到与请假记录、测试完成记录',basis:'细则第 3—8 页'},
  {title:'核对体测系统成绩，提升体育课程分',status:assessmentStages[0],category:assessmentGroups[2],note:'保存体测官方反馈。有体育课时，体测合格及以上的 G32 为 50，体育课程成绩再按 50% 计入 G31，两项合计乘 3%。优先保持体测合格、完成体育课考核。',proof:'体测系统正式成绩、体育课程成绩',basis:'细则第 11 页'},
  {title:'选择一项专业契合、证据清楚的实践活动',status:assessmentStages[0],category:assessmentGroups[3],note:'关注信息资源管理案例大赛、信息素养赛或档案文创作品竞赛。进队或报名之前确认认定范围、本人身份和材料是否可留存。G41 下的比赛、竞赛、研究项目子项上限为 20 原始分。',proof:'参赛通知及学院推荐记录、立项材料、证书、负责人身份',basis:'细则第 11—12 页'},
  {title:'给寒暑假调研或实习准备一套可交材料',status:assessmentStages[0],category:assessmentGroups[3],note:'寒暑假实践按校方文件参加并交总结或报告；非教学计划内在校实习按规定不少于 5 个工作日，事先确认单位能提供书面鉴定和盖章。',proof:'校方活动通知、调研报告、实习鉴定及单位盖章',basis:'细则第 12 页'},
  {title:'选择能按期结项、取得凭证的公益或三下乡',status:assessmentStages[0],category:assessmentGroups[3],note:'优先选与专业兴趣或既有项目相符的活动。三下乡按期结项并保存校院团委证明。公益、宣讲、进社区等保留活动证明与照片。G42 中这类活动有 30 原始分上限。',proof:'团委结项证明；活动证明与照片',basis:'细则第 13—14 页'},
  {title:'每月整理证据，学年末逐项去重',status:assessmentStages[0],category:assessmentGroups[4],note:'按“项目名—时间—主办单位—奖项—本人身份—材料—拟申报模块”归档。测评材料通常覆盖 9 月 1 日至次年 8 月 31 日。每项成果只选一个计分位置，检查各项上限，等学院发布正式安排后核对和提交。',proof:'获奖和活动材料、当年通知、个人申报表',basis:'细则第 1—3、9—17 页'}
];

function assessmentPanel(){
  const weights=[
    ['G21 学业成绩','× 80%','按学分加权。达到学年最低学分要求。'],
    ['G22 科研创新','最高 5 分','直接计入总分，先核验竞赛或立项口径。'],
    ['G1 思想品德','最高 10 分','基本素质与附加分合计后折算。'],
    ['G3 体育','最高 3 分','体育课程与体质健康标准分合计折算。'],
    ['G4 实践拓展','最高 7 分','社会实践、社会服务、非专业成果的原始分合计 × 7%。']
  ];
  const done=data.assessment.filter(item=>item.status==='已完成').length;
  return assessmentRecordsPanel()+'<div class="metrics assessment-weights">'+weights.map(([title,value,note])=>'<div class="metric"><small>'+title+'</small><strong>'+value+'</strong><p>'+note+'</p></div>').join('')+'</div>'+
    '<section class="panel feature"><h2>本学年优先级</h2><p>先稳住学业加权平均分和最低学分；再把已有奖项纳入核验；最后选择材料可落地的实践。</p>'+
    '<p>行动已完成 '+done+' / '+data.assessment.length+'。课程、竞赛与实践分值均按学院最终认定，综测总分 100 分封顶。</p>'+
    '<p class="meta">依据《历史与档案学院本科生综合素质测评实施细则（2026 年修订）》。正文提及 2025 版竞赛目录，文末附件标为 2026 版，随附材料未含目录正文。具体赛事先核验适用目录与分类。</p></section>';
}
function assessmentActions(item){
  const task=data.tasks.find(entry=>entry.assessmentId===item.id);
  return '<p><strong>材料</strong>　'+safe(item.proof)+'</p><p class="meta">'+safe(item.basis)+'</p><div class="record-actions"><button class="quiet" data-group="assessmentRecords" data-activity="'+safe(item.id)+'">记录参与</button>'+
    (task?'<a class="quiet" href="#tasks">已加入行动清单</a>':'<button class="quiet" data-assessment-action="'+safe(item.id)+'">加入行动清单</button>')+'</div>';
}
function addAssessmentAction(id){
  const item=data.assessment.find(entry=>entry.id===id);
  if(!item||data.tasks.some(entry=>entry.assessmentId===id))return;
  const next=structuredClone(data);
  next.tasks.push({id:newId(),title:item.title,note:item.note+'\n材料：'+item.proof,assessmentId:id,done:false});
  const plan=next.assessment.find(entry=>entry.id===id);
  if(plan.status===assessmentStages[0]) plan.status=assessmentStages[1];
  commit(next,'已加入行动清单');
}

const recordCategories=['待分类','G22','G41','G42','G43','仅留档'];
const participationStages=['计划参加','已报名','进行中','已完成','已获奖'];
const filingStages=['未提交','整理材料','已提交','学院已确认'];
function academicYear(date=today()){
  const year=Number(date.slice(0,4))-(Number(date.slice(5,7))<9?1:0);
  return year+'—'+(year+1);
}
function validAcademicYear(value){
  return /^\d{4}—\d{4}$/.test(value)&&Number(value.slice(0,4))+1===Number(value.slice(5));
}
function assessmentRecordsPanel(){
  const years=[...new Set([academicYear(),...data.assessmentRecords.map(item=>item.year).filter(Boolean)])].sort().reverse();
  if(!years.includes(recordYear)) recordYear=academicYear();
  const records=data.assessmentRecords.filter(item=>(item.year??academicYear())===recordYear);
  const sum=category=>records.filter(item=>item.category===category&&['已完成','已获奖'].includes(item.status)).reduce((total,item)=>total+(item.points??0),0);
  const g22=Math.min(5,sum('G22'));
  const g43=Math.min(10,sum('G43'));
  const missing=records.filter(item=>item.category==='G43'&&item.points===undefined).length;
  const yearsOptions=years.map(year=>'<option '+(year===recordYear?'selected':'')+'>'+safe(year)+'</option>').join('');
  return '<section class="panel feature" aria-labelledby="record-heading"><div class="section"><h2 id="record-heading">计分台账与参与记录</h2><div class="toolbar"><select id="assessment-year" aria-label="筛选学年">'+yearsOptions+'</select>'+
    '<button class="primary" data-group="assessmentRecords">新增参与记录</button></div></div>'+
    '<div class="metrics assessment-ledger"><div class="metric"><small>G22 台账计入分</small><strong>'+g22.toFixed(2)+'</strong></div>'+
    '<div class="metric"><small>G43 已填原始分</small><strong>'+g43.toFixed(2)+'</strong></div>'+
    '<div class="metric"><small>G43 折算到总分</small><strong>'+(g43*0.07).toFixed(2)+'</strong></div></div>'+assessmentChart(g22,g43)+
    '<p class="meta">G22 上限 5 分，G43 原始分上限 10 分并按 7% 折算。已完成或已获奖且已填分值的记录参与汇总。'+(missing?'本学年 G43 有 '+missing+' 条待填分。':'')+'</p>'+
    (records.map(item=>itemRow('assessmentRecords',item)).join('')||'<p class="empty">这个学年暂无记录。</p>')+'</section>';
}
function assessmentRecordDetails(item){
  const points=item.points===undefined?(['待分类','仅留档'].includes(item.category)?'':'待填分'):(item.category==='G22'?'计入分 ':'原始分 ')+item.points;
  const labels=[['主办方',item.organizer],['本人角色',item.role],['成果',item.result],['材料',item.proof],['关联行动',data.assessment.find(entry=>entry.id===item.activityId)?.title]];
  return '<div class="tag-list">'+[item.filing,points].filter(Boolean).map(label=>'<span class="tag">'+safe(label)+'</span>').join('')+'</div>'+
    labels.filter(([,value])=>value).map(([label,value])=>'<p><strong>'+label+'</strong>　'+safe(value)+'</p>').join('');
}
