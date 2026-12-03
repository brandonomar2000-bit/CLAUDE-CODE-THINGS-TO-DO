import re,pathlib
src=pathlib.Path(__file__).parent/'src'
css=(src/'style.css').read_text(); js="(()=>{'use strict';\n"+(src/'data.js').read_text()+(src/'app.js').read_text()+(src/'bg.js').read_text()+(src/'extra.js').read_text()+(src/'extra2.js').read_text()+"})();"
parts=re.split(r'^@@page (.+)$',(src/'body.html').read_text(),flags=re.M)
pages=''
for i in range(1,len(parts),2):
    pid,title,cls=(parts[i].split('|')+[''])[:3]
    pages+='<section class="slot %s" data-w="%s" data-id="%s" data-title="%s"><div class="page"><div class="sizer"><article class="sheet"><div class="wrap">%s</div></article></div></div></section>\n'%(cls,cls,pid,title,parts[i+1].strip())
html=(src/'shell.html').read_text().replace('/*CSS*/',css).replace('<!--PAGES-->',pages).replace('/*JS*/',js)
out=pathlib.Path(__file__).parent/'dist'/'index.html'; out.write_text(html); print(len(html),'bytes,',len(parts)//2,'pliegos')
