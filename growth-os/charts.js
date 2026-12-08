'use strict';

function skillPanel(){
  const measured=data.samples.map(item=>item.date?.slice(0,7)).filter(Boolean);
  const months=[...new Set([today().slice(0,7),...measured])].sort().reverse();
  if(!months.includes(chartMonth)) chartMonth=months[0];
  const latestMonthScores=new Map(data.samples.filter(item=>item.date?.startsWith(chartMonth)).map(item=>[item.skillId,item.score]));
  const scores=data.skills.map(skill=>({...skill,monthScore:latestMonthScores.get(skill.id)}));
  const history=data.samples.slice().sort((a,b)=>(b.date??'').localeCompare(a.date??''));
  if(!data.skills.some(skill=>skill.id===trendSkill)) trendSkill=data.skills[0]?.id;
  return '<section class="panel feature"><div class="section"><h2>能力雷达与月度变化</h2><button class="primary" data-group="samples" '+(data.skills.length?'':'disabled')+'>记录月度评分</button></div>'+
    '<div class="grid chart-grid"><section><label class="field">雷达月份<select id="chart-month">'+months.map(month=>'<option '+(month===chartMonth?'selected':'')+'>'+month+'</option>').join('')+'</select></label>'+
    '<canvas id="radar" width="520" height="360" role="img" aria-label="月份能力雷达图，下方列出了具体分数"></canvas><p class="meta">浅色标记为初始自评，深色标记为当月记录。</p>'+
    '<ul class="score-list">'+scores.map(skill=>'<li><span>'+safe(skill.title)+'</span><span>'+ (skill.monthScore!==undefined?skill.monthScore+' / 5':skill.score?skill.score+' / 5（初始）':'待评')+'</span></li>').join('')+'</ul></section>'+
    '<section><label class="field">成长曲线<select id="trend-skill">'+data.skills.map(skill=>'<option value="'+safe(skill.id)+'" '+(skill.id===trendSkill?'selected':'')+'>'+safe(skill.title)+'</option>').join('')+'</select></label><canvas id="trend" width="520" height="360" role="img" aria-label="所选能力的月度变化曲线"></canvas><p class="meta">每月同一项能力保留一条评分。记录两个或更多月份即可比较变化。</p></section></div>'+
    '<details><summary>月度评分记录（'+history.length+'）</summary>'+history.map(item=>itemRow('samples',item)).join('')+'</details></section>';
}

function plotSkills(){
  const radar=$('#radar');
  if(!radar) return;
  const ctx=radar.getContext('2d');
  const trend=$('#trend').getContext('2d');
  if(!ctx||!trend) return;
  const scores=new Map(data.samples.filter(item=>item.date?.startsWith(chartMonth)).map(item=>[item.skillId,item.score]));
  const axes=data.skills;
  const ink='#24553e';
  const center=[260,172],radius=115;
  const point=(index,value)=>{
    const angle=index*2*Math.PI/axes.length-Math.PI/2;
    return [center[0]+Math.cos(angle)*radius*value/5,center[1]+Math.sin(angle)*radius*value/5];
  };
  function polygon(context,points,stroke,fill){
    context.beginPath();
    points.forEach(([x,y],i)=>i===0?context.moveTo(x,y):context.lineTo(x,y));
    context.closePath();
    context.strokeStyle=stroke;
    context.stroke();
    if(fill){context.fillStyle=fill;context.fill();}
  }
  const dot=(context,x,y,color,r=5)=>{
    context.beginPath();context.arc(x,y,r,0,Math.PI*2);context.fillStyle=color;context.fill();
  };
  const label=(context,text,x,y,color='#52675b')=>{
    context.fillStyle=color;context.font='16px sans-serif';context.textAlign='center';context.fillText(text,x,y,112);
  };
  if(axes.length>=3){
    for(let scale=1;scale<=5;scale++) polygon(ctx,axes.map((_,i)=>point(i,scale)),'#d2ded3');
    axes.forEach((skill,i)=>{
      const [x,y]=point(i,5);
      ctx.beginPath();ctx.moveTo(...center);ctx.lineTo(x,y);ctx.strokeStyle='#d2ded3';ctx.stroke();
      const [lx,ly]=point(i,6.3);
      label(ctx,skill.title,lx,ly+6);
    });
    if(axes.every(skill=>scores.has(skill.id))) polygon(ctx,axes.map((skill,i)=>point(i,scores.get(skill.id))),ink,'#8ab29b55');
    axes.forEach((skill,i)=>{
      const score=scores.get(skill.id);
      if(score) dot(ctx,...point(i,score),ink);
      else if(skill.score) dot(ctx,...point(i,skill.score),'#8eb49a');
    });
  }else label(ctx,'至少需要三项能力',260,170);
  const entries=data.samples.filter(item=>item.skillId===trendSkill&&item.date&&item.score).sort((a,b)=>a.date.localeCompare(b.date));
  if(!entries.length){label(trend,'等待月度评分',260,170);return;}
  const left=50,right=475,top=42,bottom=290;
  const y=(score)=>bottom-(score-1)*(bottom-top)/4;
  for(let score=1;score<=5;score++){
    trend.beginPath();trend.moveTo(left,y(score));trend.lineTo(right,y(score));trend.strokeStyle='#d2ded3';trend.stroke();
    label(trend,String(score),28,y(score)+5);
  }
  const monthIndex=(date)=>Number(date.slice(0,4))*12+Number(date.slice(5,7));
  const first=monthIndex(entries[0].date), last=monthIndex(entries.at(-1).date);
  const x=(date)=>first===last?(left+right)/2:left+(monthIndex(date)-first)*(right-left)/(last-first);
  trend.beginPath();
  entries.forEach((item,i)=>i===0?trend.moveTo(x(item.date),y(item.score)):trend.lineTo(x(item.date),y(item.score)));
  trend.lineWidth=3;trend.strokeStyle=ink;trend.stroke();
  entries.forEach((item,i)=>{
    dot(trend,x(item.date),y(item.score),ink);
    if(i===0||i===entries.length-1||(entries.length<=6&&last-first<8)) label(trend,item.date.slice(0,7),x(item.date),320);
  });
}
