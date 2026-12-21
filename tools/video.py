from PIL import Image,ImageDraw
from math import sin,pi
import subprocess
# Pass origin, first touch, finish, target, shirt, opposition, elevation
for i,(a,b,c,d,col,opp,h) in enumerate([
 ((0,330),(405,280),(492,222),(610,145),'orange','#97ccff',26),
 ((0,20),(395,173),(421,170),(610,184),'#193aff','red',63),
 ((5,30),(409,259),(414,259),(610,146),'gold','orange',30),
 ((225,95),(320,185),(333,174),(610,159),'gold','#96eaff',34),
 ((115,12),(477,117),(498,130),(610,210),'white','#8af',16),
 ((47,40),(343,302),(346,302),(610,142),'#264beb','white',44)
]):
 pipe=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','640x360','-r','25','-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',f'public/{i}.mp4'],stdin=subprocess.PIPE)
 def lerp(x,y,t):return tuple(u+(v-u)*t for u,v in zip(x,y))
 for frame in range(130):
  im=Image.new('RGB',(640,360),'#126747');g=ImageDraw.Draw(im)
  for x in range(0,600,100):g.rectangle((x,0,x+50,360),'#166f4b')
  for box in [(364,18,595,342),(515,93,595,267),(596,139,626,221)]:g.rectangle(box,outline='#c7ffdc',width=2)
  g.arc((290,112,430,248),90,270,'white',2)
  t=min(frame/105,1)
  def dot(p,r,color):
   x,y=p;g.ellipse((x-r,y-r,x+r,y+r),color,'#082338',2)
  for j,p in enumerate([(364,109),(470,200),(378,261),(519,230),(279,188)]):dot(lerp(p,(p[0]+29,p[1]-25),t),11,opp)
  dot(lerp((535,177),(570,360-d[1]),max(0,t-.67)*3),12,'#fc7997')
  dot(lerp((b[0]-107,b[1]+35),b,t/.49) if t<.49 else lerp(b,c,min(1,(t-.49)/.2)),13,col)
  start,end,u,z=(a,b,t/.49,48) if t<.49 else (b,c,(t-.49)/.2,8) if t<.69 else (c,d,(t-.69)/.31,h)
  x,y=lerp(start,end,u);dot((x,y),5,'#134331');dot((x,y-z*sin(pi*u)),7+4*sin(pi*u),'white')
  g.rectangle((0,354,t*640,360),'#55ffb7')
  pipe.stdin.write(im.tobytes())
 pipe.stdin.close();assert pipe.wait()==0
