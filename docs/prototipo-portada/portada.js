const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)]
const vivo = document.documentElement.classList.contains('vivo')
const barra = $('.barra'), escenario = $('.escenario'), cotizador = $('.cotizar')

/* ---------- El papel y el scroll ---------- */
if (vivo) {
  const vertical = matchMedia('(max-aspect-ratio: 5/4)')
  const lienzo = $('canvas'), ctx = lienzo.getContext('2d', { alpha: false }), video = $('video')
  const escenas = $$('[data-u]').map(e => ({ e, u: rango(e.dataset.u), t: rango(e.dataset.t) }))
  function rango(s) { return s.match(/^(-?[\d.]+)-(-?[\d.]+)$/).slice(1).map(Number) }

  // Pantallas de scroll -> segundos del corto. Donde el segundo se repite, la hoja espera quieta.
  const RUTA = [[0, 0], [.7, 2], [1.5, 2], [2.6, 8], [3.4, 10.6], [4.55, 20], [5.5, 20.5]]
  const PARADA = { ancho: [0, 1.1, 2.9, 5.2], alto: [0, 0, 1, 2] } // logo, Vendra, a la medida, Nexo
  const segundo = u => {
    const i = Math.max(1, RUTA.findIndex(p => p[0] >= u)), [a, b] = [RUTA[i - 1], RUTA[i]]
    return u >= 5.5 ? 20.5 : a[1] + (b[1] - a[1]) * Math.max(0, (u - a[0]) / (b[0] - a[0]))
  }

  // Cuadros: todos los del pliegue y uno de cada dos o cuatro en lo demás. Tiene que coincidir con la carpeta cuadros/.
  const CUADROS = [[1, 100, 1], [101, 180, 2], [181, 250, 4], [251, 384, 2], [385, 440, 1], [441, 501, 2]].flatMap(([a, b, p]) => Array.from({ length: Math.floor((b - a) / p) + 1 }, (_, i) => a + i * p))
  const fotos = new Map(), mapas = new Map()
  let pintado = 0, enCurso = 0, pedido = false
  // Se guardan como Blob: createImageBitmap(blob) decodifica fuera del hilo principal; con un <img> lo bloquea (15 fps contra 60).
  const traer = n => fotos.has(n) ? 0 : fetch(`cuadros/${String(n).padStart(3, '0')}.webp`).then(r => r.blob()).then(b => { fotos.set(n, b); mover() }, () => {})
  async function traerTodo() {
    if (pedido) return; pedido = true
    await Promise.all(CUADROS.slice(0, 20).map(traer))
    const t0 = performance.now(), abrir = ya => { const x = Math.min(1, (ya - t0) / 1500); RUTA[0][1] = .8 * (1 - (1 - x) ** 3); mover(); if (x < 1) requestAnimationFrame(abrir) }
    requestAnimationFrame(abrir)
    const cola = [...CUADROS.filter((_, i) => i % 8 === 0), ...CUADROS] // primero un esqueleto de todo el recorrido
    await Promise.all(Array.from({ length: 6 }, async () => { while (cola.length) await traer(cola.shift()) }))
  }
  function pintar(t, adelante) {
    const meta = Math.round(t * 24) + 1
    let i = CUADROS.findIndex(n => n >= meta); if (i < 0) i = CUADROS.length - 1
    // Decodifica el cuadro actual y los que vienen, de a seis, y suelta los que quedaron lejos.
    for (const k of [0, 1, 2, 3, 4, 5, 6, 7, 8, -1, -2]) {
      const n = CUADROS[i + k * adelante]
      if (enCurso >= 6 || !fotos.has(n) || mapas.has(n)) continue
      enCurso++; mapas.set(n, null)
      createImageBitmap(fotos.get(n)).then(b => mapas.has(n) ? mapas.set(n, b) : b.close(), () => mapas.delete(n)).finally(() => { enCurso--; mover() })
    }
    for (const [n, b] of mapas) if (Math.abs(CUADROS.indexOf(n) - i) > 14) { b?.close(); mapas.delete(n) }
    let n; for (let d = 0; d < 15 && !n; d++) n = [CUADROS[i - d], CUADROS[i + d]].find(x => mapas.get(x))
    if (!n || n === pintado) return
    ctx.drawImage(mapas.get(n), 0, 0); pintado = n
  }

  // Celular: cada escena tiene su segundo; hacia adelante el video corre hasta ahí, hacia atrás salta con un parpadeo.
  const METAS = [2.2, 9.5, 21.4]
  let escena = -1, cargado = null
  // Se baja completo (1 MB) para poder devolverse a cualquier escena sin depender del servidor.
  const cargar = () => cargado ??= fetch('../video/el-papel/el-papel-vertical' + (video.canPlayType('video/mp4; codecs="av01.0.08M.08"') ? '.av1.mp4' : '.mp4')).then(r => r.blob()).then(b => new Promise(ok => { video.onloadeddata = ok; video.src = URL.createObjectURL(b) }))
  async function llevarVideo(e) {
    if (e === escena) return
    escena = e; await cargar(); if (e !== escena) return
    if (METAS[e] > video.currentTime) {
      video.playbackRate = Math.min(4, Math.max(1.2, (METAS[e] - video.currentTime) / 3.6)) // cada paso dura unos 3,6 s
      try { await video.play() } catch { if (escena === e) video.currentTime = METAS[e] } // ahorro de batería: sin video, salta a la escena
    } else { video.pause(); video.style.opacity = 0; setTimeout(() => { video.currentTime = METAS[escena]; video.addEventListener('seeked', () => { video.style.opacity = 1 }, { once: true }) }, 160) }
    mover()
  }

  let u = null, cuadro = 0, antes = 0
  const mover = () => { cuadro ||= requestAnimationFrame(tic) }
  function tic(ya) {
    cuadro = 0
    const alto = vertical.matches, meta = scrollY / escenario.clientHeight, dt = Math.min(.05, (ya - antes) / 1000); antes = ya
    let t
    if (alto) {
      u = meta; llevarVideo(Math.min(2, Math.round(meta))); t = video.currentTime
      if (!video.paused) {
        if (t >= METAS[escena]) { video.pause(); if (t > METAS[escena] + .03) video.currentTime = t = METAS[escena] } // a velocidad alta se pasa unos cuadros
        mover()
      }
    } else {
      traerTodo()
      const previo = u ?? meta
      u = previo + (meta - previo) * (1 - Math.exp(-dt * 9)); if (Math.abs(meta - u) < .0008) u = meta; else mover()
      t = segundo(u); pintar(t, meta >= u ? 1 : -1)
    }
    for (const s of escenas) { const [a, b] = alto ? s.t : s.u, x = alto ? t : u; s.e.classList.toggle('on', x >= a && x < b) }
    const papel = cotizador.getBoundingClientRect().top < 40
    barra.dataset.tono = papel ? 'papel' : t > 12.1 ? 'noche' : 'dia'
    const activo = papel ? -1 : t > 12.1 ? 2 : t > 6 ? 1 : 0
    $$('.barra nav a').forEach((a, i) => i === activo ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
  }
  addEventListener('scroll', mover, { passive: true }); addEventListener('resize', mover); video.addEventListener('seeked', mover); mover()

  const ir = (n, behavior = 'smooth') => scrollTo({ top: PARADA[vertical.matches ? 'alto' : 'ancho'][n] * escenario.clientHeight, behavior })
  $$('[data-parada]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); ir(+a.dataset.parada); history.replaceState(null, '', a.dataset.parada === '0' ? location.pathname : a.hash) }))
  // Con teclado, llegar a un enlace de otra escena lleva a esa escena.
  $$('.escena').forEach((e, i) => e.addEventListener('focusin', () => { if (!$('.texto', e).classList.contains('on')) ir(i + 1, 'instant') }))
  const inicial = ['#vendra', '#medida', '#nexo'].indexOf(location.hash); if (inicial >= 0) requestAnimationFrame(() => ir(inicial + 1, 'instant'))
}

/* ---------- La cotización ---------- */
const FACTURA = 'Factura electrónica, hasta 400 documentos al año'
const CATALOGO = {
  vendra: { nombre: 'Vendra', logo: 'logos/vendra.svg', planes: {
    esencial: { nombre: 'Esencial', mes: 55000, instalacion: 250000, trae: ['1 punto de venta', 'Sin factura electrónica'] },
    comercio: { nombre: 'Comercio', mes: 80000, instalacion: 400000, trae: ['1 punto de venta', FACTURA] },
    multivendedor: { nombre: 'Multivendedor', mes: 160000, instalacion: 400000, trae: ['1 punto de venta', FACTURA, 'Cotizaciones, cartera e inventario'] },
    puntos: { nombre: 'Varios puntos', trae: ['Según tus puntos y tu temporada'] } } },
  medida: { nombre: 'A la medida', leyenda: '¿Qué quieres construir?', planes: {
    interno: { nombre: 'Software interno', trae: ['Aprobaciones, operaciones, inventarios, agendas'] },
    portal: { nombre: 'Portal para clientes', trae: ['Tus clientes consultan, solicitan o pagan sin llamar'] },
    saas: { nombre: 'Plataforma SaaS', trae: ['Producto multiempresa con roles y permisos'] },
    modernizar: { nombre: 'Modernizar una aplicación', trae: ['Pasarla a la web por etapas, sin parar la operación'] } } },
  nexo: { nombre: 'Nexo Taller', logo: 'logos/nexo-taller.svg', prueba: 30, planes: {
    basico: { nombre: 'Básico', mes: 99900, trae: ['3 usuarios', '150 órdenes al mes'] },
    profesional: { nombre: 'Profesional', mes: 199900, trae: ['10 usuarios', '600 órdenes al mes'] },
    empresa: { nombre: 'Empresa', mes: 399900, trae: ['Usuarios y órdenes sin límite'] } } },
}
const PAGOS = { mensual: 'Mes a mes', anual: 'Un año, con 15 % menos' }
const pesos = n => (n < 0 ? '−' : '') + '$' + Math.abs(Math.round(n)).toLocaleString('es-CO')

function cotizar(producto, plan, pago) {
  const c = CATALOGO[producto], p = c.planes[plan]
  if (!p.mes) return { total: null, lineas: [], despues: 'Depende del alcance. Lo definimos en una conversación.' }
  const anual = pago === 'anual', base = anual ? p.mes * 12 : p.mes, descuento = anual ? Math.round(base * .15) : 0
  const lineas = [[anual ? `12 meses de ${pesos(p.mes)}` : 'Primer mes', base], ...(descuento ? [['Descuento por pago anual', -descuento]] : []), ...(p.instalacion ? [['Instalación, una sola vez', p.instalacion]] : [])]
  const total = lineas.reduce((s, l) => s + l[1], 0)
  return { total, lineas, despues: c.prueba ? `Empiezas a pagar después de ${c.prueba} días de prueba.` : anual ? `Desde el segundo año, ${pesos(base - descuento)} al año.` : `Desde el segundo mes, ${pesos(p.mes)} al mes.` }
}
console.assert(cotizar('vendra', 'comercio', 'mensual').total === 480000 && cotizar('vendra', 'comercio', 'anual').total === 1216000 && cotizar('nexo', 'basico', 'anual').total === 1018980 && cotizar('medida', 'saas', 'anual').total === null, 'La cotización no cuadra')

const eleccion = { producto: 'vendra', plan: 'comercio', pago: 'mensual' }
let mostrado = 480000
const radios = (grupo, opciones) => { $(`[data-grupo=${grupo}]`).innerHTML = opciones.map(([v, html]) => `<label><input type="radio" name="${grupo}" value="${v}"${eleccion[grupo] === v ? ' checked' : ''}>${html}</label>`).join('') }
function elegirProducto(producto) {
  const c = CATALOGO[producto], ids = Object.keys(c.planes)
  eleccion.producto = producto; eleccion.plan = c.planes[ids[1]].mes ? ids[1] : ids[0]
  cotizador.dataset.producto = producto
  radios('producto', Object.entries(CATALOGO).map(([k, x]) => [k, x.nombre]))
  radios('plan', Object.entries(c.planes).map(([k, p]) => [k, `<b>${p.nombre}</b><span class="precio">${p.mes ? pesos(p.mes) + ' al mes' : producto === 'medida' ? '' : 'A cotizar'}</span><small>${p.trae.join('. ')}</small>`]))
  $('[data-leyenda]').textContent = c.leyenda ?? 'Elige el plan'
}
function imprimir(animar = true) {
  const { producto, plan, pago } = eleccion, c = CATALOGO[producto], p = c.planes[plan], q = cotizar(producto, plan, pago), logo = $('[data-logo]')
  $('[data-pago]').hidden = q.total === null
  logo.hidden = !c.logo; $('[data-marca]').hidden = !!c.logo; if (c.logo) { logo.src = c.logo; logo.alt = c.nombre }
  const vence = new Date(Date.now() + 15 * 864e5).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })
  $('[data-fecha]').textContent = q.total === null ? 'Propuesta por definir' : `Cotización válida hasta el ${vence}`
  const caja = $('[data-lineas]')
  caja.innerHTML = `<dl><dt class="fuerte">${c.logo ? 'Plan ' : ''}${p.nombre}</dt>${p.trae.map(x => `<dt class="nota">${x}</dt>`).join('')}</dl>${q.lineas.length ? `<dl>${q.lineas.map(([n, v]) => `<dt>${n}</dt><dd>${pesos(v)}</dd>`).join('')}</dl>` : ''}`
  $('[data-total-nombre]').textContent = q.total === null ? 'Precio' : 'Primer pago'
  $('[data-despues]').textContent = q.despues
  $('[data-pedir]').textContent = q.total === null ? 'Hablar por WhatsApp' : 'Pedirla por WhatsApp'
  $('[data-pdf]').hidden = q.total === null
  const texto = q.total === null ? `Hola, quiero hablar de ${producto === 'medida' ? 'un proyecto a la medida' : c.nombre}: ${p.nombre}.` : `Hola, quiero esta cotización: ${c.nombre}, plan ${p.nombre}, pago ${pago}. Primer pago: ${pesos(q.total)}.`
  $('[data-pedir]').href = `https://wa.me/573155508627?text=${encodeURIComponent(texto)}`
  const salida = $('[data-total]'), desde = mostrado; mostrado = q.total ?? 0
  if (animar && vivo) { caja.classList.remove('imprime'); void caja.offsetWidth; caja.classList.add('imprime') }
  if (q.total === null) { salida.textContent = 'A cotizar'; return }
  const t0 = performance.now(), hasta = q.total
  const contar = ya => { if (mostrado !== hasta) return; const x = animar && vivo ? Math.min(1, Math.max(0, ya - t0) / 420) : 1; salida.textContent = pesos(desde + (hasta - desde) * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(contar) }
  contar(t0)
}
$('[data-marca]').innerHTML = $('.barra .marca').innerHTML
radios('pago', Object.entries(PAGOS)); elegirProducto('vendra'); imprimir(false)
$('.opciones').addEventListener('change', ({ target: { name, value } }) => { if (name === 'producto') { elegirProducto(value); $(`[name=producto][value=${value}]`).focus() } else eleccion[name] = value; imprimir() })
$('.opciones').addEventListener('submit', e => e.preventDefault())
$$('a[data-producto]').forEach(a => a.addEventListener('click', () => { elegirProducto(a.dataset.producto); imprimir(false) }))
$('[data-pdf]').addEventListener('click', () => print())
