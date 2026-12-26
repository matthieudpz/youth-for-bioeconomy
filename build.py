from pathlib import Path as P
import re,base64,shutil,json,sys
out=P('docs')
(out/'media').mkdir(parents=True,exist_ok=True)
s=P('template.html').read_text()
translations=re.findall(r'\[\[(.*?)\|\|(.*?)\]\]',s)
assert len(translations)>20
alt=['Groupe de l’édition 2026 devant le bâtiment C1 du campus de Saclay','Participants outside building C1 at the 2026 edition in Saclay']
def make(lang,bundle=False):
 idx=int(lang=='en')
 it=iter(range(len(translations)))
 h=re.sub(r'\[\[(.*?)\|\|(.*?)\]\]',lambda m:'<span data-t="'+str(next(it))+'">'+m.group(1+idx)+'</span>',s)
 assert '[[' not in h
 h=h.replace('lang="fr" translate','lang="'+lang+'" translate').replace(alt[0],alt[idx])
 if idx:h=h.replace('Aperçu interactif du hackathon · AgroParisTech','Interactive preview · AgroParisTech')
 js=P('main.js').read_text()
 if not bundle:
  langlink='<a id="language" href="'+['en.html','index.html'][idx]+'" hreflang="'+['en','fr'][idx]+'" lang="'+['en','fr'][idx]+'" aria-label="'+['English','Français'][idx]+'">'+['EN','FR'][idx]+'</a>'
  h=re.sub(r'<button id="language".*?</button>',langlink,h)
 else:
  labels=json.dumps(translations,ensure_ascii=False)
  script="""
const strings="""+labels+""";
const alt="""+json.dumps(alt,ensure_ascii=False)+""";
change.onclick=()=>{
 const n=Number(!en());
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=strings[el.dataset.t][n]);
 doc.lang=['fr','en'][n];
 change.textContent=['EN','FR'][n];change.lang=['en','fr'][n];change.setAttribute('aria-label',['English','Français'][n]);
 get('figure img').alt=alt[n];
};
"""
  js=js.replace('/*language*/',script)
 h=h.replace('/*styles*/',P('style.css').read_text()).replace('/*fonts*/',P('media/fonts.css').read_text()).replace('/*lenis*/',P('media/lenis.min.js').read_text()).replace('/*app*/',js)
 for asset,mime in [('ble-mobile.mp4','video/mp4'),('ble-mobile.jpg','image/jpeg'),('ble-1080.mp4','video/mp4'),('ble-1080.webm','video/webm'),('ble-1080.jpg','image/jpeg'),('edition2026.jpg','image/jpeg'),('bya-240.png','image/png'),('agroparistech.png','image/png')]:
  p=P('media')/asset
  if bundle:h=h.replace(p.as_posix(),'data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode())
  else:shutil.copyfile(p,out/p)
 return h
for lang,name in [('fr','index.html'),('en','en.html')]:
 (out/name).write_text(make(lang))
(out/'CNAME').write_text('youthforbioeconomy.eu\n')
(out/'.nojekyll').write_text('')
if '--standalone' in sys.argv:P('Youth-for-Bioeconomy-V9.html').write_text(make('fr',True))

