'use strict';

const staffReducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pivotPalette=[
 ['#0d8a83','#14c1aa'],['#4c55c9','#8b82f6'],['#1565b0','#43a7ed'],['#ac3975','#ef79aa'],
 ['#a45118','#e99b48'],['#5d46a7','#a785e9'],['#3b762c','#85b854']
];
let activePivotGraphic, chartFrame, chartProgress=1, chartHits=[], chartHover, chartStarted;

const chartEase=value=>1-Math.pow(1-value,3);
const chartValue=(graphic,value)=>number.format(value)+(graphic.percentage?'%':'');

function chartEllipsis(ctx,text,width){
 if(ctx.measureText(text).width<=width)return text;
 const letters=Array.from(text);
 while(letters.length&&ctx.measureText(letters.join('')+'…').width>width)letters.pop();
 return letters.join('')+'…';
}

function chartScale(max,percentage){
 const magnitude=Math.pow(10,Math.floor(Math.log10(max/4)));
 const step=( [1,2,2.5,5,10].find(value=>value*magnitude>=max/4)||10)*magnitude;
 const interval=percentage?step:Math.max(1,Math.ceil(step));
 const top=Math.ceil(max/interval)*interval;
 return {top,ticks:Array.from({length:Math.round(top/interval)+1},(_,i)=>i*interval)};
}

