const $ = id => document.getElementById(id);
const source = $("original");
const proof = $("proof");
const bar = document.querySelector("progress");
const views = $("views");
const labels = {
  composite: "Composite", cyan: "Cyan", magenta: "Magenta", yellow: "Yellow",
  black: "Black", cmy: "CMY", red: "Red", green: "Green", blue: "Blue", ink: "Ink"
};
let picture, worker, plates, current, fileRequest = 0;

// An original still life so the example can run without a photograph.
function orange() {
  const card = document.createElement("canvas");
  card.width = 1200;
  card.height = 900;
  const ctx = card.getContext("2d");
  ctx.fillStyle = "#e6d7b6";
  ctx.fillRect(0, 0, card.width, card.height);
  ctx.translate(542, 488);
  ctx.rotate(-0.19);
  const circle = (radius, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, 2 * Math.PI);
    ctx.fill();
  };
  function leaf(x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.fillStyle = "#164139";
    ctx.fill(new Path2D("M0 0Q110-200 380-16Q148 154 0 0"));
    ctx.fillStyle = "#476a40";
    ctx.fill(new Path2D("M0 0Q110-200 380-16Q200-69 0 0"));
    ctx.strokeStyle = "#a2ac64";
    ctx.lineWidth = 3.5;
    ctx.stroke(new Path2D("M-24 10Q176-67 350-19"));
    ctx.restore();
  }
  leaf(119, -119, -0.2, 1.17);
  leaf(54, -134, -0.58, 0.90);
  leaf(141, -95, 0.75, 0.82);
  ctx.shadowColor = "#5b301e80";
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 23;
  circle(326, "#ae3520");
  ctx.shadowColor = "transparent";
  circle(316, "#ee8121");
  circle(298, "#fff2c9");
  for (let i = 0; i < 11; i++) {
    ctx.rotate(2 * Math.PI / 11);
    const gradient = ctx.createRadialGradient(20, 0, 8, 25, 0, 260);
    gradient.addColorStop(0, "#e7611a");
    gradient.addColorStop(0.58, i % 3 ? "#b3201b" : "#cf3115");
    gradient.addColorStop(1, i % 4 ? "#f28623" : "#d85c21");
    ctx.fillStyle = gradient;
    ctx.fill(new Path2D("M26 -4Q28-10 244-71Q280-80 278-29L278 35Q279 76 245 71L32 10Q21 7 26-4"));
    ctx.strokeStyle = "#ffb75a7a";
    ctx.lineWidth = 4;
    for (let j = 0; j < 41; j++) {
      const x = 58 + (j * 43 + i * 13) % 187;
      const y = 0.42 * x * (Math.sin(j * 47 + i) * 0.5);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 15 + j % 11, y * 1.12);
      ctx.stroke();
    }
  }
  circle(20, "#ffefcd");
  return card;
}

function busy(value) {
  $("run").disabled = value;
  $("stop").hidden = bar.hidden = !value;
}

function stop() {
  worker?.terminate();
  worker = undefined;
  busy(false);
}

function invalidate() {
  if ($("run").disabled) stop();
  plates = undefined;
  views.replaceChildren();
  proof.hidden = true;
  $("empty").hidden = false;
  $("empty").textContent = "Ready for ink";
  $("plate").textContent = $("mode").value === "render" ? "Ink" : "Composite";
  $("save").disabled = true;
  $("status").textContent = "Choose Make print to apply these settings.";
}

function resize() {
  invalidate();
  const edge = +$("edge").value;
  const scale = edge ? Math.min(1, edge / Math.max(picture.width, picture.height)) : 1;
  source.width = Math.max(1, Math.round(picture.width * scale));
  source.height = Math.max(1, Math.round(picture.height * scale));
  const ctx = source.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture, 0, 0, source.width, source.height);
  $("size").textContent = source.width + " × " + source.height;
}

function show(key) {
  current = key;
  const { data, width, height } = plates[key];
  proof.width = width;
  proof.height = height;
  proof.getContext("2d", { willReadFrequently: true }).putImageData(new ImageData(data, width, height), 0, 0);
  proof.hidden = false;
  $("empty").hidden = true;
  $("plate").textContent = labels[key];
  $("save").disabled = false;
  for (const button of views.children) {
    button.setAttribute("aria-pressed", String(button.value === key));
  }
}

function failed(message) {
  stop();
  $("empty").textContent = "Print interrupted";
  $("status").textContent = message;
}

function run() {
  invalidate();
  busy(true);
  bar.removeAttribute("value");
  $("empty").textContent = "Printing…";
  $("status").textContent = "Preparing ink…";
  try {
    worker ??= new Worker(new URL("worker.js", import.meta.url), { type: "module" });
    worker.onerror = () => failed("Could not start the worker. Serve the example and all assets from one HTTP origin.");
    worker.onmessage = ({ data }) => {
      if (data.error) return failed(data.error);
      if (data.total) {
        bar.max = data.total;
        bar.value = data.done;
        $("status").textContent = "Pass " + data.done + " of " + data.total;
        return;
      }
      plates = data.layers;
      const keys = Object.keys(plates);
      if (keys.length > 1) for (const key of keys) {
        const button = document.createElement("button");
        button.value = key;
        button.textContent = labels[key];
        button.onclick = () => show(key);
        views.append(button);
      }
      show(keys[0]);
      $("status").textContent = keys.length === 1 ? "Print ready." : "Choose a plate to inspect it or save a PNG.";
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

$("file").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  const id = ++fileRequest;
  event.target.value = "";
  const url = URL.createObjectURL(file);
  try {
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) throw new Error();
    const img = new Image();
    img.src = url;
    await img.decode();
    if (id !== fileRequest) return;
    picture = img;
    resize();
    run();
  } catch {
    if (id === fileRequest) $("status").textContent = "Select a readable PNG, JPEG or WebP image.";
  } finally {
    URL.revokeObjectURL(url);
  }
};
$("reset").onclick = () => {
  fileRequest++;
  picture = orange();
  resize();
  run();
};
$("save").onclick = () => {
  const link = document.createElement("a");
  link.download = "promille-" + current + ".png";
  proof.toBlob(blob => {
    if (!blob) {
      $("status").textContent = "This image is too large to save. Try a shorter edge.";
      return;
    }
    link.href = URL.createObjectURL(blob);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }, "image/png");
};
$("stop").onclick = () => {
  stop();
  invalidate();
  $("status").textContent = "Cancelled.";
};
const form = document.querySelector("form");
form.oninput = ({ target }) => {
  $("share").value = $("mix").value + "%";
  $("mix-label").hidden = $("mode").value === "render";
  $("hatch-label").hidden = !$("mix-label").hidden;
  if (target === $("edge")) resize();
  else invalidate();
};
form.onsubmit = event => { event.preventDefault(); run(); };
$("reset").click();
