/* Supporter care form: validates in the browser and confirms that nothing was sent. */
(function () {
  'use strict';
  const { $, $$, esc, hasG, reduce } = window.GC;
  const form = $('#careForm');
  if (!form) return;
  const done = $('#careDone');
  const topic = new URLSearchParams(location.search).get('topic');
  if (topic && $(`#ctopic option[value="${CSS.escape(topic)}"]`)) $('#ctopic').value = topic;
  const last = (GC.store.get('receipts', []).slice(-1)[0]) || null;
  if (last) { $('#creceipt').placeholder = last.no; }

  function check(el, ok, text) {
    el.setAttribute('aria-invalid', ok ? 'false' : 'true');
    $('#' + el.id + '-err').textContent = ok ? '' : text;
    return ok;
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const n = $('#cname'), m = $('#cemail'), t = $('#cmsg');
    const res = [
      [n, check(n, !!n.value.trim(), 'Add your name.')],
      [m, check(m, !!m.value.trim() && m.checkValidity(), 'Add an email like name@example.com so we can reply.')],
      [t, check(t, t.value.trim().length >= 10, 'Tell us a little more, at least ten characters.')]
    ];
    const bad = res.find((r) => !r[1]);
    if (bad) { bad[0].focus(); return; }
    const first = n.value.trim().split(/\s+/)[0];
    const topicTxt = $('#ctopic').selectedOptions[0].textContent;
    done.innerHTML = `<h3 id="done-h">Thanks, ${esc(first)}.</h3>
      <p>This is a demo site, so nothing was sent. On the real GreenCanopy, Priya in supporter care would reply about “${esc(topicTxt.toLowerCase())}” within two working days.</p>
      <button class="btn" type="button" id="careAgain">Write another message</button>`;
    form.hidden = true;
    done.hidden = false;
    done.focus();
    if (hasG && !reduce) gsap.from(done, { y: 60, rotate: 3, transformOrigin: '0% 100%', opacity: 0, duration: 1.1, ease: 'expo.out' });
    $('#careAgain').addEventListener('click', () => { form.reset(); done.hidden = true; form.hidden = false; $('#cname').focus(); });
  });
  $$('input,textarea', form).forEach((el) => el.addEventListener('input', () => { if (el.getAttribute('aria-invalid') === 'true') el.setAttribute('aria-invalid', 'false'); }));
})();
