from PIL import Image,ImageOps
import json,sys,os
O='/mnt/project-files/iphoneduo/wallpapers/originals/'
OUT='/root/work/walls/';os.makedirs(OUT,exist_ok=True)
# vertical position of the inner crop (0 top, 1 bottom), left offset of the outer crop as share of width
C=json.load(open('/root/work/crops.json'))
only=sys.argv[1:]
for n,(vy,ox) in C.items():
    if only and n not in only: continue
    im=Image.open(O+n+'.jpg');icc=im.info.get('icc_profile');im=im.convert('RGB');W,H=im.size
    h=round(W*1878/2670);y=round((H-h)*vy)
    kw=dict(icc_profile=icc) if icc else {}
    inner=im.crop((0,y,W,y+h))
    a=inner.resize((2670,1878),Image.LANCZOS)
    w=round(h*1398/2034);x=round(ox*W)
    b=inner.crop((x,0,x+w,h)).resize((1398,2034),Image.LANCZOS)
    a.save(OUT+n+'-inner.jpg',quality=93,subsampling=0,optimize=True,progressive=True,**kw)
    b.save(OUT+n+'-outer.jpg',quality=93,subsampling=0,optimize=True,progressive=True,**kw)
    a.resize((1335,939),Image.LANCZOS).save(OUT+n+'-thumb.webp',quality=82,method=6,**kw)
    a.resize((180,127),Image.LANCZOS).save(OUT+n+'-swatch.webp',quality=80,method=6,**kw)
    b.resize((699,1017),Image.LANCZOS).save(OUT+n+'-outer-preview.webp',quality=82,method=6,**kw)
