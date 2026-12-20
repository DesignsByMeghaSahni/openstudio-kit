const $ = (id) => document.getElementById(id);
const presets = {
  Architecture: [
    "Quiet spaces. Lasting form.",
    "Square metres",
    120,
    "Residence",
    "Landscape",
    "Cultural space",
  ],
  Design: [
    "Identity in motion.",
    "Design days",
    450,
    "Identity",
    "Packaging",
    "Poster",
  ],
  Photography: [
    "Light, held still.",
    "Shoot hours",
    180,
    "Interiors",
    "Landscape",
    "Editorial",
  ],
  Freelance: [
    "Digital by hand.",
    "Hours",
    85,
    "Website",
    "Illustration",
    "Interface",
  ],
  Agency: [
    "Ideas with reach.",
    "Campaigns",
    3200,
    "Strategy",
    "Art direction",
    "Launch",
  ],
};
let config, initial;
const stringify = () => JSON.stringify(config, null, 2);
function validate(c) {
  const str = (x) => typeof x === "string" && x.length <= 2000;
  const asset = (x) => str(x) && /^[\w-]+\.(svg|png|webp|jpe?g)$/i.test(x);
  if (
    !c ||
    Object.keys(c).some(
      (k) =>
        ![
          "name",
          "title",
          "field",
          "bio",
          "unit",
          "email",
          "whatsapp",
          "currency",
          "theme",
          "dark",
          "rate",
          "before",
          "after",
          "projects",
        ].includes(k),
    ) ||
    ![
      "name",
      "title",
      "field",
      "bio",
      "unit",
      "email",
      "whatsapp",
      "currency",
      "theme",
    ].every((k) => str(c[k])) ||
    !["Clay", "Forest", "Ink"].includes(c.theme) ||
    typeof c.dark !== "boolean" ||
    !/^[A-Z]{3}$/.test(c.currency) ||
    !Number.isFinite(c.rate) ||
    c.rate < 0 ||
    c.rate > 1e9 ||
    (c.email && !/^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/i.test(c.email)) ||
    (c.whatsapp && !/^[1-9]\d{6,14}$/.test(c.whatsapp)) ||
    !asset(c.before) ||
    !asset(c.after) ||
    !Array.isArray(c.projects) ||
    !c.projects.length ||
    c.projects.length > 100 ||
    !c.projects.every(
      (p) =>
        p &&
        Object.keys(p).length === 3 &&
        str(p.name) &&
        str(p.type) &&
        asset(p.image),
    )
  )
    throw Error(
      "Remove unknown fields and check configuration values, contact details and image filenames.",
    );
  return c;
}
function estimate() {
  $("total").textContent = $("qty").validity.valid
    ? new Intl.NumberFormat("en", {
        style: "currency",
        currency: config.currency,
      }).format(config.rate * $("qty").value * $("scope").value)
    : "Enter 1–100,000";
}
function render(c, source) {
  config = validate(c);
  document.body.className = c.theme + (c.dark ? " dark" : "");
  document.title = c.name + " — " + c.field;
  document.querySelector("meta[name=description]").content = c.bio;
  for (const [id, key] of Object.entries({
    brand: "name",
    headline: "title",
    bio: "bio",
    field: "field",
    unit: "unit",
  }))
    $(id).textContent = c[key];
  $("mode").textContent = c.dark ? "Light mode" : "Dark mode";
  $("hero").src = c.projects[0].image;
  $("before").src = c.before;
  $("after").src = c.after;
  $("grid").replaceChildren(
    ...c.projects.map((p) => {
      const item = document.createElement("article"),
        img = new Image(),
        title = document.createElement("h3");
      img.src = p.image;
      img.alt = p.name;
      title.textContent = p.name;
      item.className = "project-card";
      const frame = document.createElement("div"),
        meta = document.createElement("div");
      frame.className = "project-image";
      frame.append(img);
      meta.className = "card-meta";
      meta.textContent = p.type;
      item.append(frame, meta, title);
      return item;
    }),
  );
  $("wa").hidden = !c.whatsapp;
  $("notice").textContent = c.email
    ? ""
    : "Demo • Set an email in Customize to enable email drafts.";
  estimate();
  for (const id of ["name", "title", "theme", "industry", "json"])
    if (id !== source)
      $(id).value =
        id === "json" ? stringify() : id === "industry" ? c.field : c[id];
  $("error").textContent = "";
}
$("scope").onchange = $("qty").oninput = estimate;
$("contact").onsubmit = (e) => {
  e.preventDefault();
  const body = encodeURIComponent(
    $("reply").value + "\n" + $("brief").value + "\n" + $("total").textContent,
  );
  if (e.submitter === $("wa") && config.whatsapp)
    location.href = "https://wa.me/" + config.whatsapp + "?text=" + body;
  else if (config.email)
    location.href =
      "mailto:" + config.email + "?subject=Project%20brief&body=" + body;
  else
    $("notice").textContent =
      "Email disabled. Add your address in Customize first.";
};
$("mode").onclick = () => render({ ...config, dark: !config.dark });
const panel = document.querySelector("dialog");
$("edit").onclick = () => panel.showModal();
$("close").onclick = () => panel.close();
for (const id of ["name", "title", "theme"])
  $(id).oninput = () => render({ ...config, [id]: $(id).value }, id);
