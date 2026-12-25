import asyncio,os
from playwright.async_api import async_playwright
O='/home/claude/out3/web/icons';os.makedirs(O,exist_ok=True);svg=open('/home/claude/kit/icon.svg').read()
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for n in(180,192,512):
            g=await b.new_page(viewport={'width':n,'height':n});await g.set_content(f'<style>body{{margin:0}}svg{{display:block;width:{n}px;height:{n}px}}</style>'+svg);await g.screenshot(path=f'{O}/{n}.png')
        await b.close()
asyncio.run(main())
