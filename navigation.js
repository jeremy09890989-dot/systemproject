// WGS84 public landmarks, independent of the illustrated map's pixel coordinates.
// 校舍與彩繪牆共用參考點，實測牆面座標後再分開設定。
const schoolSite = [24.9343626, 121.6605981, '永安國小舊校舍', 'Former Yongan school'];
const waypoints = {
  Telescope: [24.9343459, 121.6439977, '千島湖觀景台', 'Thousand Island Lake viewpoint'],
  Trees: [24.9318333, 121.6499363, '永安步道北口', 'Yongan Trail north entrance'],
  Village: [24.9270256, 121.6541615, '永安步道南口', 'Yongan Trail south entrance'],
  Bridge: [24.9341103, 121.6599397, '舊校舍旁階梯路口', 'Steps near the former school'],
  School: schoolSite,
  Shop: [24.9330418, 121.6461823, '永安茶棧', 'Yongan Tea House'],
  Wall: schoolSite
};

function measureRoute([lat1, lng1], [lat2, lng2]) {
  const rad = Math.PI / 180;
  const a = lat1 * rad;
  const b = lat2 * rad;
  const delta = (lng2 - lng1) * rad;
  const h = Math.sin((b - a) / 2) ** 2 +
    Math.cos(a) * Math.cos(b) * Math.sin(delta / 2) ** 2;
  const earthRadiusMeters = 6371000;
  const meters = 2 * earthRadiusMeters * Math.asin(Math.min(1, Math.sqrt(h)));
  const east = Math.sin(delta) * Math.cos(b);
  const north = Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(delta);
  return { meters, degrees: (Math.atan2(east, north) / rad + 360) % 360 };
}

