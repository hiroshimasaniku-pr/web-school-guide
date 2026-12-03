/*!
 * Web School Guide 追従CTA
 * 広島三育学院 中学校・高等学校
 *
 * 使い方：index.html の </body> の直前に次の1行を入れる
 *   <script src="floating-cta.js" defer></script>
 *
 * 変更が必要になりやすい所は、下の「設定」だけです。
 */
(function () {
  'use strict';

  /* ===================== 設定 ===================== */
  var CONFIG = {
    // メインボタンの行き先（〜2/15）
    nyushiUrl: 'https://hiroshimasaniku-pr.github.io/hsg-lp-12sai/nyushi.html',
    // 2/16以降のメインボタンの行き先（資料請求フォームのURLを入れる）
    requestUrl: 'https://docs.google.com/a/saniku.ed.jp/forms/d/e/1FAIpQLSfEn3PVfSddrivJyTrLy3nX7ndAHgS3T33gy6OCp4jaVe19fg/viewform?c=0&w=1',
    // 中学校のWeb出願（プラスシード）
    applyUrl: 'https://seed.software/public/admission/saniku_hiroshima_jr',
    // LINE（Web SG用の経路URLを作ったら差し替え）
    lineUrl: 'https://lin.ee/wgBShTR',
    // PCで表示するLINEのQR画像（このJSと同じ場所に置く）
    lineQrImage: 'line-qr.png',
    // 効果測定用のパラメータ
    utm: 'utm_source=websg&utm_medium=floating_cta&utm_campaign=2027nyushi',
    // これらの要素が画面に見えている間はボタンを隠す（INVITATIONやフッター）
    hideWhenVisible: ['#invitation', '.invitation', '[data-section="invitation"]', 'footer'],
    // 画面の高さの何倍スクロールしたら表示するか（ヒーローを過ぎてから）
    showAfter: 0.8,
    // 色
    color: '#2e4d42',
    accent: '#c08a3e'
  };

  // 期間ごとのラベルとボタン（日本時間で判定。end はその日を含む）
  // apply: true の期間は「出願はこちら」ボタンも出す
  var PHASES = [
    { end: '2026-12-01', label: '中学Ⅰ期 出願 12/2から', main: 'nyushi' },
    { end: '2027-01-07', label: '中学Ⅰ期 出願受付中（〜1/7）', main: 'nyushi', apply: true },
    { end: '2027-01-17', label: '中学Ⅱ期 出願 1/18〜1/25', main: 'nyushi' },
    { end: '2027-01-25', label: '中学Ⅱ期 出願受付中（〜1/25）', main: 'nyushi', apply: true },
    { end: '2027-02-07', label: '中学Ⅲ期 出願 2/8〜2/15', main: 'nyushi' },
    { end: '2027-02-15', label: '中学Ⅲ期 出願受付中（〜2/15）', main: 'nyushi', apply: true },
    { end: '9999-12-31', label: '', main: 'request' }
  ];

  var MAIN = {
    nyushi: { text: '入試・説明会の日程を見る', short: '入試日程・説明会', url: CONFIG.nyushiUrl, event: 'cta_nyushi' },
    request: { text: '資料を請求する', url: CONFIG.requestUrl, event: 'cta_request' }
  };
  /* ================================================ */

  function todayJST() {
    var d = new Date(Date.now() + 9 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }

  function currentPhase() {
    var t = todayJST();
    for (var i = 0; i < PHASES.length; i++) {
      if (t <= PHASES[i].end) return PHASES[i];
    }
    return PHASES[PHASES.length - 1];
  }

  function withUtm(url) {
    if (url.indexOf('lin.ee') !== -1) return url;
    return url + (url.indexOf('?') === -1 ? '?' : '&') + CONFIG.utm;
  }

  function track(name) {
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, { event_category: 'floating_cta' });
    }
  }

  var CSS = '' +
    '.fcta{position:fixed;z-index:9000;box-sizing:border-box;background:#fff;color:#1f2a26;' +
    'font-family:inherit;opacity:0;visibility:hidden;transition:opacity .2s,visibility .2s}' +
    '.fcta.is-on{opacity:1;visibility:visible}' +
    '.fcta *{box-sizing:border-box}' +
    '.fcta__label{font-size:12px;font-weight:700;color:' + CONFIG.color + ';display:flex;align-items:center;gap:6px;line-height:1.4}' +
    '.fcta__dot{width:7px;height:7px;border-radius:50%;background:' + CONFIG.accent + ';flex:none}' +
    '.fcta__main{display:flex;align-items:center;justify-content:center;gap:10px;height:52px;border-radius:26px;' +
    'background:' + CONFIG.color + ';color:#fff !important;text-decoration:none !important;font-size:15px;font-weight:700;letter-spacing:.04em}' +
    '.fcta__main:hover{background:#1f362e}' +
    '.fcta__btns{display:flex;gap:8px}' +
    '.fcta__btns>a{flex:1 1 0;min-width:0}' +
    '.fcta__sub{display:flex;align-items:center;justify-content:center;gap:6px;height:52px;border-radius:26px;' +
    'background:#fff;border:1.5px solid ' + CONFIG.color + ';color:' + CONFIG.color + ' !important;text-decoration:none !important;font-size:14px;font-weight:700}' +
    '.fcta__sub:hover{background:#f2f5f3}' +
    '.fcta--apply .fcta__main{font-size:14px;gap:6px}' +
    '.fcta__main:focus-visible,.fcta__sub:focus-visible,.fcta__line:focus-visible{outline:3px solid ' + CONFIG.accent + ';outline-offset:2px}' +
    '.fcta__line{font:inherit;font-size:12px;color:#3d4a44;text-decoration:underline;text-underline-offset:3px;' +
    'background:none;border:0;padding:6px 0;cursor:pointer}' +
    '.fcta__qr{display:none;flex-direction:column;align-items:center;gap:8px;padding-top:4px;font-size:12px;color:#3d4a44}' +
    '.fcta__qr.is-open{display:flex}' +
    '.fcta__qr img{width:140px;height:140px}' +
    /* スマホ：画面下のバー */
    '@media (max-width:767px){' +
    '.fcta{left:0;right:0;bottom:0;padding:12px 16px calc(16px + env(safe-area-inset-bottom));' +
    'border-top:1px solid #e4e0d6;box-shadow:0 -6px 20px rgba(31,42,38,.08);display:flex;flex-direction:column;gap:8px}' +
    '.fcta__top{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '.fcta__qr{display:none !important}' +
    '}' +
    /* PC：右下のカード */
    '@media (min-width:768px){' +
    '.fcta{right:32px;bottom:32px;width:320px;padding:16px 18px;border:1px solid #e4e0d6;border-radius:16px;' +
    'box-shadow:0 10px 30px rgba(31,42,38,.12);display:flex;flex-direction:column;gap:10px}' +
    '.fcta__top{display:contents}' +
    '.fcta__top .fcta__line{display:none}' +
    '.fcta__btns{order:2;flex-direction:column}' +
    '.fcta__btns>a{flex:none}' +
    '.fcta__main,.fcta__sub{height:48px;border-radius:24px}' +
    '.fcta--apply .fcta__main{order:-1;font-size:15px}' +
    '.fcta__label{order:1}' +
    '.fcta__pc-line{order:3;align-self:center}' +
    '.fcta__qr{order:4}' +
    '}' +
    '@media (max-width:767px){.fcta__pc-line{display:none}}' +
    '@media (prefers-reduced-motion:reduce){.fcta{transition:none}}';

  var ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var EXTERNAL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

  function buttonsHtml(phase, main) {
    if (!phase.apply) {
      return '<a class="fcta__main" data-ev="' + main.event + '" href="' + withUtm(main.url) + '">' + main.text + ARROW + '</a>';
    }
    // 出願期間中：日程（白）＋出願（緑）
    return '<a class="fcta__sub" data-ev="' + main.event + '" href="' + withUtm(main.url) + '">' + (main.short || main.text) + '</a>' +
      '<a class="fcta__main" data-ev="cta_apply" href="' + CONFIG.applyUrl + '" target="_blank" rel="noopener">' +
        '中学の出願はこちら' + EXTERNAL + '<span style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">（新しいタブで開きます）</span>' +
      '</a>';
  }

  function build() {
    var phase = currentPhase();
    var main = MAIN[phase.main];

    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var box = document.createElement('aside');
    box.className = phase.apply ? 'fcta fcta--apply' : 'fcta';
    box.setAttribute('aria-label', '入試のご案内');

    var labelHtml = phase.label
      ? '<span class="fcta__label"><span class="fcta__dot" aria-hidden="true"></span>' + phase.label + '</span>'
      : '<span class="fcta__label"></span>';

    box.innerHTML =
      '<div class="fcta__top">' + labelHtml +
        '<a class="fcta__line" href="' + CONFIG.lineUrl + '" target="_blank" rel="noopener">LINEで質問する</a>' +
      '</div>' +
      '<div class="fcta__btns">' + buttonsHtml(phase, main) + '</div>' +
      '<button type="button" class="fcta__line fcta__pc-line" aria-expanded="false">LINEで質問する（QRを表示）</button>' +
      '<div class="fcta__qr">' +
        '<img src="' + CONFIG.lineQrImage + '" alt="LINE公式アカウントの友だち追加QRコード" width="140" height="140">' +
        '<span>スマホのカメラで読み取ってください</span>' +
        '<a href="' + CONFIG.lineUrl + '" target="_blank" rel="noopener">このPCでLINEを開く</a>' +
      '</div>';

    if (!phase.label) {
      var empty = box.querySelector('.fcta__label');
      if (empty) empty.style.visibility = 'hidden';
    }

    document.body.appendChild(box);

    // クリック計測
    box.querySelectorAll('.fcta__btns a').forEach(function (a) {
      a.addEventListener('click', function () { track(a.getAttribute('data-ev')); });
    });
    box.querySelector('.fcta__top .fcta__line').addEventListener('click', function () { track('cta_line'); });

    // PC：QRの開閉
    var pcLine = box.querySelector('.fcta__pc-line');
    var qr = box.querySelector('.fcta__qr');
    pcLine.addEventListener('click', function () {
      var open = qr.classList.toggle('is-open');
      pcLine.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) track('cta_line_qr');
    });
    // QR画像が無いときは、QRの代わりにリンクだけ出す
    qr.querySelector('img').addEventListener('error', function () {
      this.style.display = 'none';
      var hint = qr.querySelector('span');
      if (hint) hint.style.display = 'none';
    });

    // 表示・非表示
    var blockers = 0;
    var targets = [];
    CONFIG.hideWhenVisible.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (el) {
        if (targets.indexOf(el) === -1) targets.push(el);
      });
    });

    function update() {
      var passedHero = window.scrollY > window.innerHeight * CONFIG.showAfter;
      box.classList.toggle('is-on', passedHero && blockers === 0);
    }

    if ('IntersectionObserver' in window && targets.length) {
      var seen = new Map();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { seen.set(e.target, e.isIntersecting); });
        blockers = 0;
        seen.forEach(function (v) { if (v) blockers++; });
        update();
      });
      targets.forEach(function (el) { io.observe(el); });
    }

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
