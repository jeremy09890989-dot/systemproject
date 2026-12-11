# systemproject ｜ 永安秘境探索

沿著新北市石碇區永安里的山路，從一間土屋、一面彩繪牆和一杯茶，認識水庫興建前後的村落生活。遊客可操作手繪地圖上的蚱蜢，也能掃描現場 QR Code，直接閱讀七個地點的故事。

[開啟網站](https://systemproject-lovat.vercel.app/) · [從永安國小開始](https://systemproject-lovat.vercel.app/?spot=School)

<p align="center">
  <a href="https://systemproject-lovat.vercel.app/">
    <img src="assets/website-qr.svg" alt="永安秘境探索網站 QR Code" width="180" />
  </a>
  <br />
  掃描 QR Code，立即開始探索永安。
</p>

## 怎麼使用

1. 在首頁選擇語言，按「開始探索」。點一下景點，蚱蜢抵達後會打開故事卷軸。
2. 在地圖左下角或卷軸上方按「距離與方向」。從卷軸開啟時，該景點會成為目的地。
3. 選兩個地點比較距離，或按「使用我的位置」並允許瀏覽器定位。數字會隨定位更新。按「停止定位」、關閉面板或切換分頁，即可停止追蹤。
4. 需要沿道路步行時，按「步行路線」開啟 Google Maps。山區路況、通行管制與實際入口請以現場指示為準。

## 七站故事與定位依據

手繪地圖供故事探索。導覽使用獨立的 WGS84 經緯度，下表連結可查看每個參考地標。現場 QR 牌的位置仍待實測，尤其是坡道、階梯與茶行。舊校舍採建築輪廓中心，校舍和彩繪牆共用這個位置。

| 入口 | 主題 | 導覽計算的參考地標 | 原音 |
| --- | --- | --- | --- |
| [千島湖觀賞點](https://systemproject-lovat.vercel.app/?spot=Telescope) | 水庫與遷村 | [千島湖觀景台](https://www.openstreetmap.org/node/2687911035) | 有 |
| [白石坡道](https://systemproject-lovat.vercel.app/?spot=Trees) | 孩子的上學路 | [永安步道北口](https://www.openstreetmap.org/node/4432259498) | — |
| [失落村莊](https://systemproject-lovat.vercel.app/?spot=Village) | 被水淹沒的聚落 | [永安步道南口](https://www.openstreetmap.org/node/4432264710)，請留在開放步道 | 有 |
| [木造樓梯](https://systemproject-lovat.vercel.app/?spot=Bridge) | 山路與日常 | [舊校舍旁階梯路口](https://www.openstreetmap.org/way/899801277)，材質待確認 | — |
| [永安國小](https://systemproject-lovat.vercel.app/?spot=School) | 從土屋到校舍 | [永安國小舊校舍](https://www.openstreetmap.org/way/899801276) | 有 |
| [茶行](https://systemproject-lovat.vercel.app/?spot=Shop) | 紅茶、包種與東方美人 | [永安茶棧](https://www.openstreetmap.org/node/2562399065)，作為茶文化參考點 | 有 |
| [彩繪牆](https://systemproject-lovat.vercel.app/?spot=Wall) | 壁畫裡的村落記憶 | [永安國小舊校舍](https://www.openstreetmap.org/way/899801276) | 有 |

地標資料來自 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，依 ODbL 授權使用。步道資訊可參考[千島湖周邊步道](https://hiking.biji.co/index.php?act=detail&id=130&q=trail)。

## 如何看距離與方向

- 以 Haversine 公式計算地表兩點的直線距離。舊校舍到千島湖觀景台約 1.67 公里，方位約 270°，朝西。實際步行距離會隨山路而變。
- 箭頭以畫面上方為正北，順時針依序為東 90°、南 180°、西 270°。手機轉動時箭頭維持北向基準。
- 「GPS ±」顯示瀏覽器回報的定位精度。當距離小於誤差範圍，面板會隱藏箭頭。定位失敗時可手動選擇起點。
- 位置只用於當前頁面計算。使用 GPS 時，步行連結僅帶目的地，起點由 Google Maps 依使用者設定處理。

## 語言、故事和 QR Code

繁體中文、簡體中文、英文及日文提供完整故事。韓文、西班牙文、法文、德文、越南文和印尼文提供摘要。支援 Translator API 的裝置可使用額外機器翻譯。瀏覽器會記住語言偏好，錄音保留居民的原聲。

遊客可掃描各景點現場的 QR Code，直接進入對應的故事頁面，不需從首頁或互動地圖尋找景點。進入頁面後，即可切換語言、閱讀地方故事、聆聽居民口述錄音（部分景點提供），並使用距離與方向功能，查詢景點位置及步行路線。

## 程式結構

| 檔案 | 負責功能 |
| --- | --- |
| `index.html` | 首頁設計、網頁版面、介面切換、導覽面板與地圖延遲載入 |
| `sketch.js` | p5.js 互動地圖、蚱蜢角色繪製與移動、景點判定、解鎖與卷軸動畫 |
| `guide-data.js` | 七個景點的多語名稱、完整故事、摘要與原音檔路徑 |
| `language.js` | 多語切換、機器翻譯與快取、語言偏好儲存、網址參數解析、故事顯示與原音播放 |
| `navigation.js` | 景點經緯度、直線距離計算、方位角計算、GPS 即時定位與 Google Maps 步行導覽連結 |
| `vercel.json` | 七個景點的舊版 QR Code 網址轉址規則 |
| `assets/` | 地圖及其他圖片素材 |
| `audio/` | 居民口述故事原音檔 |
| `sounds/` | 互動音效 |
| `libraries/` | p5.js 等前端函式庫 |
| `stories/` | 原始故事文字檔案 |

## 本機執行與驗收

在專案根目錄執行下列指令。

```sh
python3 -m http.server 8000
```

開啟 [本機首頁](http://localhost:8000/) 或 [本機永安國小](http://localhost:8000/?spot=School)。手機定位需使用 HTTPS 或瀏覽器允許的 localhost。正式 QR 轉址請在 Vercel 預覽部署測試。

修改故事時，請編輯 `guide-data.js` 的 `names` 和 `texts`。前端直接讀取這兩組資料，`stories/` 保留原始文字。若新增原音，請把音檔放進 `audio/`，再把該站的 `audio` 設為檔案路徑。更新英文故事後，也要更新 `language.js` 的翻譯快取版本。

修改地標時，更新 `navigation.js` 的 `waypoints`，順序為緯度、經度、中文名稱、英文名稱。取得現場圖釘後，請同步更新上表。手繪地圖的相對座標只用於點擊判定。

部署前確認七個景點能開啟，並測試語言切換、定位允許與拒絕、手動選點、共用地標、返回地圖及原音播放。
