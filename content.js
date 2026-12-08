(() => {
  if (window.__stcActive) return;
  window.__stcActive = true;

  const overlay = document.createElement("div");
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:2147483647;cursor:crosshair;background:rgba(0,0,0,.25)";
  const box = document.createElement("div");
  box.style.cssText =
    "position:fixed;border:2px dashed #4da3ff;background:rgba(77,163,255,.15);display:none";
  overlay.appendChild(box);
  document.documentElement.appendChild(overlay);

  let sx = null, sy = null, rect = null;

  const finish = () => {
    overlay.remove();
    window.__stcActive = false;
    document.removeEventListener("keydown", onKey, true);
  };
  const onKey = (e) => { if (e.key === "Escape") finish(); };
  document.addEventListener("keydown", onKey, true);

  overlay.addEventListener("mousedown", (e) => {
    sx = e.clientX; sy = e.clientY;
    box.style.display = "block";
    e.preventDefault();
  });
  overlay.addEventListener("mousemove", (e) => {
    if (sx === null) return;
    const x = Math.min(sx, e.clientX), y = Math.min(sy, e.clientY);
    const w = Math.abs(e.clientX - sx), h = Math.abs(e.clientY - sy);
    rect = { x, y, w, h };
    Object.assign(box.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  });
  overlay.addEventListener("mouseup", async () => {
    const r = rect;
    finish();
    if (!r || r.w < 5 || r.h < 5) return;
    await run(r);
  });

  async function run(r) {
    // let the overlay disappear before the screenshot
    await new Promise((res) => setTimeout(res, 150));
    const shot = await chrome.runtime.sendMessage({ type: "capture" });
    toast("Reading text…");

    const img = await new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = rej;
      i.src = shot;
    });
    const scale = img.width / window.innerWidth;
    const up = 2; // upscaling helps OCR on small video text
    const canvas = document.createElement("canvas");
    canvas.width = r.w * scale * up;
    canvas.height = r.h * scale * up;
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, r.x * scale, r.y * scale, r.w * scale, r.h * scale, 0, 0, canvas.width, canvas.height);

    const res = await chrome.runtime.sendMessage({ type: "ocr", image: canvas.toDataURL("image/png") });
    if (!res || res.error) return toast("OCR failed: " + (res && res.error));
    if (!res.text) return toast("No text found");
    await copy(res.text);
    toast("Copied ✓  (" + res.text.length + " chars)");
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
  }

  function toast(msg) {
    let t = document.getElementById("__stc_toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "__stc_toast";
      t.style.cssText =
        "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);z-index:2147483647;" +
        "background:#222;color:#fff;padding:10px 16px;border-radius:8px;font:14px sans-serif";
      document.documentElement.appendChild(t);
    }
    t.textContent = msg;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.remove(), 2500);
  }
})();
