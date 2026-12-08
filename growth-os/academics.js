'use strict';

function achievementHref(item){
  const project=data.projects.find(entry=>entry.id===item.projectId);
  if(project)return '#projects/'+encodeURIComponent(project.id)+(data.materials.some(entry=>entry.projectId===project.id)?'/materials':'');
  return safeUrl(item.url);
}
function projectMaterials(id){
  const list=data.materials.filter(item=>item.projectId===id);
  return '<section class="panel feature materials-panel" id="project-materials"><div class="section"><h2 tabindex="-1">作品与成果文件</h2><button class="quiet" data-group="materials" data-project="'+safe(id)+'">添加文件链接</button></div>'+
    (list.length?'<div class="material-grid">'+list.map(item=>{
      const url=safeUrl(item.url);
      return '<article class="material-card"><span class="tag">'+safe(item.status??'链接')+'</span><h3>'+safe(item.title)+'</h3><p class="meta">'+safe(item.note??'')+'</p><div class="toolbar">'+
        (url?'<a class="quiet" href="'+safe(url)+'" target="_blank" rel="noopener noreferrer">打开文件</a>':'')+editButton('materials',item)+'</div></article>';
    }).join('')+'</div>':'<p class="empty">暂无文件链接。</p>')+'</section>';
}
function creditsChart(){
  const courses=data.courses.slice().sort((a,b)=>(b.amount??0)-(a.amount??0));
  const total=courses.reduce((sum,item)=>sum+(item.amount??0),0);
  const max=Math.max(1,...courses.map(item=>item.amount??0));
  return '<section class="panel feature" aria-labelledby="credits-chart-title"><div class="section"><h2 id="credits-chart-title">大一上课程学分</h2><span class="tag">共 '+courses.length+' 门 · '+total+' 学分</span></div><p class="meta">按已录入的课程汇总。点击课程可查看并编辑考核说明。</p><div class="chart-rows">'+
    courses.map(item=>'<button type="button" class="chart-row chart-filter course-chart-row" data-group="courses" data-id="'+safe(item.id)+'"><span class="chart-label">'+safe(item.title)+'</span><span class="chart-track" aria-hidden="true"><span class="chart-fill chart-lilac" style="width:'+100*(item.amount??0)/max+'%"></span></span><strong>'+(item.amount??0)+' 学分</strong></button>').join('')+'</div></section>';
}
