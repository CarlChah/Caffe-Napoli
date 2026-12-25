import json
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf');gs=f.getGlyphSet();cm=f.getBestCmap();cap=f['OS/2'].sCapHeight or 1409;O={}
for ch in "CAFE'VITORDNK&":
    p=DecomposingRecordingPen(gs);gs[cm[ord(ch)]].draw(p);c=[]
    for op,a in p.value:
        a=[(round(x/cap,3),round(y/cap,3)) for x,y in a if x is not None] if a else []
        if op=='moveTo':c.append(['M',*a[0]])
        elif op=='lineTo':c.append(['L',*a[0]])
        elif op=='qCurveTo':
            for i in range(len(a)-1):
                e=a[-1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2)
                c.append(['Q',*a[i],round(e[0],3),round(e[1],3)])
    O[ch]=dict(w=round(gs[cm[ord(ch)]].width/cap,3),c=c)
s=json.load(open('/tmp/script.json'))
s={k:[q for q in v if max(y for _,y in q)>.055 and min(y for _,y in q)<.31] for k,v in s.items()}
# bars: the hairline across the double t is thinner than the photo can show, so it is drawn by hand
s['caffetteria'].append([[1.605,.197],[1.80,.1975],[1.80,.2045],[1.605,.204]]);s['vittoria'].append([[.992,.1385],[1.152,.139],[1.152,.1455],[.992,.145]])
open('/home/user/w/site/lettering.js','w').write("/* the lettering of the front: raised capitals (outlines of Liberation Sans Bold, OFL) and the script on the awnings, drawn after the real sign */\nexport const CAPS="+json.dumps(O,separators=(',',':'))+";\nexport const SCRIPT="+json.dumps(s,separators=(',',':'))+";\n")
