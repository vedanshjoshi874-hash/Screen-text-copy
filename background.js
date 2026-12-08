// Click the icon (or press Alt+Shift+C) -> start selection on the current tab
chrome.action.onClicked.addListener(async (tab) => {
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ["content.js"] });
});

async function ensureOffscreen() {
  const existing = await chrome.runtime.getContexts({ contextTypes: ["OFFSCREEN_DOCUMENT"] });
  if (existing.length) return;
  await chrome.offscreen.createDocument({
    url: "offscreen.html",
    reasons: ["WORKERS"],
    justification: "Run OCR in a web worker"
  });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "capture") {
    chrome.tabs.captureVisibleTab(sender.tab.windowId, { format: "png" }).then(sendResponse);
    return true;
  }
  if (msg.type === "ocr") {
    ensureOffscreen()
      .then(() => chrome.runtime.sendMessage({ target: "offscreen", image: msg.image }))
      .then(sendResponse);
    return true;
  }
});
