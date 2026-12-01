// FRAMEFINDER - Catalogue, budget finder and lens compatibility
const DATA_URLS = {
  cameras: "https://www.camerascore.com/data/cameras.json",
  lenses: "https://www.camerascore.com/data/lenses.json"
};
const PAGE_SIZE = 12;
let cameras = [];
let lenses = [];
let currentKind = "cameras";
let currentPage = 1;

// Approximate INR guide prices. Update these as you research local market prices.
// These are estimates, not live listings or guaranteed current prices.
const PRICE_ESTIMATES_INR = {
  "canon|eos 1500d": 22000,
  "canon|eos 200d": 30000,
  "canon|eos 200d ii": 35000,
  "canon|eos 250d": 42000,
  "canon|eos 5d mark iii": 45000,
  "canon|eos 80d": 45000,
  "canon|eos r10": 75000,
  "canon|eos r50": 65000,
  "nikon|d3500": 22000,
  "nikon|d5600": 30000,
  "nikon|d7500": 45000,
  "nikon|z50": 55000,
  "nikon|z fc": 65000,
  "sony|a6000": 30000,
  "sony|a6100": 45000,
  "sony|a6400": 55000,
  "sony|a7 ii": 55000,
  "sony|a7 iii": 90000,
  "fujifilm|x-t30": 55000,
  "fujifilm|x-s10": 70000,
  "fujifilm|x-t3": 65000,
  "panasonic|lumix g7": 30000,
  "panasonic|lumix g85": 40000,
  "olympus|om-d e-m10 mark iii": 30000,
  "pentax|k-70": 40000,
  "canon|ae-1": 18000,
  "nikon|f3": 25000,
  "pentax|k1000": 18000,
  "olympus|om-1": 20000,
  "minolta|x-700": 15000,
  "hasselblad|500c/m": 150000,
  "leica|m6": 250000,
  "mamiya|rb67": 65000
};


