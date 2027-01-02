// Pestaña Buscar: lista de opciones y a dónde lleva cada una. Agrega aquí las opciones nuevas.

// ---------- Buscar una opción ----------
// Cada entrada lleva al sitio exacto: t pestaña, d parte de Diseño, c parte de Cortes, m parte de Armado, s sección, f lo que se resalta, k tipo de espacio que hace falta, v vista 3D
const FI = [
  [
    'Diseño',
    'Medidas del lugar: recta, en L o en U',
    'pared paredes forma izquierda derecha lado habitacion cocina techo ancho espacio',
    { t: 'd', d: 'l' }
  ],
  ['Diseño', 'Saber qué ancho de mueble cabe', 'espacio libre pared llenar tamaño sobra', { t: 'd', d: 'l', f: '#rfree' }],
  [
    'Diseño',
    'Ventanas, puertas, apagadores y tomas',
    'toma corriente enchufe contacto centro de carga caja electrica breaker luz pared obstaculo ventana puerta',
    { t: 'd', d: 'l', f: '.ftg' }
  ],
  ['Diseño', 'Persona de 1,70 m para ver el tamaño', 'humano figura escala maniqui altura cliente 3d', { v: 'c' }],
  [
    'Diseño',
    'Ajustar los muebles al ancho de la pared',
    'agrandar estirar llenar repartir mismo tamaño automatico sobra falta',
    { t: 'd', d: 'l', f: '[data-a=ajO]' }
  ],
  [
    'Diseño',
    'Tarja o fregadero, con su llave',
    'lavabo sink hueco cubierta plomeria tuberia desague cespol tina frente falso amarre',
    { t: 'd', d: 'x', s: 'tar' }
  ],
  ['Diseño', 'Lugar para estufa o refrigerador', 'electrodomestico nevera cocina horno', { t: 'd', d: 'l', f: '.ftg' }],
  [
    'Diseño',
    'Cubierta de la cocina',
    'encimera barra granito cuarzo marmol piedra zoclo salpicadero tapa superficie',
    { t: 'd', d: 'l', s: 'cub' }
  ],
  [
    'Diseño',
    'Repisa o panel a medida',
    'custom personalizado libre suelto pieza especial lateral entrepaño tapa tabla',
    { t: 'd', d: 'e', s: 'lib' }
  ],
  ['Diseño', 'Resolver una esquina', 'ciego esquinero relleno rincon', { t: 'd', d: 'l', s: 'esq0' }],
  ['Diseño', 'Mueble con frente ciego', 'esquina rincon tapa fija', { t: 'd', d: 'x', s: 'cie' }],
  [
    'Diseño',
    'Cambiar ancho, alto o profundidad',
    'medidas tamaño dimensiones grande chico fondo',
    { t: 'd', d: 'm', f: '#i-S-W' }
  ],
  ['Diseño', 'Poner puertas', 'puerta hoja bisagra abrir cerrar abatible', { t: 'd', d: 'e', f: '.add' }],
  ['Diseño', 'Poner cajones', 'cajon gaveta', { t: 'd', d: 'e', f: '.add' }],
  ['Diseño', 'Poner o mover repisas', 'repisa entrepaño estante peldaño altura', { t: 'd', d: 'e', f: '.add' }],
  [
    'Diseño',
    'Puerta o cajones en un solo hueco',
    'repisa dividir separar espacio vacio abierto entre repisas parte',
    { t: 'd', d: 'e', f: '.add' }
  ],
  [
    'Diseño',
    'Poner cajones detrás de una puerta',
    'cajones interiores internos',
    { t: 'd', d: 'e', k: 'door', f: '[data-a="i+"]' }
  ],
  ['Diseño', 'Poner una barra para colgar ropa', 'tubo closet ropero colgador', { t: 'd', d: 'e', k: 'x', f: '#i-q-rod' }],
  ['Inicio', 'Copiar un mueble desde una foto', 'imagen camara escanear fotografia copia generar 3d ia', { f: 1 }],
  [
    'Diseño',
    'Cambiar de lugar cajones, puertas y repisas',
    'orden mover subir bajar cajon en medio centro espacios acomodar reordenar intercambiar',
    { t: 'd', d: 'e' }
  ],
  ['Diseño', 'Añadir una columna o dividir un espacio', 'division vertical separar partir modulo', { t: 'd', d: 'e', s: 'ord' }],
  [
    'Diseño',
    'Puertas y cajones sin agarraderas',
    'sin agarradera hueco mano gola uñero empujar push pulsador tirador jaladera liso minimalista',
    { t: 'd', d: 'x', s: 'luz' }
  ],
  ['Diseño', 'Mover las agarraderas', 'agarradera tirador jaladera manija', { t: 'd', d: 'e', k: 'f', s: 'tir' }],
  ['Diseño', 'Cierre suave de las puertas', 'bisagra freno amortiguado soft close lento golpe', { t: 'd', d: 'x', s: 'luz' }],
  ['Diseño', 'Elegir las bisagras de una puerta', 'bisagra herraje cazoleta', { t: 'd', d: 'e', k: 'door', s: 'bis' }],
  [
    'Diseño',
    'Puertas que abren hacia arriba o abajo',
    'abatible elevable piston',
    { t: 'd', d: 'e', k: 'door', f: '[data-a=dir]' }
  ],
  ['Diseño', 'Zócalo o patas', 'base apoyo piso altura tornillos pata cocina', { t: 'd', d: 'm', f: '[data-a=sup]' }],
  ['Diseño', 'Color del forro distinto al de las puertas', 'melamina exterior lateral combinar', { t: 'd', d: 'a' }],
  ['Diseño', 'Veta vertical u horizontal en puertas y cajones', 'sentido direccion madera girar linea', { t: 'd', d: 'a' }],
  ['Diseño', 'Cambiar la melamina o el color', 'material textura tablero madera veta', { t: 'd', d: 'a', f: '#i-S-cb' }],
  ['Diseño', 'Cambiar el espesor del tablero', 'grosor grueso 15 18 mm', { t: 'd', d: 'a', f: '#i-S-t' }],
  ['Diseño', 'Techo y base: entre los costados o por fuera', 'piso tapa superior inferior', { t: 'd', d: 'x', s: 'cor' }],
  [
    'Diseño',
    'Fondo: por dentro, por fuera, grueso o sin fondo',
    'trasera respaldo espalda mismo espesor melamina',
    { t: 'd', d: 'x', s: 'fon' }
  ],
  [
    'Diseño',
    'Forro de arriba por dentro o por encima de los laterales',
    'techo forro exterior costados tapa',
    { t: 'd', d: 'x', s: 'for' }
  ],
  ['Diseño', 'Forro exterior', 'panel lateral tapa costado vista base abajo colgado alacena', { t: 'd', d: 'x', s: 'for' }],
  ['Diseño', 'Puertas por dentro o por fuera de las paredes', 'posicion embutida sobrepuesta', { t: 'd', d: 'x', s: 'luz' }],
  ['Diseño', 'Luz entre puertas y cajones', 'separacion holgura espacio milimetros', { t: 'd', d: 'x', s: 'luz' }],
  [
    'Diseño',
    'Cambiar el espesor de la base de los cajones',
    'grosor fondo cajon 3 6 9 mm triplay melamina',
    { t: 'd', d: 'x', s: 'cjs', k: 'cj' }
  ],
  ['Diseño', 'Cómo se arman los cajones', 'laterales base interna externa ranura caja', { t: 'd', d: 'x', s: 'cjs', k: 'cj' }],
  ['Diseño', 'Añadir otro mueble al proyecto', 'cocina conjunto varios modulo', { t: 'd', d: 'm', f: '[data-a=adding]' }],
  ['Diseño', 'Duplicar o quitar un mueble', 'copiar borrar eliminar', { t: 'd', d: 'm', f: '[data-a=dupI]' }],
  ['3D', 'Ver el mueble en 3D como lo verá el cliente', 'render presentar mostrar', { v: 'c' }],
  ['3D', 'Ver cotas y números de pieza en 3D', 'medidas diseñador', { v: 'd' }],
  ['3D', 'Ver las piezas numeradas para instalar', 'instalador numero', { v: 'i' }],
  ['Precio', 'Ver el precio y el presupuesto', 'cotizacion pdf costo total cliente', { t: 'p', f: '#out' }],
  ['Precio', 'Cambiar los textos del manual de cuidado', 'editar contenido temas consejos portada', { t: 'p', s: 'man' }],
  [
    'Precio',
    'Manual de cuidado y mantenimiento para el cliente',
    'instrucciones limpieza entrega garantia pdf logo',
    { t: 'p', f: '[data-a=care]' }
  ],
  ['Precio', 'Poner el nombre del proyecto y del cliente', 'renombrar contacto numero', { t: 'p', s: 'cli' }],
  ['Precio', 'Horas de trabajo, ganancia y transporte', 'mano de obra margen', { t: 'p', s: 'mano' }],
  ['Precio', 'Precio de los materiales', 'costo tablero canto corredera melamina bisagra agarradera', { t: 'p', s: 'prec' }],
  ['Cortes', 'Lista de piezas para cortar', 'despiece medidas csv excel copiar', { t: 'c', c: 'l' }],
  ['Cortes', 'Plano de corte de los tableros', 'optimizar acomodo hoja sierra', { t: 'c', c: 't' }],
  [
    'Cortes',
    'Acomodar las piezas: menos cortes, tiras o retazos grandes',
    'optimizar optimizacion desperdicio sobrante sierra acomodo',
    { t: 'c', c: 't' }
  ],
  ['Cortes', 'Orden de los cortes, paso a paso', 'secuencia numeracion sierra tope medida seguir', { t: 'c', c: 't' }],
  ['Cortes', 'Imprimir etiquetas para las piezas', 'numero pegatina', { t: 'c', c: 'e' }],
  ['Cortes', 'Dónde perforar las bisagras', 'perforado cazoleta taladro', { t: 'c', c: 'l', f: '#drill' }],
  ['Armado', 'Guía de armado paso a paso', 'instrucciones ensamblar pdf', { t: 'm', m: 'a' }],
  ['Armado', 'Elegir o reproducir la secuencia de instalación', 'orden animacion pasos', { t: 'm', m: 'a', s: 'seq' }],
  ['Armado', 'Colocar varios muebles en la pared', 'distribucion ubicar habitacion cocina', { t: 'm', m: 'u' }],
  [
    'Armado',
    'Mover un mueble en la pared',
    'arrastrar posicion lugar cambiar izquierda derecha altura colgado',
    { t: 'm', m: 'u', f: '[data-a=mL]' }
  ],
  [
    'Armado',
    'Orden para instalar todo el conjunto',
    'secuencia instalacion reproducir muebles cocina',
    { t: 'm', m: 'u', s: 'ens' }
  ],
  ['Armado', 'Unir un mueble con otro', 'tornillos union atornillar vecinos juntar', { t: 'm', m: 'u', s: 'uni' }],
  ['Armado', 'Traer un mueble de otro proyecto', 'copiar importar añadir', { t: 'm', m: 'u', s: 'traer' }],
  ['Armado', 'Añadir paredes o numerar los muebles', 'pared habitacion numero ancho', { t: 'm', m: 'u', s: 'org' }],
  ['Armado', 'Guía de montaje y rótulos', 'instaladores pdf', { t: 'm', m: 'u', f: '[data-a=mguide]' }],
  ['Armado', 'Asignar el proyecto a un empleado', 'personal equipo trabajador instalador enviar enlace', { t: 'm', m: 'q' }],
  ['Armado', 'Ver el avance del equipo', 'armados colocados progreso recibir', { t: 'm', m: 'q' }],
  ['Diseño', 'Costados por fuera o por dentro del techo', 'lateral laterales encima entre pared', { t: 'd', d: 'x', s: 'cor' }],
  [
    'Taller',
    'Valores de los proyectos nuevos',
    'predeterminado default defecto inicial espesor fondo zocalo empezar',
    { t: 'g', s: 'def' }
  ],
  ['Taller', 'Precios de tableros, canto y herrajes', 'costo material', { t: 'g', s: 'prec' }],
  ['Taller', 'Precio por hora y ganancia normales', 'mano obra margen', { t: 'g', s: 'gan' }],
  ['Taller', 'Añadir melaminas, colores y texturas', 'material imagen foto', { t: 'g', s: 'mats' }],
  ['Taller', 'Medida de los rieles y correderas', 'media pulgada cajon ancho', { t: 'g', s: 'caj' }],
  ['Taller', 'Añadir o editar bisagras', 'herraje modelo', { t: 'g', s: 'hin' }],
  ['Taller', 'Ancho de la sierra y canto', 'corte refilado disco', { t: 'g', s: 'cut' }],
  ['Taller', 'Guardar y usar retazos', 'sobrantes pedazos', { t: 'g', s: 'ret' }],
  [
    'Taller',
    'Logo y marca de agua de los PDF',
    'subir cargar imagen carpinteria empresa diagonal fondo sello',
    { t: 'g', s: 'logo' }
  ],
  ['Taller', 'Nombre, moneda, impuesto y condiciones', 'empresa taller datos contacto', { t: 'g', s: 'biz' }],
  [
    'Taller',
    'Candado de precios con PIN',
    'ocultar esconder contraseña clave ayudantes encargado bloquear privado permisos',
    { t: 'g', s: 'pin' }
  ],
  ['Taller', 'Copia de seguridad', 'respaldo exportar importar restaurar', { t: 'g', s: 'copia' }],
  ['Taller', 'Versión y actualizaciones', 'actualizar novedades', { t: 'g', s: 'ver' }]
].filter(x => !(x[3].s === 'copia' && !canSave()) && (WEB || x[3].s !== 'ver'));
const plain = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
let fq = '';
function findL() {
  const w = plain(fq)
      .split(/\s+/)
      .filter(x => x.length > 1 || /\d/.test(x))
      .filter(x => !['de', 'la', 'el', 'los', 'las', 'un', 'una', 'en', 'para', 'como', 'del', 'al', 'que'].includes(x))
      .map(x => (x.length > 4 ? x.replace(/(es|s)$/, '') : x)),
    L = FI.map((x, i) => ({
      x,
      i,
      s: w.reduce((a, k) => {
        const t = plain(x[1]),
          h = plain(x[0] + ' ' + x[2]);
        return a + (t.includes(k) ? 2.1 : h.includes(k) ? 1 : 0);
      }, 0),
      n: w.filter(k => plain(x.slice(0, 3).join(' ')).includes(k)).length
    })).filter(o => !w.length || o.n),
    mx = Math.max(0, ...L.map(o => o.n));
  if (w.length) for (let i = L.length - 1; i >= 0; i--) if (L[i].n < mx) L.splice(i, 1);
  if (w.length) L.sort((a, b) => b.s - a.s || a.i - b.i);
  const it = o => btn('jump', `<span>${o.x[1]}</span>${w.length ? `<small>${o.x[0]}</small>` : ''}`, o.i);
  if (!L.length) return '<p>No encontré esa opción. Prueba con otra palabra, por ejemplo “puerta”, “medidas” o “precio”.</p>';
  return w.length
    ? `<div class="list fnd">${L.slice(0, 12).map(it).join('')}</div>`
    : [...new Set(L.map(o => o.x[0]))]
        .map(
          g =>
            `<h2>${g}</h2><div class="list fnd">${L.filter(o => o.x[0] === g)
              .map(it)
              .join('')}</div>`
        )
        .join('');
}
const pFind = () =>
  `<label class="fq"><span>¿Qué quieres hacer?</span><input type="text" id="fq" autocomplete="off" placeholder="Por ejemplo: patas, bisagras, etiquetas" value="${esc(fq)}"></label><div id="flist">${findL()}</div>`;
