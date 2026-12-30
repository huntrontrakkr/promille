const $ = id => document.getElementById(id);
const source = $("original");
const proof = $("proof");
const bar = document.querySelector("progress");
const views = $("views");
const labels = {
  source: "Source", composite: "Composite", cyan: "Cyan", magenta: "Magenta", yellow: "Yellow",
  black: "Black", cmy: "CMY", red: "Red", green: "Green", blue: "Blue", ink: "Ink"
};
const sample = new Image();
sample.alt = "fireworks over Sydney Harbour Bridge and the Opera House";
sample.src = new URL("sydney-2008.jpg", import.meta.url).href;
const sampleKeys = ["composite", "cyan", "magenta", "yellow", "black", "cmy"];
const previews = new Map();
let picture, worker, plates, current, fileRequest = 0, loading = false;
let previewFile, viewRequest = 0;

// These are the filter's own 480 px exports. Only request the visible plate.
// Keep the original PNG, including its photo credit, for the Save button.
function preview(key) {
  if (!previews.has(key)) {
    const url = new URL("sydney-" + key + ".png", import.meta.url);
    const file = fetch(url).then(async response => {
      if (!response.ok) throw new Error();
      const blob = await response.blob();
      const image = new Image();
      image.src = URL.createObjectURL(blob);
      try {
        await image.decode();
        if (image.naturalWidth !== 480 || image.naturalHeight !== 298) throw new Error();
        return { image, blob };
      } finally {
        URL.revokeObjectURL(image.src);
      }
    }).catch(() => {
      previews.delete(key);
      return null;
    });
    previews.set(key, file);
  }
  return previews.get(key);
}

function busy(value) {
  $("run").disabled = value || loading || !picture;
  proof.setAttribute("aria-busy", String(value));
  $("stop").hidden = bar.hidden = !value;
}

function stop() {
  if (worker) {
    worker.onmessage = worker.onerror = null;
    worker.terminate();
  }
  worker = undefined;
  busy(false);
}

function invalidate() {
  if ($("run").disabled) stop();
  ++viewRequest;
  previewFile = undefined;
  $("prepared").hidden = true;
  plates = undefined;
  views.replaceChildren();
  proof.hidden = true;
  $("open-print").hidden = true;
  $("empty").hidden = false;
  $("empty").textContent = "Ready for ink";
  $("plate").textContent = $("mode").value === "render" ? "Ink" : "Composite";
  $("save").disabled = true;
  $("status").textContent = "Choose Make print to apply these settings.";
}

function resize() {
  if (!picture || loading) return;
  invalidate();
  const edge = +$("edge").value;
  const { naturalWidth: width, naturalHeight: height } = picture;
  const scale = edge ? Math.min(1, edge / Math.max(width, height)) : 1;
  source.width = Math.max(1, Math.round(width * scale));
  source.height = Math.max(1, Math.round(height * scale));
  document.documentElement.style.setProperty("--photo-ratio", Math.max(0.91, Math.min(1.8, width / height)));
  const ctx = source.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture, 0, 0, source.width, source.height);
  $("size").textContent = source.width + " × " + source.height;
  $("open-source").hidden = false;
}

function offer(keys) {
  if (keys.length > 1) for (const key of keys) {
    const button = document.createElement("button");
    button.value = key;
    button.type = "button";
    button.setAttribute("aria-controls", "proof");
    button.textContent = labels[key];
    button.onclick = () => show(key);
    views.append(button);
  }
  show(keys[0]);
}

async function show(key) {
  const id = ++viewRequest;
  const ctx = proof.getContext("2d", { willReadFrequently: true });
  if (plates) {
    const { data, width, height } = plates[key];
    proof.width = width;
    proof.height = height;
    ctx.putImageData(new ImageData(data, width, height), 0, 0);
    $("status").textContent = key === "ink" ? "Print ready." : "Choose a plate to inspect it or save a PNG.";
  } else {
    $("save").disabled = true;
    $("status").textContent = "Opening " + labels[key] + "…";
    $("empty").textContent = "Opening print…";
    const file = await preview(key);
    // The visitor might already be on another plate, photo or live print.
    if (id !== viewRequest) return;
    if (!file) {
      $("empty").textContent = "Preview unavailable";
      $("save").disabled = !previewFile;
      $("status").textContent = "Could not load that plate. Try again or choose Make print.";
      return;
    }
    previewFile = file.blob;
    proof.width = file.image.naturalWidth;
    proof.height = file.image.naturalHeight;
    ctx.drawImage(file.image, 0, 0);
    $("status").textContent = "Prepared with this filter. Choose Make print to run it again.";
  }
  current = key;
  proof.hidden = false;
  $("open-print").hidden = false;
  $("open-print").setAttribute("aria-label", "Enlarge " + labels[key] + " print");
  proof.setAttribute("aria-label", labels[key] + " print of " + picture.alt);
  $("empty").hidden = true;
  $("plate").textContent = labels[key];
  $("save").disabled = false;
  for (const button of views.children) {
    button.setAttribute("aria-pressed", String(button.value === key));
  }
  if (detail.open && choices.childElementCount === 1) detailButtons();
  return true;
}

