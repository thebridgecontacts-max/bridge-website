// Contact form handler — submits the Divi form to Formspree via fetch.
// SETUP: create a form at https://formspree.io (send to thebridgecontacts@gmail.com),
// then replace YOUR_FORM_ID below with the ID Formspree gives you (e.g. "xabcwxyz").
(function () {
  var FORMSPREE_ENDPOINT = 'https://formspree.io/f/mqejjgjk';

  function init() {
    var form = document.querySelector('form.et_pb_contact_form');
    if (!form) return;

    var status = document.createElement('div');
    status.className = 'bfa-form-status';
    status.style.cssText = 'margin-top:16px;font-size:16px;font-weight:600;';
    form.appendChild(status);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      e.stopImmediatePropagation();

      var get = function (suffix) {
        var el = form.querySelector('[name^="et_pb_contact_' + suffix + '"]');
        return el ? el.value.trim() : '';
      };
      var first = get('first_name'), last = get('last_name');
      var email = get('email'), phone = get('phone'), message = get('message');

      if (!first || !email || !message) {
        status.style.color = '#c0392b';
        status.textContent = 'Please fill in your name, email, and message.';
        return;
      }
      if (FORMSPREE_ENDPOINT.indexOf('YOUR_FORM_ID') !== -1) {
        status.style.color = '#c0392b';
        status.textContent = 'Form not configured yet (set the Formspree endpoint).';
        return;
      }

      var btn = form.querySelector('button[type="submit"], .et_pb_contact_submit');
      if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
      status.style.color = '#0f2d55';
      status.textContent = 'Sending…';

      fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: first + ' ' + last,
          email: email,
          phone: phone,
          message: message,
          _subject: 'New contact form submission — Bridge For All'
        })
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
        .then(function (res) {
          if (res.ok) {
            form.reset();
            status.style.color = '#1e7e34';
            status.textContent = 'Thank you! Your message has been sent.';
          } else {
            status.style.color = '#c0392b';
            status.textContent = (res.d && res.d.error) || 'Something went wrong. Please email us directly.';
          }
        })
        .catch(function () {
          status.style.color = '#c0392b';
          status.textContent = 'Network error. Please email thebridgecontacts@gmail.com directly.';
        })
        .finally(function () {
          if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
        });
    }, true);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