function jumpTo(x) {
  if (x.t === 'g') {
    goShop(x.s, 'd');
    return;
  }
  if (x.f) return fxShow(true);
  if (x.v) {
    if (tab !== 'd') setTab('d');
    setVm(x.v);
    if (!is3) go3();
    return;
  }
  let miss = '';
  if (x.k) {
    // hace falta un espacio de cierto tipo: se elige el primero que haya
    const ok = {
      door: q => q.k === 'door',
      x: q => q.k !== 'drawer',
      f: q => q.k !== 'open',
      cj: q => q.k === 'drawer' || (q.k === 'door' && q.i)
    }[x.k];
    if (!ok(cur()[1])) {
      let hit = null;
      S.cols.forEach((c, ci) =>
        c.zones.forEach((q, zi) => {
          if (!hit && ok(q)) hit = { c: ci, z: zi };
        })
      );
      if (hit) {
        sel = hit;
        draw();
      } else
        miss =
          x.k === 'cj'
            ? 'Este mueble no tiene cajones. Añade uno con “+ Cajón”.'
            : x.k === 'x'
              ? 'Este mueble solo tiene cajones. Añade una repisa o una columna.'
              : 'Este mueble no tiene puertas. Añade una con “+ Puerta”.';
    }
  }
  if (x.d) ds = miss ? 'e' : x.d;
  if (x.c && x.c !== 't') cs = x.c;
  if (x.s) OPEN[x.s] = true;
  setTab(x.c === 't' ? 't' : x.t);
  if (x.m && ms !== x.m) setMs(x.m);
  if (miss) note = miss;
  panel();
  const s = miss ? '.add' : x.f || (x.s ? '#s-' + x.s : '');
  if (s)
    requestAnimationFrame(() => {
      let e = $('panel').querySelector(s);
      if (!e) return;
      if (s === '#drill' && !e.offsetHeight) {
        note = 'Este proyecto no tiene puertas con bisagras.';
        panel();
        return;
      }
      e = e.closest('.f') || e;
      e.scrollIntoView({ block: e.offsetHeight > 300 ? 'start' : 'center' });
      e.classList.add('flash');
      setTimeout(() => e.classList.remove('flash'), 2200);
    });
}