// Compare plates on the same screen. The print uses the exact pixels shown
// in the main view. The source can use the full photo for a closer look.
const detail = $("detail");
const choices = $("detail-views");
const large = $("detail-image");
let selected, detailRequest = 0;

function detailButtons() {
  const keys = proof.hidden ? [] : plates ? Object.keys(plates) : sampleKeys;
  choices.replaceChildren();
  for (const key of ["source", ...keys]) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = labels[key];
    button.value = key;
    button.setAttribute("aria-controls", "detail-image");
    button.setAttribute("aria-pressed", String(key === selected));
    button.onclick = () => compare(key);
    choices.append(button);
  }
}

async function compare(key) {
  const id = ++detailRequest;
  const original = key === "source";
  const note = $("detail-note");
  if (!original) {
    note.textContent = "Opening " + labels[key] + "…";
    const ready = await show(key);
    if (!detail.open || id !== detailRequest) return;
    if (!ready) {
      note.textContent = "That plate could not load. Try again.";
      return;
    }
  }
  note.textContent = "";
  selected = key;
  $("detail-name").textContent = labels[key];
  const image = original ? picture : proof;
  const width = original ? image.naturalWidth : image.width;
  const height = original ? image.naturalHeight : image.height;
  // Bound the extra canvas even for a camera original.
  const ratio = Math.min(1, 1920 / Math.max(width, height));
  large.width = Math.max(1, Math.round(width * ratio));
  large.height = Math.max(1, Math.round(height * ratio));
  large.getContext("2d").drawImage(image, 0, 0, large.width, large.height);
  large.setAttribute("aria-label", labels[key] + " view of " + picture.alt);
  for (const button of choices.children) button.setAttribute("aria-pressed", String(button.value === key));
}

function openDetail(which) {
  if (!picture || detail.open || loading) return;
  const key = which === "print" && !proof.hidden ? current : "source";
  detailButtons();
  detail.showModal();
  compare(key);
  // One entry per visit, never per plate. Back closes the enlargement.
  if (!history.state?.inkView) {
    try { history.pushState({ inkView: which }, ""); } catch { /* Embedded previews may disable history. */ }
  }
}

function closeDetail() {
  detail.close();
  if (history.state?.inkView) history.back();
}

$("open-source").onclick = () => openDetail("source");
$("open-print").onclick = () => openDetail("print");
$("close-detail").onclick = closeDetail;
detail.oncancel = event => { event.preventDefault(); closeDetail(); };
detail.onclose = () => {
  if (!detail.open) {
    ++detailRequest;
    large.width = large.height = 1;
  }
};
detail.onclick = event => {
  if (event.target !== detail) return;
  const box = detail.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) closeDetail();
};
detail.onkeydown = event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const buttons = [...choices.children];
  const index = buttons.findIndex(button => button.value === selected);
  const button = buttons[(index + (event.key === "ArrowLeft" ? -1 : 1) + buttons.length) % buttons.length];
  button.focus();
  button.click();
};
window.addEventListener("popstate", event => {
  if (event.state?.inkView) openDetail(event.state.inkView);
  else if (detail.open) detail.close();
});

function failed(message) {
  stop();
  $("empty").textContent = "Print interrupted";
  $("status").textContent = message;
}

function run() {
  if (!picture || loading) return;
  invalidate();
  busy(true);
  bar.removeAttribute("value");
  $("empty").textContent = "Printing…";
  $("status").textContent = "Preparing ink…";
  try {
    worker ??= new Worker(new URL("worker.js", import.meta.url), { type: "module" });
    worker.onerror = () => failed("The print could not start. Check the connection and try a smaller print.");
    worker.onmessage = ({ data }) => {
      if (data.error) return failed(data.error);
      if (data.total) {
        bar.max = data.total;
        bar.value = data.done;
        $("status").textContent = "Pass " + data.done + " of " + data.total;
        return;
      }
      plates = data.layers;
      offer(Object.keys(plates));
      busy(false);
    };
    const image = source.getContext("2d").getImageData(0, 0, source.width, source.height);
    const method = $("mode").value;
    const controls = method === "render"
      ? { mask: "luminance", background: "paper", strokes: $("hatch").value }
      : { inkMix: +$("mix").value / 100 };
    worker.postMessage({
      hand: $("hand").value, method, source: image,
      options: { ...controls, ink: $("ink").value, paper: $("paper").value }
    }, [image.data.buffer]);
  } catch (error) {
    failed(error.message);
  }
}

