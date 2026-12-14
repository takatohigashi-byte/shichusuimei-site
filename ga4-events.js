// 本体各ページの共通操作。リンク先や画面の内容は送らない。
(function () {
  document.addEventListener('click', function (event) {
    if (!(typeof gtag === 'function' && event.target.closest)) return;
    if (event.target.closest('a[href="/blog/"]')) {
      gtag('event', 'column_click');
    } else if (event.target.closest('button.a2hs-friend')) {
      // install.js の shareSite が最初に開く方法。共有完了は判定しない。
      gtag('event', 'share_click', {
        method: typeof navigator.share === 'function' ? 'web_share' : 'share_modal'
      });
    }
  });

  // 独立した図鑑ページ。トップのモーダルは app.js の openZukan で計測する。
  if (location.pathname.endsWith('/zukan.html')) {
    function trackTerm() {
      var id;
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { return; }
      if (/^(t-|d-)/.test(id) && document.getElementById(id) && typeof gtag === 'function') {
        gtag('event', 'zukan_open');
      }
    }
    trackTerm();
    window.addEventListener('hashchange', trackTerm);
  }
})();