// Additional DSLR starter records (models and launch years are reference data).
// Price estimates are rough INR guide values and should be checked against local listings.
const dslrCameras = [
  // Canon DSLR bodies
  {name:"EOS 3000D",brand:"Canon",mount:"Canon EF/EF-S",year:2018,era:"digital",priceINR:18000,type:"DSLR"},
  {name:"EOS 1500D",brand:"Canon",mount:"Canon EF/EF-S",year:2018,era:"digital",priceINR:22000,type:"DSLR"},
  {name:"EOS 200D",brand:"Canon",mount:"Canon EF/EF-S",year:2017,era:"digital",priceINR:30000,type:"DSLR"},
  {name:"EOS 200D II",brand:"Canon",mount:"Canon EF/EF-S",year:2019,era:"digital",priceINR:35000,type:"DSLR"},
  {name:"EOS 250D",brand:"Canon",mount:"Canon EF/EF-S",year:2019,era:"digital",priceINR:42000,type:"DSLR"},
  {name:"EOS 800D",brand:"Canon",mount:"Canon EF/EF-S",year:2017,era:"digital",priceINR:35000,type:"DSLR"},
  {name:"EOS 850D",brand:"Canon",mount:"Canon EF/EF-S",year:2020,era:"digital",priceINR:48000,type:"DSLR"},
  {name:"EOS 80D",brand:"Canon",mount:"Canon EF/EF-S",year:2016,era:"digital",priceINR:45000,type:"DSLR"},
  {name:"EOS 90D",brand:"Canon",mount:"Canon EF/EF-S",year:2019,era:"digital",priceINR:85000,type:"DSLR"},
  {name:"EOS 7D Mark II",brand:"Canon",mount:"Canon EF/EF-S",year:2014,era:"digital",priceINR:55000,type:"DSLR"},
  {name:"EOS 5D Mark III",brand:"Canon",mount:"Canon EF",year:2012,era:"digital",priceINR:45000,type:"DSLR"},
  {name:"EOS 6D Mark II",brand:"Canon",mount:"Canon EF",year:2017,era:"digital",priceINR:75000,type:"DSLR"},

  // Nikon DSLR bodies
  {name:"D3100",brand:"Nikon",mount:"Nikon F (DX)",year:2010,era:"digital",priceINR:14000,type:"DSLR"},
  {name:"D3200",brand:"Nikon",mount:"Nikon F (DX)",year:2012,era:"digital",priceINR:16000,type:"DSLR"},
  {name:"D3300",brand:"Nikon",mount:"Nikon F (DX)",year:2014,era:"digital",priceINR:18000,type:"DSLR"},
  {name:"D3400",brand:"Nikon",mount:"Nikon F (DX)",year:2016,era:"digital",priceINR:22000,type:"DSLR"},
  {name:"D3500",brand:"Nikon",mount:"Nikon F (DX)",year:2018,era:"digital",priceINR:25000,type:"DSLR"},
  {name:"D5300",brand:"Nikon",mount:"Nikon F (DX)",year:2013,era:"digital",priceINR:22000,type:"DSLR"},
  {name:"D5500",brand:"Nikon",mount:"Nikon F (DX)",year:2015,era:"digital",priceINR:25000,type:"DSLR"},
  {name:"D5600",brand:"Nikon",mount:"Nikon F (DX)",year:2016,era:"digital",priceINR:30000,type:"DSLR"},
  {name:"D7100",brand:"Nikon",mount:"Nikon F (DX)",year:2013,era:"digital",priceINR:28000,type:"DSLR"},
  {name:"D7200",brand:"Nikon",mount:"Nikon F (DX)",year:2015,era:"digital",priceINR:35000,type:"DSLR"},
  {name:"D7500",brand:"Nikon",mount:"Nikon F (DX)",year:2017,era:"digital",priceINR:48000,type:"DSLR"},
  {name:"D750",brand:"Nikon",mount:"Nikon F (FX)",year:2014,era:"digital",priceINR:55000,type:"DSLR"},
  {name:"D850",brand:"Nikon",mount:"Nikon F (FX)",year:2017,era:"digital",priceINR:140000,type:"DSLR"},

  // Other DSLR systems
  {name:"K-70",brand:"Pentax",mount:"Pentax K",year:2016,era:"digital",priceINR:40000,type:"DSLR"},
  {name:"K-3 III",brand:"Pentax",mount:"Pentax K",year:2021,era:"digital",priceINR:130000,type:"DSLR"},
  {name:"A77 II",brand:"Sony",mount:"Sony A",year:2014,era:"digital",priceINR:45000,type:"DSLR-style SLT"},
  {name:"A99 II",brand:"Sony",mount:"Sony A",year:2016,era:"digital",priceINR:110000,type:"DSLR-style SLT"}
];

