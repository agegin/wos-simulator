# wos-simulator 開発ガイド（トークン節約ルール）

## ルール
- **`icons.js` は絶対に読み込まない**（約205KBのBase64画像データ専用）。
- 必要なファイル・該当関数だけを行範囲指定で読み、ピンポイントで編集する。
- ビルド不要でローカル（`file://`）でも GitHub Pages でも動くよう、ES Module ではなく通常の `<script src="...">` 読み込みを維持する。

## ファイル構成
| ファイル | 行数目安 | 役割・主な中身 |
|---|---:|---|
| `index.html` | ~320行 | HTML構造・入力フォーム・各パネルの枠 |
| `styles.css` | ~276行 | 全CSSスタイル |
| `icons.js` | 1行 (205KB) | `HERO_ICON`（英雄アイコンWebP Base64）※読込禁止 |
| `engine.js` | ~518行 | 戦闘エンジン（`BASE_STATS`, `HEROES`, `HERO_JA`, `sideMods`, `prepareBattle`, `simulate`） |
| `ui.js` | ~1318行 | 編成UI・比率スライダー・英雄ピッカー・戦闘ログ・1000回MC・スイープ・保存機能・交代ライン表 |
| `ocr.js` | ~363行 | スクショOCR取り込み（`parseOcrStats`, `ocrGreenRowsImage`, `runOcr`, `applyOcrStats`） |
| `ranking.js` | ~586行 | 配布版ランキング・世代上限・未所持除外・最強編成/最適比率探索・`init()` |

## 読み込み順（重要）
`icons.js` → `engine.js` → `ui.js` → `ocr.js` → `ranking.js`
（※ `ranking.js` が配布版向けに `openPicker` / `applyOptimalRatio` / `runSim` を上書きし、末尾で `init()` を実行する）
