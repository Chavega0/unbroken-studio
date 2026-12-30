(() => {
  const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)]
  // Copiar un texto
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-copiar]'); if (!b) return
    const c = b.closest('.msj, .ini-b')?.querySelector('.copia'); if (!c) return
    const x = $$('p', c).length ? $$('p', c).map(p => p.textContent.trim()).join('\n') : c.textContent.trim(), antes = b.textContent
    try { await navigator.clipboard.writeText(x); b.textContent = 'Copiado' } catch { const r = document.createRange(); r.selectNodeContents(c); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Seleccionado' }
    setTimeout(() => { b.textContent = antes }, 1600)
  })
  // Casillas que se guardan en este navegador
  const LLAVE = 'unbroken-guia-casillas'
  const lee = () => { try { return JSON.parse(localStorage.getItem(LLAVE) || '{}') } catch { return {} } }
  const cuenta = () => $$('[data-avance]').forEach(p => { const x = $$('[data-casilla]', p.closest('section')), n = x.filter(c => c.checked).length; p.textContent = `${n} de ${x.length} listas` })
  const v = lee(); $$('[data-casilla]').forEach(c => { c.checked = Boolean(v[c.dataset.casilla]) }); cuenta()
  document.addEventListener('change', e => { const c = e.target.closest('[data-casilla]'); if (!c) return; const x = lee(); if (c.checked) x[c.dataset.casilla] = 1; else delete x[c.dataset.casilla]; try { localStorage.setItem(LLAVE, JSON.stringify(x)) } catch {} cuenta() })
  // Filtro de automatizaciones
  $$('[data-filtro]').forEach(b => b.addEventListener('click', () => {
    $$('[data-filtro]').forEach(x => x.setAttribute('aria-pressed', String(x === b)))
    const f = b.dataset.filtro
    $$('.auto-d').forEach(d => { d.hidden = !(f === 'todas' || (f === 'primero' ? d.dataset.w === '1' : d.dataset.g === f)) })
    $$('.auto-g').forEach(g => { g.hidden = !$$('.auto-d', g).some(d => !d.hidden) })
  }))
  // Abrir y cerrar todo
  $$('[data-abre]').forEach(b => b.addEventListener('click', () => {
    const ds = $$('details', $('#' + b.dataset.abre)), abre = ds.some(d => !d.open && !d.hidden)
    ds.forEach(d => { d.open = abre }); b.textContent = abre ? 'Cerrar todas' : 'Abrir todas'
  }))
  // Una liga a algo que está dentro de una parte cerrada la abre
  const ve = () => {
    const x = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!x) return
    if (x.matches('.auto-d') && x.hidden) $('[data-filtro=todas]').click()
    let d = x.closest('details'), abrio = false; while (d) { if (!d.open) { d.open = true; abrio = true } d = d.parentElement.closest('details') }
    if (abrio || x.matches('details')) x.scrollIntoView()
  }
  addEventListener('hashchange', ve); ve()
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash) setTimeout(ve) })
  // El índice sigue la lectura
  const ligas = new Map($$('.indice a').map(a => [a.getAttribute('href').slice(1), a])), secs = $$('main section[id]')
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(() => {
      const y = innerHeight * .3; let s = null; for (const x of secs) if (x.getBoundingClientRect().top <= y) s = x
      ligas.forEach(a => a.removeAttribute('aria-current')); const a = s && ligas.get(s.id); if (!a) return
      a.setAttribute('aria-current', 'true'); const c = a.closest('.indice'); if (c.scrollHeight > c.clientHeight + 4) { const r = a.getBoundingClientRect(), q = c.getBoundingClientRect(); if (r.top < q.top + 40 || r.bottom > q.bottom - 40) c.scrollTop += r.top - q.top - q.height / 2 }
    }, { rootMargin: '-30% 0px -69% 0px' }); secs.forEach(s => io.observe(s))
  }
  const v4 = $('.mood video'); if (v4 && matchMedia('(prefers-reduced-motion: reduce)').matches) { v4.autoplay = false; v4.pause() }
  const m = $('.indice-m'); if (m) m.addEventListener('click', e => { if (e.target.closest('a')) m.open = false })
})()