const nikonFLenses = [
  {name:"AF-S DX 18-55mm f/3.5-5.6G VR II",brand:"Nikon",mount:"Nikon F (DX)",era:"digital",description:"Common DX kit zoom; autofocus compatibility varies by camera body."},
  {name:"AF-P DX 18-55mm f/3.5-5.6G VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital",description:"Compact DX kit zoom; check AF-P support on older bodies."},
  {name:"AF-S DX 18-105mm f/3.5-5.6G ED VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 18-140mm f/3.5-5.6G ED VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 16-80mm f/2.8-4E ED VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 35mm f/1.8G",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 40mm f/2.8G Micro",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 10-20mm f/4.5-5.6G VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 55-200mm f/4-5.6G ED VR II",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S DX 55-300mm f/4.5-5.6G ED VR",brand:"Nikon",mount:"Nikon F (DX)",era:"digital"},
  {name:"AF-S 50mm f/1.8G",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 50mm f/1.4G",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 85mm f/1.8G",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 70-300mm f/4.5-5.6G VR",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 24-120mm f/4G ED VR",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 24-70mm f/2.8E ED VR",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 14-24mm f/2.8G ED",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF-S 70-200mm f/2.8E FL ED VR",brand:"Nikon",mount:"Nikon F",era:"digital"},
  {name:"AF 50mm f/1.8D",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AF 35mm f/2D",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AF 28-105mm f/3.5-4.5D",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AI-S 50mm f/1.8",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AI-S 105mm f/2.5",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AI-S 28mm f/2.8",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"AI-S 180mm f/2.8 ED",brand:"Nikon",mount:"Nikon F",era:"film"}
];

const vintageCameras = [
  {name:"AE-1",brand:"Canon",mount:"Canon FD",year:1976,era:"film"},
  {name:"F-1",brand:"Canon",mount:"Canon FD",year:1971,era:"film"},
  {name:"F3",brand:"Nikon",mount:"Nikon F",year:1980,era:"film"},
  {name:"FM2",brand:"Nikon",mount:"Nikon F",year:1982,era:"film"},
  {name:"K1000",brand:"Pentax",mount:"Pentax K",year:1976,era:"film"},
  {name:"OM-1",brand:"Olympus",mount:"Olympus OM",year:1972,era:"film"},
  {name:"X-700",brand:"Minolta",mount:"Minolta SR",year:1981,era:"film"},
  {name:"500C/M",brand:"Hasselblad",mount:"Hasselblad V",year:1970,era:"film"},
  {name:"M6",brand:"Leica",mount:"Leica M",year:1984,era:"film"},
  {name:"RB67",brand:"Mamiya",mount:"Mamiya RB",year:1970,era:"film"},
  {name:"Rolleiflex 2.8F",brand:"Rollei",mount:"Fixed Lens",year:1958,era:"film"},
  {name:"Spotmatic",brand:"Pentax",mount:"M42",year:1964,era:"film"},
  {name:"A-1",brand:"Canon",mount:"Canon FD",year:1978,era:"film"},
  {name:"F4",brand:"Nikon",mount:"Nikon F",year:1988,era:"film"},
  {name:"Mamiya 645",brand:"Mamiya",mount:"Mamiya 645",year:1975,era:"film"}
];
const vintageLenses = [
  {name:"FD 50mm f/1.8",brand:"Canon",mount:"Canon FD",era:"film"},
  {name:"FD 50mm f/1.4",brand:"Canon",mount:"Canon FD",era:"film"},
  {name:"Nikkor 50mm f/1.8 AI",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"Nikkor 105mm f/2.5",brand:"Nikon",mount:"Nikon F",era:"film"},
  {name:"SMC Pentax 50mm f/1.7",brand:"Pentax",mount:"Pentax K",era:"film"},
  {name:"Zuiko 50mm f/1.8",brand:"Olympus",mount:"Olympus OM",era:"film"},
  {name:"Summicron-M 50mm",brand:"Leica",mount:"Leica M",era:"film"},
  {name:"Planar 80mm f/2.8",brand:"Carl Zeiss",mount:"Hasselblad V",era:"film"},
  {name:"Sekor 90mm f/3.8",brand:"Mamiya",mount:"Mamiya RB",era:"film"},
  {name:"Rokkor 50mm f/1.7",brand:"Minolta",mount:"Minolta SR",era:"film"}
];

function first(item, keys) {
  for (const key of keys) if (item?.[key] !== undefined && item[key] !== null && item[key] !== "") return item[key];
  return "";
}
function text(value) { return value == null ? "" : String(value).trim(); }
function extract(data, keys) {
  if (Array.isArray(data)) return data;
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
}
function normalize(item, kind) {
  const name = text(first(item, ["name","model","title","camera","lens"]));
  if (!name) return null;
  const year = first(item, ["year","release_year","releaseYear"]);
  const record = {
    name, brand: text(first(item, ["brand","manufacturer","maker"])) || "Unknown",
    mount: text(first(item, ["mount","lens_mount","lensMount"])) || "Unknown",
    year: year || "", era: text(item.era) || (Number(year) && Number(year) < 2000 ? "film" : "digital"),
    description: text(first(item, ["description","summary"])) || (kind === "cameras" ? "Camera body record." : "Lens record.")
  };
  if (kind === "lenses") {
    record.focalLength = text(first(item, ["focal_length","focalLength"]));
    record.aperture = text(first(item, ["aperture","max_aperture","maxAperture"]));
  }
  const explicitPrice = first(item, ["price_inr","priceINR","estimated_price_inr","estimatedPriceINR"]);
  record.priceINR = Number(explicitPrice) > 0 ? Number(explicitPrice) : getEstimatedPrice(record);
  return record;
}
function getEstimatedPrice(camera) {
  const key = `${camera.brand.toLowerCase()}|${camera.name.toLowerCase()}`;
  return PRICE_ESTIMATES_INR[key] || null;
}
function unique(items) {
  const seen = new Set();
  return items.filter(item => {
    const key = `${item.brand}|${item.name}|${item.mount}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
}
function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
}

async function loadCatalogue() {
  const status = document.getElementById("status");
  status.textContent = "Loading camera and lens research...";
  let onlineCameras = [], onlineLenses = [], cameraLoaded = false, lensLoaded = false;
  try {
    const response = await fetch(DATA_URLS.cameras);
    if (!response.ok) throw new Error("Camera dataset request failed");
    onlineCameras = extract(await response.json(), ["cameras","items","results"]).map(x => normalize(x,"cameras")).filter(Boolean);
    cameraLoaded = onlineCameras.length > 0;
  } catch (error) { console.warn("Camera dataset unavailable:", error); }
  try {
    const response = await fetch(DATA_URLS.lenses);
    if (!response.ok) throw new Error("Lens dataset request failed");
    onlineLenses = extract(await response.json(), ["lenses","items","results"]).map(x => normalize(x,"lenses")).filter(Boolean);
    lensLoaded = onlineLenses.length > 0;
  } catch (error) { console.warn("Lens dataset unavailable:", error); }

  cameras = unique([...onlineCameras, ...dslrCameras.map(x => normalize(x,"cameras")), ...vintageCameras.map(x => normalize(x,"cameras"))]);
  lenses = unique([...onlineLenses, ...nikonFLenses.map(x => normalize(x,"lenses")), ...vintageLenses.map(x => normalize(x,"lenses"))]);
  status.textContent = cameraLoaded || lensLoaded
    ? "Online research loaded where available, plus historical starter records."
    : "Offline mode: showing historical starter records. Online data could not be reached.";
  updateStats();
  populateFilters();
  renderCatalogue();
  renderBudgetResults();
}
function updateStats() {
  document.getElementById("camera-count").textContent = cameras.length;
  document.getElementById("lens-count").textContent = lenses.length;
  document.getElementById("brand-count").textContent = new Set([...cameras,...lenses].map(x=>x.brand).filter(x=>x!=="Unknown")).size;
}
function fillSelect(id, values, label) {
  const el = document.getElementById(id), previous = el.value;
  el.innerHTML = "";
  const all = document.createElement("option"); all.value = "all"; all.textContent = label; el.appendChild(all);
  [...new Set(values.filter(x=>x && x!=="Unknown"))].sort().forEach(value => {
    const option = document.createElement("option"); option.value=value; option.textContent=value; el.appendChild(option);
  });
  if ([...el.options].some(o=>o.value===previous)) el.value=previous;
}
function populateFilters() {
  const all = [...cameras,...lenses];
  const brands = all.map(x=>x.brand), mounts = all.map(x=>x.mount);
  fillSelect("brand",brands,"All brands");
  fillSelect("mount",mounts,"All mounts");
  fillSelect("camera-mount",mounts,"Any mount");
  fillSelect("budget-mount",cameras.map(x=>x.mount),"Any mount");
}
function mountsCompatible(lensMount, cameraMount) {
  if (lensMount === cameraMount) return true;
  // Nikon F is the same physical mount across DX and FX bodies;
  // lens coverage and autofocus support can still vary by model.
  if (lensMount.startsWith("Nikon F") && cameraMount.startsWith("Nikon F")) return true;
  return false;
}

function getFilteredItems() {
  const source = currentKind==="cameras" ? cameras : lenses;
  const search = document.getElementById("search").value.toLowerCase().trim();
  const brand = document.getElementById("brand").value;
  const mount = document.getElementById("mount").value;
  const era = document.getElementById("era").value;
  const compatibility = document.getElementById("camera-mount").value;
  return source.filter(item => {
    const haystack = [item.name,item.brand,item.mount,item.description,item.year].join(" ").toLowerCase();
    return haystack.includes(search) && (brand==="all" || item.brand===brand) &&
      (mount==="all" || item.mount===mount) && (era==="all" || item.era===era) &&
      (currentKind!=="lenses" || compatibility==="all" || mountsCompatible(item.mount, compatibility));
  });
}
function makeCard(item, kind) {
  const card = document.createElement("article"); card.className="item";
  const title = document.createElement("h3"); title.textContent=item.name; card.appendChild(title);
  const brand = document.createElement("p"); brand.textContent=item.brand; card.appendChild(brand);
  const tags = document.createElement("div"); tags.className="item-details";
  [item.mount, item.era==="film"?"Film / vintage":"Digital / modern"].forEach(value=>{
    const tag=document.createElement("span"); tag.className="pill"; tag.textContent=value; tags.appendChild(tag);
  });
  card.appendChild(tags);
  if (kind==="cameras") {
    const price=document.createElement("p"); price.className="price";
    price.textContent=item.priceINR ? `Estimated guide price: ${formatINR(item.priceINR)}` : "Price not listed";
    card.appendChild(price);
  }
  if (item.year) { const year=document.createElement("p"); year.textContent=`Release year: ${item.year}`; card.appendChild(year); }
  if (item.focalLength || item.aperture) { const specs=document.createElement("p"); specs.textContent=[item.focalLength,item.aperture].filter(Boolean).join(" · "); card.appendChild(specs); }
  const desc=document.createElement("p"); desc.className="muted"; desc.textContent=item.description; card.appendChild(desc);
  return card;
}
function renderCatalogue() {
  const results=document.getElementById("results"); results.replaceChildren();
  const filtered=getFilteredItems(), pages=Math.max(1,Math.ceil(filtered.length/PAGE_SIZE));
  currentPage=Math.min(currentPage,pages);
  const visible=filtered.slice((currentPage-1)*PAGE_SIZE,currentPage*PAGE_SIZE);
  document.getElementById("results-title").textContent=currentKind==="cameras"?"Cameras":"Lenses";
  document.getElementById("result-count").textContent=`${filtered.length} results`;
  if (!visible.length) { const p=document.createElement("p"); p.className="muted"; p.textContent="No results found. Try changing your filters."; results.appendChild(p); }
  else visible.forEach(item=>results.appendChild(makeCard(item,currentKind)));
  document.getElementById("page-number").textContent=`Page ${currentPage} of ${pages}`;
  document.getElementById("previous").disabled=currentPage<=1;
  document.getElementById("next").disabled=currentPage>=pages;
}
function renderBudgetResults() {
  const output=document.getElementById("budget-results");
  const message=document.getElementById("budget-message");
  output.replaceChildren();
  const budget=Number(document.getElementById("budget").value);
  const mount=document.getElementById("budget-mount").value;
  if (!budget || budget<=0) { message.textContent="Enter a budget to see cameras with a known estimated price."; return; }
  const matches=cameras.filter(camera=>camera.priceINR && camera.priceINR<=budget && (mount==="all" || camera.mount===mount))
    .sort((a,b)=>a.priceINR-b.priceINR);
  const unknown=cameras.filter(camera=>!camera.priceINR && (mount==="all" || camera.mount===mount)).length;
  message.textContent=matches.length
    ? `${matches.length} camera record(s) have an estimated price within ${formatINR(budget)}.${unknown ? ` ${unknown} more camera(s) have no price listed, so they are not included.` : ""}`
    : `No cameras with a known estimated price were found within ${formatINR(budget)}.${unknown ? ` ${unknown} camera(s) have no price listed and cannot be checked against your budget.` : ""}`;
  matches.forEach(camera=>output.appendChild(makeCard(camera,"cameras")));
}
document.querySelectorAll(".tab").forEach(button=>button.addEventListener("click",()=>{
  document.querySelectorAll(".tab").forEach(tab=>tab.classList.remove("active"));
  button.classList.add("active"); currentKind=button.dataset.kind; currentPage=1; renderCatalogue();
}));
["search","brand","mount","era","camera-mount"].forEach(id=>{
  const el=document.getElementById(id);
  el.addEventListener("input",()=>{currentPage=1;renderCatalogue();});
  el.addEventListener("change",()=>{currentPage=1;renderCatalogue();});
});
document.getElementById("previous").addEventListener("click",()=>{if(currentPage>1){currentPage--;renderCatalogue();}});
document.getElementById("next").addEventListener("click",()=>{if(currentPage<Math.ceil(getFilteredItems().length/PAGE_SIZE)){currentPage++;renderCatalogue();}});
document.getElementById("find-budget").addEventListener("click",renderBudgetResults);
document.getElementById("budget").addEventListener("keydown",event=>{if(event.key==="Enter")renderBudgetResults();});
document.getElementById("budget-mount").addEventListener("change",renderBudgetResults);
document.getElementById("reload").addEventListener("click",loadCatalogue);
loadCatalogue();
