import subprocess,json,os,sys,concurrent.futures as c
U=sys.argv[1];P='/home/user/iphoneduo-guide/public'
out='engine/assets.json';A=json.load(open(out)) if os.path.exists(out) else {}
J=[('walls/'+f,'walls/'+f) for f in sorted(os.listdir('walls'))]+[('/guide/'+f,P+'/guide/'+f) for f in 'apple-delivery.webp apple-event-2026.jpg brand-mark.svg iphone-duo-colors.webp iphone-duo-hinge.webp iphone-duo-in-hand.webp iphone-duo-launch.webp iphone-duo-official.jpg'.split()]+[('og','og.png')]
def go(j):
    k,p=j;n='share-home.png' if k=='og' else os.path.basename(p)
    if k.startswith('walls/'): n='iphone-duo-'+n
    r=subprocess.run(['curl','-sS','--data-binary','@'+p,f'{U}?name={n}'],capture_output=True,text=True).stdout
    try: return k,json.loads(r)['url']
    except Exception: return k,'ERR '+r[:200]
with c.ThreadPoolExecutor(4) as e:
    for k,u in e.map(go,[j for j in J if j[0] not in A]):
        if u.startswith('ERR'): print(k,u)
        else: A[k]=u
json.dump(A,open(out,'w'),indent=1);print(len(A),list(A.items())[:3])
