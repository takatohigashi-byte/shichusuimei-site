/* 「ホーム画面に追加」ボタンの動き
   - Android / Chrome：ブラウザのインストール案内をそのまま出します
   - iPhone Safari：共有ボタンからの追加方法を、案内の窓で知らせます
   - ホーム画面から開いているときは、共有ボタンを出します */
(function () {
  'use strict';

  /* Service Worker の登録（Androidでホーム画面に追加できるようにするため） */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 登録できなくても通常の表示は続けます */ });
    });
  }

  var deferredPrompt = null;
  var SITE_URL = 'https://shichu-techo.com/';

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
  });

  function isStandalone() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
      || window.navigator.standalone === true;
  }

  function isIOS() {
    var ua = window.navigator.userAgent || '';
    return /iphone|ipad|ipod/i.test(ua)
      || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  }

  var CSS = [
    '.a2hs-banner{text-align:center;margin:14px auto 0;padding:0 18px}',
    '.a2hs-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:8px}',
    '.a2hs-button{font:inherit;font-size:.95rem;font-weight:bold;letter-spacing:.08em;color:#fff;background:linear-gradient(135deg,#f49bbd,#c3a6ee);border:none;border-radius:999px;padding:10px 28px;cursor:pointer;box-shadow:0 4px 12px rgba(232,127,166,.35)}',
    '@media(max-width:420px){.a2hs-actions .a2hs-button{padding-inline:12px;letter-spacing:normal}}',
    '.a2hs-note{margin:6px 0 0;font-size:.8rem;color:#9a8494}',
    '.a2hs-overlay{position:fixed;inset:0;background:rgba(74,59,71,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}',
    '.a2hs-overlay[hidden]{display:none}',
    '.a2hs-modal{background:#fff;border-radius:22px;max-width:420px;width:100%;padding:22px 22px 18px;box-shadow:0 10px 30px rgba(185,163,227,.35);color:#4a3b47;line-height:1.8}',
    '.a2hs-modal h3{margin:0 0 10px;font-size:1rem;color:#c45a86}',
    '.a2hs-modal h3:before{content:"\\2661 ";color:#e87fa6}',
    '.a2hs-modal p{margin:0 0 10px;font-size:.92rem}',
    '.a2hs-modal .a2hs-share{display:inline-block;vertical-align:-3px;margin:0 2px}',
    '.a2hs-modal--share{text-align:center;max-height:100%;overflow:auto;box-sizing:border-box}',
    '.a2hs-qr{display:block;width:240px;max-width:100%;height:auto;margin:0 auto}',
    '.a2hs-modal .a2hs-url{font-size:1.3rem;font-weight:bold;overflow-wrap:anywhere}',
    '.a2hs-close{display:block;margin:14px auto 0;font:inherit;font-size:.9rem;font-weight:bold;color:#a0708c;background:#fff;border:2px solid #f3d6e2;border-radius:999px;padding:6px 22px;cursor:pointer}'
  ].join('\n');

  var SHARE_ICON = '<svg class="a2hs-share" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c45a86" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M7 8l5-5 5 5"/><path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/></svg>';

  function buildModal(forShare) {
    var overlay = document.createElement('div');
    overlay.className = 'a2hs-overlay';
    overlay.hidden = true;
    var title = forShare ? '友達に教える方法' : 'ホーム画面に追加する方法';
    var modalClass = forShare ? 'a2hs-modal a2hs-modal--share' : 'a2hs-modal';
    var bodyHtml;
    if (forShare) {
      bodyHtml = '<img class="a2hs-qr" src="qr-shichu-techo.svg" alt="QRコード" width="480" height="480">'
        + '<p class="a2hs-url">shichu-techo.com</p>'
        + '<p>友達のスマホのカメラで、このQRコードを読み取ってもらってね。</p>';
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        bodyHtml += '<button type="button" class="a2hs-button a2hs-copy">リンクをコピー</button>';
      }
    } else if (isIOS()) {
      bodyHtml = '<p>画面の下（iPadでは上）にある' + SHARE_ICON + ' 共有ボタンを押してね。</p>'
        + '<p>出てきたメニューの中から「ホーム画面に追加」を選ぶと、このサイトのアイコンがホーム画面に置けます。</p>'
        + '<p>ホーム画面に置くと、次からアプリみたいにすぐ開けます。</p>';
    } else {
      bodyHtml = '<p>ブラウザのメニュー（「︙」や「…」のマーク）を開いて、「ホーム画面に追加」または「アプリをインストール」を選んでね。</p>'
        + '<p>ホーム画面に置くと、次からアプリみたいにすぐ開けます。</p>';
    }
    overlay.innerHTML = '<div class="' + modalClass + '" role="dialog" aria-modal="true" aria-label="' + title + '">'
      + '<h3>' + title + '</h3>' + bodyHtml
      + '<button type="button" class="a2hs-close">閉じる</button></div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) overlay.hidden = true;
    });
    overlay.querySelector('.a2hs-close').addEventListener('click', function () {
      overlay.hidden = true;
    });
    var copyButton = overlay.querySelector('.a2hs-copy');
    if (copyButton) {
      var copyTimer;
      copyButton.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(SITE_URL);
          copyButton.textContent = 'コピーしました';
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyButton.textContent = 'リンクをコピー';
          }, 2000);
        } catch (error) {
          var urlText = overlay.querySelector('.a2hs-url');
          urlText.textContent = SITE_URL;
          var range = document.createRange();
          range.selectNodeContents(urlText);
          var selection = window.getSelection();
          if (selection) {
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
      });
    }
    return overlay;
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var banners = document.querySelectorAll('.a2hs-banner');
    if (!banners.length) return;
    var standalone = isStandalone();
    var installModal = null;
    var shareModal = null;
    function showShareModal() {
      if (!shareModal) shareModal = buildModal(true);
      shareModal.hidden = false;
    }

    function shareSite() {
      if (typeof navigator.share === 'function') {
        navigator.share({ title: document.title, url: SITE_URL }).catch(function (error) {
          if (error.name !== 'AbortError') showShareModal();
        });
      } else {
        showShareModal();
      }
    }

    function installSite() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
      } else {
        if (!installModal) installModal = buildModal(false);
        installModal.hidden = false;
      }
    }

    Array.prototype.forEach.call(banners, function (banner) {
      banner.hidden = false;
      var installButton = banner.querySelector('.a2hs-install');
      var shareButton = banner.querySelector('.a2hs-friend');
      installButton.hidden = standalone;
      installButton.addEventListener('click', installSite);
      shareButton.addEventListener('click', shareSite);
      if (standalone) {
        var note = banner.querySelector('.a2hs-note');
        if (note) note.textContent = 'QRコードと共有で、このサイトを友達に送れます';
      }
    });

    window.addEventListener('appinstalled', function () {
      if (standalone) return;
      Array.prototype.forEach.call(banners, function (banner) {
        banner.querySelector('.a2hs-install').hidden = true;
        banner.querySelector('.a2hs-note').hidden = true;
      });
      if (installModal) installModal.hidden = true;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
