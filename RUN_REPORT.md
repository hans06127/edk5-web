# 2026-12-10 原版試跑報告

## 來源與環境

- 使用者提供 `edk5/`，根層 351 檔；`EKD5.EXE` SHA-256 `7fa3b81e95068f81c03404bc87d122108488c85023c402033b437c3640537f7a`、`DATA.E5` SHA-256 `0f25c7d64bbd3a2aa86785ee075094019ec78a2e42e12e8d5662f5232582a9e6`，試跑後重算未變。
- 上游 `recognitionor/ekd5-remake` 固定 commit `e28f7a556fd38560a0e9a05e8c17d8ca935ef961`，置於忽略的 `upstream/`；Rust 1.100.1、Ubuntu WSL 2。未執行原版 EXE／DLL。
- 缺 `ALL_FONT.16P`、`ANKFONT.DAT`；未提供 CD 影像。Windows 本機另有我建立但未用於本次 build 的忽略目錄 `tools/` Rust GNU 工具鏈。

## 本次執行

| 檢查 | 結果 | 證據 |
| --- | --- | --- |
| `EKD5_AUTO_INSTALL=1 ./scripts/setup.sh --from-disk ../edk5` | 通過 | CLI 與 WASM release build 完成；輸出 `309개 파일 → data`；60 tick 自檢顯示正常。`data/` 實際 310 個檔案，含 `index.txt`。 |
| `./target/release/ekd5 shots data ../artifacts/first-shots 60 60` | 通過 | [標題畫面](artifacts/first-shots/t00060.png)。 |
| `EKD5_AUTOPLAY=1 EKD5_CHEAT=1 EKD5_AUTO=6 EKD5_PRESS=20:20 ./target/release/ekd5 shots data ../artifacts/autoplay 1200 300` | 部分通過 | tick 13 進 `R_00.EEX`；tick 650 進 `S_00.EEX`；[劇情](artifacts/autoplay/t00300.png)、[戰場](artifacts/autoplay/t00900.png) 有人物與地圖。戰場名稱日誌為亂碼。 |
| 本機 Web `http://127.0.0.1:8080/` | 部分通過 | 首頁、WASM、`DATA.E5`、`R_00.EEX`、`ICONS.BIN` 均 HTTP 200；側邊預覽顯示標題，點擊後進劇情；當輪 browser console error 0 筆。 |
| 文字與字型 | 不符 | 劇情對話框空白；`data/JOBS.TXT` 53 行皆空，`TERRAIN.TXT` 含 25 個 Unicode replacement 字元，`TUTOR.TXT` 含 56 個。上游程式使用 EUC-KR、固定 EXE 位置與缺失字型，尚未逐一分離各原因。 |
| 2010 MOD 相容性 | 未跑 | 使用者指定這次只跑新放的原版。 |

## 判定

目前上游引擎能讀取這套資料的部分圖像與劇本，並進入首戰；文字與部分 EXE 衍生表無法正確顯示。不能宣稱完整可玩或與上游韓文原版完全相容。下一個最小檢查是從同一套原版來源補齊 `ALL_FONT.16P` 與 `ANKFONT.DAT`（若存在），再對照 EXE 固定位置與實際文字編碼；不要以其他版本檔案填補。

遊戲原始檔、擷取資料與建置產物只留在本機；原版檔案不推送，也沒有部署。

## 繁體中文試驗（2026-12-10）

- 來源編碼：從 edk5/R_00.EEX 的 0x14 對話指令擷取原始文字，以 Big5 解碼得到「&士兵01／隊長，咱們得快點！」與「&曹操／我知道！」；EUC-KR、GBK 解碼均不是正確台詞。R_01.EEX 與 S_00.EEX 抽樣亦得到可讀繁中。這是指定樣本結論，尚未逐檔驗證全部劇本。
- 程式修正：upstream/crates/ekd5 與 ekd5-cli 的資料字串改為 Big5 解碼；缺 ALL_FONT.16P／ANKFONT.DAT 時，瀏覽器高解析文字通道以 Canvas 系統字型顯示。upstream/web 主頁、設定、存檔與安裝提示改成繁中；原始點陣字型切換暫停使用，避免回到空白文字。
- 驗證：Ubuntu WSL 的 scripts/build-web.sh 成功重新編譯 WASM；cargo test -p ekd5 通過 8／8；node --check web/ekd5.js 和 web/install.js 通過。側邊瀏覽器在開場對話框實見「士兵01」及「隊長，咱們得快點！」，選單標籤為繁中。原始 edk5/R_00.EEX 與 EKD5.EXE 雜湊仍符合本報告前述值。
- 可重建變更：獨立專案根目錄的 traditional-chinese.patch，Windows Git reverse apply check 通過。upstream/ 仍為本機未提交修改；沒有 commit／push／部署。
- 未解：上游 Rust 硬編碼的韓文遊戲提示與 test.html 尚未全面翻譯；JOBS.TXT／TERRAIN.TXT 仍使用不適用本 EXE 的固定位置，須另作來源比對；CLI 沒有瀏覽器字型後援。不能宣稱完整繁中版已完成。

## 系統介面與 EXE 名稱表驗證（2026-12-10）

- 來源：仍只使用 edk5/ 韓文原版資料包；EKD5.EXE SHA-256 為 7fa3b81e95068f81c03404bc87d122108488c85023c402033b437c3640537f7a，原始檔未修改。此 EXE 的部分文字實為 Big5 繁中。
- 兵種名稱：在 EKD5.EXE 檔案 offset 0x88898 找到 53 個小端序 32-bit VA 指標（表 VA 0x489e98），各指向 NUL 結尾的 Big5 字串。前四個名稱為群雄、英雄、霸王、輕步兵；尾端為木人、土偶、皇帝、百姓。對本套 EXE 的 53 個項目驗證通過，沒有推廣到其他版本。
- 地形名稱：在 EKD5.EXE 檔案 offset 0x88dcc 找到 30 個 4-byte 對齊的 NUL 結尾 Big5 字串。前四個為平原、草原、樹林、荒地；尾端為火、船、祭壇、地下。對本套 EXE 的 30 個項目驗證通過。
- 擷取：重新編譯 ekd5-cli 並執行 extract ../edk5 data，輸出 309 個資料項。JOBS.TXT 有 53 個名稱、TERRAIN.TXT 有 30 個名稱；兩檔均沒有 Unicode replacement 字元。原始資料包不變。
- 介面：Rust 文字繪製入口新增引擎韓文到繁中對照，涵蓋常見選單、屬性與操作提示；原版劇情繁中原樣通過。瀏覽器出陣畫面實見選擇武將、武將資訊、武力、智力、統率、敏捷及兵種輕騎兵。
- 驗證：cargo test -p ekd5 通過 9／9；WASM release build 與 ekd5-cli release build 通過；重新擷取後的出陣畫面經瀏覽器核對。修正保存在 traditional-chinese.patch；GitHub 倉庫以固定上游 submodule 加修正檔保存，原版遊戲檔與產物不推送，也沒有部署。
- 未解：尚有未走到的系統提示可能保留韓文；TUTOR.TXT 仍有亂碼，需另查 EXE 表位置；缺原版點陣字型，CLI 圖片不能依靠瀏覽器字型後援。尚未驗證完整戰役。
