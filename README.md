# 全球科技硬體產業鏈知識庫

個人產業知識庫：從晶片、零組件到組裝與品牌，系統化整理全球科技硬體產業的分工、市場、政策與公司。

網站：https://xax89.github.io/taiwan-tech-supply-chain/

## 檔案結構

```
index.html          首頁（價值鏈全景、入口、最近更新）
value-chain.html    價值鏈：14 個環節，每個環節同一個模板
market.html         市場（內容直接寫在 HTML）
regions.html        全球產業分工地圖、國家與區域
events.html         政策與事件時間軸
companies.html      公司資料庫＋供需關係圖
trends.html         趨勢與觀察
glossary.html       名詞表
sources.html        來源分級、查證規則、更新節奏、更新紀錄
notes.html          閱讀筆記索引
yeh-2024.html       葉長城（2024）閱讀筆記
policy.html、supply-chain.html   舊網址，會自動轉到新頁面

assets/company-logos/   公司圖示，manifest.json 對照公司 ID、官網及圖檔來源
assets/region-map.js    國家分工與區域詳情的連結，地圖使用本機 Natural Earth 國界
assets/echarts/         公司關係圖使用 Apache ECharts 5.5.1，授權與聲明隨附
assets/style.css    全站樣式（改這裡，所有頁面一起變）
assets/site.js      網站名稱、導覽列、頁尾、讀取 CSV 的共用程式
data/*.csv          所有資料
```

## 日常更新：大多只要改 `data/` 裡的 CSV

CSV 可以用 Excel、Numbers 或 Google 試算表打開編輯，存檔時選 **CSV UTF-8**。

| 想做的事 | 改哪個檔案 | 說明 |
|---|---|---|
| 補價值鏈環節內容 | `segments.csv` | `business_model`、`global_players`、`regions`、`taiwan`、`notes` 欄，空白會顯示「待補」 |
| 補國家內容 | `regions.csv` | `strengths`、`key_companies`、`policies`、`notes` 欄 |
| 新增政策或事件 | `events.csv` | 一列一則，見下方欄位說明 |
| 新增公司 | `companies.csv` | `segment_id` 填環節代號，`country` 依營運總部填國家或區域（要和 `regions.csv` 的 `id` 一致，相關頁面才會自動帶入） |
| 新增公司事實 | `company_facts.csv` | `company_id` 對應公司的 `id` |
| 新增公司關係 | `relations.csv` | 具方向的供應關係由 `from` 指向 `to`。欄位 `nature` 可填 supply（具名供應）、cooperation（共同設計、認證、持股、歷史名錄等）、product（特定機型用料）、planned（預約產能或規劃中協議）；後三類在圖上使用無箭頭連線。外部公司先加到 `external_nodes.csv` |
| 保存待查關係 | `evidence_gaps.csv` | 保留配對、查過的資料、缺件及查核日，可於來源與方法頁查看 |
| 新增名詞 | `glossary.csv` | |
| 新增觀察 | `themes.csv` | `period` 標記資料期間，`note` 寫來源支持的觀察，`question` 寫待查問題，`sources` 填「標題\|網址」。`companies` 為延伸查閱的公司 ID |
| 記錄這次更新 | `changelog.csv` | 在最上面加一列，首頁會顯示最新三筆 |

### 共同規則

- 一個欄位放多個值時，用全形分號「；」分隔。
- 文字欄位可以用 `**粗體**`、`[連結文字](https://網址)`，空一行代表分段。
- 查證狀態只用兩種：`已查證`、`一方稱`（規則見 `sources.html`）。

### 公司關係的期間與證據

- `relations.csv` 的 `event_period` 記交易、合作或指定產品的適用期間。名錄只證實特定年度時，標明名錄涵蓋的年度。期間不明就留空，網站顯示「待查」。
- `first_public_date` 記該筆所引證據首次正式公開的日期。依原始來源精度填 `YYYY-MM-DD`、`YYYY-MM` 或 `YYYY`。只有財報期末、版權年或查閱日可查時留空。
- `date_source` 可另附用來核實日期的公開連結，例如證交所的財報上傳紀錄、SEC 的申報索引或名錄中說明涵蓋期間的頁面。
- 同一對公司有已公開的產品規格，仍可保留針對其他料號的待查紀錄。在 `evidence_gaps.csv` 的 `question` 指明待查品項，`distinct_from_type` 填入同方向已收錄的關係類型，讓驗證程式能比對兩項主張。

### `events.csv` 欄位

| 欄位 | 範例 | 說明 |
|---|---|---|
| `id` | `n20260115` | 不重複即可，會變成網址錨點 |
| `sort` | `2026-01-15` | 排序用的日期；只知道月份就填該月 1 日 |
| `date_label` | `2026 年 1 月` | 顯示用的日期文字 |
| `type` | `出口管制` | 目前有：出口管制、關稅與貿易、地緣政治、疫情、天災、供給瓶頸、產能布局；新類型會自動出現在篩選按鈕 |
| `regions` | `美國；台灣` | 對應 `regions.csv` 的 `id`，或填「全球」 |
| `segments` | `foundry；ems` | 對應 `segments.csv` 的 `id`；填了就會出現在該環節的「相關事件」 |
| `summary` / `impact` / `response` | | 事件內容、影響、企業因應，可留空 |
| `sources` | `美國商務部說明\|https://...；Baker McKenzie 整理\|https://...` | 「標題\|網址」，多個來源用「；」分隔 |

日期拆解使用兩個選填欄位。`policy_dates` 每個節點寫為「YYYY-MM-DD|性質|說明」，節點間以全形分號分隔。`company_evidence` 記尚須公司原文核對的曝險證據。兩欄可留空，事件仍會列入原時間軸。

區域比較圖從 `regions.csv` 的 `oecd_2025_logic_top3` 與 `oecd_2025_memory_top3` 讀取 OECD 2025 年 9 月原圖所列的前三名數值。空白表示未列入該組圖，不當作零。

關係圖中的箭頭用於有可追查依據的供應方向。平台採用、技術合作、企業沿革及待查線索應標出類型；無來源者保留文字說明。正式公司升格自站外節點時沿用原 ID，並移除 `external_nodes.csv` 中該列。

### 環節代號（`segment_id`）

`eda-ip` EDA 與矽智財 · `ic-design` IC 設計 · `equipment` 半導體設備 · `materials` 半導體材料 · `foundry` 晶圓製造 · `memory` 記憶體 · `osat` 封裝測試 · `passive` 被動元件 · `power-thermal` 電源與散熱 · `optics` 光學元件 · `pcb` PCB 與載板 · `display` 顯示面板 · `ems` 電子代工 · `brand` 品牌

## 其他修改

- **改網站名稱或導覽列**：改 `assets/site.js` 最上面的 `SITE`、`NAV`、`UTIL`；各頁 `<title>` 要另外改。
- **改市場頁數字**：直接改 `market.html` 的表格。
- **新增閱讀筆記**：複製 `yeh-2024.html` 改名改內容，再到 `notes.html` 加一張卡片。

## 審閱前檢查

執行 `python3 scripts/check_site.py`，驗證 CSV 欄數、公司與環節 ID、關係端點、政策日期及站內連結。實際頁面的圖表分母、引用內容、鍵盤及手機顯示需要另外驗收。網站「來源與更新」的「資料涵蓋與待查」直接由 CSV 計算每批次的完成數。

## 在自己電腦預覽

網頁用 `fetch` 讀 CSV，直接雙擊 HTML 檔會讀不到資料。請在資料夾裡開終端機執行：

```
python3 -m http.server 8000
```

再用瀏覽器打開 http://localhost:8000 。
