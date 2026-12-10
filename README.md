# ekd5-remake 原版遊戲本機試跑

此專案在 `edk5/` 保存使用者提供的原始遊戲檔；上游引擎以 Git submodule 固定在 `upstream/`。原始遊戲檔、本機建置與截圖不提交。這次只測 `edk5/`，沒有測相鄰的 2010 MOD。繁中修改收在 `traditional-chinese.patch`，沒有修改或推送上游倉庫。

## 目前結果

上游 commit `e28f7a556fd38560a0e9a05e8c17d8ca935ef961` 已在 Ubuntu WSL 編譯 CLI 與 WASM；`setup.sh --from-disk ../edk5` 成功擷取 309 個資料項，60 tick 自檢通過。另跑 1200 tick，自動進入 `R_00.EEX` 劇情與 `S_00.EEX` 戰場；本機 Web 頁面與資源 HTTP 200，畫面可進入劇情。詳細證據見 [試跑報告](RUN_REPORT.md)。

來源缺 `ALL_FONT.16P`、`ANKFONT.DAT`，目前由瀏覽器 Canvas 顯示繁中對話；從這套 EXE 重建的 53 個兵種與 30 個地形名稱也已可讀。教學表仍有亂碼，且尚未驗證整個遊戲流程。

## 開啟本機預覽

在 Ubuntu 終端機執行：

```sh
cd /mnt/c/Users/hans0/Desktop/Code/ekd5-remake-compat/upstream
python3 -m http.server --bind 127.0.0.1 --directory web 8080
```

然後開啟 <http://localhost:8080/>。這台電腦若服務仍在執行，可直接開啟；若連線中斷，再執行上面的命令。停止時在啟動服務的終端機按 `Ctrl+C`。本機預覽會提供原始遊戲資料，只綁定 `127.0.0.1`。

`upstream` 是固定版本 checkout。Windows Git 曾將其 shell 腳本寫成 CRLF，已將 `setup.sh`、`dev.sh`、`build-web.sh` 改為 LF，並將 `web/data` 還原為指向 `../data` 的符號連結。後續若重新 checkout 或改用 Windows Git，須再核對這兩項。

## 繁體中文試驗（2026-12-10）

這套 edk5/ 的劇本本身已有繁體中文，編碼是 Big5。R_00.EEX 可讀出「亂世之奸雄，治世之能臣。」與開場台詞；之前空白的主要原因是上游引擎按 EUC-KR 解碼、且來源缺原版點陣字型。這次在獨立本機副本將資料文字改用 Big5 解碼，缺字型時讓瀏覽器 Canvas 顯示 Unicode 文字，並將主要網頁控制改為繁中。瀏覽器已實見「士兵01／隊長，咱們得快點！」。

本機修改保存在 upstream/ 的工作樹；版本庫以固定上游 submodule 加上 [可重套用修正](traditional-chinese.patch) 保存。沒有改動 edk5/ 原始遊戲檔。重新整理 http://localhost:8080/ 後選「從頭開始」可查看。若預覽服務已停止，照上節命令重開即可。

目前是繁中試驗，遊戲系統常用選單／提示與兵種、地形名稱已有繁中顯示；仍可能有未涵蓋的韓文提示。TUTOR.TXT 尚未找到正確來源位置；缺原版點陣字型時只有瀏覽器高解析文字可顯示，CLI 截圖仍可能空白。這次沒有使用 2010 MOD 的劇本或素材。

## 系統介面繁中化（2026-12-10）

Rust 引擎自帶的常用韓文欄位與提示，在繪製文字時轉為繁中；原版 Big5 劇本台詞原樣通過。已在出陣畫面核對「選擇武將」「武將資訊」「武力」「智力」「統率」「敏捷」等欄位。這是目前已遇到的介面翻譯，不代表每條遊戲路徑都已覆蓋。

本套 EKD5.EXE 中找到 53 個兵種名稱及 30 個地形名稱，重新執行擷取後，瀏覽器出陣畫面已見「輕騎兵」。原始 EXE 未更動；位置、檢查與剩餘限制記在試跑報告。修正檔已更新為可重套用的 traditional-chinese.patch。


## 從 GitHub 重建

先以 Git 的 submodule 選項取得本專案和固定的上游引擎；在 Ubuntu WSL 終端機執行下列命令。若用 Windows Git clone，請先確保 shell 腳本維持 LF 換行。

```sh
git -c core.autocrlf=false clone --recurse-submodules https://github.com/hans06127/edk5-web.git
cd edk5-web
git -C upstream apply --check ../traditional-chinese.patch
git -C upstream apply ../traditional-chinese.patch
```

將自己持有的原版遊戲檔放進專案根目錄的 edk5/，再執行：

```sh
cd upstream
EKD5_AUTO_INSTALL=1 ./scripts/setup.sh --from-disk ../edk5
python3 -m http.server --bind 127.0.0.1 --directory web 8080
```

開啟 http://localhost:8080/。edk5/、擷取出的 data/ 與建置產物不在 GitHub；重新 clone 後必須自行提供遊戲檔。RUN_REPORT.md 的截圖連結指向本機忽略的 artifacts/，GitHub 上不附截圖。
