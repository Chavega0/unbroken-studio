{
  // Etiqueta al pasar el cursor, tocar o enfocar una marca con data-t
  const tip = document.getElementById('tip');
  const show = (el, x, y) => {
    tip.textContent = el.dataset.t;
    tip.classList.add('on');
    const w = tip.offsetWidth, h = tip.offsetHeight;
    tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2)) + 'px';
    tip.style.top = (y - h - 14 > 8 ? y - h - 14 : y + 18) + 'px';
  };
  const hide = () => tip.classList.remove('on');
  addEventListener('pointermove', e => { const el = e.target.closest?.('[data-t]'); el ? show(el, e.clientX, e.clientY) : hide(); });
  addEventListener('pointerdown', e => { const el = e.target.closest?.('[data-t]'); if (el) show(el, e.clientX, e.clientY); });
  addEventListener('focusin', e => { const el = e.target.closest?.('[data-t]'); if (el && el.matches(':focus-visible')) { const r = el.getBoundingClientRect(); show(el, r.left + r.width / 2, r.top); } });
  addEventListener('focusout', hide);
  addEventListener('scroll', hide, { passive: true });

  // Barra de costo fijo: cuántos socios pagan la operación
  const inp = document.getElementById('costo-fijo'), top = 240000 / 1299;
  const money = n => '$' + Math.round(n).toLocaleString('en-US');
  const draw = () => {
    const f = +inp.value;
    document.getElementById('costo-ver').textContent = money(f);
    document.getElementById('costo-precio').textContent = money(f / 100);
    for (const i of document.querySelectorAll('#costo-bars i')) {
      const n = Math.ceil(f / +i.dataset.p);
      i.style.setProperty('--w', (n / top * 100).toFixed(1) + '%');
      i.nextElementSibling.textContent = n;
    }
  };
  inp.addEventListener('input', draw);
  draw();
}
