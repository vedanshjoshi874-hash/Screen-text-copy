# Screen Text Copier

## 1. Add the OCR files (one time)
Chrome extensions can't load remote code, so Tesseract.js must be bundled locally:

    npm install tesseract.js@5 tesseract.js-core@5 @tesseract.js-data/eng

Copy into this folder:
- node_modules/tesseract.js/dist/tesseract.min.js   -> tesseract/tesseract.min.js
- node_modules/tesseract.js/dist/worker.min.js      -> tesseract/worker.min.js
- node_modules/tesseract.js-core/tesseract-core*    -> tesseract/   (all .js and .wasm files)
- node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz -> tesseract/lang/

## 2. Load it
chrome://extensions -> turn on Developer mode -> Load unpacked -> pick this folder.

## 3. Use it
Pause the video, click the extension icon (or Alt+Shift+C), drag a box over the text.
The text is copied to your clipboard.