for (const key of Object.keys(presets)) $("industry").add(new Option(key, key));
$("industry").onchange = (e) => {
  const field = e.target.value,
    [title, unit, rate, ...types] = presets[field];
  render({
    ...initial,
    field,
    title,
    unit,
    rate,
    bio:
      field === "Architecture"
        ? initial.bio
        : "Independent " +
          field.toLowerCase() +
          " practice working across " +
          types.join(", ").toLowerCase() +
          ".",
    projects: initial.projects.map((p, i) => ({
      ...p,
      type: types[i] || p.type,
    })),
  });
};
async function attempt(fn) {
  try {
    await fn();
  } catch (e) {
    $("error").textContent = e.message;
  }
}
$("json").oninput = (e) =>
  attempt(() => render(JSON.parse(e.target.value), "json"));
$("file").onchange = (e) =>
  attempt(async () => {
    const f = e.target.files[0];
    if (f.size > 500000) throw Error("Maximum 500 KB");
    render(JSON.parse(await f.text()));
  });
function download(name, data) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(data);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
$("save").onclick = () =>
  attempt(() => {
    validate(JSON.parse($("json").value));
    download("config.json", new Blob([stringify()]));
  });
async function read(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error("Cannot load " + path);
  return r;
}
$("zip").onclick = () =>
  attempt(async () => {
    const c = validate(JSON.parse($("json").value));
    const files = { "config.json": new TextEncoder().encode(stringify()) };
    for (const path of new Set([
      "index.html",
      "style.css",
      "planner.js",
      "components.css",
      "home-budget.css",
      "app.js",
      "home-comparison.js",
      "home-comparison.css",
      "LICENSE",
      "Apache-2.0.txt",
      c.before,
      c.after,
      ...c.projects.map((p) => p.image),
    ])) {
      const response = await read(path);
      if (path === "index.html") {
        const doc = new DOMParser().parseFromString(
          await response.text(),
          "text/html",
        );
        doc.title = c.name + " — " + c.field;
        doc.querySelector("meta[name=description]").content = c.bio;
        doc.querySelector("#edit").hidden = true;
        files[path] = new TextEncoder().encode(
          "<!doctype html>" + doc.documentElement.outerHTML,
        );
      } else files[path] = new Uint8Array(await response.arrayBuffer());
    }
    download("website.zip", archive(files));
  });
// Store uncompressed entries with ZIP little-endian headers and CRC32.
function archive(files) {
  const word = (x) => [x & 255, (x >>> 8) & 255],
    long = (x) => [...word(x), ...word(x >>> 16)];
  const local = [],
    central = [];
  let offset = 0;
  for (const [name, data] of Object.entries(files)) {
    let crc = -1;
    for (const b of data) {
      crc ^= b;
      for (let i = 0; i < 8; i++)
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    const n = [...new TextEncoder().encode(name)],
      size = long(data.length);
    const fields = [
      20,
      0,
      0,
      0,
      0,
      0,
      0,
      0,
      33,
      0,
      ...long(~crc),
      ...size,
      ...size,
      ...word(n.length),
      0,
      0,
    ];
    const header = new Uint8Array([80, 75, 3, 4, ...fields, ...n]);
    central.push(
      80,
      75,
      1,
      2,
      20,
      0,
      ...fields,
      ...Array(10).fill(0),
      ...long(offset),
      ...n,
    );
    local.push(header, data);
    offset += header.length + data.length;
  }
  const count = word(local.length / 2);
  return new Blob(
    [
      ...local,
      new Uint8Array([
        ...central,
        80,
        75,
        5,
        6,
        0,
        0,
        0,
        0,
        ...count,
        ...count,
        ...long(central.length),
        ...long(offset),
        0,
        0,
      ]),
    ],
    { type: "application/zip" },
  );
}
read("config.json")
  .then((r) => r.json())
  .then((c) => render((initial = c)))
  .catch((e) => ($("headline").textContent = e.message));
