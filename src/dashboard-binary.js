// Flat UTF-8 columns preserve leading zeros, text and missing values.
// R's XDR serialization v2, and Parquet v1 plain pages with optional strings.
function dvBinary_(columns,rows,format){
 const utf=new TextEncoder(),chunks=[];let buf=new Uint8Array(65536),pos=0,length=0;
 function flush(){if(pos){chunks.push(buf.slice(0,pos));length+=pos;pos=0;}}
 function byte(n){if(pos===buf.length)flush();buf[pos++]=n;}
 function raw(a){if(pos+a.length>buf.length)flush();if(a.length>buf.length){chunks.push(a);length+=a.length;}else{buf.set(a,pos);pos+=a.length;}}
 const int=n=>{byte(n>>>24);byte(n>>>16);byte(n>>>8);byte(n);};
 const le=n=>{byte(n);byte(n>>>8);byte(n>>>16);byte(n>>>24);};
 if(format==='rds'){
  function chars(s){int(9|32768);if(s==null){int(-1);return;}const a=utf.encode(String(s));int(a.length);raw(a);}
  function strings(a){int(16);int(a.length);for(const v of a)chars(v);}
  function attr(name){int(1026);int(1);chars(name);}
  raw(utf.encode('X\n'));int(2);int(0x40300);int(0x20300);int(19|256|512);int(columns.length);
  columns.forEach((_,i)=>{int(16);int(rows.length);for(const row of rows)chars(row[i]);});
  attr('names');strings(columns.map(c=>c.id));attr('row.names');int(13);int(2);int(0x80000000);int(-rows.length);
  attr('class');strings(['data.frame']);int(254);flush();return new Blob(chunks);
 }
 function num(n){while(n>=128){byte((n%128)|128);n=Math.floor(n/128);}byte(n);}
 const str=s=>{const b=utf.encode(s);num(b.length);raw(b);};
 const list=(n,t)=>{byte((Math.min(n,15)<<4)|t);if(n>=15)num(n);};
 // Compact Thrift field headers encode the delta from the previous field.
 const i32=(d,n)=>{byte(d*16+5);num(2*n);},i64=(d,n)=>{byte(d*16+6);num(2*n);};
 const magic=utf.encode('PAR1');raw(magic);const pages=[];
 if(rows.length)columns.forEach((c,i)=>{
  let size=0,levels=0;
  function runs(write){
   for(let j=0;j<rows.length;){
    const present=rows[j][i]!=null,start=j;
    while(j<rows.length&&(rows[j][i]!=null)===present)j++;
    const n=(j-start)*2;
    if(write){num(n);byte(+present);}else{levels+=2;for(let k=n;k>=128;k=Math.floor(k/128))levels++;}
   }
  }
  runs(false);size=4+levels;for(const r of rows)if(r[i]!=null)size+=4+utf.encode(String(r[i])).length;
  const offset=length+pos;
  i32(1,0);i32(1,size);i32(1,size);byte(44);i32(1,rows.length);i32(1,0);i32(1,3);i32(1,3);byte(0);byte(0);
  le(levels);runs(true);
  for(const r of rows)if(r[i]!=null){const b=utf.encode(String(r[i]));le(b.length);raw(b);}
  pages.push({offset,size:length+pos-offset,id:c.id});
 });
 const start=length+pos;i32(1,1);byte(25);list(columns.length+1,12);byte(72);str('schema');i32(1,columns.length);byte(0);
 for(const c of columns){i32(1,6);i32(2,1);byte(24);str(c.id);i32(2,0);byte(0);}
 i64(1,rows.length);byte(25);list(rows.length?1:0,12);
 if(rows.length){
  byte(25);list(pages.length,12);
  for(const p of pages){
   i64(2,p.offset);byte(28);i32(1,6);byte(25);list(2,5);num(0);num(6);byte(25);list(1,8);str(p.id);
   i32(1,0);i64(1,rows.length);i64(1,p.size);i64(1,p.size);i64(2,p.offset);byte(0);byte(0);
  }
  i64(1,start-4);i64(1,rows.length);byte(0);
 }
 byte(0);le(length+pos-start);raw(magic);flush();return new Blob(chunks);
}
