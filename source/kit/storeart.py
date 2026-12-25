import asyncio,os,re
from playwright.async_api import async_playwright
S='/home/claude/store/';svg=open('/home/claude/kit/icon.svg').read();R=S+'android/app/src/main/res/'
bare=re.sub(r'<rect width="512" height="512" fill="#2a1638"/>','',svg,count=1);assert bare!=svg
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        async def shot(path,w,h,html,clear=False):
            g=await b.new_page(viewport={'width':w,'height':h});await g.set_content('<style>body{margin:0;overflow:hidden}svg{display:block}</style>'+html);await g.screenshot(path=path,omit_background=clear);await g.close()
        size=lambda s,n:s.replace('<svg ',f'<svg width="{n}" height="{n}" ',1)
        for d,n in dict(mdpi=48,hdpi=72,xhdpi=96,xxhdpi=144,xxxhdpi=192).items():
            await shot(f'{R}mipmap-{d}/ic_launcher.png',n,n,f'<div style="border-radius:{n*.2}px;overflow:hidden;width:{n}px;height:{n}px">'+size(svg,n)+'</div>',True)
            await shot(f'{R}mipmap-{d}/ic_launcher_round.png',n,n,f'<div style="border-radius:50%;overflow:hidden;width:{n}px;height:{n}px">'+size(svg,n)+'</div>',True)
            f=n*108//48;k=int(f*.72);await shot(f'{R}mipmap-{d}/ic_launcher_foreground.png',f,f,f'<div style="padding:{(f-k)/2}px">'+size(bare,k)+'</div>',True)
            # the small sign in the status bar: one colour
            q=n//2;os.makedirs(f'{R}drawable-{d}',exist_ok=True);await shot(f'{R}drawable-{d}/ic_stat_quran.png',q,q,f'<svg width="{q}" height="{q}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2" stroke-linejoin="round"><path d="M12 6.500C10 5 7 4.500 3.500 4.500v13c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-13C17 4.500 14 5 12 6.500zM12 6.500v13"/></svg>',True)
        for r,_,fs in os.walk(R):
            for f in fs:
                if f=='splash.png':
                    from PIL import Image
                    w,h=Image.open(f'{r}/{f}').size;k=int(min(w,h)*.42);await shot(f'{r}/{f}',w,h,f'<div style="background:#2a1638;width:{w}px;height:{h}px;display:grid;place-items:center">'+size(svg,k)+'</div>')
        A=S+'ios/App/App/Assets.xcassets/';await shot(A+'AppIcon.appiconset/AppIcon-512@2x.png',1024,1024,size(svg,1024))
        for f in('splash-2732x2732-1.png','splash-2732x2732-2.png','splash-2732x2732.png'):await shot(A+'Splash.imageset/'+f,2732,2732,'<div style="background:#2a1638;width:2732px;height:2732px;display:grid;place-items:center">'+size(svg,620)+'</div>')
        os.makedirs(S+'store-texts/pictures',exist_ok=True);await shot(S+'store-texts/pictures/icon-512.png',512,512,size(svg,512))
        await b.close()
    from PIL import Image
    f=S+'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png';Image.open(f).convert('RGB').save(f)
asyncio.run(main())
