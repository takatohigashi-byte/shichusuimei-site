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
  var SHARE_URL = SITE_URL + '?openExternalBrowser=1';
  var BROWSER_NOTICE_KEY = 'a2hs-browser-notice-dismissed';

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
    '.a2hs-close{display:block;margin:14px auto 0;font:inherit;font-size:.9rem;font-weight:bold;color:#a0708c;background:#fff;border:2px solid #f3d6e2;border-radius:999px;padding:6px 22px;cursor:pointer}',
    '.a2hs-browser-notice{position:fixed;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom, 0px));z-index:40;box-sizing:border-box;max-width:640px;max-height:50vh;overflow:auto;margin:0 auto;padding:12px 14px;background:#fff7fa;border:1.5px solid #e7dff0;border-radius:20px;box-shadow:0 8px 28px rgba(185,163,227,.28);color:#4a3b47;line-height:1.6}',
    '.a2hs-browser-notice h2{margin:0 0 4px;font-size:1rem;color:#7a4a66}',
    '.a2hs-browser-notice p{margin:0 0 8px;font-size:.86rem}',
    '.a2hs-browser-notice .a2hs-button,.a2hs-browser-notice .a2hs-close{margin:0;padding:6px 16px}',
    '.a2hs-browser-notice input{box-sizing:border-box;width:100%;margin-top:8px;font:inherit;font-size:16px}',
    '.a2hs-browser-notice [role=status]:empty{display:none}',
    '@media print{.a2hs-browser-space{display:none}}'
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
          await navigator.clipboard.writeText(SHARE_URL);
          copyButton.textContent = 'コピーしました';
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () {
            copyButton.textContent = 'リンクをコピー';
          }, 2000);
        } catch (error) {
          var urlText = overlay.querySelector('.a2hs-url');
          urlText.textContent = SHARE_URL;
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

  function showBrowserNotice() {
    var ua = navigator.userAgent || '';
    var instructions;
    if (ua.indexOf('Line/') !== -1) {
      if (/iPhone|iPad/i.test(ua)) {
        instructions = '右下の『…』を押して『Safariで開く』→ 共有ボタンから『ホーム画面に追加』';
      } else if (/Android/i.test(ua)) {
        instructions = '下のメニューから『デフォルトのブラウザで開く』→ Chromeの『︙』から『ホーム画面に追加』';
      } else {
        instructions = 'メニューから外部ブラウザで開き、開いたブラウザで『ホーム画面に追加』';
      }
    } else if (ua.indexOf('Instagram') !== -1) {
      instructions = '右上の『…』を押して『外部ブラウザで開く』→ 開いたブラウザで『ホーム画面に追加』';
    } else {
      return;
    }

    try {
      if (window.sessionStorage.getItem(BROWSER_NOTICE_KEY)) return;
    } catch (error) { /* ストレージが制限されていても案内を表示します */ }

    var space = document.createElement('div');
    space.className = 'a2hs-browser-space';
    space.innerHTML = '<aside class="a2hs-browser-notice" aria-labelledby="a2hs-browser-title">'
      + '<h2 id="a2hs-browser-title">ホーム画面に登録するには、ブラウザで開き直してね</h2>'
      + '<p>' + instructions + '</p><div class="a2hs-actions">'
      + '<button type="button" class="a2hs-button">URLをコピー</button>'
      + '<button type="button" class="a2hs-close">閉じる</button></div>'
      + '<input type="text" aria-label="サイトURL" readonly hidden>'
      + '<p role="status"></p></aside>';
    document.body.appendChild(space);

    var notice = space.querySelector('aside');
    var url = notice.querySelector('input');
    var status = notice.querySelector('[role=status]');
    url.value = SITE_URL;

    function updateSpace() {
      var bottom = parseFloat(window.getComputedStyle(notice).bottom) || 0;
      space.style.height = (notice.offsetHeight + bottom + 8) + 'px';
    }
    var observer;
    if (typeof window.ResizeObserver === 'function') {
      observer = new window.ResizeObserver(updateSpace);
      observer.observe(notice);
    }
    window.addEventListener('resize', updateSpace);
    updateSpace();

    notice.querySelector('.a2hs-button').addEventListener('click', async function () {
      try {
        await navigator.clipboard.writeText(SITE_URL);
        url.hidden = true;
        status.textContent = 'コピーしました';
      } catch (error) {
        url.hidden = false;
        url.focus();
        url.select();
        url.setSelectionRange(0, url.value.length);
        var copied = false;
        try {
          copied = document.execCommand('copy');
        } catch (copyError) { /* 選択済みのURLを手動でコピーできます */ }
        status.textContent = copied ? 'コピーしました' : '選択したURLをコピーしてね';
      }
      updateSpace();
    });
    notice.querySelector('.a2hs-close').addEventListener('click', function () {
      try {
        window.sessionStorage.setItem(BROWSER_NOTICE_KEY, '1');
      } catch (error) { /* ストレージが制限されていても閉じます */ }
      if (observer) observer.disconnect();
      window.removeEventListener('resize', updateSpace);
      space.remove();
    });
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var standalone = isStandalone();
    if (!standalone) showBrowserNotice();

    var banners = document.querySelectorAll('.a2hs-banner');
    if (!banners.length) return;
    var installModal = null;
    var shareModal = null;
    function showShareModal() {
      if (!shareModal) shareModal = buildModal(true);
      shareModal.hidden = false;
    }

    function shareSite() {
      if (typeof navigator.share === 'function') {
        navigator.share({ title: document.title, url: SHARE_URL }).catch(function (error) {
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
