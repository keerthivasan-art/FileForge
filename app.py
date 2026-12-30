from pathlib import Path
from zipfile import ZipFile
from io import BytesIO
from flask import Flask, request, send_file, abort
from PIL import Image

app = Flask(__name__)
app.config.update(MAX_CONTENT_LENGTH=140_000_000, TRUSTED_HOSTS=['127.0.0.1','localhost'])

@app.get('/')
def home():
    html = Path(__file__).with_name('FileForge-Phase5.html')
    if html.is_file():
        return send_file(html)
    with ZipFile(html.with_name('FileForge-Offline.zip')) as bundle:
        return send_file(BytesIO(bundle.read(html.name)), mimetype='text/html')

@app.post('/encode/<kind>')
def encode(kind):
    if kind not in ('avif','bmp','tiff') or request.mimetype != 'image/png':
        abort(400)
    try:
        with Image.open(BytesIO(request.get_data()),formats=['PNG']) as im:
            if im.width*im.height > 32000000:
                abort(413)
            output = BytesIO()
            if kind == 'bmp':
                im = im.convert('RGB')
            im.save(output, format=kind.upper(),quality=max(5,min(100,int(request.args.get('q',85)))))
    except (ValueError, OSError,Image.DecompressionBombError):
        abort(400)
    output.seek(0)
    return send_file(output,mimetype='image/'+kind,download_name='image.'+kind, as_attachment=True)

if __name__ == '__main__':
    app.run(host='127.0.0.1',port=5075,threaded=False)