function paintPivotGraphic(canvas,graphic,width,pixelRatio,progress,hovered){
 const height=graphic.type==='bar'?Math.max(180,100+graphic.points.length*29):370;
 if(canvas.width!==Math.round(width*pixelRatio)||canvas.height!==Math.round(height*pixelRatio)){
  canvas.width=Math.round(width*pixelRatio);canvas.height=Math.round(height*pixelRatio);
 }
 const ctx=canvas.getContext('2d');
 ctx.setTransform(pixelRatio,0,0,pixelRatio,0,0);
 const hits=[];
 const backdrop=ctx.createLinearGradient(0,0,width,height);
 backdrop.addColorStop(0,'#ffffff');backdrop.addColorStop(1,'#eef6fc');
 ctx.fillStyle=backdrop;ctx.fillRect(0,0,width,height);
 const font=(size=12,weight=500)=>{ctx.font=weight+' '+size+'px system-ui,sans-serif';};
 const text=(label,x,y,size=12,weight=500,color='#17344c',max=width)=>{
  font(size,weight);ctx.fillStyle=color;ctx.fillText(chartEllipsis(ctx,label,max),x,y);
 };
 const line=(x1,y1,x2,y2,color='#d6e3ed')=>{
  ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();
  ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 };
 const fill=(path,index,x,y,endX,endY,active)=>{
  const [dark,bright]=pivotPalette[index%pivotPalette.length];
  const gradient=ctx.createLinearGradient(x,y,endX,endY);
  gradient.addColorStop(0,dark);gradient.addColorStop(1,bright);
  ctx.fillStyle=gradient;ctx.fill(path);
  if(active){
   ctx.strokeStyle='#132b48';ctx.lineWidth=2;ctx.stroke(path);
  }
 };
 const animate=index=>chartEase(Math.max(0,Math.min(1,(progress-index*.012)/.82)));
 const {points,type}=graphic;
 const inset=width<480?16:24;
 const accent=ctx.createLinearGradient(inset,0,inset+48,0);
 accent.addColorStop(0,'#008779');accent.addColorStop(1,'#7969eb');
 ctx.fillStyle=accent;ctx.fillRect(inset,16,48,3);
 text(graphic.title,inset,44,width<440?15:19,730,'#102b43',width-2*inset);
 text(graphic.subtitle,inset,64,11,530,'#506c85',width-2*inset);
 if(!points.length){
  text('No matching records',inset,110,15,650);
  return hits;
 }
 if(type==='donut'){
  const total=points.reduce((sum,point)=>sum+point.value,0);
  const cx=width/2,cy=211,r=Math.min(116,(width-40)/2),inner=r*.68;
  ctx.beginPath();ctx.arc(cx,cy,(r+inner)/2,0,Math.PI*2);
  ctx.lineWidth=r-inner;ctx.strokeStyle='#dce9f1';ctx.stroke();
  const full=Math.PI*2,show=full*chartEase(progress),offset=-Math.PI/2;
  let cursor=0;
  for(const [i,point] of points.entries()){
   const slice=total?point.value/total*full:0;
   const visible=Math.min(slice,Math.max(0,show-cursor));
   if(visible>.003){
    const start=offset+cursor,end=start+visible,gap=Math.min(.023,visible*.18);
    const path=new Path2D();
    path.arc(cx,cy,r,start+gap,end-gap);
    path.arc(cx,cy,inner,end-gap,start+gap,true);path.closePath();
    fill(path,point.color,cx-r,cy-r,cx+r,cy+r,hovered?.index===i);
    hits.push({path,index:i,value:point.value});
   }
   cursor+=slice;
  }
  ctx.textAlign='center';
  text(total?'Category share':'No positive values',cx,cy-3,15,720,'#17344c',inner*1.65);
  text(points.length+' categories',cx,cy+19,11,550,'#506c85',inner*1.65);
  ctx.textAlign='start';
  return hits;
 }
 const {top,ticks}=chartScale(graphic.max,graphic.percentage);
 if(type==='bar'){
  const left=Math.min(305,Math.round(width*(width<480?.46:.34))),right=width-inset-43;
  for(const tick of ticks){
   const x=left+(right-left)*tick/top;
   line(x,80,x,height-31);
   if(width>=480||tick===0||tick===top){
    ctx.textAlign='center';text(chartValue(graphic,tick),x,height-12,10,550,'#506c85',70);
    ctx.textAlign='start';
   }
  }
  for(const [i,point] of points.entries()){
   const y=83+i*29,length=(right-left)*point.value/top*animate(i);
   if(i%2===0){ctx.fillStyle='#e4eef54f';ctx.fillRect(inset-6,y-3,width-2*inset+12,27);}
   text(point.label,inset,y+15,12,620,'#17344c',left-inset-10);
   const path=new Path2D();
   if(length>=1){
    path.roundRect(left,y+2,length,17,Math.min(5,length/2));
    fill(path,point.color,left,y,left+length,y+19,hovered?.index===i);
   }
   text(chartValue(graphic,point.value),left+length+7,y+15,11,700,'#214057',53);
   const target=new Path2D();target.rect(inset-5,y-3,width-2*inset+10,26);
   hits.push({path:target,index:i,value:point.value});
  }
  return hits;
 }
 const left=width<480?48:65,right=width-inset;
 const floor=height-45,ceiling=88,slot=(right-left)/points.length;
 for(const tick of ticks){
  const y=floor-(floor-ceiling)*tick/top;
  line(left,y,right,y);
  ctx.textAlign='right';text(chartValue(graphic,tick),left-7,y+4,10,550,'#506c85',left-8);ctx.textAlign='start';
 }
 const nodes=[];
 for(const [i,point] of points.entries()){
  const x=left+slot*(i+.5),widthBar=Math.min(52,slot*.66),phase=animate(i);
  ctx.textAlign='center';text(String(point.position),x,floor+19,10,620,'#506c85',slot);ctx.textAlign='start';
  if(type==='line'){nodes.push([x,floor-(floor-ceiling)*point.value/top*phase]);continue;}
  let base=floor;
  const parts=graphic.stacked?point.parts:[point.value];
  for(const [col,value] of parts.entries()){
   const size=(floor-ceiling)*value/top*phase;
   if(size>=1){
    const path=new Path2D();
    path.roundRect(x-widthBar/2,base-size,widthBar,size,Math.min(graphic.stacked?2:6,size/2));
    const series=graphic.stacked?col:undefined;
    fill(path,series??point.color,x,base,x+widthBar,base-size,hovered?.index===i&&hovered.col===series);
    hits.push({path,index:i,col:series,value});
   }
   base-=size;
  }
 }
 if(type==='line'){
  const area=new Path2D();area.moveTo(nodes[0][0],floor);
  nodes.forEach(([x,y])=>area.lineTo(x,y));
  area.lineTo(nodes.at(-1)[0],floor);area.closePath();
  const gradient=ctx.createLinearGradient(0,ceiling,0,floor);
  gradient.addColorStop(0,'#3f79e873');gradient.addColorStop(1,'#3f79e807');
  ctx.fillStyle=gradient;ctx.fill(area);
  ctx.beginPath();nodes.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.lineWidth=3;ctx.lineJoin='round';ctx.strokeStyle='#405bcf';ctx.stroke();
  nodes.forEach(([x,y],i)=>{
   const dot=new Path2D();dot.arc(x,y,hovered?.index===i?6:4,0,Math.PI*2);
   ctx.fillStyle='#fff';ctx.fill(dot);ctx.lineWidth=2;ctx.stroke(dot);
   const hit=new Path2D();hit.arc(x,y,Math.min(13,slot/2),0,Math.PI*2);
   hits.push({path:hit,index:i,value:points[i].value});
  });
 }
 return hits;
}

function drawActivePivotGraphic(){
 const plot=$('pivot-chart-plot'),canvas=$('pivot-chart');
 const width=Math.floor(plot.clientWidth);
 if(!activePivotGraphic||width<1)return;
 chartHits=paintPivotGraphic(canvas,activePivotGraphic,width,Math.min(3,Math.max(1,devicePixelRatio)),chartProgress,chartHover);
}

