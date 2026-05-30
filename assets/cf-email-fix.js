// Replacement for Cloudflare's email-decode.min.js (which 404s offline).
// Decodes obfuscated emails so they display and link correctly.
(function () {
  function decode(hex) {
    try {
      var key = parseInt(hex.substr(0, 2), 16), out = '';
      for (var i = 2; i < hex.length; i += 2) {
        out += String.fromCharCode(parseInt(hex.substr(i, 2), 16) ^ key);
      }
      return decodeURIComponent(escape(out));
    } catch (e) { return ''; }
  }

  function run() {
    // Decode <span class="__cf_email__" data-cfemail="...">
    document.querySelectorAll('.__cf_email__').forEach(function (el) {
      var email = decode(el.getAttribute('data-cfemail') || '');
      if (!email) return;
      el.textContent = email;
      el.classList.remove('__cf_email__');
      var a = el.closest('a');
      if (a && /email-protection/.test(a.getAttribute('href') || '')) {
        a.setAttribute('href', 'mailto:' + email);
      }
    });
    // Decode href="/cdn-cgi/l/email-protection#<hex>"
    document.querySelectorAll('a[href*="/cdn-cgi/l/email-protection"]').forEach(function (a) {
      var m = (a.getAttribute('href') || '').match(/#([a-f0-9]+)/i);
      if (!m) return;
      var email = decode(m[1]);
      if (email) {
        a.setAttribute('href', 'mailto:' + email);
        if (/\[email/.test(a.textContent)) a.textContent = email;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else { run(); }
})();
