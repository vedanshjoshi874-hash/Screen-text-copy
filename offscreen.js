let worker;

async function getWorker() {
  if (!worker) {
    worker = await Tesseract.createWorker("eng", 1, {
      workerPath: chrome.runtime.getURL("tesseract/worker.min.js"),
      corePath: chrome.runtime.getURL("tesseract/"),
      langPath: chrome.runtime.getURL("tesseract/lang/"),
      workerBlobURL: false
      // If you use an uncompressed eng.traineddata, add: gzip: false
    });
  }
  return worker;
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.target !== "offscreen") return;
  (async () => {
    try {
      const w = await getWorker();
      const { data } = await w.recognize(msg.image);
      sendResponse({ text: data.text.trim() });
    } catch (e) {
      sendResponse({ error: String(e) });
    }
  })();
  return true;
});