function playPivotGraphic(){
 cancelAnimationFrame(chartFrame);
 chartStarted=undefined;chartHover=undefined;
 $('pivot-chart-tooltip').hidden=true;
 if(staffReducedMotion.matches){chartProgress=1;drawActivePivotGraphic();return;}
 chartProgress=0;drawActivePivotGraphic();
 const frame=time=>{
  chartStarted??=time;
  chartProgress=Math.min(1,(time-chartStarted)/680);
  drawActivePivotGraphic();
  if(chartProgress<1&&$('pivot-chart-panel').open)chartFrame=requestAnimationFrame(frame);
 };
 chartFrame=requestAnimationFrame(frame);
}

function setPivotGraphic(graphic){
 const previous=activePivotGraphic?.signature;
 activePivotGraphic=graphic;
 if(previous!==graphic.signature)playPivotGraphic();
 else drawActivePivotGraphic();
}

function exportPivotGraphic(filename){
 const graphic=activePivotGraphic;
 if(!graphic)return;
 const width=1120,ratio=3,chart=node('canvas');
 paintPivotGraphic(chart,graphic,width,ratio,1);
 const canvas=node('canvas'),ctx=canvas.getContext('2d');
 const entries=graphic.points.map(point=>({
  text:(graphic.type==='bar'||graphic.type==='donut'?'':point.position+'. ')+point.label+' · '+chartValue(graphic,point.value),
  color:graphic.stacked?'#708398':graphic.type==='line'?'#405bcf':pivotPalette[point.color][0]
 }));
 const series=graphic.stacked?graphic.series.map((text,i)=>({text,color:pivotPalette[i%pivotPalette.length][0]})):[];
 const columns=3,rowHeight=24,footerHeight=30+Math.ceil(entries.length/columns)*rowHeight+
  (series.length?28+Math.ceil(series.length/columns)*rowHeight:0);
 canvas.width=width*ratio;canvas.height=chart.height+footerHeight*ratio;
 ctx.drawImage(chart,0,0);
 ctx.scale(ratio,ratio);
 const top=chart.height/ratio;
 ctx.fillStyle='#f4f9fc';ctx.fillRect(0,top,width,footerHeight);
 const grid=(items,label,y)=>{
  ctx.fillStyle='#163b55';ctx.font='700 13px system-ui,sans-serif';ctx.fillText(label,24,y+15);
  for(const [i,item] of items.entries()){
   const x=24+i%columns*360,row=y+36+Math.floor(i/columns)*rowHeight;
   ctx.fillStyle=item.color;ctx.beginPath();ctx.arc(x+5,row-4,4,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#17344c';ctx.font='550 12px system-ui,sans-serif';
   ctx.fillText(chartEllipsis(ctx,item.text,337),x+15,row);
  }
 };
 grid(entries,'Chart values',top);
 if(series.length)grid(series,'Stacked series',top+27+Math.ceil(entries.length/columns)*rowHeight);
 canvas.toBlob(blob=>{if(blob)download(blob,filename);});
}

document.addEventListener('DOMContentLoaded',()=>{
 const canvas=$('pivot-chart'),plot=$('pivot-chart-plot'),tooltip=$('pivot-chart-tooltip');
 new ResizeObserver(drawActivePivotGraphic).observe(plot);
 const hitAt=event=>{
  const box=canvas.getBoundingClientRect(),ctx=canvas.getContext('2d');
  const x=(event.clientX-box.left)*canvas.width/box.width,y=(event.clientY-box.top)*canvas.height/box.height;
  return chartHits.find(({path})=>ctx.isPointInPath(path,x,y));
 };
 canvas.onpointermove=event=>{
  const hit=hitAt(event);
  if(hit?.index!==chartHover?.index||hit?.col!==chartHover?.col){chartHover=hit;drawActivePivotGraphic();}
  tooltip.hidden=!hit;
  if(!hit)return;
  const point=activePivotGraphic.points[hit.index],series=activePivotGraphic.series[hit.col];
  tooltip.textContent=point.label+(series?' · '+series:'')+' · '+chartValue(activePivotGraphic,hit.value);
  const box=plot.getBoundingClientRect();
  tooltip.style.left=Math.max(5,Math.min(event.clientX-box.left+11,plot.clientWidth-tooltip.offsetWidth-6))+'px';
  tooltip.style.top=Math.max(5,Math.min(event.clientY-box.top+11,plot.clientHeight-tooltip.offsetHeight-6))+'px';
 };
 const clear=()=>{tooltip.hidden=true;if(chartHover){chartHover=undefined;drawActivePivotGraphic();}};
 canvas.onpointerleave=clear;
 plot.addEventListener('scroll',clear,{passive:true});
 canvas.onclick=event=>{const hit=hitAt(event);if(hit)activePivotGraphic.drill(hit.index,hit.col);};
 $('pivot-chart-replay').onclick=playPivotGraphic;
 staffReducedMotion.addEventListener('change',()=>{if(activePivotGraphic){$('pivot-chart-replay').disabled=staffReducedMotion.matches||!activePivotGraphic.points.length;playPivotGraphic();}});
});
