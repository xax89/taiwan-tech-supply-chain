# 全球科技硬體產業鏈知識庫

個人產業知識庫：從晶片、零組件到組裝與品牌，系統化整理全球科技硬體產業的分工、市場、政策與公司。

網站：https://xax89.github.io/taiwan-tech-supply-chain/

## 檔案結構

```
index.html          首頁（價值鏈全景、入口、最近更新）
value-chain.html    價值鏈：14 個環節，每個環節同一個模板
market.html         市場（內容直接寫在 HTML）
regions.html        國家與區域
events.html         政策與事件時間軸
companies.html      公司資料庫＋供需關係圖
trends.html         趨勢與觀察
glossary.html       名詞表
sources.html        來源分級、查證規則、更新節奏、更新紀錄
notes.html          閱讀筆記索引
yeh-2024.html       葉長城（2024）閱讀筆記
policy.html、supply-chain.html   舊網址，會自動轉到新頁面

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
| 新增公司 | `companies.csv` | `segment_id` 填環節代號，`country` 填國家（要和 `regions.csv` 的 `id` 一致，相關頁面才會自動帶入） |
| 新增公司事實 | `company_facts.csv` | `company_id` 對應公司的 `id` |
| 新增供需關係 | `relations.csv` | `from` 供應給 `to`；外部公司先加到 `external_nodes.csv` |
| 新增名詞 | `glossary.csv` | |
| 新增觀察 | `themes.csv` | `companies` 填公司 `id`，用「；」分隔 |
| 記錄這次更新 | `changelog.csv` | 在最上面加一列，首頁會顯示最新三筆 |

### 共同規則

- 一個欄位放多個值時，用全形分號「；」分隔。
- 文字欄位可以用 `**粗體**`、`[連結文字](https://網址)`，空一行代表分段。
- 查證狀態只用兩種：`已查證`、`一方稱`（規則見 `sources.html`）。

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

### 環節代號（`segment_id`）

`eda-ip` EDA 與矽智財 · `ic-design` IC 設計 · `equipment` 半導體設備 · `materials` 半導體材料 · `foundry` 晶圓製造 · `memory` 記憶體 · `osat` 封裝測試 · `passive` 被動元件 · `power-thermal` 電源與散熱 · `optics` 光學元件 · `pcb` PCB 與載板 · `display` 顯示面板 · `ems` 電子代工 · `brand` 品牌

## 其他修改

- **改網站名稱或導覽列**：改 `assets/site.js` 最上面的 `SITE`、`NAV`、`UTIL`；各頁 `<title>` 要另外改。
- **改市場頁數字**：直接改 `market.html` 的表格。
- **新增閱讀筆記**：複製 `yeh-2024.html` 改名改內容，再到 `notes.html` 加一張卡片。

## 在自己電腦預覽

網頁用 `fetch` 讀 CSV，直接雙擊 HTML 檔會讀不到資料。請在資料夾裡開終端機執行：

```
python3 -m http.server 8000
```

再用瀏覽器打開 http://localhost:8000 。
