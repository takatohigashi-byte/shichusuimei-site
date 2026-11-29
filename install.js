/* 「ホーム画面に追加」ボタンの動き
   - Android / Chrome：ブラウザのインストール案内をそのまま出します
   - iPhone Safari：共有ボタンからの追加方法を、案内の窓で知らせます
   - すでにホーム画面から開いているときは、ボタンを出しません */
(function () {
  'use strict';

  /* Service Worker の登録（Androidでホーム画面に追加できるようにするため） */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 登録できなくても通常の表示は続けます */ });
    });
  }

  var deferredPrompt = null;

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
    '.a2hs-button{font:inherit;font-size:.95rem;font-weight:bold;letter-spacing:.08em;color:#fff;background:linear-gradient(135deg,#f49bbd,#c3a6ee);border:none;border-radius:999px;padding:10px 28px;cursor:pointer;box-shadow:0 4px 12px rgba(232,127,166,.35)}',
    '.a2hs-note{margin:6px 0 0;font-size:.8rem;color:#9a8494}',
    '.a2hs-overlay{position:fixed;inset:0;background:rgba(74,59,71,.45);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}',
    '.a2hs-overlay[hidden]{display:none}',
    '.a2hs-modal{background:#fff;border-radius:22px;max-width:420px;width:100%;padding:22px 22px 18px;box-shadow:0 10px 30px rgba(185,163,227,.35);color:#4a3b47;line-height:1.8}',
    '.a2hs-modal h3{margin:0 0 10px;font-size:1rem;color:#c45a86}',
    '.a2hs-modal h3:before{content:"\\2661 ";color:#e87fa6}',
    '.a2hs-modal p{margin:0 0 10px;font-size:.92rem}',
    '.a2hs-modal .a2hs-share{display:inline-block;vertical-align:-3px;margin:0 2px}',
    '.a2hs-close{display:block;margin:14px auto 0;font:inherit;font-size:.9rem;font-weight:bold;color:#a0708c;background:#fff;border:2px solid #f3d6e2;border-radius:999px;padding:6px 22px;cursor:pointer}'
  ].join('\n');

  var SHARE_ICON = '<svg class="a2hs-share" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c45a86" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V4"/><path d="M7 8l5-5 5 5"/><path d="M5 13v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/></svg>';

  function buildModal() {
    var overlay = document.createElement('div');
    overlay.className = 'a2hs-overlay';
    overlay.hidden = true;
    var bodyHtml;
    if (isIOS()) {
      bodyHtml = '<p>画面の下（iPadでは上）にある' + SHARE_ICON + ' 共有ボタンを押してね。</p>'
        + '<p>出てきたメニューの中から「ホーム画面に追加」を選ぶと、このサイトのアイコンがホーム画面に置けます。</p>'
        + '<p>ホーム画面に置くと、次からアプリみたいにすぐ開けます。</p>';
    } else {
      bodyHtml = '<p>ブラウザのメニュー（「︙」や「…」のマーク）を開いて、「ホーム画面に追加」または「アプリをインストール」を選んでね。</p>'
        + '<p>ホーム画面に置くと、次からアプリみたいにすぐ開けます。</p>';
    }
    overlay.innerHTML = '<div class="a2hs-modal" role="dialog" aria-modal="true" aria-label="ホーム画面に追加する方法">'
      + '<h3>ホーム画面に追加する方法</h3>' + bodyHtml
      + '<button type="button" class="a2hs-close">閉じる</button></div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function (event) {
      if (event.target === overlay) overlay.hidden = true;
    });
    overlay.querySelector('.a2hs-close').addEventListener('click', function () {
      overlay.hidden = true;
    });
    return overlay;
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var banners = document.querySelectorAll('.a2hs-banner');
    if (!banners.length) return;
    if (isStandalone()) return; /* ホーム画面から開いているときは出さない */

    var modal = null;
    function onClick() {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(function () { deferredPrompt = null; });
      } else {
        if (!modal) modal = buildModal();
        modal.hidden = false;
      }
    }

    Array.prototype.forEach.call(banners, function (banner) {
      banner.hidden = false;
      var button = banner.querySelector('.a2hs-button');
      if (button) button.addEventListener('click', onClick);
    });

    window.addEventListener('appinstalled', function () {
      Array.prototype.forEach.call(banners, function (banner) { banner.hidden = true; });
      if (modal) modal.hidden = true;
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
