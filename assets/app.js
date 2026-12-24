{
const T = window.TIENDA, P = window.PRODUCTS || [];
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
const byId = Object.fromEntries(P.map(p => [p.id, p]));
const pct = p => Math.round((p.pc - p.pa) / p.pc * 100);
const D2 = T.descuentoDosPiezas, D3 = T.descuentoTresPiezas || D2;
const descPiezas = n => n >= 3 ? D3 : n === 2 ? D2 : 0;
const SEG = [['todo','Todo'],['hombre','Hombre'],['dama','Dama'],['pareja','Parejas'],['fe','Fe y protección'],['Sets','Sets'],['Cadenas','Cadenas'],['Pulseras','Pulseras'],['Anillos','Anillos']];
const OJO = { hombre: 'Para él', dama: 'Para ella', pareja: 'Para los dos', fe: 'Fe y protección' };
// Lo que dice la ficha de Dropi de cada producto (verificado dic 14). Solo se afirma lo que el proveedor publica.
const MATERIAL = {
  '2188670': 'En oro laminado 18K: según el proveedor, fabricado con 8 láminas de oro de 18 quilates.',
  '2148336': 'En oro laminado 18K: según el proveedor, fabricado con 8 láminas de oro de 18 quilates.',
};
['2260548','2325635','2369072','2369945','2372476','2372768','2373245','2375151'].forEach(i => { MATERIAL[i] = 'En oro laminado 18K italiano.'; });
const INTRO = {
  Sets: 'Un set que combina entre sí y se ve de joyería fina. Listo para estrenar o para regalar.',
  Cadenas: 'Brillo de oro para todos los días, sola o con tus otras piezas.',
  Pulseras: 'Cómoda para el día a día, se ajusta a tu muñeca y combina con todo.',
  Anillos: 'Ajustable: se adapta a tu dedo sin que tengas que saber tu talla.',
};

const VID = T.videos || {};
const PASOS = [
  ['Eliges tu joya', 'Escoge la forma de pago y cuántas unidades quieres.'],
  ['Tocas «Pedir ahora»', 'Llenas tus datos. Aquí no pagas nada.'],
  ['Te confirmamos por WhatsApp', 'Revisamos tus datos contigo antes de despachar.'],
  ['Despachamos', 'Te enviamos la guía para que sigas tu paquete.'],
  ['Te llega a casa', `En ${T.entregaMin} a ${T.entregaMax} días hábiles. Si elegiste contraentrega, pagas al recibir.`],
];
const PFAQ = ['¿Qué es el oro laminado 18K?', '¿Por qué cuesta menos que el oro macizo?', '¿Tengo que pagar en la página?', '¿Por qué la garantía es de 30 días?', '¿Cuánto tarda el envío?'];

// ---------- fecha estimada de entrega (días hábiles lun-vie, aproximada) ----------
const habiles = n => { const d = new Date(); let k = 0; while (k < n) { d.setDate(d.getDate() + 1); const w = d.getDay(); if (w && w < 6) k++; } return d; };
const fecha = d => d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', '');
const eta = () => `entre el <b>${fecha(habiles(T.entregaMin))}</b> y el <b>${fecha(habiles(T.entregaMax))}</b>`;

// ---------- estado del pedido ----------
let cart = [];
try { cart = JSON.parse(localStorage.getItem('llz_cart') || '[]').filter(i => byId[i.id]).map(i => ({ ...i, k: i.k || i.id })); } catch (e) {}
const save = () => { try { localStorage.setItem('llz_cart', JSON.stringify(cart)); } catch (e) {} };
const payMode = () => (document.querySelector('input[name=pago]:checked') || {}).value || 'anticipado';
const addCart = (id, o, q) => {
  const k = id + (o ? '|' + o : '');
  const it = cart.find(i => i.k === k); it ? it.q += q : cart.push({ k, id, o, q }); save(); renderCart();
  const b = $('#cartbtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
};

// ---------- textos fijos ----------
$('#horarioF').textContent = T.horario;
$('#waF').textContent = 'WhatsApp: +' + T.whatsapp;
$('#diasF').textContent = `${T.entregaMin} a ${T.entregaMax}`;
$('#tb2').textContent = cop(D2); $('#tb3').textContent = cop(D3);
$('#c2').textContent = '−' + cop(D2); $('#c3').textContent = '−' + cop(D3);
$('#giftp').textContent = '+' + cop(T.cajaRegalo);
$('.marq').innerHTML += $('.marq').innerHTML; // cinta continua
$('#nav').innerHTML = SEG.slice(1, 6).map(([k, l]) => `<a href="#catalogo" data-f="${k}">${l}</a>`).join('') + '<a href="#oro">Oro laminado</a>';
const waLink = txt => 'https://wa.me/' + T.whatsapp + '?text=' + encodeURIComponent(txt);
$('#wafloat').href = waLink('Hola, tengo una duda sobre las joyas de Luxury Laminado 18K');

// ---------- bloques reutilizables ----------
const oroHTML = () => `
  <div>
    <p class="eyebrow dk">Lo que estás comprando</p>
    <h2>¿Qué es el oro laminado 18K?</h2>
    <p>Es una joya con una base metálica a la que se le adhiere oro de 18 quilates con calor y presión. A diferencia de la bisutería con un simple baño de color, queda una capa de oro mucho más resistente: por eso brilla como joyería de oro y cuesta una fracción.</p>
    <table class="cmp">
      <tr><th></th><th>Oro laminado 18K</th><th>Bisutería con baño</th><th>Oro macizo</th></tr>
      <tr><td>Brillo</td><td class="y">De oro 18K</td><td class="n">Dorado que se apaga</td><td>De oro</td></tr>
      <tr><td>Color</td><td class="y">Más resistente, dura con cuidado básico</td><td class="n">Se pela rápido</td><td>Permanente</td></tr>
      <tr><td>Precio</td><td class="y">Desde ${cop(Math.min(...P.map(p => p.pa)))}</td><td>Bajo</td><td class="n">Muy alto</td></tr>
      <tr><td>Garantía</td><td class="y">30 días por defecto o cambio de color</td><td class="n">Casi nunca</td><td>Depende</td></tr>
    </table>
  </div>
  <div>
    <div class="layers"><h3>Así está hecha tu joya</h3>
      <div class="stack"><i style="height:34px;display:flex;align-items:center;justify-content:center;font:800 11px var(--sans);letter-spacing:.14em;text-transform:uppercase;color:#3b2a08">Capa de oro 18K</i><div class="base">Base metálica</div></div>
      <p>El oro 18K va adherido sobre la base con calor y presión. Ilustración, no a escala.</p></div>
    <div class="care"><div><b>Sin cloro ni perfume</b>Ponte el perfume antes que la joya.</div><div><b>Sécala</b>Si se moja, sécala con un paño suave.</div><div><b>Guárdala aparte</b>Así no se raya con otras piezas.</div></div>
  </div>`;
$('#oro').innerHTML = oroHTML();

const FAQ = [
  ['¿Qué es el oro laminado 18K?', 'Una joya con base metálica a la que se le adhiere oro de 18K con calor y presión. No es un baño de color: la capa de oro es mucho más resistente. Se ve como oro y cuesta mucho menos.'],
  ['¿Por qué cuesta menos que el oro macizo?', 'Porque no es una joya de oro macizo: es oro laminado 18K, una capa de oro de 18 quilates adherida con calor y presión sobre una base metálica. Así tiene el color y el brillo del oro 18K por una fracción del precio. Y vendemos directo, sin vitrina ni intermediarios.'],
  ['¿Tengo que pagar en la página?', 'No. En la página solo eliges tu joya y llenas tus datos. Al tocar "Enviar por WhatsApp" nos llega tu pedido escrito y te confirmamos. Si eliges pagar ya, te mandamos el link de pago por WhatsApp después de confirmar.'],
  ['¿Qué pasa después de enviar mi pedido?', 'Te escribimos por WhatsApp para confirmar tus datos. Despachamos y te mandamos la guía de la transportadora para que sigas tu paquete. Si es contraentrega, pagas en efectivo cuando te llega.'],
  ['¿Se pone negro o verde?', 'Con uso normal no. Para que dure: evita cloro, perfume directo y químicos, y guárdala seca.'],
  ['¿Por qué la garantía es de 30 días?', 'No es porque la joya sea falsa: es oro laminado 18K. Un defecto de fabricación se nota en los primeros días, y para eso son los 30 días. Después, el brillo depende sobre todo del cuidado (perfume, cloro, sudor, agua de mar), por eso las garantías del oro laminado son cortas.'],
  ['¿Por qué es más barato pagando ya?', `Porque nos ahorramos el costo de recaudo y de devoluciones del pago contraentrega, y te lo pasamos a ti: pagas 20% menos que el precio regular y el envío es gratis. El precio regular es el que pagas en contraentrega.`],
  ['¿Cómo pago?', 'Pagas ya por Nequi o Mercado Pago (tarjeta, PSE) con descuento y envío gratis, o pagas en efectivo cuando te llega (contraentrega).'],
  ['¿Cuánto tarda el envío?', `Entre ${T.entregaMin} y ${T.entregaMax} días hábiles según tu ciudad. Te enviamos la guía por WhatsApp para que sigas tu paquete.`],
  ['¿Es seguro pagar antes?', 'Sí. Primero confirmamos tu pedido por WhatsApp y después te enviamos el link oficial de Mercado Pago (o Nequi) con el valor exacto. Si prefieres, eliges contraentrega y pagas al recibir.'],
  ['¿Puedo cambiar mi joya?', 'Sí, dentro de los 30 días desde que la recibes, si tiene un defecto de fábrica o cambia de color. Escríbenos por WhatsApp con fotos y tu número de pedido.'],
];
$('#faqs').innerHTML = FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('');

// ---------- portada ----------
const top = [...P].sort((a, b) => a.rank - b.rank);
const hero = top[0];
if (hero) {
  $('#heroimg').href = '#p-' + hero.id;
  $('#heroimg').innerHTML = `<img src="${esc(hero.img[0])}" alt="${esc(hero.n)}" fetchpriority="high"><span class="off">-${pct(hero)}%<small>OFF</small></span>
    <div class="hp"><span>El más pedido<br>${esc(hero.n)}</span><span style="text-align:right"><s>${cop(hero.pc)}</s><br><b>${cop(hero.pa)}</b></span></div>`;
}
let filtro = 'todo';
const card = p => `<a class="card" href="#p-${p.id}">
  <div class="im">${p.rank <= 8 ? '<span class="tag">Más pedido</span>' : ''}<span class="off">-${pct(p)}%<small>OFF</small></span><img src="${esc(p.img[0])}" alt="${esc(p.n)}" loading="lazy"></div>
  <div class="tx"><h3>${esc(p.n)}</h3>
    <div class="prow"><span class="now">${cop(p.pa)}</span><s>${cop(p.pc)}</s></div>
    <span class="save">Ahorras ${cop(p.pc - p.pa)}</span><span class="mini">Pagando ya · envío gratis</span></div></a>`;
const renderGrid = () => {
  const list = top.filter(p => filtro === 'todo' || p.seg.includes(filtro) || p.cat === filtro);
  $('#grid').innerHTML = list.map(card).join('') || '<p class="empty">No hay joyas en esta categoría.</p>';
  $('#chips').innerHTML = SEG.map(([k, l]) => `<button type="button" data-f="${k}" aria-pressed="${k === filtro}">${l}</button>`).join('');
};
document.addEventListener('click', e => {
  const f = e.target.closest('[data-f]');
  if (f) { filtro = f.dataset.f; if (!$('#home').hidden) renderGrid(); else { location.hash = 'catalogo'; } }
});

// ---------- vista de producto ----------
const complemento = p => {
  const ya = new Set([p.id]);
  const prefer = p.cat === 'Pulseras' ? ['Cadenas', 'Sets'] : ['Pulseras'];
  return top.find(x => !ya.has(x.id) && prefer.includes(x.cat) && x.seg.some(s => p.seg.includes(s)) && x.pa <= 99900) || top.find(x => x.id !== p.id);
};
const view = id => {
  const p = byId[id]; if (!p) return home();
  $('#home').hidden = true; const v = $('#pview'); v.hidden = false;
  const bump = complemento(p);
  const specs = Object.entries(p.spec || {}).map(([k, x]) => `<div><b>${esc(k)}</b>${esc(x)}</div>`).join('');
  const rel = top.filter(x => x.id !== p.id && x.seg.some(s => p.seg.includes(s))).slice(0, 4);
  v.innerHTML = `<div class="w">
    <button class="back" type="button" id="back">← Volver a la colección</button>
    <div class="pg">
      <div class="pimg"><div class="pmain" id="pmain"><img src="${esc(p.img[0])}" alt="${esc(p.n)}"></div><span class="off">-${pct(p)}%<small>OFF</small></span>
        ${VID[p.id] ? `<button type="button" class="pvid" id="pvid"><video src="img/videos/${esc(p.id)}.mp4" poster="img/videos/${esc(p.id)}.jpg" muted loop playsinline autoplay preload="metadata"></video><span><b>▶ ${esc(VID[p.id])}</b>Toca para verlo en grande. Video ilustrativo con la misma joya de la foto.</span></button>` : ''}</div>
      <div class="pinfo">
        <p class="eyebrow">${esc(OJO[p.seg[0]] || 'Oro laminado 18K')}${p.rank <= 8 ? ' · Top ' + p.rank + ' de la semana' : ''}</p>
        <h1>${esc(p.n)}</h1>
        <p class="intro">${esc(INTRO[p.cat] || p.desc)} ${esc(MATERIAL[p.id] || 'En oro laminado 18K.')}</p>
        <div class="pprice" id="pprice"></div>
        <p class="pnote" id="pnote"></p>
        <p class="lbl">Forma de pago</p>
        <div class="paytog" role="radiogroup" aria-label="Forma de pago">
          <label><input type="radio" name="pm" value="anticipado" checked><b>Pagar ya · -${pct(p)}%</b>Nequi o Mercado Pago · envío gratis</label>
          <label><input type="radio" name="pm" value="contraentrega"><b>Pagar al recibir</b>Efectivo en tu casa</label>
        </div>
        ${p.op && p.op.length ? `<p class="lbl">Elige color o medida</p><div class="vopts" role="radiogroup" aria-label="Elige color o medida">${p.op.map((o, i) => `<label class="vo"><input type="radio" name="vo" value="${esc(o)}" ${i ? '' : 'checked'}><span>${esc(o)}</span></label>`).join('')}</div>` : ''}
        <p class="lbl">Elige tu oferta</p>
        <div class="bund" id="bund"></div>
        ${bump ? `<label class="bump"><input type="checkbox" id="bumpck"><img src="${esc(bump.img[0])}" alt=""><span>Agrégale <b>${esc(bump.n)}</b> por <b>${cop(bump.pa)}</b> <s>${cop(bump.pc)}</s> y tu pedido entra al descuento por piezas.</span></label>` : ''}
        <div class="acts"><button class="btn gold shine big" type="button" id="buy">Pedir ahora →</button><button class="btn line" type="button" id="add">Agregar y seguir viendo otras joyas</button></div>
        <p class="nopay">🔒 Aquí no pagas nada: llenas tus datos y tu pedido nos llega por WhatsApp.</p>
        <p class="eta">🚚 Pide hoy y recíbelo ${eta()} (aprox.)</p>
        <div class="shipbox"><h4>Envío según la forma de pago</h4>
          <div><span>💳</span><span><span class="g">Pagando ya: envío GRATIS</span> y ${cop(p.pc - p.pa)} menos por pieza (-${pct(p)}%). Nequi, tarjeta o PSE con Mercado Pago.</span></div>
          <div><span>🚚</span><span><b>Contraentrega:</b> pagas el precio regular ${cop(p.pc)} en efectivo al recibir, con el envío incluido. Confirmamos tu pedido por WhatsApp antes de despacharlo.</span></div></div>
        <div class="paychips"><span>NEQUI</span><span>MERCADO PAGO</span><span>TARJETA</span><span>PSE</span><span>CONTRAENTREGA</span></div>
        <div class="sure"><span>Oro laminado 18K</span><span>Envío a toda Colombia</span><span>Garantía 30 días</span><span>Atención por WhatsApp</span></div>
      </div>
    </div></div>
    <div class="pdetail">
      <section class="w sec"><p class="eyebrow dk">Detalles</p><h2>Características</h2>
        <div class="specs">${specs}<div><b>Categoría</b>${esc(p.cat)}</div><div><b>Para</b>${esc(p.seg.map(s => OJO[s] || s).join(', '))}</div><div><b>Envío</b>${T.entregaMin} a ${T.entregaMax} días hábiles</div></div>
        <p class="lbl" style="color:var(--gold3);margin-top:30px">Lo que recibes</p>
        <div class="inbox"><div><i>✓</i><span>${esc(p.n)}<small>Revisada antes de despacharla.</small></span></div><div><i>✓</i><span>Garantía de 30 días<small>Por defecto de fábrica o cambio de color.</small></span></div><div><i>✓</i><span>Guía de envío por WhatsApp<small>Para que sigas tu paquete.</small></span></div><div><i>✓</i><span>Caja de regalo opcional<small>+${cop(T.cajaRegalo)} al finalizar tu pedido.</small></span></div></div>
      </section>
      <section class="w sec"><p class="eyebrow dk">Sin enredos</p><h2>Así funciona tu compra</h2>
        <ol class="psteps">${PASOS.map(([t, d], i) => `<li><i>${i + 1}</i><b>${esc(t)}</b><span>${esc(d)}</span></li>`).join('')}</ol></section>
      <section class="w sec faq"><p class="eyebrow dk">Antes de pedir</p><h2>Preguntas rápidas</h2>
        ${FAQ.filter(([q]) => PFAQ.includes(q)).map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
      <section class="w sec oro">${oroHTML()}</section>
      ${rel.length ? `<section class="w sec"><p class="eyebrow dk">Combínala</p><h2>También te puede gustar</h2><div class="related">${rel.map(card).join('')}</div></section>` : ''}
    </div>`;

  const pm = () => document.querySelector('input[name=pm]:checked').value;
  const qsel = () => +(document.querySelector('input[name=qty]:checked') || { value: 1 }).value;
  const draw = () => {
    const m = pm(), u = m === 'anticipado' ? p.pa : p.pc, q = qsel();
    const tiers = [[1, 'Solo para ti', ''], [2, 'Uno para ti y otro para regalar', 'El más pedido'], [3, 'Para ti y dos regalos', 'Mejor precio']];
    $('#bund').innerHTML = tiers.map(([n, sub, rib]) => {
      const tot = n * u - descPiezas(n), reg = n * p.pc, ah = reg - tot;
      return `<label>${rib ? `<span class="rib">${rib}</span>` : ''}<input type="radio" name="qty" value="${n}" ${n === q ? 'checked' : ''}>
        <span class="t"><b>${n} ${n === 1 ? 'unidad' : 'unidades'}</b><small>${sub}${n > 1 ? ' · ' + cop(tot / n) + ' c/u' : ''}</small></span>
        <span class="p"><b>${cop(tot)}</b>${ah > 0 ? `<s>${cop(reg)}</s><em>Ahorras ${cop(ah)}</em>` : ''}</span></label>`;
    }).join('');
    const tot = q * u - descPiezas(q), reg = q * p.pc;
    $('#pprice').innerHTML = `<span class="now">${cop(tot)}</span>${reg > tot ? `<s>${cop(reg)}</s><span class="chipsave">Ahorras ${cop(reg - tot)}</span>` : ''}`;
    $('#pnote').textContent = m === 'anticipado'
      ? `Precio pagando ya, con envío gratis. Al recibir: ${cop(q * p.pc - descPiezas(q))}.`
      : `Pagas en efectivo al recibir. Pagando ya te queda en ${cop(q * p.pa - descPiezas(q))} con envío gratis.`;
    const st = $('#sticky'); st.hidden = false;
    st.innerHTML = `<div class="s1">${q > 1 ? q + ' unidades' : m === 'anticipado' ? 'Pagando ya' : 'Al recibir'}<b>${cop(tot)}</b>${reg > tot ? `<s>${cop(reg)}</s>` : ''}</div><button class="btn gold shine" type="button" id="buy2">Pedir ahora →</button>`;
    $('#buy2').onclick = buy;
  };
  const addAll = () => {
    const o = (document.querySelector('input[name=vo]:checked') || {}).value || '';
    addCart(p.id, o, qsel());
    if (bump && $('#bumpck') && $('#bumpck').checked) addCart(bump.id, (bump.op || [])[0] || '', 1);
  };
  const buy = () => { addAll(); const r = document.querySelector(`input[name=pago][value=${pm()}]`); if (r) r.checked = true; renderCart(); openCart(); };
  v.addEventListener('change', e => { if (e.target.name === 'pm' || e.target.name === 'qty') draw(); });
  draw();
  $('#buy').onclick = buy;
  $('#add').onclick = () => { addAll(); $('#add').textContent = 'Agregado ✓ Tu pedido está en "Mi pedido"'; setTimeout(() => { $('#add').textContent = 'Agregar y seguir viendo otras joyas'; }, 2200); };
  $('#back').onclick = () => { location.hash = 'catalogo'; };
  if ($('#pvid')) {
    let enVideo = false;
    $('#pvid').onclick = () => {
      enVideo = !enVideo;
      $('#pmain').innerHTML = enVideo
        ? `<video src="img/videos/${esc(p.id)}.mp4" poster="img/videos/${esc(p.id)}.jpg" muted loop playsinline autoplay></video>`
        : `<img src="${esc(p.img[0])}" alt="${esc(p.n)}">`;
      $('#pvid b').textContent = enVideo ? '◼ Ver la foto' : '▶ ' + VID[p.id];
    };
  }
  $('#wafloat').href = waLink(`Hola, tengo una duda sobre: ${p.n} (ref ${p.id})`);
  window.scrollTo(0, 0);
  document.title = p.n + ' | ' + T.nombre;
};
const home = () => { $('#pview').hidden = true; $('#home').hidden = false; $('#sticky').hidden = true; document.title = T.nombre; renderGrid(); $('#wafloat').href = waLink('Hola, tengo una duda sobre las joyas de Luxury Laminado 18K'); };
const route = () => {
  const h = location.hash.slice(1);
  if (h.startsWith('p-')) return view(h.slice(2));
  home(); if (h) { const el = document.getElementById(h); if (el) el.scrollIntoView(); }
};
window.addEventListener('hashchange', route);

// ---------- pedido ----------
const totals = () => {
  const mode = payMode(), items = cart.map(i => ({ ...i, p: byId[i.id] }));
  const sub = items.reduce((s, i) => s + i.q * (mode === 'anticipado' ? i.p.pa : i.p.pc), 0);
  const piezas = items.reduce((s, i) => s + i.q, 0);
  const desc = descPiezas(piezas);
  const gift = $('#gift').checked ? T.cajaRegalo : 0;
  const ahorro = mode === 'anticipado' ? items.reduce((s, i) => s + i.q * (i.p.pc - i.p.pa), 0) : 0;
  return { mode, items, sub, piezas, desc, gift, ahorro, total: sub - desc + gift };
};
const renderCart = () => {
  const t = totals();
  $('#cartn').textContent = t.piezas;
  $('#cartitems').innerHTML = t.items.length ? t.items.map(i => `<div class="ci"><img src="${esc(i.p.img[0])}" alt=""><div><b>${esc(i.p.n)}</b>${i.o ? `<br><small>${esc(i.o)}</small>` : ''}<br><small>${cop(t.mode === 'anticipado' ? i.p.pa : i.p.pc)} c/u</small></div>
    <div class="q"><button type="button" data-q="${esc(i.k)}" data-d="-1" aria-label="Quitar uno">−</button><span>${i.q}</span><button type="button" data-q="${esc(i.k)}" data-d="1" aria-label="Agregar uno">+</button></div></div>`).join('')
    : '<p class="empty">Tu pedido está vacío. Elige una joya de la colección.</p>';
  const sig = t.piezas === 1 ? `<div class="up"><span>Agrega 1 pieza más y ahorra</span><span>${cop(D2)}</span></div>` : t.piezas === 2 ? `<div class="up"><span>Con 1 pieza más ahorras</span><span>${cop(D3)}</span></div>` : '';
  $('#totals').innerHTML = `<div><span>Subtotal (${t.piezas} pieza${t.piezas === 1 ? '' : 's'})</span><span>${cop(t.sub)}</span></div>
    ${t.desc ? `<div class="gr"><span>Descuento ${t.piezas >= 3 ? '3 o más' : '2'} piezas</span><span>−${cop(t.desc)}</span></div>` : ''}${sig}
    ${t.gift ? `<div><span>Caja de regalo</span><span>${cop(t.gift)}</span></div>` : ''}
    <div><span>Envío</span><span>${t.mode === 'anticipado' ? 'Gratis' : 'Incluido'}</span></div>
    ${t.ahorro + t.desc ? `<div class="gr"><span>Ahorras en total</span><span>${cop(t.ahorro + t.desc)}</span></div>` : ''}
    <div class="tt"><span>Total</span><span>${cop(t.total)}</span></div>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (!b) return;
  const it = cart.find(i => i.k === b.dataset.q); if (!it) return;
  it.q += +b.dataset.d; cart = cart.filter(i => i.q > 0); save(); renderCart();
});
const openCart = () => { $('#cart').hidden = false; document.body.style.overflow = 'hidden'; };
const closeCart = () => { $('#cart').hidden = true; document.body.style.overflow = ''; };
$('#cartbtn').onclick = () => { renderCart(); openCart(); };
$('#cartx').onclick = closeCart;
$('#cart').onclick = e => { if (e.target.id === 'cart') closeCart(); };
$('#ord').addEventListener('change', renderCart);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeCart(); });

$('#ord').addEventListener('submit', e => {
  e.preventDefault();
  const t = totals(), d = Object.fromEntries(new FormData(e.target));
  if (!t.items.length) { $('#err').textContent = 'Agrega al menos una joya.'; return; }
  const falta = ['nombre', 'celular', 'cedula', 'ciudad', 'barrio', 'direccion'].filter(k => !String(d[k] || '').trim());
  if (falta.length) { $('#err').textContent = 'Completa: ' + falta.join(', ') + '.'; return; }
  if (String(d.celular).replace(/\D/g, '').length < 10) { $('#err').textContent = 'Revisa el celular (10 dígitos).'; return; }
  $('#err').textContent = '';
  const code = 'LL-' + Date.now().toString(36).slice(-5).toUpperCase();
  const L = [
    `*Nuevo pedido ${code}* – ${T.nombre}`, '',
    ...t.items.map(i => `• ${i.q} x ${i.p.n}${i.o ? ' – ' + i.o : ''} (ref ${i.p.id}) – ${cop((t.mode === 'anticipado' ? i.p.pa : i.p.pc) * i.q)}`),
    t.desc ? `• Descuento ${t.piezas >= 3 ? '3+' : '2'} piezas: −${cop(t.desc)}` : '',
    t.gift ? `• Caja de regalo: ${cop(t.gift)}` : '',
    `*Total: ${cop(t.total)}*`,
    `Pago: ${t.mode === 'anticipado' ? 'ANTICIPADO (Nequi / Mercado Pago) – envío gratis' : 'CONTRAENTREGA'}`, '',
    `Nombre: ${d.nombre}`, `Cédula: ${d.cedula}`, `Celular: ${d.celular}`,
    `Ciudad: ${d.ciudad}`, `Barrio: ${d.barrio}`, `Dirección: ${d.direccion}`,
    d.referencia ? `Referencia: ${d.referencia}` : '', d.correo ? `Correo: ${d.correo}` : '', d.nota ? `Nota: ${d.nota}` : '',
  ].filter((x, i, a) => x !== '' || a[i - 1] !== '');
  const url = waLink(L.join('\n'));
  $('#done').hidden = false;
  $('#done').innerHTML = `<div class="box"><h2 style="margin-top:0">¡Pedido ${esc(code)} listo!</h2>
    <p><b>Falta un paso:</b> toca el botón verde. Se abre WhatsApp con tu pedido ya escrito: <b>solo toca la flecha de enviar ➤</b>.</p>
    <p>${t.mode === 'anticipado' ? 'Te confirmamos el pedido y luego te mandamos el link de pago por ' + esc(cop(t.total)) + ' (Mercado Pago' + (T.nequi ? ' o Nequi ' + esc(T.nequi) : ' o Nequi') + ').' : 'Te escribimos para confirmar y lo despachamos. Pagas en efectivo cuando te llegue.'}</p>
    <a class="btn wa big" href="${esc(url)}" target="_blank" rel="noopener">Enviar por WhatsApp ➤</a>
    <p class="fine">Si no se abre, escríbenos al +${esc(T.whatsapp)} con el código ${esc(code)}.</p>
    <button type="button" class="back" id="doneclose">Cerrar</button></div>`;
  $('#doneclose').onclick = () => { $('#done').hidden = true; };
  $('#done').querySelector('a').onclick = () => { cart = []; save(); renderCart(); closeCart(); };
});

renderCart(); route();
}
