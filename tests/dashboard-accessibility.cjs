// Optional dev dependency. AXE_PATH is a local copy of axe-core/axe.min.js.
module.exports=async function check(page,scope){
 if(!process.env.AXE_PATH)return;
 await page.addScriptTag({path:process.env.AXE_PATH});
 const findings=await page.evaluate(async selector=>{
  const result=await axe.run(document.querySelector(selector),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});
  return result.violations.map(x=>({rule:x.id,count:x.nodes.length,sample:x.nodes.slice(0,3).map(n=>[n.target,n.failureSummary.slice(0,220)])}));
 },scope);
 console.log('Accessibility',scope,JSON.stringify(findings));
 if(findings.length)process.exitCode=1;
};
module.exports.recordGeometry=async function(page,dash){
 const initial=page.viewportSize(),theme=await page.evaluate(()=>document.documentElement.dataset.dvTheme);
 const toggle=page.locator('[data-dv-theme-toggle]');
 const card=dash.locator('.md-record-card');
 for(const mode of ['light','dark']){
  if(await page.evaluate(()=>document.documentElement.dataset.dvTheme)!==mode)await toggle.evaluate(el=>el.click());
  for(const width of [320,390,768,1024,1440,1920]){
   await page.setViewportSize({width,height:900});
   for(const zoom of [1,1.25]){
    const sizes=await card.evaluate((el,z)=>{
     el.style.zoom=z;
     return Array.from(el.querySelectorAll('input[type=checkbox]')).filter(c=>c.offsetWidth).map(c=>[c.offsetWidth,c.offsetHeight,getComputedStyle(c).minHeight]);
    },zoom);
    if(sizes.length<2||sizes.some(([w,h,min])=>w!==18||h!==18||min!=='18px'))throw Error(JSON.stringify({mode,width,zoom,sizes}));
   }
  }
 }
 await card.evaluate(el=>el.style.removeProperty('zoom'));
 if(await page.evaluate(()=>document.documentElement.dataset.dvTheme)!==theme)await toggle.evaluate(el=>el.click());
 await page.setViewportSize(initial);
};
