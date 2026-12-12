/* Country roles summarize the cited region profiles in data/regions.csv. */
(function () {
  "use strict";
  const places = [
    { key: "tw", shortRole: "晶圓代工", name: "台灣", region: "台灣", role: "晶片設計與晶圓代工",
      detail: "聯發科設計系統單晶片，台積電承接受託製造。OECD 的 2025 年廠址調查顯示，台灣的先進邏輯晶圓產能居首。", pin: [773,149], label: [865,164] },
    { key: "us", shortRole: "晶片設計", name: "美國", region: "美國", role: "晶片設計與邏輯製造",
      detail: "NVIDIA 設計晶片，FY2025 報告列出台積電與三星提供晶圓製造，美光、SK 海力士與三星供應記憶體。美國亞利桑那州另有晶圓廠，可依廠址追蹤境內產能。", pin: [246,101], label: [219,140] },
    { key: "kr", shortRole: "記憶體", name: "南韓", region: "南韓", role: "記憶體、顯示面板與電子零件",
      detail: "三星電子、SK 海力士在南韓製造記憶體。DRAM 提供運算時的短期資料存取，NAND 則用於斷電後仍能保存資料的儲存裝置。", pin: [773,109], label: [801,62] },
    { key: "jp", shortRole: "快閃記憶體", name: "日本", region: "日本", role: "半導體設備、材料與影像感測",
      detail: "鎧俠在四日市製造 NAND 快閃記憶體。日本也有成熟邏輯與功率半導體製造；熊本的 JASM 一廠於 2024 年底進入量產。", pin: [797,108], label: [877,109] },
    { key: "cn", shortRole: "成熟製程", name: "中國", region: "中國", role: "成熟製程、顯示面板與電腦品牌",
      detail: "中芯國際提供晶圓代工服務。按晶圓廠所在地，OECD 調查把中國列為成熟邏輯、類比、功率與離散元件產能的主要所在地。", pin: [715,110], label: [682,72] },
    { key: "nl", shortRole: "微影設備", name: "荷蘭", region: "歐洲", role: "微影設備",
      detail: "ASML 供應晶圓製造使用的微影設備，包括極紫外光（EUV）系統。追蹤這個環節時可查設備出貨、認列銷售與客戶資本支出。", pin: [486,63], label: [425,39] },
    { key: "de", shortRole: "功率元件", name: "德國", region: "歐洲", role: "功率半導體",
      detail: "英飛凌在德勒斯登設有 300 毫米功率半導體產線，產品環節與荷蘭的設備供應商不同。", pin: [497,66], label: [558,54] },
    { key: "sg", shortRole: "NAND 製造", name: "新加坡", region: "東南亞與印度", role: "NAND 晶圓製造",
      detail: "美光已在新加坡營運 NAND 晶圓製造基地，並於 2026 年在既有園區動土擴建。擴建工程與已量產的產線分開記錄。", pin: [742,225], label: [819,254] },
    { key: "my", shortRole: "封裝測試", name: "馬來西亞", region: "東南亞與印度", role: "封裝與測試",
      detail: "馬來西亞已有封裝測試業者。其國家半導體戰略把既有業者的升級與先進封裝能力列為政策重點。", pin: [737,216], label: [661,231] },
    { key: "in", shortRole: "晶圓廠投資", name: "印度", region: "東南亞與印度", role: "晶圓廠與封測投資",
      detail: "印度於 2024 年核定 Tata 的 Dholera 晶圓廠計畫，以及 Assam 的封裝測試計畫。這裡標示的產業角色包含已核定的投資計畫。", pin: [669,153], label: [624,180] }
  ];

  const atlas = document.getElementById("industry-atlas");
  const svg = document.getElementById("industry-map");
  const choices = document.getElementById("atlas-choices");
  const geometry = window.RegionMapGeometry;
  const esc = Site.esc;
  if (!atlas || !geometry) return;

  const areas = places.filter(p => geometry.countries[p.key]).map(p =>
    '<path class="atlas-country" data-place="' + p.key + '" d="' + geometry.countries[p.key] + '"/>'
  ).join("");
  const markers = places.map(p => {
    const [x,y] = p.pin, [lx,ly] = p.label;
    const label = p.name + " · " + p.shortRole;
    const width = [...label].reduce((w, char) => w + (char.charCodeAt(0) > 255 ? 13 : 7), 14);
    return '<g class="atlas-marker" role="button" tabindex="0" data-place="' + p.key +
      '" aria-label="' + esc(p.name + '，' + p.role) + '" aria-controls="atlas-selected" aria-pressed="false">' +
      '<title>' + esc(p.name + ' · ' + p.role) + '</title>' +
      '<path class="atlas-leader" d="M'+x+','+y+'L'+lx+','+ly+'"/>' +
      '<circle class="atlas-target" cx="'+x+'" cy="'+y+'" r="7"/>' +
      '<g class="atlas-label"><rect x="'+(lx-width/2)+'" y="'+(ly-11)+'" width="'+width+'" height="22" rx="4"/>' +
      '<text x="'+lx+'" y="'+(ly+4.5)+'" text-anchor="middle">' + esc(label) + '</text></g></g>';
  }).join("");
  svg.insertAdjacentHTML("beforeend", '<path class="atlas-land" d="' + geometry.land + '"/>' + areas + markers);
  choices.innerHTML = places.map(p => '<button type="button" data-place="' + p.key +
    '" aria-pressed="false" aria-controls="atlas-selected"><b>' + esc(p.name) + '</b><span>' + esc(p.role) + '</span></button>').join("");

  // These are company profiles related to each map example, including local manufacturing sites.
  const featured = {
    tw: ["tsmc", "mediatek", "foxconn"], us: ["nvidia", "globalfoundries", "amkor"],
    jp: ["sony", "tel", "shinetsu", "advantest"], kr: ["samsung", "sk-hynix", "lg-display", "samsung-em"],
    cn: ["smic", "boe", "tcl", "lenovo"], nl: ["asml"], de: ["globalfoundries"],
    sg: ["globalfoundries"], my: ["intel"], in: ["tata-electronics"]
  };
  let selectedCountry = "tw";
  let profiles = new Map();
  function showProfiles() {
    const list = document.getElementById("atlas-companies");
    const matches = featured[selectedCountry].map(id => profiles.get(id)).filter(Boolean);
    list.innerHTML = matches.map(company => '<li>' + Site.companyLink(company) + '</li>').join("");
    list.hidden = matches.length === 0;
  }
  function select(key) {
    const p = places.find(place => place.key === key);
    if (!p) return;
    atlas.querySelectorAll("[data-place]").forEach(el => {
      const selected = el.dataset.place === key;
      el.classList.toggle("is-selected", selected);
      if (el.hasAttribute("aria-pressed")) el.setAttribute("aria-pressed", String(selected));
    });
    document.getElementById("atlas-name").textContent = p.name;
    document.getElementById("atlas-role").textContent = p.role;
    document.getElementById("atlas-detail").textContent = p.detail;
    selectedCountry = key;
    showProfiles();
    const link = document.getElementById("atlas-link");
    link.href = "#r-" + p.region;
    link.textContent = "查看" + p.region + "的企業、政策與來源 →";
  }
  atlas.addEventListener("click", event => {
    const control = event.target.closest("[data-place]");
    if (control) select(control.dataset.place);
  });
  svg.addEventListener("keydown", event => {
    const marker = event.target.closest(".atlas-marker");
    if (marker && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      select(marker.dataset.place);
    }
  });
  select("tw");
  if (Site.loadAll) {
    Site.loadAll(["companies"]).then(data => {
      profiles = new Map(data.companies.map(company => [company.id, company]));
      showProfiles();
    }).catch(() => {}); // Country summaries and regional details remain available.
  }
})();