(() => {
  const panel = document.querySelector('#directions');
  const origin = panel.querySelector('#origin');
  const destination = panel.querySelector('#destination');
  const result = panel.querySelector('output');
  const note = panel.querySelector('small');
  const link = panel.querySelector('#walking');
  const gps = panel.querySelector('#gps');
  const triggers = document.querySelectorAll('.directions-open');
  let watch = null;
  let fix = null;
  let state = '';
  let session = 0;

  const phrases = {
    zh: ['距離與方向','起點','目的地','使用我的位置','停止定位','直線距離','步行路線','參考地標','方位以正北為 0°，步行請依現場步道。','定位中…','定位失敗，已切回選定起點。','同一參考點','已在定位誤差範圍內','關閉'],
    en: ['Distance & direction','From','To','Use my location','Stop GPS','Straight line','Walking route','Reference point','0° is north. Follow marked trails.','Locating…','Location unavailable. Using selected start.','Same reference point','Within GPS accuracy','Close'],
    ja: ['距離と方角','出発地','目的地','現在地を使う','測位を停止','直線距離','徒歩ルート','参考地点','北が0°です。現地の道標に従ってください。','測位中…','測位できないため選択した出発地を使います。','同じ参考地点','測位の誤差範囲内','閉じる'],
    ko: ['거리와 방향','출발지','목적지','내 위치 사용','위치 추적 중지','직선거리','도보 경로','참고 지점','정북은 0°입니다. 표시된 길을 따르세요.','위치 확인 중','선택한 출발지를 사용합니다.','같은 지점','위치 오차 범위 내','닫기'],
    es: ['Distancia y rumbo','Desde','Hasta','Usar mi ubicación','Detener GPS','En línea recta','Ruta a pie','Referencia','0° indica el norte. Sigue los senderos.','Localizando…','Se usará el origen elegido.','Mismo punto','Dentro del margen GPS','Cerrar'],
    fr: ['Distance et cap','Départ','Arrivée','Ma position','Arrêter le GPS','À vol d’oiseau','À pied','Repère','0° indique le nord. Suivez les sentiers.','Localisation…','Départ choisi utilisé.','Même repère','Dans la marge GPS','Fermer'],
    de: ['Entfernung und Richtung','Start','Ziel','Mein Standort','GPS stoppen','Luftlinie','Fußweg','Bezugspunkt','0° ist Norden. Auf Wegen bleiben.','Ortung…','Gewählter Start wird verwendet.','Gleicher Ort','Innerhalb der GPS-Genauigkeit','Schließen'],
    vi: ['Khoảng cách và hướng','Từ','Đến','Vị trí của tôi','Dừng GPS','Đường thẳng','Đi bộ','Mốc tham khảo','0° là hướng bắc. Đi theo đường mòn.','Đang định vị…','Dùng điểm xuất phát đã chọn.','Cùng điểm','Trong sai số GPS','Đóng'],
    id: ['Jarak dan arah','Dari','Tujuan','Lokasi saya','Hentikan GPS','Garis lurus','Rute jalan kaki','Titik acuan','0° adalah utara. Ikuti jalur resmi.','Mencari lokasi…','Menggunakan titik awal pilihan.','Titik yang sama','Dalam batas akurasi GPS','Tutup']
  };
  const code = () => languages[locale].split('-')[0];
  const strings = () => phrases[code()] || phrases.en;
  const pointName = id => waypoints[id][code() === 'zh' ? 2 : 3];

  function stopLocation() {
    session++;
    if (watch !== null) navigator.geolocation.clearWatch(watch);
    watch = null;
    fix = null;
    state = '';
    origin.disabled = false;
  }

  function refresh() {
    const t = strings();
    const end = waypoints[destination.value];
    const start = fix ? [fix.latitude, fix.longitude] : waypoints[origin.value];
    const { meters, degrees } = measureRoute(start, end);
    const heading = Math.round(degrees) % 360;
    const compass = code() === 'zh' ? ['北','東北','東','東南','南','西南','西','西北'] :
      ['N','NE','E','SE','S','SW','W','NW'];
    const distance = meters >= 1000 ? (meters / 1000).toFixed(2)+' km' : Math.round(meters)+' m';
    const near = meters <= (fix?.accuracy || 0);
    gps.textContent = watch === null ? t[3] : t[4];
    panel.querySelector('#from-name').textContent = watch !== null ?
      (fix ? 'GPS ±'+Math.ceil(fix.accuracy)+' m' : t[9]) : pointName(origin.value);
    origin.hidden = watch !== null;
    panel.querySelector('#to-name').textContent = t[7]+' · '+pointName(destination.value);
    const waiting = watch !== null && !fix;
    result.textContent = waiting ? t[9] : near ? (fix ? t[12] : t[11]) :
      t[5]+' '+distance+' · '+compass[Math.round(degrees / 45) % 8]+' '+heading+'°';
    const arrow = panel.querySelector('#bearing');
    arrow.hidden = near || waiting;
    arrow.style.transform = 'rotate('+degrees+'deg)';
    note.textContent = (state ? state+' ' : '')+t[8];
    const params = new URLSearchParams({ api:'1', destination:end.slice(0,2).join(','), travelmode:'walking' });
    if (!fix) params.set('origin', start.slice(0,2).join(','));
    link.href = 'https://www.google.com/maps/dir/?'+params;
    link.hidden = waiting || (!fix && near);
  }

  function translate() {
    const t = strings();
    for (const button of triggers) button.textContent = t[0];
    panel.querySelector('h2').textContent = t[0];
    panel.querySelector('[for="origin"]').textContent = t[1];
    panel.querySelector('[for="destination"]').textContent = t[2];
    panel.querySelector('#dismiss').setAttribute('aria-label', t[13]);
    link.textContent = t[6]+' ↗';
    for (const select of [origin,destination]) {
      const saved = select.value || (select === origin ? 'School' : 'Telescope');
      select.replaceChildren(...spots.map(s => new Option(s.label, placeKey(s))));
      select.value = saved;
    }
    refresh();
  }

  for (const trigger of triggers) trigger.onclick = () => {
    if (!reader.hidden) destination.value = placeBox.value;
    else if (pendingSpot) destination.value = placeKey(pendingSpot);
    if (destination.value === origin.value) origin.value = destination.value === 'School' ? 'Telescope' : 'School';
    refresh();
    panel.showModal();
    if (rig) noLoop();
  };
  gps.onclick = () => {
    if (watch !== null) { stopLocation(); refresh(); return; }
    const token = ++session;
    function failed() {
      if (session !== token) return;
      stopLocation();
      state = strings()[10];
      refresh();
    }
    if (!navigator.geolocation) return failed();
    state = '';
    origin.disabled = true;
    try {
      watch = navigator.geolocation.watchPosition(position => {
        if (token !== session) return;
        fix = position.coords;
        refresh();
      }, failed, {enableHighAccuracy:true, timeout:15000, maximumAge:5000});
      refresh();
    } catch { failed(); }
  };
  origin.onchange = destination.onchange = refresh;
  panel.querySelector('#dismiss').onclick = () => panel.close();
  panel.onclose = () => {
    stopLocation();
    refresh();
    if (rig && reader.hidden && homeScreen.hidden && !document.hidden) loop();
  };
  document.addEventListener('visibilitychange', () => {
    // 立即取消定位，避免手機切到背景後還有尚未處理的定位回呼。
    if (document.hidden && panel.open) {
      stopLocation();
      panel.close();
    }
  });
  window.addEventListener('pagehide', () => {
    stopLocation();
    if (panel.open) panel.close();
  });
  document.addEventListener('yongan-language', translate);
  translate();
})();
