'use strict';

const opportunityRadarChecked='2026-12-08';
const recommendations=[
  {
    id:'school-return',title:'2027 寒假优秀学子回访母校',category:'社会实践',stage:'可报名',date:'2026-12-13',effort:'寒假执行',
    timing:'12 月 5–13 日报名',
    fit:'适合有校园讲解、学生作品展示或内容创作兴趣的同学。',
    next:'关注入选名单和线上培训。联系高中确认回访安排，活动后准备团队总结、现场照片和个人心得。',
    rule:'校方通知要求团队总结不少于 1,500 字并附至少 3 张现场图，成员心得不少于 500 字。完成考核后可获第二课堂积分，综测认定另核。',
    source:'云南大学本科招生办、校团委',url:'https://zsb.ynu.edu.cn/info/1064/3508.htm'
  },
  {
    id:'commerce',title:'第十七届三创赛 · 云大校赛',category:'竞赛',stage:'可报名',effort:'组队中高投入',date:'2026-12-31',
    timing:'校赛流程要求 12 月 31 日之前注册',
    fit:'只有已经有互补队友和真实用户验证时，才值得用数字文创原型探索可持续收入。',
    next:'先确定一个产品和可验证的用户需求，再与 3–5 人团队确认分工、选赛道和提交时间。期末复习紧张时可继续观察。',
    rule:'学校通知另列总体报名窗口至 2027 年 1 月 20 日。云大队伍按较早的校赛注册要求准备，报名还需通过学校审核。',
    source:'云南大学本科生院 · 2026 年 12 月 1 日通知',url:'https://www.jwc.ynu.edu.cn/info/1009/4445.htm'
  },
  {
    id:'digital-literacy',title:'计算机应用能力与数字素养大赛',category:'竞赛',stage:'核实校内安排',effort:'可个人准备',
    timing:'全国初赛区间到 2027 年 4 月 30 日 · 校内时间待核实',
    fit:'信息技术与素养、数据分析与可视化更贴合你的信息检索课和调研经历，有机会练出可展示的图表。',
    next:'先查看云大承办方的报名方式和校内选拔时间；备赛只选一项，用已有问卷或公开数据做一张可复核的图。',
    rule:'这里的 4 月 30 日是通知所列初赛区间终点。传智杯是同一通知中的另一赛道，赛期不同。',
    source:'云南大学本科生院 · 2027 届通知',url:'https://www.jwc.ynu.edu.cn/info/1009/4416.htm'
  },
  {
    id:'four-c',title:'中国大学生计算机设计大赛（4C）',category:'竞赛',stage:'等下一轮',effort:'作品集主线',
    timing:'2026 云大校赛已结束 · 2027 校内日期待公布',
    fit:'信息可视化和数媒交互适合用独立的可运行原型练习作品表达。',
    next:'寒假先做光影解谜或参数化纹样工具的最小原型。看到新通知后再核对作品主题、组别和资格。',
    rule:'2026 年云大校选要求作品为当年在校作品，校外已获奖作品不得参赛。留出原创题目，按新一届要求打磨。',
    source:'云南大学本科生院 · 2026 校级选拔通知',url:'https://www.jwc.ynu.edu.cn/info/1009/4209.htm'
  },
  {
    id:'innovation',title:'大学生创新训练计划',category:'科研',stage:'可提前准备',effort:'长期研究主线',
    timing:'2026 秋季学生提交已截止 · 等下一批申报',
    fit:'可从地方文化或自然资源出发，选择一个可调查、可用数字体验表达的问题。',
    next:'期末后先写一页方案，明确受众、可取得的数据和要验证的问题；寒假做小访谈或原型验证，再找导师和技术队友。',
    rule:'上一批学生和导师提交截止为 2026 年 11 月 30 日 16:00，学院推荐节点更晚。下一批名额和条件以正式通知为准。',
    source:'云南大学本科生院 · 2026 秋季大创通知',url:'https://jwc.ynu.edu.cn/info/1009/4428.htm'
  },
  {
    id:'humanities',title:'大学生新文科实践创新大赛',category:'竞赛',stage:'等下一轮',effort:'适合有调研后参加',
    timing:'2026 云大校选已结束 · 下一轮待通知',
    fit:'文科调研、数字人文和文化传播都能接上；适合用走访和用户反馈证明你的设计解决了什么问题。',
    next:'先整理原始访谈、调研同意与版本对照。有可复核的一线实践后，再看组别和作品资格。',
    rule:'往届要求实践创新报告和过程材料，并对已获国家级竞赛铜奖及以上的作品设有参赛限制。',
    source:'云南大学本科生院 · 2026 校内选拔通知',url:'https://www.jwc.ynu.edu.cn/info/1009/4358.htm'
  },
  {
    id:'information-case',title:'全国信息资源管理案例大赛',category:'竞赛',stage:'等下一轮',effort:'专业研究备选',
    timing:'参考第四届报名公告 · 下一届待公布',
    fit:'适合把社会研究方法、信息检索与具体校园问题结合，例如学生如何发现、理解和使用发展机会。',
    next:'先写一个有明确对象和材料来源的问题，找老师评估案例可行性。新一届通知发布后核对身份和校内组织方式。',
    rule:'学院综测细则将信息资源管理类官方赛事列作 G41 的适用示例。具体结果和归类按当年认定办理。',
    source:'中国人民大学信息资源管理学院 · 第四届主办方公告',url:'https://irm.ruc.edu.cn/xydt/tzgg/87af72a72dea4d6d857073ec19f28d35.htm'
  },
  {
    id:'minor',title:'数字媒体技术辅修 · 资格与开设跟踪',category:'课程资源',stage:'可提前准备',effort:'低投入核验',
    timing:'参考 2026 年秋季申请通知 · 等适用年级新通知',
    fit:'可关注编程、交互开发和数字视觉课程，核对它们是否补足现阶段需要的技能。',
    next:'保住期末成绩，整理代表作品和想补的课程。等本年级通知后核对软件学院是否开设、资格、名额和课表。',
    rule:'往期申请面对特定年级。开设专业和资格以对 2026 级适用的通知为准。',
    source:'云南大学本科生院学籍科 · 往期辅修通知',url:'https://jwc.ynu.edu.cn/info/1013/4262.htm'
  },
  {
    id:'exchange',title:'本科生短期交流与海外暑校',category:'交流',stage:'核实校内安排',effort:'先准备通用材料',
    timing:'具体项目与申请日期待核实',
    fit:'关注东南亚或其他有数字文化、设计、信息科学题目的项目。',
    next:'先准备中英文项目简介和成绩单。看到项目后比较英语要求、费用、资助、学分认定和暑期冲突。',
    rule:'通过云大学籍科、学院或项目通知核实资格；本卡为跟踪入口。',
    source:'云南大学本科生院 · 学籍科职责与入口',url:'https://www.jwc.ynu.edu.cn/bksygk.htm'
  }
];
const radarChoices=['全部','已报名','近期可行动','长期准备'];
let radarFilter='全部';
const opportunitySources=[
  ['云南大学学科竞赛管理系统','https://xkjs.ynu.edu.cn/XKJS/YNU'],
  ['云南大学本科生院实践教学科','https://www.jwc.ynu.edu.cn/sjjxk.htm'],
];

