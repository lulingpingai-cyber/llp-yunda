'use strict';

const submissionStates=['待补齐','已备齐','不适用'];
const generalSubmissionItems=[
  ['当年综测通知、申报表与截止时间','保存当年通知、模板与提交入口。'],
  ['学年成绩单、体育与体测记录','根据正式通知从学校渠道获取。'],
  ['证书、公示与参赛证明','留存获奖证书、正式公示与可核对本人身份的名单。'],
  ['实践与志愿服务凭证','根据要求保存活动记录、立项或结项证明。'],
  ['逐项去重与提交回执','同一成果只报一个计分位置，保存提交回执。']
];
function defaultSubmissionItems(){
  const year=academicYear(new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date()));
  return generalSubmissionItems.map(([title,note],index)=>({id:'submission-'+(index+1),title,note,year,status:submissionStates[0]}));
}
function submissionYearOf(item,records){
  return records.find(record=>record.id===item.recordId)?.year??item.year;
}
let submissionYear='',submissionFilter='全部';
function submissionYears(){
  return [...new Set([
    academicYear(),...data.assessmentRecords.map(item=>item.year),
    ...data.submissionItems.map(item=>submissionYearOf(item,data.assessmentRecords))
  ].filter(Boolean))].sort().reverse();
}
function submissionEntries(year,onlyMissing=false){
  return data.submissionItems.filter(item=>submissionYearOf(item,data.assessmentRecords)===year&&(!onlyMissing||!item.status||item.status===submissionStates[0]));
}
function submissionScore(record){
  if(record.points===undefined)return '';
  return record.category==='G22'?'计入 '+record.points+' 分':'原始 '+record.points+' 分';
}
function submissionRow(item){
  const url=safeUrl(item.url);
  const status=item.status??submissionStates[0];
  return '<li class="submission-row"><label class="submission-check">'+
    '<input type="checkbox" class="check" data-submission-check="'+safe(item.id)+'" '+(status===submissionStates[1]?'checked':'')+(status===submissionStates[2]?' disabled':'')+' aria-label="标记 '+safe(item.title)+' 已备齐">'+
    '<span><strong>'+safe(item.title)+'</strong><small>'+safe(status)+'</small></span></label>'+
    (item.note?'<p class="submission-note meta">'+safe(item.note)+'</p>':'')+
    '<div class="submission-actions">'+(url?'<a class="quiet" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">打开材料</a>':'')+editButton('submissionItems',item)+'</div></li>';
}
function submissionReferenceFiles(record){
  const achievement=data.achievements.find(item=>item.title===record.result||item.title===record.title);
  if(!achievement?.projectId)return '';
  const links=data.materials.filter(item=>item.projectId===achievement.projectId&&safeUrl(item.url));
  return links.length?'<div class="filing-references"><h3>参赛材料</h3><div class="toolbar">'+links.map(item=>'<a class="quiet" href="'+safe(safeUrl(item.url))+'" target="_blank" rel="noopener noreferrer">'+safe(item.title)+' <span class="meta">'+safe(item.status??'')+'</span></a>').join('')+'</div></div>':'';
}
function submissionGroup(record,list){
  const score=record?submissionScore(record):'';
  const header=record?'<span class="tag">'+safe(record.category??'待分类')+'</span>'+
    (score?'<span class="tag">'+safe(score)+'</span>':'')+'<span class="tag">'+safe(record.filing??'未提交')+'</span>':'';
  return '<section class="panel filing-group"><div class="section"><div><h2>'+safe(record?.title??'通用申报材料')+'</h2>'+
    (header?'<div class="toolbar filing-status">'+header+'</div>':'')+'</div>'+
    '<div class="toolbar"><button type="button" class="quiet" data-group="submissionItems" data-activity="'+safe(record?.id??'')+'">加一项材料</button>'+
    (record?'<button type="button" class="quiet" data-group="assessmentRecords" data-id="'+safe(record.id)+'">编辑申报状态</button>':'')+'</div></div>'+
    (list.length?'<ul class="submission-list">'+list.map(submissionRow).join('')+'</ul>':'<p class="empty">暂无材料条目。</p>')+
    (record&&submissionFilter==='全部'?submissionReferenceFiles(record):'')+'</section>';
}
function submissionPage(){
  const years=submissionYears();
  if(!years.includes(submissionYear)) submissionYear=academicYear();
  const records=data.assessmentRecords.filter(record=>record.year===submissionYear);
  const all=submissionEntries(submissionYear);
  const active=all.filter(item=>item.status!==submissionStates[2]);
  const ready=active.filter(item=>item.status===submissionStates[1]).length;
  const visible=submissionEntries(submissionYear,submissionFilter==='待补齐');
  const general=visible.filter(item=>!records.some(record=>record.id===item.recordId));
  const cards=records.map(record=>({record,items:visible.filter(item=>item.recordId===record.id)}));
  return '<div class="submission-page"><div class="section filing-head"><div><h1>综测申报材料清单</h1><p>'+safe(submissionYear)+' 学年 · '+ready+' / '+active.length+' 项已备齐</p></div>'+
    '<div class="toolbar"><button class="quiet" id="copy-submission" type="button">复制手机链接</button><button class="quiet" id="export-submission" type="button">导出清单</button></div></div>'+
    '<div class="panel feature filing-toolbar"><progress aria-label="材料准备进度" value="'+ready+'" max="'+Math.max(1,active.length)+'"></progress>'+
    '<div class="toolbar"><label class="field">学年<select id="submission-year">'+years.map(year=>'<option '+(year===submissionYear?'selected':'')+'>'+safe(year)+'</option>').join('')+'</select></label>'+
    '<label class="field">显示<select id="submission-filter"><option>全部</option><option '+(submissionFilter==='待补齐'?'selected':'')+'>待补齐</option></select></label></div></div>'+
    '<div class="filing-groups">'+cards.filter(card=>submissionFilter==='全部'||card.items.length).map(card=>submissionGroup(card.record,card.items)).join('')+
    (submissionFilter==='全部'||general.length?submissionGroup(null,general):'')+
    (submissionFilter==='待补齐'&&!visible.length?'<div class="panel empty">本学年没有待补齐的材料。</div>':'')+'</div>'+
    '<p class="meta filing-tip">保存证明后，可以在「编辑」里贴入文件链接。勾选表示材料已备齐，申报状态可单独更新。</p></div>';
}
function submissionExport(year){
  const records=data.assessmentRecords.filter(item=>item.year===year);
  const entries=submissionEntries(year);
  const escape=value=>String(value??'').replace(/[\r\n]+/g,' ').replace(/[\\*_{}\[\]<>]/g,'\\$&');
  const group=(record,list)=>{
    const heading=record?[record.title,record.category,submissionScore(record),record.filing??'未提交'].filter(Boolean).map(escape).join(' · '):'通用申报材料';
    return '## '+heading+'\n'+(list.length?list.map(item=>{
      const status=item.status===submissionStates[1]?'[x]':'[ ]';
      const url=safeUrl(item.url);
      return '- '+status+' '+escape(item.title)+'（'+escape(item.status??submissionStates[0])+'）'+(item.note?'\n  '+escape(item.note):'')+(url?'\n  <'+url+'>':'');
    }).join('\n'):'暂无条目');
  };
  return ['# '+year+' 学年综测申报材料清单',
    ...records.map(record=>group(record,entries.filter(item=>item.recordId===record.id))),
    group(null,entries.filter(item=>!records.some(record=>record.id===item.recordId)))
  ].join('\n\n')+'\n';
}
async function copySubmissionLink(){
  const url=new URL(location.pathname,location.origin);
  url.hash='submission';
  try{await navigator.clipboard.writeText(url.href);notice('已复制清单链接');}
  catch{
    let input=$('#submission-link');
    if(!input){
      input=document.createElement('input');
      input.id='submission-link';
      input.readOnly=true;
      input.setAttribute('aria-label','综测申报材料清单链接');
      $('#copy-submission').parentElement.after(input);
    }
    input.value=url.href;
    input.select();
    notice('链接已选中，可以复制');
  }
}
