from PIL import Image,ImageDraw,ImageFont
import json, textwrap, math
from pathlib import Path
s=json.loads(open('dataverse/app.js').readline().split('const schema = ',1)[1].rstrip(';\n'))
groups={
'T1':('General Clinical, Emergency & Inpatient Care',[*range(1,8),*range(23,31)],'#247F87'),
'T2':('Sexual, Reproductive, Maternal & Newborn Health',[*range(8,16),*range(31,40)],'#6658A5'),
'T3':('Nutrition, Immunization & Community Health',[*range(17,23),41],'#24845A'),
'T4':('Laboratory & Blood Services',list(range(42,49)),'#BA752F'),
'T5':('Confidential Service Reporting',[16,40],'#A05279')}
def f(size,b=False):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',size)
names={int(r['formNumber'][3:]):r['title'] for r in s['registers']};names[40]='Mental Health and Psychosocial Support (MHPSS)'
W,H=3900,3900
im=Image.new('RGB',(W,H),'#F1F7F8');d=ImageDraw.Draw(im)
navy='#102D42';muted='#496576'; white='#FFFFFF'
def rounded(box,r=25,fill=white,outline=None,width=3):d.rounded_rectangle(box,radius=r,fill=fill,outline=outline,width=width)
def wrap(s,font,width):
 words=s.split(); lines=[];buf=''
 for word in words:
  nxt=(buf+' '+word).strip()
  if d.textlength(nxt,font=font)>width and buf:lines.append(buf);buf=word
  else:buf=nxt
 if buf:lines.append(buf)
 return lines
def centertext(box,lines,font,fill,leading=None):
 x0,y0,x1,y1=box; leading=leading or font.size+10; y=(y0+y1-(len(lines)*leading))/2
 for l in lines:
  d.text(((x0+x1)/2,y),l,font=font,fill=fill,anchor='mt');y+=leading
def curve(x0,y0,x1,y1,color,w=8):
 # smooth horizontal curved connector
 dx=x1-x0
 pts=[]
 for i in range(101):
  t=i/100; u=1-t
  x=u**3*x0+3*u*u*t*(x0+dx*.55)+3*u*t*t*(x1-dx*.55)+t**3*x1
  y=u**3*y0+3*u*u*t*y0+3*u*t*t*y1+t**3*y1
  pts.append((x,y))
 d.line(pts,fill=color,width=w,joint='curve')
def arrow(x,y,color):
 d.polygon([(x,y),(x-22,y-13),(x-22,y+13)],fill=color)
d.rectangle((0,0,W,272),fill=navy)
d.text((100,52),'PHD DATAVERSE',font=f(45,True),fill='#83E9D4')
d.text((100,110),'Clinical Register → Master Tracker Architecture',font=f(75,True),fill=white)
d.text((100,211),'48 numbered service registers  /  5 group trackers  /  1 logical Grand Master  /  year folders / partitions',font=f(34),fill='#C9DFE5')
d.text((100,315),'01  SERVICE ENTRY',font=f(34,True),fill=muted)
d.text((1950,315),'02  GROUP UNION',font=f(34,True),fill=muted)
d.text((2950,315),'03  GRAND UNION',font=f(34,True),fill=muted)
# Layout: regular vertical branches, two cards per row. Each branch joins
# at the group-level rounded node, then to the grand master.
x_left=100; card_w=780; gap=45; cw=card_w; x_right=x_left+cw+gap
gx0,gx1=1910,2725; grand=(2940,1550,3800,2200); gy=(grand[1]+grand[3])/2
y=400
for key,(label,ns,color) in groups.items():
 nrows=math.ceil(len(ns)/2); height= nrows*103+80
 gmid=y+height/2
 # pale group region left
 rounded((70,y-17,1790,y+height-18),28,fill='#FFFFFF',outline='#D8E4E8',width=3)
 for i,n in enumerate(ns):
  col=i%2;row=i//2
  x=x_left+col*(cw+gap);py=y+45+row*103
  box=(x,py,x+cw,py+88)
  # lines begin at the right edge of right-hand column, shared bus from rows
  # left column connects along unobstructed 45px center gutter vertically.
  rounded(box,18,fill='#F8FBFC',outline=color,width=3)
  d.text((x+20,py+11),f'CR-{n:03}',font=f(25,True),fill=color)
  lines=wrap(names[n],f(25,True),cw-148)
  d.multiline_text((x+147,py+11),'\n'.join(lines[:2]),font=f(25,True),fill=navy,spacing=3)
  if col==0:
   # left cards feed a shared bus along the middle gutter; no overlap.
   d.line([(x+cw,py+44),(x+cw+20,py+44)],fill=color,width=5)
  else:
   d.line([(x+cw,py+44),(1740,py+44)],fill=color,width=5)
 top=y+89;bottom=y+45+(nrows-1)*103+44
 d.line([(x_left+cw+20,top),(x_left+cw+20,bottom)],fill=color,width=5)
 # connect buses in the top lane above card rows
 d.line([(x_left+cw+20,top),(x_left+cw+20,y+24),(1740,y+24),(1740,bottom)],fill=color,width=5)
 d.text((100,y-4),f'{key}  /  {len(ns)} services',font=f(24,True),fill=color)
 curve(1740,gmid,gx0,gmid,color);arrow(gx0,gmid,color)
 box=(gx0,gmid-120,gx1,gmid+120)
 rounded(box,28,fill=color)
 d.text((gx0+32,gmid-94),f'{key}   MASTER TRACKER',font=f(31,True),fill=white)
 lines=wrap(label,f(36,True),gx1-gx0-64)
 d.multiline_text((gx0+32,gmid-43),'\n'.join(lines),font=f(36,True),fill=white,spacing=4)
 d.text((gx0+32,gmid+74),'Restricted aggregates only' if key=='T5' else f'{len(ns)} service schemas  •  1 dynamic form',font=f(27),fill=white)
 curve(gx1,gmid,grand[0],gy,color,8)
 y+=height+22
rounded(grand,38,fill=navy)
d.text((grand[0]+46,grand[1]+50),'ALL SERVICES',font=f(35,True),fill='#83E9D4')
d.multiline_text((grand[0]+46,grand[1]+122),'GRAND MASTER\nTRACKER',font=f(64,True),fill=white,spacing=12)
d.text((grand[0]+46,grand[1]+310),'5 unions · 48 services · by year',font=f(35),fill='#C9DFE5')
d.line([(grand[0]+46,grand[1]+375),(grand[2]-46,grand[1]+375)],fill='#6EA5AC',width=3)
d.multiline_text((grand[0]+46,grand[1]+408),'Service + Form ID + Record Key\nSame columns aligned by meaning\nNot present: Not applicable\nYear P001 → P002 on capacity',font=f(31),fill=white,spacing=13)
# Bottom callout; canvas fitted below the last row.
foot=y+15
print('last y',y)
if foot+220>H:
 im2=Image.new('RGB',(W,foot+270),'#F1F7F8');im2.paste(im,(0,0));im=im2;d=ImageDraw.Draw(im)
rounded((100,foot,3800,foot+202),24,fill='#E3EEF0')
d.text((130,foot+25),'Data integrity & confidentiality',font=f(36,True),fill=navy)
d.text((130,foot+82),'Each source record stays authoritative; group and grand trackers auto-create year folders and overflow files.',font=f(29),fill=navy)
d.text((130,foot+130),'GBV and MHPSS: protected monthly aggregates only. Missing event year → Unallocated; never inferred.',font=f(29),fill=navy)
im=im.crop((0,0,W,foot+235))
im.save('media/master-tracker-tree.png',optimize=True)
print(im.size)
