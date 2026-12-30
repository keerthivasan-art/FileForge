# FileForge — Printroom

**Day 05 of 30 · Keerthivasan A**

FileForge is an offline image and PDF toolkit with English and Tamil OCR. Resize a photo for an application, combine documents, or extract printed text without uploading files to a service.

## Quick start

**[Download FileForge for offline use](https://github.com/keerthivasan-art/FileForge/raw/refs/heads/main/FileForge-Offline.zip)** and extract the ZIP. No installation is needed for the browser tools.

Open FileForge-Phase5.html in Chrome or Edge to work offline. Choose up to 20 JPG, PNG or WebP files (20 MiB each). Animated files are flattened. Only use still images.

Choose a preset before adding custom adjustments. Set Max KB for JPG or WebP (1 KB = 1,000 bytes). FileForge reduces quality first, then dimensions when needed. Resize mode keeps the specified width and reports an error if the target cannot be met. Clear the limit for PNG. Download each result separately. After changing settings, process again to update previous results.

College upload settings are examples. Check the required pixel dimensions, size and framing. Photos and signatures use a center crop. Use Compare to check for clipped edges. For a full signature choose Original crop. Watermarks are applied after rotation and cropping. JPG and BMP use white for transparency.

## Optional Python tools

For the full source, download the [project ZIP](https://github.com/keerthivasan-art/FileForge/archive/refs/heads/main.zip). Extract FileForge-Offline.zip into the same folder as app.py before running the smoke test. The Python server can also serve the app directly from the bundled ZIP.
On Windows install Python 3.12 with the py launcher, extract the ZIP and double-click Start.cmd. Internet is needed for initial package installation. Open http://127.0.0.1:5075 if the browser opens before the server starts. Stop with Ctrl+C.

Alternatively run python -m pip install -r requirements.txt and python app.py in this folder. Use the numeric loopback URL above. Choose Convert without a size limit for extra AVIF, TIFF or BMP output. These formats send processed pixels to the local Python server. TIFF and BMP have no interactive comparison. AVIF preview depends on browser support. Keep this server local.

## Phase 3 • PDF tools
Open FileForge-Phase5.html in current Chrome or Edge. Choose PDF tools in the top bar. Add unlocked PDFs and still JPG, PNG or WebP images. Use the arrows to move each page, rotate it clockwise or remove it. Page numbers follow the updated layout. Leave the selection blank to export all pages or type a list such as 3, 1-2. Choose combined PDF, individual PDF files in a ZIP, or a ZIP of PNG or JPG images. Image tools returns to the editor. Keep the tab open to retain your work.

Files stay in this browser. Limit 100 pages, 60 MB of total input and 24 megapixels per input photo. Photo pages use JPEG at 150 DPI with white backgrounds. For raster exports, reduce DPI if a page exceeds 16 megapixels. Use ordinary static PDFs. Interactive forms, signatures, annotations and specialized fonts may change or be lost. Review exports before submitting. Use trusted documents.

### Rebuild the standalone HTML
The HTML in FileForge-Offline.zip is ready to use. To change the PDF interface, edit panel, style and pdf.js. Run npm ci --ignore-scripts then python build.py. The original image editor is in base.html. Bundled dependencies include PDF.js, pdf-lib and fflate with licenses in the HTML.

## Phase 4
- Open FileForge-Phase5.html in current Chrome or Edge. No server is needed for batch tools or PDFs.
- Add images and enter an optional batch name. Convert, then choose Download ZIP. The ZIP includes successful outputs only, numbered by position. The combined size limit for ZIP is 180 MB.
- My tools lets you star shortcuts, save image settings and clear recent conversion history. Select a preset name to apply it. Applying presets resets watermark text. The latest 30 conversion summaries, favorite tools and preset names/settings are stored in browser storage when available. Use the same browser and file location to keep them. File contents and filenames are excluded from history.
- In PDF tools, select Compress PDF for scans. The app compares a JPEG-based copy against the assembled PDF, which may differ in size from the input. It keeps the smaller version. Flattened pages lose searchable text, links, forms and accessibility tags. Avoid using compression on signed or interactive documents. Preserve originals.
- Edit workspace.js for the Phase 4 workspace controls. Use the same build instructions as Phase 3.

## Phase 5 • Smart tools

Open Smart tools at the top of Printroom. Choose a tool and a file, or use the original image selected in the filmstrip. This workspace processes one file at a time. Use JPG, PNG or WebP up to 20 MB and 20 megapixels. Download results before switching tools or closing the workspace.

- Document scanner cleans existing photos. Rotate, trim evenly around the edges and adjust contrast. Save the prepared scan as a JPEG or one-page PDF. There is no automatic perspective correction.
- Extract text uses local Tesseract.js with embedded English and Tamil models. Choose one or both languages. Review the editable text and download a UTF-8 TXT file. Use PDF tools to turn scanned PDF pages into images first.
- Remove background removes colors similar to the sampled point across the whole image. Click the background to sample it. Use plain backgrounds and check for missing foreground details.
- Transparent signature turns dark ink on light paper into a dark PNG signature with a transparent background. This creates an image only.
- Passport photo supports a 35 by 45 mm crop and a two-inch square crop. Use Save as PDF and print at actual size for the intended dimensions. Verify photo requirements with the issuing authority.
- College submission fits a JPEG to your chosen pixel dimensions and maximum decimal KB. Example templates are editable. Check the image for legibility at the final size.
- Résumé PDF optimizer accepts unsigned, unlocked PDFs up to 25 MB. It compresses eligible streams and repacks PDF objects. This preserves text without intentionally rasterizing pages. It does not rewrite résumé content. Already compact files may have no savings. Check text, formatting and links before use.

All seven tools run in the browser. The OCR worker and language models are included, so the HTML is larger than the previous edition. Smart tool results are cleared on closing. The conversion history retains summaries only.

The HTML is generated by build.py from the files in this archive. Run npm ci --ignore-scripts and python build.py to rebuild. The OCR code is in smart.js and its dialog is in smart.html. For the optional smoke test install Playwright with npm install --no-save playwright, then npx playwright install chromium and node smarttest.cjs. Test samples are created inside an OS temporary directory. The test writes example outputs for manual inspection. Tamil sample rendering requires a Tamil font.
