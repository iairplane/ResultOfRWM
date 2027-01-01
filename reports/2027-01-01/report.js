'use strict';
const {tasks, single, validation, aux, adaptive} = REPORT;
const $ = id => document.getElementById(id);
const backbones = ['sac','drq','wimle'], algorithms = ['SAC','DR.Q','WIMLE'];
const methods = ['original','nj','rj','oj'], variants = ['原版','NJ','RJ','OJ'];
const routes = ['WIMLE','NJ','RO'], labels = ['WIMLE','NJ','RJ/OJ'];
const phases = ['best','latest','fresh_best','fresh_latest'];
const phaseNames = ['原场景选点','原场景终点','新场景选点','新场景终点'];
const metrics = ['成功率','平均回报','CVaR10'];
const idx = tasks.map((_,i)=>i);
const avg = a => a.reduce((s,n)=>s+n,0)/a.length;
const num = (x,d=2) => (Math.round((x+Number.EPSILON)*10**d)/10**d).toFixed(d);
const pct = x => num(x)+'%';
const delta = x => (x>0?'+':'')+num(x);
const count = x => x.toLocaleString('en-US');
const fmt = (x,k) => x==null?'—':k===0?Number(x.toFixed(2))+'%':num(x);
const wins = arr => new Set(arr.filter(x=>x!=null)).size>1 ? Math.max(...arr.filter(x=>x!=null)) : null;
const td = (s,cls='') => '<td class="'+cls+'">'+s+'</td>';
const th = s => '<th scope="row">'+s+'</th>';
const tr = cells => '<tr>'+cells+'</tr>';
const head = arr => tr(arr.map(t=>'<th scope="col">'+t+'</th>').join(''));
function table(id,header,body,caption){
  $(id).innerHTML='<table aria-label="'+caption+'"><thead>'+header+'</thead><tbody>'+body+'</tbody></table>';
}
function cells(vals,k,opts={}){
  const top=wins(vals);
  return vals.map((x,j)=>td((opts.pretty||((v)=>fmt(v,k)))(x)+(opts.marks?.[j]?'<sup title="选点位于 NJ 预热期">*</sup>':''),
    [opts.sep&&j===0?'sep':'',top!=null&&x===top?'win':''].join(' '))).join('');
}
function tabs(id,names,value,onchange){
  const root=$(id);
  root.innerHTML=names.map((s,i)=>'<button type="button" aria-pressed="'+(i===value)+'">'+s+'</button>').join('');
  [...root.children].forEach((b,i)=>b.onclick=()=>{
    for(const item of root.children)item.setAttribute('aria-pressed',item===b);
    onchange(i);
  });
}
function select(id,items,change,selected=0){
  $(id).innerHTML=items.map((a,i)=>'<option value="'+i+'">'+a+'</option>').join('');
  $(id).selectedIndex=selected;
  $(id).onchange=()=>change($(id).selectedIndex);
}
function taskName(i){
  return '<span title="'+tasks[i].id+'">'+tasks[i].name+'</span>';
}
const strokes=[['#666','6 4',1.8],['#929292','2 4',2.1],['#111','',2.45],['#363636','10 3 2 3',1.8]];
function stroke(j){
  const [ink,dash,w]=strokes[j];
  return 'stroke="'+ink+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'" fill="none" stroke-linecap="round"';
}
function legend(names){
  return names.map((n,j)=>'<span><svg viewBox="0 0 30 10" aria-hidden="true"><path d="M2 5H28" '+stroke(j)+'/></svg>'+n+'</span>').join('');
}
function plot(id,series,names,opt){
  const el=$(id),w=510,h=247,end=w-19,bottom=h-32;
  const xs=[...new Set(series.flatMap(d=>d.map(a=>a[0])))].sort((a,b)=>a-b);
  const maps=series.map(d=>new Map(d));
  const values=series.flatMap(d=>d.map(a=>a[1])).filter(x=>x!=null);
  const rate=!opt.metric, min=Math.min(0,...values),max=Math.max(0,...values);
  const span=max-min||1, factor=10**Math.floor(Math.log10(span/4));
  const tick=rate ? opt.yTick|| (max<=12?3:max<=20?5:max<=40?10:max<=60?15:25) :
    factor*[1,2,2.5,5,10].find(v=>v*factor>=span/4);
  const low=rate?0:Math.floor(min/tick)*tick, high=rate?4*tick:Math.max(low+tick,Math.ceil(max/tick)*tick);
  const left=rate?48:65, x0=x=>left+x*(end-left)/opt.xmax, y0=y=>bottom-(y-low)*(bottom-14)/(high-low);
  let svg='';
  for(let i=0;i<=Math.round((high-low)/tick);i++){
    const y=low+i*tick, py=y0(y);
    svg+='<path stroke="'+(i?'#dfdfdf':'#888')+'" d="M'+left+' '+py+'H'+end+'"/>';
    svg+='<text text-anchor="end" x="'+(left-9)+'" y="'+(py+4)+'">'+Number(y.toPrecision(5))+(rate?'%':'')+'</text>';
  }
  for(let i=0;i<=opt.div;i++){
    const x=i*opt.xmax/opt.div;
    svg+='<text text-anchor="middle" x="'+x0(x)+'" y="'+(bottom+21)+'">'+(x/opt.unit)+'</text>';
  }
  if(opt.marker){
    const x=x0(opt.marker);
    svg+='<path stroke="#888" stroke-dasharray="3 4" d="M'+x+' 14V'+bottom+'"/>';
  }
  for(const [j,d] of series.entries()){
    let path='',start=true;
    for(const [x,y] of d){
      if(y==null){start=true;continue;}
      path+=(start?'M':'L')+x0(x).toFixed(2)+' '+y0(y).toFixed(2);
      start=false;
    }
    const last=d.filter(z=>z[1]!=null).at(-1);
    svg+='<path d="'+path+'" '+stroke(j)+'/>';
    if(last)svg+='<circle cx="'+x0(last[0])+'" cy="'+y0(last[1])+'" r="3" fill="'+strokes[j][0]+'"/>';
  }
  el.innerHTML='<svg class="graph" viewBox="0 0 '+w+' '+h+'" tabindex="0" role="img" aria-label="'+opt.name+'，左右方向键查看数据">'+svg+
    '<path class="cursor" stroke="#888" visibility="hidden"/></svg><div class="axis">'+opt.axis+'</div>'+
    (opt.noLegend?'':'<div class="legend">'+legend(names)+'</div>')+'<output hidden></output>';
  const graph=el.querySelector('.graph'),tip=el.querySelector('output'),line=el.querySelector('.cursor');
  let index=0;
  function show(i){
    index=i;
    const x=xs[i],px=x0(x);
    tip.innerHTML='<b>'+count(x)+(opt.unit===10000?' 步':' 次更新')+'</b>'+maps.map((m,j)=>
       '<div><span>'+names[j]+'</span><b>'+fmt(m.get(x),opt.metric||0)+'</b></div>').join('');
    line.setAttribute('d','M'+px+' 12V'+bottom);
    line.setAttribute('visibility','visible');
    tip.hidden=false;
    tip.style.left=Math.max(0,Math.min(el.clientWidth-tip.offsetWidth,px/w*graph.clientWidth+(px>w/2?-tip.offsetWidth-8:8)))+'px';
  }
  graph.onpointermove=graph.onpointerdown=e=>{
    const x=(e.clientX-graph.getBoundingClientRect().left)*w/graph.clientWidth;
    show(xs.reduce((n,v,i)=>Math.abs(x-x0(v))<Math.abs(x-x0(xs[n]))?i:n,0));
  };
  graph.onpointerleave=graph.onblur=()=>{tip.hidden=true;line.setAttribute('visibility','hidden');};
  graph.onkeydown=e=>{
    if(e.key==='Escape')graph.onblur();
    if(['ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      show(Math.min(xs.length-1,Math.max(0,index+(e.key==='ArrowLeft'?-1:1))));
    }
  };
}
let sp=0,sb=2,sm=1,st=0,mode=0;
function rewardSummary(entries){
  const all=entries.flat();
  const higher=(row,m,ref)=>row[m][1]>row[ref][1];
  const nWins=(rows,test)=>rows.filter(test).length;
  const any=(row,ref)=>higher(row,'rj',ref)||higher(row,'oj',ref);
  const byAlgorithm=[...entries,all];
  for(const ref of ['original','nj']){
    const base=ref==='original';
    const candidates=base?methods.slice(1):methods.slice(2);
    const header=['算法',...candidates.map(m=>m.toUpperCase()),'RJ 或 OJ'];
    if(base)header.push('三者任一');
    const rows=byAlgorithm.map((items,j)=>{
      const total=j===entries.length;
      const ratio=n=>n+' / '+items.length;
      const singles=candidates.map(m=>td(nWins(items,e=>higher(e,m,ref)))).join('');
      const pair=td(ratio(nWins(items,e=>any(e,ref))),'win');
      const triple=base?td(ratio(nWins(items,e=>any(e,ref)||higher(e,'nj',ref)))):'';
      return '<tr'+(total?' class="mean"':'')+'>'+th(total?'合计':algorithms[j])+singles+pair+triple+'</tr>';
    });
    table(base?'rewardBase':'rewardNJ',head(header),rows.join(''),'平均回报超过'+(base?'原版':'NJ')+'的任务数');
  }
  const unique=new Set(all.filter(e=>any(e,'original')).map(e=>e.id));
  const active=nWins(all,e=>['rj','oj'].some(m=>!e[m][4]&&higher(e,m,'original')));
  $('rewardPhase').textContent=phaseNames[sp]+'　/　每项 100 回合';
  $('rewardNote').textContent='同一算法、同一任务只计一次，持平不计。三者指 NJ、RJ、OJ。合计 '+all.length+' 组比较中，RJ 或 OJ 超过原版的结果覆盖 '+unique.size+' 种任务。'+
    (active<nWins(all,e=>any(e,'original'))?'只计已启用 RJ 或 OJ 的胜场，超过原版的有 '+active+' / '+all.length+' 组。':'');
  const p=phases[sp],paired=idx.filter(i=>single.sac[p].original[i]&&single.drq[p].original[i]);
  const diff=paired.map(i=>single.drq[p].original[i][1]-single.sac[p].original[i][1]);
  $('rewardCompare').textContent='只比较两种原版算法，DR.Q 在 '+nWins(diff,d=>d>0)+' 项上回报更高，SAC 在 '+nWins(diff,d=>d<0)+' 项上更高，另有 '+nWins(diff,d=>d===0)+' 项持平。';
}
function mainSummary(){
  const p=phases[sp];
  const entries=[];
  const rows=backbones.map((b,j)=>{
    const d=single[b][p], common=idx.filter(i=>methods.every(m=>d[m][i]));
    entries.push(common.map(i=>({id:i,original:d.original[i],nj:d.nj[i],rj:d.rj[i],oj:d.oj[i]})));
    const scores=methods.map(m=>avg(common.map(i=>d[m][i][0])));
    const row=mode===0?cells(scores,0,{pretty:pct}):td('—')+methods.slice(1).map(m=>{
      const counts=[0,0,0];
      for(const i of common)counts[1-Math.sign(d[m][i][0]-d.original[i][0])]++;
      return td(counts.join(' / '));
    }).join('');
    return tr(th(algorithms[j])+td(common.length)+row);
  }).join('');
  table('overview',head(['算法','任务数',...variants]),rows,'单任务汇总');
  rewardSummary(entries);
  $('singleNote').textContent=(mode?'按成功率逐任务对比同一算法原版，列出胜 / 平 / 负。':'各任务等权，粗体标出每行最高平均成功率。')+
    (sp>=2?'DR.Q 有 13 组缺测，汇总取四种方法都有成绩的 25 项。':'所有 372 组均有测试成绩。')+
    (sp%2===0?' 选点由验证集确定，* 表示选在 NJ 预热期。':'');
}
function curve(){
  const b=backbones[sb], e=tasks[st];
  $('sTask').selectedIndex=st;
  $('sTitle').textContent=algorithms[sb]+'　/　验证'+metrics[sm];
  const series=methods.map(m=>validation[b][m][st].map((v,j)=>[(j+1)*50000,v?.[sm]]));
  plot('sPlot',series,variants,{name:algorithms[sb]+' '+e.name+' 验证'+metrics[sm],metric:sm,unit:10000,div:6,xmax:1200000,axis:'环境步数（万）'});
  $('sNote').textContent='每 5 万步验证 '+(b==='sac'?20:5)+' 回合，达标回报 '+count(e.threshold)+'。'+
    (series.some(s=>s.some(v=>v[1]==null))?'断线处缺少验证记录。':'');
  for(const r of $('singleTasks').querySelectorAll('tr[data-i]')){
    const current=Number(r.dataset.i)===st;
    r.classList.toggle('selected',current);
    r.querySelector('button').setAttribute('aria-pressed',current);
  }
}
function taskTables(){
  const p=phases[sp];
  function group(b,i,sep){
    const a=methods.map(m=>single[b][p][m][i]);
    return cells(a.map(d=>d?.[sm]),sm,{sep,marks:a.map(d=>d?.[4])});
  }
  const list=$('singleTasks'),pos=list.scrollTop;
  table('singleTasks',head(['任务',...variants]),idx.map(i=>'<tr data-i="'+i+'">'+th('<button class="task" type="button">'+taskName(i)+'</button>')+group(backbones[sb],i,false)+'</tr>').join(''),'逐任务'+metrics[sm]);
  list.scrollTop=pos;
  list.onclick=e=>{
    const row=e.target.closest('tr[data-i]');
    if(row){st=Number(row.dataset.i);curve();}
  };
  table('matrix',tr('<th>'+metrics[sm]+'</th>'+algorithms.map(b=>'<th colspan="4" class="center sep">'+b+'</th>').join(''))+
    head(['任务',...algorithms.flatMap(()=>variants)]),idx.map(i=>tr(th(taskName(i))+backbones.map(b=>group(b,i,true)).join(''))).join(''),'31 项 × 12 种配置');
  curve();
}
tabs('sPhase',phaseNames,sp,i=>{sp=i;mainSummary();taskTables();});
tabs('sSummary',['平均成功率','成功率胜 / 平 / 负'],0,i=>{mode=i;mainSummary();});
tabs('sBase',algorithms,sb,i=>{sb=i;taskTables();});
select('sMetric',metrics,i=>{sm=i;taskTables();},sm);
select('sTask',tasks.map(t=>t.name),i=>{
  st=i;curve();
  const box=$('singleTasks'),r=box.querySelector('tr.selected');
  box.scrollTop+=r.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2;
});
mainSummary();taskTables();

function updates(d){
  return Object.keys(d.v).map(Number).sort((a,b)=>a-b);
}
function rate(records){
  return avg(Object.values(records).map(x=>x[0]));
}
function trainingCurves(id,models,names,xmax,opts={}){
  const series=models.map(d=>updates(d).map(n=>[n,opts.task!=null?d.v[n][opts.task][0]:rate(d.v[n])]));
  plot(id,series,names,{div:xmax===90000?6:5,unit:1000,xmax,axis:'参数更新次数（千）',name:'平均验证成功率',...opts});
}
let gp=2,gm=0;
const groupIDs = n=>routes.map(key=>aux['G-'+key+'-'+n]);
const group17=groupIDs(17),group14=groupIDs(14);
const runID=tasks.findIndex(t=>t.name==='Run');
const runOrder=['Run','Sit Simple','Crawl','Pole'].map(n=>tasks.findIndex(t=>t.name===n));
function groups(){
  const p=phases[gp],teacher=single.wimle[gp>=2?'fresh_best':'best'];
  function ref(i,j){return teacher[['original','nj',tasks[i].route.toLowerCase()][j]][i];}
  const g=routes.map((_,j)=>({...group17[j].tests[p],...group14[j].tests[p]}));
  const means=routes.map((_,j)=>[avg(idx.map(i=>ref(i,j)[0])),rate(group17[j].tests[p]),rate(group14[j].tests[p]),rate(g[j])]);
  const best=means[0].map((_,i)=>i).map(i=>wins(means.map(d=>d[i])));
  table('gSummary',head(['教师方案','单任务教师','17 项组','14 项组','分组后 · 31 项','较教师（百分点）']),
    means.map((d,j)=>tr(th(labels[j])+d.map((v,i)=>td(pct(v),v===best[i]?'win':'')).join('')+td(delta(d[3]-d[0])))).join(''),'分组模型与单任务教师的平均成功率');
  const featured=['Walk','Window','Crawl','Pole','Run','Stand','Sit Simple','Sit Hard','Push'];
  const first=featured.map(n=>tasks.findIndex(t=>t.name===n));
  const order=[...first,...idx.filter(i=>!first.includes(i))];
  table('gTable',head(['任务','组别','原版教师','WIMLE 分组','NJ 教师','NJ 分组','RJ/OJ 教师','RJ/OJ 分组']),
    order.map(i=>{
      const vals=g.map(d=>d[i][gm]), max=wins(vals);
      return tr(th(taskName(i))+td(tasks[i].route)+vals.map((x,j)=>td(fmt(ref(i,j)[gm],gm),'sep')+td(fmt(x,gm),x===max?'win':'')).join(''));
    }).join(''),'教师和分组模型的'+metrics[gm]);
}
tabs('gPhase',phaseNames,gp,i=>{gp=i;groups();});
select('gMetric',metrics,i=>{gm=i;groups();});
$('gLegend').innerHTML=legend(labels);
trainingCurves('g17',group17,labels,90000,{noLegend:true,yTick:7.5,name:'17 项组验证成功率'});
trainingCurves('g14',group14,labels,90000,{noLegend:true,yTick:7.5,name:'14 项组验证成功率'});
groups();

const uni=routes.map(r=>aux['U-'+r]);
const common=updates(uni[0]).filter(n=>uni.every(m=>m.v[n])).reverse();
const latestCommon=common[0];
$('asof').textContent='训练中　/　'+REPORT.asof+' 北京时间';
const rates=uni.map(d=>rate(d.v[latestCommon]));
table('uSummary',head(['教师方案','更新次数','最近验证点','同为 '+count(latestCommon)+' 次']),
  uni.map((d,i)=>{
    const n=updates(d).at(-1);
    return tr(th(labels[i])+td(count(d.step))+td(pct(rate(d.v[n]))+' <span class="meta">· '+n/1000+'k</span>')+td(pct(rates[i]),rates[i]===wins(rates)?'win':''));
  }).join(''),'单模型验证进度');
$('uNote').textContent='竖线对应三种方案都已完成的最近一次验证。每 3,000 次更新验证一次，每个模型在同一批 620 个回合上比较。';
trainingCurves('uPlot',uni,labels,150000,{marker:latestCommon,div:5,name:'31 项统一模型验证成功率'});
let us=0,um=0;
function uniTable(){
  const records=uni.map(d=>d.v[common[us]]);
  const sums=um===0?'<tr class="mean">'+th('31 项平均')+cells(records.map(rate),0,{pretty:pct})+'</tr>':'';
  table('uTable',head([metrics[um],...labels]),sums+idx.map(i=>tr(th(taskName(i))+cells(records.map(d=>d[i][um]),um))).join(''),'共同验证点的逐项结果');
}
select('uStep',common.map(n=>count(n)+' 次'),i=>{us=i;uniTable();});
select('uMetric',metrics,i=>{um=i;uniTable();});
uniTable();

const paths=['D','A','B','C'].map(k=>aux['R-'+k]);
const names=['常规续训','成功轨迹','高速纠偏','替换教师'];
let rp=2,rm=0;
function runTable(){
  const p=[...phases,'confirmation'][rp];
  const v=paths.map(d=>d.tests[p]);
  const rows=v.map(a=>runOrder.map(i=>a[i][rm]));
  const best=runOrder.map((_,i)=>wins(rows.map(row=>row[i])));
  const high=wins(v.map(rate));
  const teacher=single.wimle[rp>=2?'fresh_best':'best'];
  const experts=runOrder.map(i=>teacher.oj[i]);
  const ref=rp===4?'':'<tr class="teacher">'+th('4 个 OJ 教师')+td(fmt(experts[0][rm],rm))+
    td(rm===0?pct(rate(experts)):fmt(experts[0][0],0))+experts.slice(1).map(d=>td(fmt(d[rm],rm))).join('')+td('—')+td('—')+'</tr>';
  table('rTable',head(['模型 / 续训方式','Run',rm===0?'四项平均成功率':'Run 成功率','Sit Simple','Crawl','Pole','续训次数','有效跑步占比']),
    ref+rows.map((d,i)=>{
       const scores=d.map((val,j)=>td(fmt(val,rm),val===best[j]?'win':''));
       const summary=rm===0?td(pct(rate(v[i])),rate(v[i])===high?'win':''):td(fmt(v[i][runID][0],0));
       return tr(th(names[i])+scores[0]+summary+scores.slice(1).join('')+
         td(count(rp===1||rp===3?paths[i].target:paths[i].best))+td(pct(v[i][runID][3])));
    }).join(''),'Run 专项各方案'+metrics[rm]);
  $('rNote').textContent=rp===4?'确认集只评估四个学生，用于选择续训方案。':
    '首行每项用一位独立教师，后四行每行用一个模型完成全部四项。粗体比较学生。替换教师组的 Run 教师为 NJ（成功率 '+fmt(teacher.nj[runID][0],0)+'）。'+
    (rp%2===0?'学生按 Run 验证成功率优先选点。':'教师保持固定，学生均取续训终点。');
}
tabs('rPhase',[...phaseNames,'确认集'],rp,i=>{rp=i;runTable();});
select('rMetric',metrics,i=>{rm=i;runTable();});
runTable();
trainingCurves('rPlot',[paths[0],paths[2],paths[1],paths[3]],[names[0],names[2],names[1],names[3]],60000,{task:runID,div:6,name:'Run 专项验证成功率'});
const runTeachers=['original','nj',tasks[runID].route.toLowerCase()];
table('runGroup',head(['教师','单任务成功率','14 任务学生成功率']),
  group14.map((d,j)=>tr(th(['WIMLE','NJ',tasks[runID].route][j])+
    td(fmt(single.wimle.fresh_best[runTeachers[j]][runID][0],0))+td(fmt(d.tests.fresh_best[runID][0],0)))).join(''),'Run 单任务教师与 14 任务学生的成功率');
$('runStep').textContent=count(latestCommon)+' 次更新 · Run 各 20 回合';
table('runUnified',head(['教师方案','Run 成功率','Run 平均回报']),
  uni.map((d,j)=>{
    const run=d.v[latestCommon][runID];
    return tr(th(labels[j])+td(fmt(run[0],0))+td(fmt(run[1],1)));
  }).join(''),'31 任务学生的 Run 验证表现');
let ap=0,am=0;
function adaptiveTable(){
  const p=phases[ap],arr=[adaptive.drq[p],adaptive.wimle[p]];
  const mean=am===0?'<tr class="mean">'+th('31 项平均')+arr.map(d=>td(pct(rate(d)))).join('')+'</tr>':'';
  table('adaptive',head([metrics[am],'DR.Q · Adaptive','WIMLE · Adaptive-v2']),
    mean+idx.map(i=>tr(th(taskName(i))+arr.map(d=>td(fmt(d[i][am],am))).join(''))).join(''),'早期自适应方法');
}
tabs('aPhase',phaseNames.slice(0,2),0,i=>{ap=i;adaptiveTable();});
select('aMetric',metrics,i=>{am=i;adaptiveTable();});
adaptiveTable();