async function selectPhoto(img) {
  const id = ++fileRequest;
  if (img === sample) preview("composite");
  if (!$("stop").hidden) stop();
  loading = true;
  busy(false);
  $("status").textContent = "Opening photograph…";
  try {
    await img.decode();
    if (!img.naturalWidth || !img.naturalHeight) throw new Error();
  } catch {
    if (id !== fileRequest) return;
    loading = false;
    busy(false);
    $("status").textContent = img === sample
      ? "The sample is unavailable. Choose a photo to continue."
      : "Select a readable PNG, JPEG or WebP image.";
    if (proof.hidden) $("empty").textContent = picture ? "Ready for ink" : "Choose a photo";
    return;
  }
  if (id !== fileRequest) return;
  loading = false;
  picture = img;
  $("credit").hidden = img !== sample;
  source.setAttribute("aria-label", img.alt);
  busy(false);
  if (img === sample) {
    form.reset();
    updateControls();
    resize();
    $("prepared").hidden = false;
    offer(sampleKeys);
  } else {
    $("edge").value = "240";
    resize();
    run();
  }
}

$("file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    $("status").textContent = "Choose a JPEG, PNG or WebP photograph.";
    return;
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.alt = "your photograph";
    img.src = url;
    await selectPhoto(img);
  } finally {
    URL.revokeObjectURL(url);
  }
};
$("reset").onclick = () => selectPhoto(sample);

// A PNG iTXt chunk stores an uncompressed UTF-8 note. Its CRC covers
// the four-byte type and the payload, including the five separator bytes.
function textChunk(keyword, text) {
  const raw = new TextEncoder().encode("iTXt" + keyword + "\0\0\0\0\0" + text);
  const chunk = new Uint8Array(raw.length + 8);
  const view = new DataView(chunk.buffer);
  view.setUint32(0, raw.length - 4);
  chunk.set(raw, 4);
  let crc = 0xffffffff;
  for (const byte of raw) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  view.setUint32(raw.length + 4, crc ^ 0xffffffff);
  return chunk;
}

function sydneyCredit() {
  const title = $("photo-title").textContent;
  const author = $("photographer").textContent;
  const origin = $("photo-title").href;
  const licence = $("photo-licence").href;
  const via = $("photo-source").href;
  const mode = $("mode").value;
  const method = mode === "render" ? ($("hatch").value === "hatch" ? "single ink with hatching" : "single ink")
    : mode.slice(6) + " separation";
  const size = proof.width === sample.naturalWidth ? "Rendered at" : "Resized to";
  const treatment = size + " " + proof.width + " × " + proof.height + " pixels. Promille Ink " + method + ", " + labels[current] + ".";
  const note = title + " by " + author + ", 31 December 2008. " + origin +
    " via " + via + " under CC BY 2.0 " + licence + " · " + treatment;
  return [
    textChunk("Title", title), textChunk("Author", author), textChunk("Source", origin),
    textChunk("Copyright", author + " · CC BY 2.0 · " + licence), textChunk("Description", note)
  ];
}

$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "promille-" + current + ".png";
  const save = png => {
    link.href = URL.createObjectURL(png);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  };
  if (previewFile) return save(previewFile);
  // Capture the source and treatment now. The user may switch pictures
  // before the browser finishes encoding this particular print.
  const credit = picture === sample ? sydneyCredit() : null;
  proof.toBlob(blob => {
    if (!blob) {
      $("status").textContent = "This image is too large to save. Try a shorter edge.";
      return;
    }
    // Insert the credit after the 8-byte PNG signature and 25-byte IHDR.
    // Personal photos take the browser's unmodified canvas export path.
    const png = credit ? new Blob([blob.slice(0, 33), ...credit, blob.slice(33)], { type: "image/png" }) : blob;
    save(png);
  }, "image/png");
};
$("stop").onclick = () => {
  stop();
  invalidate();
  $("status").textContent = "Cancelled.";
};
const form = document.querySelector("form");
function updateControls() {
  $("share").value = $("mix").value + "%";
  $("mix-label").hidden = $("mode").value === "render";
  $("hatch-label").hidden = !$("mix-label").hidden;
}
form.oninput = ({ target }) => {
  updateControls();
  if (loading || !picture) return;
  if (target === $("edge")) resize();
  else invalidate();
};
form.onsubmit = event => { event.preventDefault(); run(); };
selectPhoto(sample);