function effectiveRadarStage(item,date=today()){
  return item.stage==='可报名'&&item.date&&item.date<date?'当前轮次已截止':item.stage;
}
function radarMatches(status){
  if(radarFilter==='全部') return true;
  if(radarFilter==='已报名') return status==='已报名';
  if(radarFilter==='近期可行动') return ['可报名','核实校内安排'].includes(status);
  return ['可提前准备','等下一轮','当前轮次已截止'].includes(status);
}
function makeRadarRecord(item){
  return {
    id:'radar-'+item.id,radarId:item.id,title:item.title,category:item.category,
    status:item.stage==='已报名'?'已报名':'待筛选',favorite:true,url:item.url,
    ...(item.date?{date:item.date}:{}),
    value:item.fit,note:item.next+'\n'+item.rule
  };
}
function matchRadarRecord(records,item){
  return records.find(record=>record.radarId===item.id||record.title===item.title||record.url===item.url);
}
function saveRadarOpportunity(id){
  const item=recommendations.find(entry=>entry.id===id);
  if(!item)return;
  const next=structuredClone(data);
  const existing=matchRadarRecord(next.opportunities,item);
  if(existing&&existing.favorite)return;
  if(existing){
    existing.favorite=true;
    existing.radarId=item.id;
  }else{
    const record=makeRadarRecord(item);
    if(next.opportunities.some(entry=>entry.id===record.id)) record.id=newId();
    next.opportunities.push(record);
  }
  commit(next,'已加入我的收藏。');
}
function radarCard(item,status){
  const saved=matchRadarRecord(data.opportunities,item);
  const tone=status==='可报名'?'tone-mint':status==='已报名'?'tone-blue':status==='等下一轮'?'tone-muted':'tone-lilac';
  return '<article class="panel radar-card"><div class="toolbar radar-tags"><span class="tag '+tone+'">'+safe(status)+'</span><span class="meta">'+safe(item.category)+' · '+safe(item.effort)+'</span></div>'+
    '<h3>'+safe(item.title)+'</h3><p class="radar-timing">'+safe(item.timing)+'</p>'+
    '<p>'+safe(item.fit)+'</p><p class="radar-action"><strong>下一步</strong> '+safe(item.next)+'</p>'+
    '<details><summary>按通知核对</summary><p>'+safe(item.rule)+'</p><p class="meta">'+safe(item.source)+'</p></details>'+
    '<div class="toolbar radar-actions"><a class="quiet" href="'+safe(item.url)+'" target="_blank" rel="noopener noreferrer">打开原通知</a>'+
    (saved?.favorite?'<span class="tag tone-mint">已收藏</span>':'<button class="quiet" type="button" data-radar-save="'+safe(item.id)+'">加入我的收藏</button>')+'</div></article>';
}
function radarPanel(){
  const visible=recommendations.map(item=>{
    const status=matchRadarRecord(data.opportunities,item)?.status;
    return [item,['已报名','已结束'].includes(status)?status:effectiveRadarStage(item)];
  }).filter(([,status])=>radarMatches(status));
  return '<section class="radar-panel"><div class="section"><div><h2>按你的路线筛选</h2><p class="meta">信息资源管理 × 数字文化与交互 · 通知核对于 '+opportunityRadarChecked+'</p></div></div>'+
    '<div class="panel radar-focus feature"><h3>现阶段怎么选</h3><p>期末复习优先。先比较截止时间与准备成本。寒假可用一个独立原型备赛，或为大创项目做一次需求验证。</p></div>'+
    '<div class="toolbar radar-filters" aria-label="筛选推荐机会">'+radarChoices.map(value=>'<button type="button" class="quiet" data-radar-filter="'+value+'" aria-pressed="'+(radarFilter===value)+'">'+value+'</button>').join('')+'</div>'+
    '<div class="grid radar-grid">'+(visible.length?visible.map(([item,status])=>radarCard(item,status)).join(''):'<p class="panel empty">没有符合这项筛选的推荐。</p>')+'</div>'+
    '<details class="panel feature radar-sources"><summary>云大文件与通知入口</summary><div class="toolbar">'+opportunitySources.map(([label,url])=>'<a class="quiet" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">'+safe(label)+'</a>').join('')+'</div></details></section>';
}
