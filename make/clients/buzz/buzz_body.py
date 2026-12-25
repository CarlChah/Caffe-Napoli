# makes buzz_body.jpg and buzz_body_n.jpg: his hands and bare arms, as brown as his face. usage: skin.py texdir outdir [head.jpg]
import sys
from PIL import Image,ImageFilter,ImageDraw
import random
T,O=sys.argv[1:3];S=2048
def avg(im,b):return im.crop(b).resize((1,1),Image.BOX).getpixel((0,0))
def tone(im,src,dst):return Image.merge('RGB',[c.point([min(255,round(255*(i/255)**1.0*d/s)) for i in range(256)]) for c,s,d in zip(im.split(),src,dst)])
want=(154,100,69)
c=Image.open(T+'/customer_body.jpg').convert('RGB');d=Image.open(T+'/dad_body.jpg').convert('RGB').resize((S,S),Image.LANCZOS)
out=Image.new('RGB',(S,S),want)
for m in(0,1):
    fl=(lambda i:i.transpose(Image.FLIP_LEFT_RIGHT)) if m else (lambda i:i)
    C,D=fl(c),fl(d);W=520
    hands=tone(D.crop((0,1735,W,2048)),avg(D,(200,1800,330,1880)),want);fine=tone(C.crop((0,1735,W,2048)),avg(C,(200,1800,330,1880)),want)
    j=Image.new('L',(W,313),255);g=ImageDraw.Draw(j);g.rectangle((0,0,W,70),fill=0)
    for y in range(70,130):g.line((0,y,W,y),fill=int(255*(y-70)/60))
    hands.paste(fine,(0,0),j)
    arm=D.crop((60,1560,440,1690));arm=tone(arm,avg(arm,(0,0)+arm.size),want).resize((W,900),Image.BICUBIC)
    side=Image.new('RGB',(W,S),want);side.paste(arm,(0,890));
    k=Image.new('L',(W,313),255);g=ImageDraw.Draw(k)
    for y in range(40):g.line((0,y,W,y),fill=int(255*y/40))
    side.paste(hands,(0,1735),k)
    # fine dark hairs along the forearm
    random.seed(4);h=Image.new('L',(W,S),0);q=ImageDraw.Draw(h)
    for i in range(1900):
        x,y=random.random()*W,1330+random.random()*380;l=10+random.random()*22;q.line((x,y,x+random.uniform(-7,7),y+l),fill=random.randint(10,34))
    side.paste((52,36,28),(0,0),h.filter(ImageFilter.GaussianBlur(.7)))
    box=fl(Image.new('RGB',(1,1)))
    out.paste(fl(side),(S-W if m else 0,0))
# plain skin for the collarbones
pl=d.crop((90,1575,420,1680));pl=tone(pl,avg(pl,(0,0)+pl.size),(148,95,66)).resize((900,900),Image.BICUBIC);out.paste(pl,(574,0))
# the nape lies in the shade of the head: darker where the skin under the collar passes behind the neck
from PIL import ImageChops
g=Image.new('L',(S,1),255)
for x in range(574,1474):
    e=min(abs(x/S-.31),abs(x/S-.65));e=0 if x/S<.31 or x/S>.65 else e;t=min(1,e/.075);g.putpixel((x,0),int(255*(.86+.14*t*t*(3-2*t))))
out=ImageChops.multiply(out,Image.merge('RGB',[g.resize((S,S))]*3))
out.save(O+'/buzz_body.jpg',quality=88)
n=Image.open(T+'/customer_body_n.jpg').convert('RGB');s=n.width/2048;f=Image.new('RGB',n.size,(128,128,255))
k=Image.new('L',n.size,0);g=ImageDraw.Draw(k)
for a,b in((0,500),(1548,2048)):g.rectangle((a*s,1775*s,b*s,2048*s),fill=255)
f.paste(n,(0,0),k.filter(ImageFilter.GaussianBlur(10*s)));f.save(O+'/buzz_body_n.jpg',quality=88);print(n.size)
