'use strict';

const chartTones=['chart-lilac','chart-mint','chart-amber','chart-blue','chart-rose'];

function evidenceChart(){
  const counts=evidenceTypes.map(label=>data.achievements.filter(item=>item.status===label).length);
  const unclassified=data.achievements.length-counts.reduce((sum,count)=>sum+count,0);
  const rows=evidenceTypes.map((label,index)=>({label,count:counts[index],tone:chartTones[index],canFilter:true}));
  if(unclassified)rows.push({label:'未分类',count:unclassified,tone:'chart-muted',canFilter:false});
  const max=Math.max(1,...rows.map(item=>item.count));
  const content=rows.map(({label,count,tone,canFilter})=>{
    const display='<span class="chart-label">'+safe(label)+'</span><span class="chart-track" aria-hidden="true"><span class="chart-fill '+tone+'" style="width:'+100*count/max+'%"></span></span><strong>'+count+' 条</strong>';
    return canFilter?'<button type="button" class="chart-row chart-filter" data-evidence-filter="'+safe(label)+'" aria-pressed="'+(filter===label)+'">'+display+'</button>':'<div class="chart-row">'+display+'</div>';
  }).join('');
  return '<section class="panel feature evidence-chart"><div class="section"><h2>成果分布</h2><span class="tag">共 '+data.achievements.length+' 条</span></div><p class="meta">点击类别筛选下方档案。</p><div class="chart-rows">'+content+'</div></section>';
}

function assessmentChart(g22,g43){
  const rows=[['G22 计入分',g22,5,'chart-lilac'],['G43 原始分',g43,10,'chart-mint']];
  return '<div class="assessment-progress"><h3>分项进度</h3><div class="chart-rows">'+rows.map(([label,value,limit,tone])=>'<div class="chart-row"><span class="chart-label">'+label+'</span><progress class="'+tone+'" value="'+value+'" max="'+limit+'" aria-label="'+label+'，已记录 '+value.toFixed(2)+' 分，上限 '+limit+' 分"></progress><strong>'+value.toFixed(2)+' / '+limit+'</strong></div>').join('')+'</div><p class="meta">两条进度分别按各自上限显示。G43 折算分可在上方查看。</p></div>';
}

function priorityChart(priorities){
  const complete=priorities.filter(item=>item.done).length;
  const pending=priorities.length-complete;
  const slots=Array.from({length:3},(_,index)=>index<complete?'chart-mint':index<priorities.length?'chart-lilac':'chart-muted');
  return '<div class="priority-chart"><div class="priority-segments" aria-hidden="true">'+slots.map(tone=>'<span class="'+tone+'"></span>').join('')+'</div><p class="meta">已完成 '+complete+' · 待完成 '+pending+' · 空余 '+(3-priorities.length)+'</p></div>';
}

function pastMonths(date){
  const [year,month]=date.slice(0,7).split('-').map(Number);
  return Array.from({length:6},(_,index)=>new Date(Date.UTC(year,month-6+index,1)).toISOString().slice(0,7));
}
function monthlyFlows(records,date){
  const months=pastMonths(date);
  return months.map(month=>{
    const relevant=records.filter(item=>item.date?.startsWith(month)&&['收入','支出'].includes(item.status)&&item.amount!==undefined);
    const sum=status=>relevant.filter(item=>item.status===status).reduce((value,item)=>value+item.amount,0);
    const income=sum('收入'),outgo=sum('支出');
    return {month,income,outgo,net:income-outgo,count:relevant.length};
  });
}
function financeChart(){
  const months=monthlyFlows(data.money,today());
  const available=months.filter(item=>item.count>0);
  const max=Math.max(1,...months.flatMap(item=>[item.income,item.outgo]));
  const yuan=value=>'¥'+value.toFixed(2);
  const figure=months.map(item=>{
    const stamp=item.month.slice(0,4)+' 年 '+Number(item.month.slice(5,7))+' 月';
    return '<div class="cash-month" role="group" aria-label="'+stamp+'，'+(item.count?'收入 '+yuan(item.income)+'，支出 '+yuan(item.outgo)+'，结余 '+yuan(item.net):'暂无记录')+'">'+
      (item.count?'<div class="cash-columns" aria-hidden="true"><span class="chart-mint" style="height:'+100*item.income/max+'%"></span><span class="chart-lilac" style="height:'+100*item.outgo/max+'%"></span></div>':'<div class="cash-columns" aria-hidden="true"><span class="cash-missing"></span></div>')+
      '<span class="meta">'+item.month.slice(5)+' 月</span></div>';
  }).join('');
  const table='<details class="cash-data"><summary>查看每月金额</summary><div class="table-scroll"><table><thead><tr><th scope="col">月份</th><th scope="col">收入</th><th scope="col">支出</th><th scope="col">结余</th></tr></thead><tbody>'+
    months.map(item=>'<tr><th scope="row">'+item.month+'</th>'+(item.count?'<td>'+yuan(item.income)+'</td><td>'+yuan(item.outgo)+'</td><td>'+yuan(item.net)+'</td>':'<td colspan="3">暂无记录</td>')+'</tr>').join('')+'</tbody></table></div></details>';
  return '<section class="panel feature cash-chart"><div class="section"><h2>近六个月收支</h2><span class="tag">'+months[0].month+' — '+months.at(-1).month+'</span></div>'+
    (available.length?'<div class="cash-legend"><span><i class="chart-mint"></i>收入</span><span><i class="chart-lilac"></i>支出</span></div><div class="cash-plot">'+figure+'</div>'+table:'<p class="empty">新增带日期和金额的收入或支出记录后，这里会显示月度对比。</p>')+'</section>';
}
