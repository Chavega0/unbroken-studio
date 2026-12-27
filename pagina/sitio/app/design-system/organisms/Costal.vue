<script setup lang="ts">
  import { onBeforeUnmount, onMounted, ref } from 'vue'

  import Foto from '@/design-system/molecules/Foto.vue'
  import { Button } from '@/design-system/primitives/button'

  /**
   * El costal de la portada. Cuelga del techo, se mece solo y responde a cada golpe: el cuero se hunde, suelta polvo y se va.
   * Lo ancho lo pone quien lo usa; lo alto sale de la imagen. Con menos movimiento se queda quieto y solo cuenta.
   */
  const props = defineProps<{ van: number }>()
  const emit = defineEmits<{ golpe: [] }>()

  const caja = ref<HTMLElement>()
  const cuerpo = ref<HTMLElement>()
  const lienzo = ref<HTMLCanvasElement>()
  const hundido = ref(false)
  const listo = ref(false)
  /** Aparece cuando su imagen ya bajó, no a pedazos. */
  const llego = ref(false)
  const saltos = ref<{ id: number; n: number; x: number; y: number; a: number }[]>([])

  interface Grano { x: number; y: number; vx: number; vy: number; r: number; vida: number; dura: number; nube: boolean }
  let granos: Grano[] = []
  let lado = 0
  let vLado = 0
  let fondo = 0
  let vFondo = 0
  let giro = 0
  let vGiro = 0
  let antes = 0
  let cuadro = 0
  let suelta = 0
  let folio = 0
  let quieto = false
  let aLaVista = true
  let tinta = ''
  let limpio = true
  let mira: IntersectionObserver | undefined

  /** Un péndulo pesado: tarda casi dos segundos en ir y volver, y se calma solo. */
  function paso(t: number) {
    cuadro = 0
    const dt = Math.min((t - antes) / 1000 || 0, 1 / 30)
    antes = t
    const mece = Math.sin(t / 1300) * 0.55
    vLado += (-11 * (lado - mece) - 0.5 * vLado) * dt
    vFondo += (-11 * fondo - 0.85 * vFondo) * dt
    vGiro += (-30 * giro - 1.1 * vGiro) * dt
    lado += vLado * dt
    fondo += vFondo * dt
    giro += vGiro * dt
    if (cuerpo.value) cuerpo.value.style.transform = `perspective(75rem) rotateZ(${lado.toFixed(3)}deg) rotateX(${(-fondo).toFixed(3)}deg) rotateY(${giro.toFixed(3)}deg)`
    pinta(dt)
    sigue()
  }
  function sigue() {
    if (!cuadro && aLaVista && !quieto) cuadro = requestAnimationFrame(paso)
  }

  /** El polvo que sueltan los golpes. */
  function pinta(dt: number) {
    if (limpio && !granos.length) return
    const l = lienzo.value
    const c = l?.getContext('2d')
    if (!l || !c) return
    const escala = Math.min(window.devicePixelRatio || 1, 2)
    const w = Math.round(l.clientWidth * escala)
    const h = Math.round(l.clientHeight * escala)
    if (l.width !== w || l.height !== h) {
      l.width = w
      l.height = h
    }
    c.clearRect(0, 0, w, h)
    limpio = !granos.length
    if (limpio) return
    c.fillStyle = tinta
    for (const g of granos) {
      g.vida += dt
      g.vx *= 1 - 2.4 * dt
      g.vy = g.vy * (1 - 2.4 * dt) + (g.nube ? -14 : 210) * dt
      g.x += g.vx * dt
      g.y += g.vy * dt
      const q = g.vida / g.dura
      if (q >= 1) continue
      c.globalAlpha = (g.nube ? 0.045 : 0.85) * (1 - q) ** 1.5
      c.beginPath()
      c.arc(g.x * escala, g.y * escala, g.r * escala * (g.nube ? 1 + q * 2.6 : 1), 0, 7)
      c.fill()
    }
    c.globalAlpha = 1
    granos = granos.filter(g => g.vida < g.dura)
  }
  const tope = (v: number, m: number) => Math.max(-m, Math.min(m, v))
  const azar = (a: number, b: number) => a + Math.random() * (b - a)
  function polvo(x: number, y: number) {
    for (let i = 0; i < 44; i++) {
      const a = azar(0, Math.PI * 2)
      const v = azar(40, 330)
      granos.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 60, r: azar(0.5, 1.7), vida: 0, dura: azar(0.5, 1.3), nube: false })
    }
    for (let i = 0; i < 9; i++) granos.push({ x: x + azar(-24, 24), y: y + azar(-18, 18), vx: azar(-70, 70), vy: azar(-50, 20), r: azar(14, 34), vida: 0, dura: azar(0.6, 1.2), nube: true })
  }

  function pega(e: MouseEvent) {
    const n = (props.van % 12) + 1
    emit('golpe')
    if ('vibrate' in navigator) navigator.vibrate(18)
    const b = e.currentTarget instanceof HTMLElement ? e.currentTarget.getBoundingClientRect() : null
    const c = caja.value?.getBoundingClientRect()
    if (!b || !c || quieto) return
    // Con el teclado no hay punto: el golpe va al centro.
    const x = e.detail ? (e.clientX - b.left) / b.width : azar(0.4, 0.6)
    const y = e.detail ? (e.clientY - b.top) / b.height : azar(0.35, 0.5)
    // Varios golpes seguidos lo mantienen lejos, pero no lo levantan más.
    vLado = tope(vLado + (0.5 - x) * 34 + azar(-5, 5), 24)
    vFondo = tope(vFondo + azar(24, 30), fondo > 5 ? 12 : 30)
    vGiro = tope(vGiro + (x - 0.5) * 90, 60)
    hundido.value = true
    window.clearTimeout(suelta)
    suelta = window.setTimeout(() => { hundido.value = false }, 90)
    const px = b.left - c.left + x * b.width
    const py = b.top - c.top + y * b.height
    polvo(px + c.width * 0.75, py)
    saltos.value = [{ id: ++folio, n, x: px, y: py, a: azar(-9, 9) }]
    sigue()
  }
  const quita = (id: number) => { saltos.value = saltos.value.filter(s => s.id !== id) }

  onMounted(() => {
    quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const c = caja.value
    if (!c || quieto) return
    tinta = getComputedStyle(c).color
    // Llega moviéndose, como si alguien acabara de pegarle.
    vLado = 17
    vFondo = 14
    mira = new IntersectionObserver(([x]) => {
      aLaVista = Boolean(x?.isIntersecting)
      antes = performance.now()
      sigue()
    })
    mira.observe(c)
    listo.value = true
  })
  onBeforeUnmount(() => {
    aLaVista = false
    cancelAnimationFrame(cuadro)
    window.clearTimeout(suelta)
    mira?.disconnect()
  })
