/* 全站共用程式：網站名稱、導覽列、頁尾、讀取 data/ 資料夾的 CSV */
(function () {
  "use strict";

  /* ===== 網站設定：改名、改導覽只要改這裡 ===== */
  var SITE = {
    name: "全球科技硬體產業鏈知識庫",
    tagline: "從晶片、零組件到組裝與品牌，看懂全球分工與台灣的位置",
    author: "陳潔緹",
    repo: "https://github.com/xax89/taiwan-tech-supply-chain"
  };
  var NAV = [
    { href: "index.html", label: "首頁" },
    { href: "value-chain.html", label: "價值鏈" },
    { href: "market.html", label: "市場" },
    { href: "regions.html", label: "國家與區域" },
    { href: "events.html", label: "政策與事件" },
    { href: "companies.html", label: "公司" },
    { href: "trends.html", label: "趨勢與觀察" }
  ];
  var UTIL = [
    { href: "glossary.html", label: "名詞表" },
    { href: "notes.html", label: "閱讀筆記" },
    { href: "sources.html", label: "來源與更新" }
  ];
  var SEP = /[；;]/;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var logoManifest = {};
  var logoRequest;
  function loadLogoManifest() {
    if (!logoRequest) {
      // The downloadable offline edition embeds the same manifest.
      if (window.CompanyLogoManifest) {
        logoManifest = window.CompanyLogoManifest;
        logoRequest = Promise.resolve();
      } else {
        logoRequest = fetch("assets/company-logos/manifest.json", {cache: "no-cache"}).then(function(response) {
          if (!response.ok) throw new Error("Logo manifest unavailable");
          return response.json();
        }).then(function(data) { logoManifest = data; }).catch(function() { /* Company names remain visible. */ });
      }
    }
    return logoRequest;
  }

  function logoURL(company) {
    var entry = logoManifest[company.id];
    if (!entry || entry.file !== company.id + ".png") return "";
    return "assets/company-logos/" + encodeURIComponent(entry.file);
  }

  // The visible company name labels each icon. Use its first two characters if the image is unavailable.
  function companyMark(company) {
    var letters = Array.from(company.name_zh || company.id).slice(0, 2).join("");
    var url = logoURL(company);
    var image = url ? '<img src="' + esc(url) + '" alt="" decoding="async" width="48" height="48">' : '';
    return '<span class="company-mark" aria-hidden="true">' + image + '<span>' + esc(letters) + '</span></span>';
  }

  document.addEventListener("error", function(event) {
    var img = event.target;
    if (img.tagName === "IMG" && img.parentElement && img.parentElement.classList.contains("company-mark")) {
      img.hidden = true;
    }
  }, true);

  function companyLink(company) {
    return '<a class="company-link" href="companies.html#c-' + encodeURIComponent(company.id) + '">' +
      companyMark(company) + esc(company.name_zh) + '</a>';
  }

  /* 迷你 Markdown：支援 **粗體**、[文字](網址)、空一行分段 */
  function md(text) {
    if (!text) return "";
    return String(text).split(/\n\s*\n/).map(function (para) {
      var h = esc(para.trim());
      h = h.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
      h = h.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|[\w./#-]+\.html[^)\s]*)\)/g, function (_, t, u) {
        var ext = /^https?:/.test(u);
        return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + t + "</a>";
      });
      return "<p>" + h.replace(/\n/g, "<br>") + "</p>";
    }).join("");
  }

  function list(s) {
    return String(s || "").split(SEP).map(function (x) { return x.trim(); }).filter(Boolean);
  }

  /* "標題|網址；標題|網址" → 連結 */
  function sources(s) {
    return list(s).map(function (item) {
      var i = item.lastIndexOf("|");
      var label = i > -1 ? item.slice(0, i) : item;
      var url = i > -1 ? item.slice(i + 1) : item;
      if (!/^https?:/.test(url)) return esc(label);
      return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(label) + "</a>";
    }).join(" · ");
  }

  function todo(field, file, hint) {
    return '<div class="todo"><b>待補</b>　' + esc(hint || "") +
      (file ? '　<span class="small">（填在 <code>data/' + esc(file) + "</code> 的 <code>" + esc(field) + "</code> 欄）</span>" : "") +
      "</div>";
  }

  function verifiedTag(v) {
    if (!v) return "";
    return '<span class="tag ' + (v === "已查證" ? "ok" : "warn") + '">' + esc(v) + "</span>";
  }

  /* ===== CSV 讀取（支援引號、欄位內換行、Excel 的 BOM） ===== */
  function parseCSV(text) {
    text = text.replace(/^﻿/, "");
    var rows = [], row = [], field = "", i = 0, q = false;
    while (i < text.length) {
      var c = text[i];
      if (q) {
        if (c === '"') {
          if (text[i + 1] === '"') { field += '"'; i++; } else q = false;
        } else field += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
      i++;
    }
    if (field !== "" || row.length) { row.push(field); rows.push(row); }
    var head = rows.shift() || [];
    return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ""; }); }).map(function (r) {
      var o = {};
      head.forEach(function (h, j) { o[h.trim()] = (r[j] || "").trim(); });
      return o;
    });
  }

  var cache = {};
  function loadCSV(name) {
    if (!cache[name]) {
      cache[name] = fetch("data/" + name + ".csv", { cache: "no-cache" }).then(function (r) {
        if (!r.ok) throw new Error("讀不到 data/" + name + ".csv");
        return r.text();
      }).then(parseCSV);
    }
    return cache[name];
  }
  function loadAll(names) {
    var requests = names.map(loadCSV);
    if (names.indexOf("companies") !== -1) requests.push(loadLogoManifest());
    return Promise.all(requests).then(function (arr) {
      var o = {};
      names.forEach(function (n, i) { o[n] = arr[i]; });
      return o;
    });
  }

  /* ===== 頁首、頁尾 ===== */
  var LOGO = '<svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#f0c26b"/><path d="M8 22V10h3v9h9v3z" fill="#102330"/><circle cx="22" cy="10" r="2.6" fill="#102330"/></svg>';
  function chrome() {
    var here = (location.pathname.split("/").pop() || "index.html");
    var cur = document.body.getAttribute("data-page") || here;
    function link(n) {
      return '<a href="' + n.href + '"' + (n.href === cur ? ' aria-current="page"' : "") + ">" + n.label + "</a>";
    }
    var head = document.getElementById("site-header");
    if (head) {
      head.innerHTML = '<a class="skip" href="#content">跳至本頁內容</a>' +
        '<div class="masthead"><div class="shell"><a class="brand" href="index.html">' + LOGO + esc(SITE.name) + "</a>" +
        '<nav class="utility" aria-label="工具">' + UTIL.map(link).join("") + "</nav></div></div>" +
        '<nav class="mainnav" aria-label="主要導覽"><div class="shell">' + NAV.map(link).join("") + "</div></nav>";
    }
    var foot = document.getElementById("site-footer");
    if (foot) {
      var updated = document.body.getAttribute("data-updated");
      foot.className = "site-footer";
      foot.innerHTML = '<div class="shell"><span>' + esc(SITE.name) + " · 個人學習整理，非投資建議；數據以原始來源為準。</span>" +
        "<span>" + (updated ? "本頁更新　" + esc(updated) + "　·　" : "") +
        '<a href="sources.html#changelog">更新紀錄</a>　·　<a href="' + SITE.repo + '" target="_blank" rel="noopener">GitHub</a>　·　<a href="#top">回到頁首 ↑</a></span></div>';
    }
  }

  window.Site = { SITE: SITE, esc: esc, md: md, list: list, sources: sources, todo: todo, verifiedTag: verifiedTag, loadCSV: loadCSV, loadAll: loadAll,
    logoURL: logoURL, companyMark: companyMark, companyLink: companyLink };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", chrome);
  else chrome();
})();
