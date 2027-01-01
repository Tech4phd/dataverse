// Text geometry for compact actions: chart marks / register tiles are
// deliberately descriptive multi-line surfaces, not short action buttons.
module.exports=(scope='body')=>{
 const root=document.querySelector(scope);if(!root)return [];
 const sel='button,a.button,input[type="submit"]';
 const skip='.card,.ma-service,.ma-target,.ma-catalog-register,.ma-catalog-link,.staff-metric,.metric,.visual-row,.staff-chart-row,.rd-bar-row,.md-bar,.md-stack-part,.staff-stack button,.account-dashboard-role-card,.role-card,.form-creator-card,.writing-assist button,.option-results button,.rd-cell-filter,.si-heat,.md-heat,.md-table td button,.md-record-table td button,.account-dashboard-table th button,.pivot-table th button,.record-chip,.medication-item button';
 const issues=[];
 for(const button of root.querySelectorAll(sel)){
  const r=button.getBoundingClientRect(),s=getComputedStyle(button);
  if(button.closest('[hidden]')||!r.width||!r.height||!button.getClientRects().length||s.visibility==='hidden'||button.matches(skip)||button.closest('.writing-assist,.camp-matches,.option-results'))continue;
  const txt=(button.textContent||button.value||'').trim().replace(/\s+/g,' ');
  if(!txt||txt.length>105||button.querySelector('small,dl,h2,h3,h4,.metric-label,.ma-service-title,.ma-target-title')||button.closest('details:not([open])')&&!button.closest('summary'))continue;
  const nodes=[];const walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);while(walker.nextNode()){if(walker.currentNode.textContent.trim())nodes.push(walker.currentNode);}
  const tops=[];let left=Infinity,right=-Infinity;
  for(const text of nodes){const range=document.createRange();range.selectNodeContents(text);for(const rect of range.getClientRects()){if(!rect.width||!rect.height)continue;left=Math.min(left,rect.left);right=Math.max(right,rect.right);if(!tops.some(t=>Math.abs(t-rect.top)<3))tops.push(rect.top);}}
  if(tops.length>1||right>r.right+2||left<r.left-2||button.scrollWidth>button.clientWidth+3)issues.push({text:txt,id:button.id||'',className:button.className?.toString?.()||'',lines:tops.length,overflow:button.scrollWidth-button.clientWidth,width:Math.round(r.width)});
 }
 return issues;
};