</script>

<template>
  <div ref="caja" class="relative">
    <div ref="cuerpo" class="costal relative will-change-transform" :class="llego ? 'opacity-100' : 'opacity-0'" @load.capture="llego = true">
      <Foto nombre="costal" :ancho="668" :alto="3193" prisa />
      <div v-if="listo" class="absolute inset-0" :class="hundido ? 'opacity-100' : 'costal-vuelve opacity-0'"><Foto nombre="costal-golpe" :ancho="668" :alto="3193" /></div>
      <Button variant="band-ghost" class="costal-boton absolute inset-x-0 h-auto min-h-0 touch-manipulation rounded-3xl p-0 hover:bg-transparent active:not-aria-[haspopup]:translate-y-0" aria-label="Pégale al costal" @click="pega" />
    </div>
    <canvas ref="lienzo" class="pointer-events-none absolute top-0 left-[-75%] h-full w-[250%]" aria-hidden="true" />
    <span
      v-for="s in saltos"
      :key="s.id"
      class="costal-hit font-heading pointer-events-none absolute text-4xl font-extrabold tracking-tight whitespace-nowrap sm:text-6xl"
      :style="{ left: `${s.x}px`, top: `${s.y}px`, '--a': `${s.a}deg` }"
      aria-hidden="true"
      @animationend="quita(s.id)"
    >HIT {{ s.n }}</span>
  </div>
</template>

<style scoped>
  .costal {
    transform-origin: 50% 0;
    transition: opacity 350ms ease-out;
  }
  /* El cuero, sin la cadena. */
  .costal-boton {
    top: 39%;
    bottom: 1%;
  }
  .costal-vuelve {
    transition: opacity 260ms ease-out;
  }
  /* El contorno negro lo separa del borde claro del costal. */
  .costal-hit {
    -webkit-text-stroke: 0.16em var(--band);
    paint-order: stroke fill;
    animation: costal-hit 700ms cubic-bezier(0.15, 0.85, 0.3, 1) both;
  }
  @keyframes costal-hit {
    0% {
      opacity: 0;
      transform: translate(-50%, -50%) rotate(var(--a)) scale(0.6);
    }
    14% {
      opacity: 1;
      transform: translate(-50%, -70%) rotate(var(--a)) scale(1.12);
    }
    60% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translate(-50%, -190%) rotate(var(--a)) scale(1);
    }
  }
</style>
