from pathlib import Path
from base64 import b64encode
def read(p):return Path(p).read_text()
def encoded(p):return b64encode(Path('node_modules/'+p).read_bytes()).decode()
s=read('base.html').replace('</style>',read('style')+'</style>').replace('<div class=toolsX>','<div class=toolsX><button id=pdfSwitch>PDF tools</button>').replace('<dialog',read('panel')+'<dialog')
code=read('workspace.js')+'\n'+read('pdf.js').replace('PDFMODULE',encoded('pdfjs-dist/build/pdf.min.mjs')).replace('WORKERMODULE',encoded('pdfjs-dist/build/pdf.worker.min.mjs'))
for p in ['pdf-lib/dist/pdf-lib.min.js','fflate/umd/index.js']:
 s=s.replace('</html>', '<script>'+read('node_modules/'+p).replace('</script','<\\/script')+'\n</script></html>')
licenses='\n'.join(read('node_modules/'+p) for p in ['pdf-lib/LICENSE.md','fflate/LICENSE','pdfjs-dist/LICENSE'])
s=s.replace('</html>', '<script>'+code+'</script></html>')+'<!--'+licenses+'-->'
Path('FileForge-Phase5.html').write_text(s)
s=s.replace('<button id=workspace>', '<button id=smartOpen>Smart tools</button><button id=workspace>').replace('<dialog id=lab>', '<dialog id=lab>')
smart=read('smart.js')
for label,p in [('ENGLISH_DATA','@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz'),('TAMIL_DATA','@tesseract.js-data/tam/4.0.0_best_int/tam.traineddata.gz'),('ENGINE_DATA','tesseract.js-core/tesseract-core-lstm.wasm.js'),('WORKER_DATA','tesseract.js/dist/worker.min.js')]:
 smart=smart.replace(label,encoded(p))
s=s.replace('</html>',read('smart.html')+'<script>'+read('node_modules/tesseract.js/dist/tesseract.min.js')+'\n</script><script>'+smart+'</script></html>')
s+='<!-- Tesseract.js, Tesseract.js-core and English/Tamil tessdata. Apache 2.0\n'+read('node_modules/tesseract.js/LICENSE.md')+'-->'
Path('FileForge-Phase5.html').write_text(s)
