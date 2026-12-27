/* The taco counter and the walking taco. Prices only, no animation. */
(() => {
  const S = window.Salinas, { $, $$ } = S
  const street = JSON.parse($('#street').textContent)
  const pick = () => street[$('[name=tort]:checked').value][$('[name=count]:checked').value]
  function count() {
    const n = +$('[name=count]:checked').value, it = pick()
    $('[data-m-total]').textContent = it.price.toFixed(2); $('[data-m-each]').textContent = (it.price / n).toFixed(2)
  }
  $$('[name=tort],[name=count]').forEach((i) => i.addEventListener('change', count)); count()
  $('[data-math-add]').addEventListener('click', () => S.add(pick()))

  const size = () => +$('[name=size]:checked').value
  const total = () => { $('[data-sale]').textContent = size().toFixed(2) }
  $$('[name=size]').forEach((i) => i.addEventListener('change', total)); total()
  $('[data-bag-add]').addEventListener('click', () => { const n = size(); S.add({ id: `walking-${n}`, en: `$${n} Walking Taco`, es: `Walking Taco de $${n}`, price: n }) })
})()
