# Fensterblick (Speicherstadt am Abend) und Spielkarte, selbst gezeichnet
from PIL import Image,ImageDraw,ImageFilter
import random
random.seed(4)
W,H=700,1000; im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
for y in range(H):
    t=y/H; d.line([(0,y),(W,y)],fill=(int(38+130*t**1.6),int(62+92*t**1.4),int(112+48*t)))
im2=im.copy(); d=ImageDraw.Draw(im2)
x=-30
while x<W:
    w=random.randint(110,170); h=random.randint(430,620); c=random.choice([(58,42,48),(66,46,46),(50,40,52)]); top=H-h
    d.polygon([(x,H),(x,top),(x+w*.2,top),(x+w*.2,top-40),(x+w*.38,top-40),(x+w*.5,top-90),(x+w*.62,top-40),(x+w*.8,top-40),(x+w*.8,top),(x+w,top),(x+w,H)],fill=c)
    for r in range(8):
        for k in range(3):
            if random.random()<.8:
                lit=random.random()<.35; X=x+w*(.16+.28*k); Y=top+30+r*62
                d.rectangle([X,Y,X+w*.13,Y+34],fill=(250,190,95) if lit else (36,34,48))
    x+=w+random.randint(-4,10)
d.rectangle([0,H-130,W,H],fill=(44,58,82))
for i in range(120):
    X=random.randint(0,W);Y=random.randint(H-125,H); d.line([(X,Y),(X+random.randint(10,60),Y)],fill=random.choice([(90,100,120),(190,140,80),(60,74,100)]),width=2)
im2.filter(ImageFilter.GaussianBlur(3)).save('win.png')
c=Image.new('RGB',(250,350),(238,228,205)); d=ImageDraw.Draw(c); d.rounded_rectangle([6,6,243,343],14,outline=(120,100,80),width=2)
def herz(x,y,s,f=1):
    d.ellipse([x-s,y-s*f*.9-(s if f>0 else 0)*.1,x,y+s*.1*f] if f>0 else [x-s,y-s*.1,x,y+s*.9],fill=(176,24,28)); d.ellipse([x,y-s*.9-s*.1,x+s,y+s*.1] if f>0 else [x,y-s*.1,x+s,y+s*.9],fill=(176,24,28))
    d.polygon([(x-s*.95,y-s*.2*f),(x+s*.95,y-s*.2*f),(x,y+s*1.05*f)],fill=(176,24,28))
herz(125,175,62); herz(34,60,16); herz(216,292,16,-1)
for x,y in((34,26),(216,322)): d.line([(x-9,y+12),(x,y-12),(x+9,y+12)],fill=(176,24,28),width=5); d.line([(x-5,y+4),(x+5,y+4)],fill=(176,24,28),width=4)
c.save('karte.png')
