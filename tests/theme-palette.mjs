import assert from 'node:assert/strict';
import fs from 'node:fs';
const css=fs.readFileSync(new URL('../media/theme.css',import.meta.url),'utf8');
const channel=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
const luminance=hex=>[1,3,5].map(i=>channel(parseInt(hex.slice(i,i+2),16))).reduce((a,b,i)=>a+[.2126,.7152,.0722][i]*b,0);
const ratio=(a,b)=>(Math.max(luminance(a),luminance(b))+.05)/(Math.min(luminance(a),luminance(b))+.05);
for(const mode of ['dark','light']){
 const block=css.match(new RegExp('html\\[data-dv-theme="'+mode+'"\\]\\s*\\{([^}]+)\\}'))[1];
 const vars=Object.fromEntries([...block.matchAll(/--dv-([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(x=>[x[1],x[2]]));
 const text=['text','muted','accent'],surfaces=['page','panel','raised','control','hover','head'];
 const pairs=text.flatMap(fg=>surfaces.map(bg=>[fg,bg,4.5])).concat([
 ['on-action','action',4.5],['success','success-bg',4.5],['error','error-bg',4.5],['warn','warn-bg',4.5],['alt','alt-bg',4.5],
 ['border','control',3],['border','panel',3],['focus','control',3],['focus','panel',3]]);
 const ratios=pairs.map(([fg,bg,min])=>{const r=ratio(vars[fg],vars[bg]);assert.ok(r>=min,mode+' '+fg+'/'+bg+' contrast '+r.toFixed(2)+' < '+min);return r});
 console.log(mode+' palette: '+pairs.length+' WCAG AA text/non-text contrast pairs, minimum '+Math.min(...ratios).toFixed(2)+':1');
}
