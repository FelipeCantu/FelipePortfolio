(() => {
  const { $, $$, say } = window.Salinas, q = $('#q'), out = $('.find-n'), cats = $$('.cat'), links = $$('.cats a')
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  function run() {
    const w = norm(q.value).trim().split(/\s+/).filter(Boolean); let n = 0
    cats.forEach((c) => { let k = 0; $$('.items li', c).forEach((li) => { const s = norm(li.dataset.s), ok = w.every((x) => s.includes(x)); li.hidden = !ok; li.style.display = ok ? '' : 'none'; if (ok) k++ }); c.style.display = k ? '' : 'none'; n += k })
    $('.none').hidden = n > 0; out.textContent = w.length ? say(`${n} ${n === 1 ? 'match' : 'matches'}`, `${n} ${n === 1 ? 'resultado' : 'resultados'}`) : ''
  }
  q.addEventListener('input', run); document.addEventListener('lang', run)
  const bar = $('.cats-in')
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; links.forEach((l) => { const on = l.hash === '#' + e.target.id; l.classList.toggle('on', on); if (on) bar.scrollTo({ left: l.offsetLeft - bar.clientWidth / 2 + l.clientWidth / 2, behavior: window.Salinas.still ? 'auto' : 'smooth' }) }) }), { rootMargin: '-22% 0px -70% 0px' })
  cats.forEach((c) => io.observe(c))
})()
