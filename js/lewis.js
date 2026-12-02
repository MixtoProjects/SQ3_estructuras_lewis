// Estructuras de Lewis · actividad
//
// El tablero es una cuadrícula de 5 × 3 casillas. Cada átomo tiene 4 lados (arriba, derecha,
// abajo, izquierda):
//  - un lado libre guarda hasta 2 electrones (un par libre);
//  - si en ese lado hay otro átomo, el espacio entre los dos guarda hasta 6 electrones
//    (enlace simple = 2, doble = 4, triple = 6) y cuentan para los dos átomos.
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reducir = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------------------------------------------------------------------------
  // Datos
  // ---------------------------------------------------------------------------
  const ELEM = {
    H:  { nombre: 'Hidrógeno', v: 1, conf: ['1s', '¹'],            meta: 2 },
    C:  { nombre: 'Carbono',   v: 4, conf: ['[He] ', '2s² 2p²'],   meta: 8 },
    N:  { nombre: 'Nitrógeno', v: 5, conf: ['[He] ', '2s² 2p³'],   meta: 8 },
    O:  { nombre: 'Oxígeno',   v: 6, conf: ['[He] ', '2s² 2p⁴'],   meta: 8 },
    F:  { nombre: 'Flúor',     v: 7, conf: ['[He] ', '2s² 2p⁵'],   meta: 8 },
    Na: { nombre: 'Sodio',     v: 1, conf: ['[Ne] ', '3s¹'],       meta: 2, cede: true },
    Cl: { nombre: 'Cloro',     v: 7, conf: ['[Ne] ', '3s² 3p⁵'],   meta: 8 },
  };
  // conf: [capas internas, capa de valencia (se subraya)]

  // atomos: [elemento, columna, fila] relativos al átomo central
  // enlaces: [átomo, átomo, electrones]   libres: electrones sin compartir de cada átomo
  const COMPUESTOS = [
    { id: 'h2o',  formula: 'H₂O',  nombre: 'Agua',               atomos: [['H', -1, 0], ['O', 0, 0], ['H', 1, 0]],                                 enlaces: [[0, 1, 2], [1, 2, 2]],                         libres: [0, 4, 0],       nota: 'Dos enlaces covalentes simples. El oxígeno conserva dos pares libres.' },
    { id: 'ch4',  formula: 'CH₄',  nombre: 'Metano',             atomos: [['C', 0, 0], ['H', 0, -1], ['H', 1, 0], ['H', 0, 1], ['H', -1, 0]],      enlaces: [[0, 1, 2], [0, 2, 2], [0, 3, 2], [0, 4, 2]],   libres: [0, 0, 0, 0, 0], nota: 'El carbono forma cuatro enlaces covalentes simples, uno con cada hidrógeno.' },
    { id: 'co2',  formula: 'CO₂',  nombre: 'Dióxido de carbono', atomos: [['O', -1, 0], ['C', 0, 0], ['O', 1, 0]],                                 enlaces: [[0, 1, 4], [1, 2, 4]],                         libres: [4, 0, 4],       nota: 'Dos enlaces dobles: el carbono comparte dos pares con cada oxígeno.' },
    { id: 'f2',   formula: 'F₂',   nombre: 'Flúor',              atomos: [['F', 0, 0], ['F', 1, 0]],                                               enlaces: [[0, 1, 2]],                                    libres: [6, 6],          nota: 'Un enlace simple; cada flúor conserva tres pares libres.' },
    { id: 'n2',   formula: 'N₂',   nombre: 'Nitrógeno',          atomos: [['N', 0, 0], ['N', 1, 0]],                                               enlaces: [[0, 1, 6]],                                    libres: [2, 2],          nota: 'Un enlace triple: los dos nitrógenos comparten tres pares de electrones.' },
    { id: 'nacl', formula: 'NaCl', nombre: 'Cloruro de sodio',   atomos: [['Na', 0, 0], ['Cl', 1, 0]],                                             enlaces: [[0, 1, 2]],                                    libres: [0, 6],          nota: 'Enlace iónico: el sodio le cede su electrón al cloro y los dos quedan como gases nobles (Na⁺ y Cl⁻). Como en la hoja, el par se dibuja entre los dos átomos.' },
    { id: 'hcl',  formula: 'HCl',  nombre: 'Cloruro de hidrógeno', atomos: [['H', 0, 0], ['Cl', 1, 0]],                                            enlaces: [[0, 1, 2]],                                    libres: [0, 6],          nota: 'Un enlace covalente simple; el cloro conserva tres pares libres.' },
    { id: 'nh3',  formula: 'NH₃',  nombre: 'Amoniaco',           atomos: [['N', 0, 0], ['H', -1, 0], ['H', 1, 0], ['H', 0, 1]],                    enlaces: [[0, 1, 2], [0, 2, 2], [0, 3, 2]],              libres: [2, 0, 0, 0],    nota: 'Tres enlaces simples y un par libre en el nitrógeno.' },
    { id: 'o2',   formula: 'O₂',   nombre: 'Oxígeno',            atomos: [['O', 0, 0], ['O', 1, 0]],                                               enlaces: [[0, 1, 4]],                                    libres: [4, 4],          nota: 'Un enlace doble; cada oxígeno conserva dos pares libres.' },
    { id: 'cl2',  formula: 'Cl₂',  nombre: 'Cloro',              atomos: [['Cl', 0, 0], ['Cl', 1, 0]],                                             enlaces: [[0, 1, 2]],                                    libres: [6, 6],          nota: 'Un enlace simple; cada cloro conserva tres pares libres.' },
    { id: 'hcn',  formula: 'HCN',  nombre: 'Ácido cianhídrico',  atomos: [['H', -1, 0], ['C', 0, 0], ['N', 1, 0]],                                 enlaces: [[0, 1, 2], [1, 2, 6]],                         libres: [0, 0, 2],       nota: 'Un enlace simple H–C y un enlace triple C≡N.' },
  ];

  const CELL = 120, COLS = 5, ROWS = 3;
  const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  const OPUESTO = { N: 'S', S: 'N', E: 'W', W: 'E' };
  const LADO = { N: 'arriba', E: 'a la derecha', S: 'abajo', W: 'a la izquierda' };

  // ---------------------------------------------------------------------------
  // Estado
  // ---------------------------------------------------------------------------
  let comp = COMPUESTOS[0];
  let modo = 'armar';        // 'armar': el alumno coloca los átomos · 'electrones': ya están colocados
  let herramienta = 'poner'; // 'poner' | 'quitar'
  let atomos = [];           // { id, el, c, r }
  const e = new Map();       // clave de zona → número de electrones
  let seleccion = null;      // id del átomo elegido en la bandeja
  let revision = null;       // resultado de "Comprobar" (para dibujar los anillos)
  let ultimo = null;         // zona donde se acaba de poner un electrón (para animarlo)
  const resueltos = new Set();

  const svg = $('lw-tablero');
  const totalValencia = () => comp.atomos.reduce((s, [el]) => s + ELEM[el].v, 0);
  const usados = () => [...e.values()].reduce((s, n) => s + n, 0);
  const cx = (c) => c * CELL + CELL / 2;
  const cy = (r) => r * CELL + CELL / 2;
  const ancho = (el) => (el.length > 1 ? 46 : 34);

  function posicionSolucion() {
    const xs = comp.atomos.map((a) => a[1]);
    const dc = 2 - Math.floor((Math.min(...xs) + Math.max(...xs)) / 2);
    return comp.atomos.map(([el, x, y], id) => ({ id, el, c: x + dc, r: y + 1 }));
  }

  // ---------------------------------------------------------------------------
  // Zonas donde pueden ir electrones
  // ---------------------------------------------------------------------------
  function zonas() {
    const celda = new Map(atomos.map((a) => [a.c + ',' + a.r, a]));
    const out = [];
    for (const a of atomos) {
      for (const [d, [dx, dy]] of Object.entries(DIRS)) {
        const b = celda.get((a.c + dx) + ',' + (a.r + dy));
        if (b) {
          if (d === 'E' || d === 'S') {
            const [i, j] = a.id < b.id ? [a.id, b.id] : [b.id, a.id];
            out.push({ key: `B:${i}-${j}`, tipo: 'B', a, b, hor: d === 'E', cap: 6 });
          }
        } else {
          out.push({ key: `L:${a.id}:${d}`, tipo: 'L', a, d, cap: 2 });
        }
      }
    }
    return out;
  }

  // Si un átomo se mueve, los electrones de lugares que ya no existen regresan a la reserva
  function purgar() {
    const claves = new Set(zonas().map((z) => z.key));
    for (const k of [...e.keys()]) if (!claves.has(k) || !e.get(k)) e.delete(k);
  }

  function cuentaAtomo(a, zs) {
    let n = 0;
    for (const z of zs) {
      const v = e.get(z.key) || 0;
      if ((z.tipo === 'L' && z.a === a) || (z.tipo === 'B' && (z.a === a || z.b === a))) n += v;
    }
    return n;
  }

  // ---------------------------------------------------------------------------
  // Dibujo del tablero
  // ---------------------------------------------------------------------------
  function puntosLibres(a, d, n) {
    const X = cx(a.c), Y = cy(a.r), ox = ancho(a.el);
    const [bx, by] = { N: [0, -38], S: [0, 38], E: [ox, 0], W: [-ox, 0] }[d];
    const hor = d === 'N' || d === 'S';
    const pos = n === 1 ? [[0, 0]] : hor ? [[-9, 0], [9, 0]] : [[0, -9], [0, 9]];
    return pos.slice(0, n).map(([x, y]) => [X + bx + x, Y + by + y]);
  }

  function medio(z) {
    return [(cx(z.a.c) + cx(z.b.c)) / 2, (cy(z.a.r) + cy(z.b.r)) / 2];
  }

  // Enlace: los electrones van en pares a lo largo del enlace, una fila por cada par
  function puntosEnlace(z, n) {
    const [mx, my] = medio(z);
    const filas = Math.ceil(n / 2), pts = [];
    for (let i = 0; i < filas; i++) {
      const o = (i - (filas - 1) / 2) * 15;
      const pares = i === filas - 1 && n % 2 ? [0] : [-8.5, 8.5];
      for (const p of pares) pts.push(z.hor ? [mx + p, my + o] : [mx + o, my + p]);
    }
    return { pts, filas };
  }

  function rectZona(z) {
    if (z.tipo === 'B') {
      const [mx, my] = medio(z);
      return z.hor ? [mx - 24, my - 34, 48, 68] : [mx - 34, my - 24, 68, 48];
    }
    const X = cx(z.a.c), Y = cy(z.a.r), ox = ancho(z.a.el);
    return {
      N: [X - 32, Y - 58, 64, 34],
      S: [X - 32, Y + 24, 64, 34],
      E: [X + ox - 15, Y - 32, 30, 64],
      W: [X - ox - 15, Y - 32, 30, 64],
    }[z.d];
  }

  const nombreAtomo = (a) => {
    const iguales = atomos.filter((b) => b.el === a.el).sort((p, q) => p.id - q.id);
    return iguales.length > 1 ? `${a.el} ${iguales.indexOf(a) + 1}` : a.el;
  };

  function etiquetaZona(z, n) {
    const cuantos = n === 1 ? '1 electrón' : `${n} electrones`;
    if (z.tipo === 'B') return `Entre ${nombreAtomo(z.a)} y ${nombreAtomo(z.b)}: ${cuantos}`;
    return `${nombreAtomo(z.a)}, ${LADO[z.d]}: ${cuantos}`;
  }

  function dibujar() {
    const foco = document.activeElement;
    const focoClave = foco && svg.contains(foco) ? foco.dataset.key || foco.dataset.atomo || foco.dataset.celda : null;
    const zs = zonas();
    const ocupado = new Set(atomos.map((a) => a.c + ',' + a.r));
    let h = `<defs>
      <radialGradient id="gE" cx="35%" cy="30%" r="75%">
        <stop offset="0" stop-color="#fff6e5"/><stop offset=".45" stop-color="#f6a62e"/><stop offset="1" stop-color="#9a5a05"/>
      </radialGradient></defs>`;

    // casillas
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const libre = !ocupado.has(c + ',' + r);
        const enfocable = libre && seleccion !== null ? ` tabindex="0" role="button" aria-label="Casilla vacía, fila ${r + 1}, columna ${c + 1}"` : '';
        h += `<g class="celda${libre ? ' libre' : ''}" data-celda="${c},${r}"${enfocable}>
          <rect x="${c * CELL}" y="${r * CELL}" width="${CELL}" height="${CELL}"/>
          ${libre && modo === 'armar' ? `<circle class="hueco" cx="${cx(c)}" cy="${cy(r)}" r="28"/>` : ''}</g>`;
      }
    }

    // anillos del octeto (después de comprobar)
    if (revision) {
      for (const a of atomos) {
        const m = revision.atomos.get(a.id);
        if (!m) continue;
        h += `<circle class="anillo ${m.ok ? 'ok' : 'bad'}" cx="${cx(a.c)}" cy="${cy(a.r)}" r="${a.el === 'H' ? 52 : 60}"/>
          <text class="anillo-n ${m.ok ? 'ok' : 'bad'}" x="${cx(a.c) + 44}" y="${cy(a.r) - 46}">${m.n}</text>`;
      }
    }

    // enlaces
    for (const z of zs) {
      const n = e.get(z.key) || 0;
      if (z.tipo !== 'B' || !n) continue;
      const { pts, filas } = puntosEnlace(z, n);
      const [mx, my] = medio(z), largo = 44, grueso = filas * 15 + 8;
      const [w, hh] = z.hor ? [largo, grueso] : [grueso, largo];
      h += `<rect class="capsula" x="${mx - w / 2}" y="${my - hh / 2}" width="${w}" height="${hh}" rx="${Math.min(w, hh) / 2}"/>`;
      h += pts.map(([x, y]) => `<circle class="e${z.key === ultimo ? ' nuevo' : ''}" cx="${x}" cy="${y}" r="7"/>`).join('');
    }

    // átomos
    for (const a of atomos) {
      const mover = modo === 'armar';
      const attrs = mover
        ? ` tabindex="0" role="button" aria-label="Átomo ${nombreAtomo(a)}, fila ${a.r + 1}, columna ${a.c + 1}. Muévelo con las flechas o quítalo con Suprimir."`
        : ` role="img" aria-label="Átomo ${nombreAtomo(a)}"`;
      h += `<g class="atomo${mover ? ' movible' : ''}" data-atomo="${a.id}"${attrs}>
        <circle class="fondo" cx="${cx(a.c)}" cy="${cy(a.r)}" r="${a.el.length > 1 ? 31 : 26}"/>
        <text x="${cx(a.c)}" y="${cy(a.r)}">${a.el}</text></g>`;
    }

    // pares libres
    for (const z of zs) {
      const n = e.get(z.key) || 0;
      if (z.tipo !== 'L' || !n) continue;
      h += puntosLibres(z.a, z.d, n).map(([x, y]) => `<circle class="e${z.key === ultimo ? ' nuevo' : ''}" cx="${x}" cy="${y}" r="7"/>`).join('');
    }

    // zonas para tocar (encima de todo)
    for (const z of zs) {
      const n = e.get(z.key) || 0;
      const [x, y, w, hh] = rectZona(z);
      h += `<rect class="zona${n ? '' : ' vacia'}" data-key="${z.key}" x="${x}" y="${y}" width="${w}" height="${hh}" rx="12"
        tabindex="0" role="button" aria-label="${etiquetaZona(z, n)}. Enter pone un electrón, Suprimir lo quita."/>`;
    }

    svg.innerHTML = h;
    svg.classList.toggle('quitando', herramienta === 'quitar');
    svg.classList.toggle('eligiendo', seleccion !== null);
    if (focoClave) {
      const el = svg.querySelector(`[data-key="${focoClave}"], [data-atomo="${focoClave}"], [data-celda="${focoClave}"]`);
      if (el) el.focus({ preventScroll: true });
    }
  }

  function dibujarBandeja() {
    const puestos = new Set(atomos.map((a) => a.id));
    const faltan = comp.atomos.map(([el], id) => ({ id, el })).filter((a) => !puestos.has(a.id));
    const b = $('lw-bandeja');
    b.innerHTML = faltan.length
      ? faltan.map((a) => `<button class="ficha${seleccion === a.id ? ' sel' : ''}" type="button" data-id="${a.id}" aria-pressed="${seleccion === a.id}" aria-label="Átomo de ${ELEM[a.el].nombre}">${a.el}</button>`).join('')
      : '<span class="vacia">Ya colocaste todos los átomos</span>';
    b.querySelectorAll('.ficha').forEach((f) => {
      const id = +f.dataset.id;
      arrastrable(f, {
        tipo: 'atomo',
        fantasma: () => f.cloneNode(true),
        soltar: (x, y) => { const cel = celdaEn(x, y); if (cel) colocar(id, cel[0], cel[1]); },
        tocar: () => {
          seleccion = seleccion === id ? null : id;
          if (seleccion !== null) aviso('Ahora toca una casilla vacía del tablero.');
          dibujar();
          dibujarBandeja();
        },
      });
    });
    $('lw-piezas-atomos').hidden = modo !== 'armar';
  }

  function dibujarContador() {
    const t = totalValencia(), u = usados();
    $('lw-quedan').textContent = String(t - u);
    $('lw-de').textContent = `de ${t} electrones de valencia`;
    $('lw-fuente').disabled = u >= t;
  }

  // ---------------------------------------------------------------------------
  // Acciones
  // ---------------------------------------------------------------------------
  let avisoT = 0;
  function aviso(msg) {
    const t = $('lw-toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(avisoT);
    avisoT = setTimeout(() => t.classList.remove('show'), 3400);
  }

  function cambio() {
    revision = null;
    $('lw-resultado').hidden = true;
    dibujar();
    dibujarBandeja();
    dibujarContador();
  }

  function modificar(key, d) {
    const z = zonas().find((q) => q.key === key);
    if (!z) return;
    const n = e.get(key) || 0;
    if (d > 0) {
      if (usados() >= totalValencia()) { aviso(`Ya usaste los ${totalValencia()} electrones de valencia. Quita alguno para moverlo.`); return; }
      if (n >= z.cap) {
        aviso(z.tipo === 'L' ? 'En cada lado de un átomo cabe un par (2 electrones).' : 'Entre dos átomos caben hasta 6 electrones (enlace triple).');
        return;
      }
      e.set(key, n + 1);
      ultimo = key;
    } else {
      if (!n) return;
      if (n > 1) e.set(key, n - 1); else e.delete(key);
      ultimo = null;
    }
    cambio();
  }

  function colocar(id, c, r) {
    if (modo !== 'armar') return;
    const otro = atomos.find((a) => a.c === c && a.r === r);
    if (otro && otro.id !== id) { aviso('Esa casilla ya tiene un átomo.'); return; }
    const a = atomos.find((q) => q.id === id);
    if (a) { a.c = c; a.r = r; } else atomos.push({ id, el: comp.atomos[id][0], c, r });
    seleccion = null;
    ultimo = null;
    purgar();
    cambio();
  }

  function quitarAtomo(id) {
    if (modo !== 'armar') return;
    atomos = atomos.filter((a) => a.id !== id);
    purgar();
    cambio();
  }

  function iniciar() {
    atomos = modo === 'electrones' ? posicionSolucion() : [];
    e.clear();
    seleccion = null;
    ultimo = null;
    $('lw-titulo').textContent = `Arma la estructura de Lewis del ${comp.formula} (${comp.nombre.toLowerCase()})`;
    $('lw-instr').textContent = modo === 'armar'
      ? 'Arrastra los átomos al tablero (o tócalos y luego toca una casilla). Después pon los electrones: tócalos en un lado de cada átomo o entre dos átomos, o arrástralos.'
      : 'Los átomos ya están en su lugar. Pon los electrones tocando un lado de cada átomo o el espacio entre dos átomos, o arrástralos.';
    pintarValencia();
    pintarComps();
    cambio();
  }

  function verSolucion() {
    atomos = posicionSolucion();
    e.clear();
    for (const [i, j, n] of comp.enlaces) e.set(`B:${Math.min(i, j)}-${Math.max(i, j)}`, n);
    // pares libres: si es uno solo, va del lado opuesto a un enlace; si son varios, primero arriba y abajo
    const zs = zonas();
    comp.libres.forEach((n, id) => {
      if (!n) return;
      const a = atomos[id];
      const libres = zs.filter((z) => z.tipo === 'L' && z.a === a).map((z) => z.d);
      const unido = (d) => !libres.includes(d);
      const orden = n <= 2
        ? [...libres].sort((p, q) => unido(OPUESTO[q]) - unido(OPUESTO[p]))
        : ['N', 'S', ...libres.filter((d) => unido(OPUESTO[d])), ...libres].filter((d, k, arr) => libres.includes(d) && arr.indexOf(d) === k);
      let resto = n;
      for (const d of orden) {
        if (!resto) break;
        const k = Math.min(2, resto);
        e.set(`L:${a.id}:${d}`, k);
        resto -= k;
      }
    });
    seleccion = null;
    ultimo = null;
    cambio();
    comprobar(true);
  }

  // ---------------------------------------------------------------------------
  // Comprobar
  // ---------------------------------------------------------------------------
  function firmaSolucion() {
    return comp.atomos.map(([el], i) => {
      const vecinos = comp.enlaces.filter(([a, b]) => a === i || b === i)
        .map(([a, b, n]) => comp.atomos[a === i ? b : a][0] + n).sort().join(',');
      return `${el}|${comp.libres[i]}|${vecinos}`;
    }).sort().join(';');
  }

  function firmaAlumno(zs) {
    return atomos.map((a) => {
      let libres = 0;
      const vecinos = [];
      for (const z of zs) {
        const n = e.get(z.key) || 0;
        if (!n) continue;
        if (z.tipo === 'L' && z.a === a) libres += n;
        if (z.tipo === 'B' && (z.a === a || z.b === a)) vecinos.push((z.a === a ? z.b : z.a).el + n);
      }
      return `${a.el}|${libres}|${vecinos.sort().join(',')}`;
    }).sort().join(';');
  }

  function conectados(zs) {
    if (atomos.length < 2) return true;
    const vistos = new Set([atomos[0].id]);
    const pila = [atomos[0]];
    while (pila.length) {
      const a = pila.pop();
      for (const z of zs) {
        if (z.tipo !== 'B' || !(e.get(z.key) > 0)) continue;
        const otro = z.a === a ? z.b : z.b === a ? z.a : null;
        if (otro && !vistos.has(otro.id)) { vistos.add(otro.id); pila.push(otro); }
      }
    }
    return vistos.size === atomos.length;
  }

  function comprobar(esSolucion = false) {
    if (atomos.length < comp.atomos.length) {
      aviso('Primero coloca todos los átomos en el tablero.');
      return;
    }
    const zs = zonas();
    const t = totalValencia(), u = usados();
    const items = [];
    const marcas = new Map();

    items.push({ ok: u === t, txt: u === t ? `Usaste los ${t} electrones de valencia.` : `Usaste ${u} electrones, pero el ${comp.formula} tiene ${t} electrones de valencia.` });
    const sueltos = zs.some((z) => (e.get(z.key) || 0) % 2 === 1);
    if (sueltos) items.push({ ok: false, txt: 'Hay electrones sin pareja: en la estructura de Lewis los electrones van en pares.' });
    const unidos = conectados(zs);
    if (!unidos) items.push({ ok: false, txt: 'Hay átomos que no están unidos: pon al menos un par de electrones entre ellos.' });

    let octetos = true;
    for (const a of [...atomos].sort((p, q) => p.id - q.id)) {
      const n = cuentaAtomo(a, zs), info = ELEM[a.el], ok = n === info.meta;
      if (!ok) octetos = false;
      marcas.set(a.id, { ok, n });
      const nom = nombreAtomo(a);
      let txt;
      if (info.cede) {
        txt = ok ? `${nom}: cede su electrón al cloro y queda con la configuración del neón.` : `${nom}: su único electrón de valencia debe quedar en el enlace con el cloro (tiene ${n} a su alrededor).`;
      } else if (info.meta === 2) {
        txt = ok ? `${nom}: 2 electrones, completa su dueto (como el helio).` : `${nom}: tiene ${n} electrones; el hidrógeno solo puede tener 2.`;
      } else if (ok) {
        txt = `${nom}: 8 electrones, cumple el octeto.`;
      } else {
        txt = n < 8 ? `${nom}: tiene ${n} electrones, le faltan ${8 - n} para el octeto.` : `${nom}: tiene ${n} electrones, le sobran ${n - 8}.`;
      }
      items.push({ ok, txt });
    }

    const correcto = u === t && !sueltos && unidos && octetos && firmaAlumno(zs) === firmaSolucion();
    let veredicto;
    if (esSolucion) {
      veredicto = `Esta es la estructura de Lewis del ${comp.formula}. ${comp.nota}`;
    } else if (correcto) {
      veredicto = `¡Correcto! ${comp.nota}`;
      resueltos.add(comp.id);
      pintarComps();
      aviso(`¡Muy bien! La estructura del ${comp.formula} cumple la regla del octeto.`);
    } else if (u === t && !sueltos && unidos && octetos) {
      veredicto = 'Todos cumplen el octeto, pero no es la estructura esperada. Revisa qué átomo va en el centro y qué tipo de enlaces forma.';
    } else {
      veredicto = 'Todavía no. Revisa los puntos marcados con ✗.';
    }

    revision = { atomos: marcas };
    dibujar();
    const res = $('lw-resultado');
    res.hidden = false;
    res.classList.toggle('bien', correcto || esSolucion);
    $('lw-veredicto').textContent = veredicto;
    $('lw-revision').innerHTML = items.map((i) => `<li class="${i.ok ? 'ok' : 'bad'}"><span aria-hidden="true">${i.ok ? '✓' : '✗'}</span> ${i.txt}</li>`).join('');
    if (matchMedia('(max-width: 1000px)').matches) res.scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'nearest' });
  }

  // ---------------------------------------------------------------------------
  // Paneles
  // ---------------------------------------------------------------------------
  function pintarValencia() {
    const cuenta = new Map();
    for (const [el] of comp.atomos) cuenta.set(el, (cuenta.get(el) || 0) + 1);
    $('lw-valencia').innerHTML = [...cuenta].map(([el, k]) => {
      const i = ELEM[el];
      const total = k > 1 ? ` <span class="por">× ${k} = ${i.v * k}</span>` : '';
      return `<tr><th scope="row"><b>${el}</b> <span class="nom">${i.nombre}</span></th>
        <td class="conf">${i.conf[0]}<u>${i.conf[1]}</u></td><td><b>${i.v}</b>${total}</td></tr>`;
    }).join('');
    $('lw-total').textContent = String(totalValencia());
  }

  function pintarComps() {
    $('lw-comps').innerHTML = COMPUESTOS.map((c) => `
      <button class="comp${c === comp ? ' activo' : ''}${resueltos.has(c.id) ? ' resuelto' : ''}" type="button" data-id="${c.id}"
        aria-pressed="${c === comp}" aria-label="${c.formula}, ${c.nombre}${resueltos.has(c.id) ? ', resuelto' : ''}">${c.formula}</button>`).join('');
    $('lw-progreso').textContent = `· ${resueltos.size} de ${COMPUESTOS.length} resueltos`;
  }

  // ---------------------------------------------------------------------------
  // Arrastrar desde la bandeja (átomos y electrones)
  // ---------------------------------------------------------------------------
  function svgPunto(x, y) {
    const p = svg.createSVGPoint();
    p.x = x;
    p.y = y;
    return p.matrixTransform(svg.getScreenCTM().inverse());
  }
  function celdaEn(x, y) {
    const el = document.elementFromPoint(x, y);
    if (!el || !svg.contains(el)) return null;
    const p = svgPunto(x, y);
    const c = Math.floor(p.x / CELL), r = Math.floor(p.y / CELL);
    return c >= 0 && c < COLS && r >= 0 && r < ROWS ? [c, r] : null;
  }
  function zonaEn(x, y) {
    const el = document.elementFromPoint(x, y);
    return el && el.closest ? el.closest('.zona') : null;
  }

  let resaltado = null;
  function resaltar(el) {
    if (el === resaltado) return;
    if (resaltado) resaltado.classList.remove('sobre');
    resaltado = el;
    if (el) el.classList.add('sobre');
  }

  function arrastrable(el, { tipo, fantasma, soltar, tocar }) {
    el.addEventListener('pointerdown', (ev) => {
      if (ev.button !== 0 || el.disabled) return;
      const x0 = ev.clientX, y0 = ev.clientY;
      let g = null;
      el.setPointerCapture(ev.pointerId);
      const mover = (m) => {
        if (!g) {
          if (Math.hypot(m.clientX - x0, m.clientY - y0) < 6) return;
          g = fantasma();
          g.classList.add('fantasma');
          g.setAttribute('aria-hidden', 'true');
          document.body.append(g);
          svg.classList.add(tipo === 'atomo' ? 'llevando-atomo' : 'llevando-e');
        }
        g.style.left = m.clientX - g.offsetWidth / 2 + 'px';
        g.style.top = m.clientY - g.offsetHeight / 2 + 'px';
        if (tipo === 'electron') resaltar(zonaEn(m.clientX, m.clientY));
        else {
          const cel = celdaEn(m.clientX, m.clientY);
          resaltar(cel ? svg.querySelector(`.celda.libre[data-celda="${cel[0]},${cel[1]}"]`) : null);
        }
      };
      const fin = (f) => {
        el.removeEventListener('pointermove', mover);
        el.removeEventListener('pointerup', fin);
        el.removeEventListener('pointercancel', fin);
        if (!g) return;
        g.remove();
        resaltar(null);
        svg.classList.remove('llevando-atomo', 'llevando-e');
        if (f.type === 'pointerup') {
          el.dataset.arrastrado = '1';
          soltar(f.clientX, f.clientY);
        }
      };
      el.addEventListener('pointermove', mover);
      el.addEventListener('pointerup', fin);
      el.addEventListener('pointercancel', fin);
    });
    el.addEventListener('click', () => {
      if (el.dataset.arrastrado) { delete el.dataset.arrastrado; return; }
      tocar();
    });
  }

  arrastrable($('lw-fuente'), {
    tipo: 'electron',
    fantasma: () => { const s = document.createElement('span'); s.className = 'esfera'; return s; },
    soltar: (x, y) => { const z = zonaEn(x, y); if (z) modificar(z.dataset.key, 1); },
    tocar: () => {
      ponerHerramienta('poner');
      aviso('Toca un lado de un átomo, o el espacio entre dos átomos, para poner un electrón.');
    },
  });

  // ---------------------------------------------------------------------------
  // Tablero: tocar, arrastrar átomos y teclado
  // ---------------------------------------------------------------------------
  let toque = null;
  svg.addEventListener('pointerdown', (ev) => {
    if (ev.button !== 0) return;
    const t = ev.target;
    toque = {
      x: ev.clientX, y: ev.clientY, movido: false,
      atomo: t.closest('.atomo'), zona: t.closest('.zona'), celda: t.closest('.celda'),
    };
    if (toque.atomo && modo === 'armar' && herramienta === 'poner') {
      svg.setPointerCapture(ev.pointerId);
      toque.inicio = svgPunto(ev.clientX, ev.clientY);
    }
  });
  svg.addEventListener('pointermove', (ev) => {
    if (!toque || !toque.inicio) return;
    if (!toque.movido && Math.hypot(ev.clientX - toque.x, ev.clientY - toque.y) < 6) return;
    toque.movido = true;
    const p = svgPunto(ev.clientX, ev.clientY);
    toque.atomo.setAttribute('transform', `translate(${p.x - toque.inicio.x} ${p.y - toque.inicio.y})`);
    toque.atomo.classList.add('arrastrando');
    const c = Math.floor(p.x / CELL), r = Math.floor(p.y / CELL);
    resaltar(svg.querySelector(`.celda.libre[data-celda="${c},${r}"]`));
  });
  svg.addEventListener('pointerup', (ev) => {
    if (!toque) return;
    const t = toque;
    toque = null;
    resaltar(null);
    if (t.atomo && t.movido) {
      const id = +t.atomo.dataset.atomo;
      const p = svgPunto(ev.clientX, ev.clientY);
      const c = Math.floor(p.x / CELL), r = Math.floor(p.y / CELL);
      const sobreBandeja = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('#lw-piezas-atomos');
      if (sobreBandeja) quitarAtomo(id);
      else if (c >= 0 && c < COLS && r >= 0 && r < ROWS) colocar(id, c, r);
      else dibujar();
      return;
    }
    if (Math.hypot(ev.clientX - t.x, ev.clientY - t.y) > 10) return;
    if (t.zona) modificar(t.zona.dataset.key, herramienta === 'poner' ? 1 : -1);
    else if (t.atomo && herramienta === 'quitar') quitarAtomo(+t.atomo.dataset.atomo);
    else if (t.celda && seleccion !== null && t.celda.classList.contains('libre')) {
      const [c, r] = t.celda.dataset.celda.split(',').map(Number);
      colocar(seleccion, c, r);
    }
  });
  svg.addEventListener('pointercancel', () => { toque = null; resaltar(null); dibujar(); });
  svg.addEventListener('contextmenu', (ev) => {
    const z = ev.target.closest('.zona');
    if (!z) return;
    ev.preventDefault();
    modificar(z.dataset.key, -1);
  });
  svg.addEventListener('keydown', (ev) => {
    const t = ev.target;
    const quitar = ev.key === 'Delete' || ev.key === 'Backspace' || ev.key === '-';
    const poner = ev.key === 'Enter' || ev.key === ' ' || ev.key === '+';
    if (t.classList.contains('zona')) {
      if (poner || quitar) { ev.preventDefault(); modificar(t.dataset.key, poner && herramienta === 'poner' ? 1 : -1); }
    } else if (t.classList.contains('atomo') && modo === 'armar') {
      const id = +t.dataset.atomo, a = atomos.find((q) => q.id === id);
      const flecha = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[ev.key];
      if (quitar) { ev.preventDefault(); quitarAtomo(id); }
      else if (flecha) {
        ev.preventDefault();
        const c = a.c + flecha[0], r = a.r + flecha[1];
        if (c >= 0 && c < COLS && r >= 0 && r < ROWS && !atomos.some((q) => q.c === c && q.r === r)) colocar(id, c, r);
      }
    } else if (t.classList.contains('celda') && poner && seleccion !== null) {
      ev.preventDefault();
      const [c, r] = t.dataset.celda.split(',').map(Number);
      colocar(seleccion, c, r);
    }
  });

  // ---------------------------------------------------------------------------
  // Controles
  // ---------------------------------------------------------------------------
  function ponerHerramienta(hh) {
    herramienta = hh;
    $('lw-herr').querySelectorAll('button').forEach((b) => {
      b.classList.toggle('active', b.dataset.h === hh);
      b.setAttribute('aria-pressed', String(b.dataset.h === hh));
    });
    svg.classList.toggle('quitando', hh === 'quitar');
  }
  $('lw-herr').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (b) ponerHerramienta(b.dataset.h);
  });
  $('lw-modo').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b || b.dataset.m === modo) return;
    modo = b.dataset.m;
    $('lw-modo').querySelectorAll('button').forEach((x) => {
      x.classList.toggle('active', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    iniciar();
  });
  $('lw-comps').addEventListener('click', (ev) => {
    const b = ev.target.closest('.comp');
    if (!b) return;
    comp = COMPUESTOS.find((c) => c.id === b.dataset.id);
    iniciar();
  });
  $('lw-reiniciar').addEventListener('click', iniciar);
  $('lw-solucion').addEventListener('click', verSolucion);
  $('lw-comprobar').addEventListener('click', () => comprobar(false));

  iniciar();
})();
