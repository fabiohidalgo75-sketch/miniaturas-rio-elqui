/* Ficha de una miniatura: lienzo animado o fijo, capas de ayuda, simulación de pantalla y etiquetas interactivas. */
(function () {
  "use strict";
  const F = JSON.parse(document.getElementById("ficha").textContent);
  const ALL = window.FICHAS || [F];
  const q = new URLSearchParams(location.search);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nn = (n) => String(n).padStart(2, "0");
  const mem = { get(k, d) { try { return sessionStorage.getItem("mini." + k) || d; } catch (e) { return d; } }, set(k, v) { try { sessionStorage.setItem("mini." + k, v); } catch (e) {} } };
  const i = ALL.findIndex((x) => x.n === F.n), prev = ALL[(i - 1 + ALL.length) % ALL.length], next = ALL[(i + 1) % ALL.length];
  const TIPOS = {
    dato: ["● Dato", "La escena dibuja geometría o valores reales: lo que se ve está a escala."],
    esquema: ["◌ Esquema", "Escena ilustrativa: el patrón explica una idea, no es una medición."],
    limite: ["▲ Límite", "La escena advierte una restricción: se diseñó para llamar la atención sobre un vacío."],
  };
  const tipo = TIPOS[F.tipo] || [F.tipo, ""];
  const embed = q.get("embed") === "1";
  if (embed) document.body.classList.add("embed");

  // ---------- etiquetas: cada chip guarda su explicación ----------
  const grupos = [
    ["Identidad", [
      ["Miniatura", nn(F.n) + " / 44", "Posición en la serie completa. Las flechas ← → recorren las 44 en orden."],
      ["Etapa", F.etapa + " · " + F.etapaTag, "Pertenece al bloque «" + F.etapaNombre + "». Su color guía es " + F.color + ": aparece en bordes, chips y en el número.", F.color],
      ["Capítulo", F.cap + " de " + F.caps, "Es la escena " + F.cap + " de las " + F.caps + " que forman la animación de su etapa."],
      ["Tipo", tipo[0], tipo[1]],
      ["Vista", F.vistaNombre, "Tipo de lienzo. Define cómo se lee y qué tamaño mínimo necesita (ver «En terreno»)."],
    ]],
    ["Formato", [
      ["Proporción", "16:9", "Lienzo panorámico: encaja sin bordes en una diapositiva estándar de PowerPoint."],
      ["Imagen", "1280 × 720 px", "Versión fija en JPG. Para proyector Full HD se ve nítida al 100 %, ligeramente ampliada."],
      ["Animación", "canvas en vivo", "La versión animada se dibuja en tiempo real en el navegador (no es un archivo de video): no pierde nitidez al ampliar."],
      ["Ciclo", F.dur + " s + 2,5 s", "Dura " + F.dur + " s, se detiene 2,5 s en el cuadro final y vuelve a empezar."],
      ["Fondo", F.fondo[0], "Color de fondo dominante (" + F.fondo[1] + " % de la imagen). Úsalo en la diapositiva para que la miniatura se funda sin marco.", F.fondo[0]],
    ]],
    ["Elementos", F.elementos.map((e) => [e[0], null, e[1]])],
    ["Movimiento", [["Animación", null, F.mov]]],
  ];
  if (F.leyenda && F.leyenda.length) grupos.push(["Leyenda de color", F.leyenda.map((l) => [l[1], null, "Color " + l[0] + " de la leyenda propia de la escena.", l[0]])]);

  const chipsHTML = grupos.map(([g, arr], gi) => `<div class="grupo-chips"><small>${esc(g)}</small><div class="chips">${arr.map(([k, v, d, col], ci) =>
    `<button class="chip" data-g="${gi}" data-i="${ci}" aria-pressed="false">${col ? `<i class="pt" style="--pc:${col}"></i>` : ""}${v ? `<span class="k">${esc(k)}</span>${esc(v)}` : esc(k)}</button>`).join("")}</div></div>`).join("");

  const franja = F.paleta.map((p) => `<i style="flex:${p[1]};background:${p[0]}"></i>`).join("");
  const pmax = Math.max(...F.paleta.map((p) => p[1]), 1);
  const paletaHTML = F.paleta.map((p) => `<button class="color" data-hex="${p[0]}" title="Copiar ${p[0]}"><span class="m" style="background:${p[0]}"></span><code>${p[0]}</code><span class="bar"><i style="--sw:${p[0]};width:${(100 * p[1] / pmax).toFixed(0)}%"></i></span><small>${String(p[1]).replace(".", ",")} %</small></button>`).join("");
  const ICON = ["◐", "⤢", "▣", "↻"];
  const terrenoHTML = F.terreno.map((t, k) => `<div class="t-item"><span class="ic">${ICON[k] || "•"}</span><div><b>${esc(t[0])}</b><p>${esc(t[1])}</p></div></div>`).join("");

  const SIM = [["oscura", "Sala oscura"], ["proyector", "Proyector"], ["sol", "Luz fuerte"], ["gris", "Escala de grises"]];
  const TAM = [["completa", "Completa"], ["mitad", "½ diapositiva"], ["tarjeta", "Tarjeta 640"], ["movil", "Móvil 360"]];
  const segHTML = (id, arr) => `<div class="seg" id="${id}">${arr.map(([v, t]) => `<button data-v="${v}" aria-pressed="false">${t}</button>`).join("")}</div>`;

  document.getElementById("app").innerHTML = `
  <header class="top">
    <a class="volver" href="index.html">← 44 miniaturas</a>
    <div class="ruta">Etapa <b>${F.etapa}</b> · ${esc(F.etapaNombre)} · cap ${F.cap}/${F.caps}</div>
    <nav class="nav" aria-label="Miniaturas">
      <a href="${prev.archivo}" title="${esc(prev.titulo)}">← ${nn(prev.n)}</a><span class="pos">${nn(F.n)} / 44</span><a href="${next.archivo}" title="${esc(next.titulo)}">${nn(next.n)} →</a>
    </nav>
  </header>
  <main class="grid">
    <section class="escena" aria-label="Miniatura">
      <div class="marco-wrap" id="wrap">
        <div class="marco" id="marco" data-modo="animada" data-sim="oscura">
          <img id="fija" src="${F.img}" alt="${esc(F.titulo)}">
          <div class="cargando">cargando animación…</div>
          <iframe id="anim" title="Animación: ${esc(F.titulo)}" scrolling="no"></iframe>
          <div class="ov tercios" id="ov-t"></div>
          <div class="ov segura" id="ov-s"></div>
          <div class="lupa" id="lupa"></div>
        </div>
      </div>
      <div class="barra">
        <div class="grupo"><span>Ver</span>${segHTML("modo", [["animada", "▶ Animada"], ["fija", "▣ Fija"]])}</div>
        <div class="grupo"><span>Capas</span>
          <button class="btn" id="b-t" aria-pressed="false" title="Tecla G">Tercios</button>
          <button class="btn" id="b-s" aria-pressed="false" title="Tecla Z">Zona segura</button>
          <button class="btn" id="b-l" aria-pressed="false" title="Tecla L">Lupa</button>
          <button class="btn" id="b-r" title="Tecla R">↻ Reiniciar</button>
          <button class="btn" id="b-f" title="Tecla F">⛶ Pantalla completa</button>
        </div>
        <div class="grupo"><span>En terreno</span>${segHTML("sim", SIM)}</div>
        <div class="grupo"><span>Tamaño</span>${segHTML("tam", TAM)}</div>
      </div>
      <div class="tiempo">
        <div class="fila"><span>Ciclo de la animación</span><span>${String(F.dur).replace(".", ",")} s escena + 2,5 s pausa · se repite</span></div>
        <div class="pista"><i class="anim" style="flex:${F.dur}"></i><i class="pausa" style="flex:2.5"></i><span class="cursor" id="cursor"></span></div>
        <div class="leyenda-t"><span><i style="background:color-mix(in srgb, var(--c) 55%, transparent)"></i>la escena se construye</span><span><i style="background:repeating-linear-gradient(45deg,#ffffff33 0 4px,transparent 4px 8px)"></i>cuadro final quieto</span></div>
      </div>
    </section>
    <aside class="info">
      <div>
        <div class="kicker"><span class="num">${nn(F.n)}</span> ${esc(F.etapaNombre)} · ${esc(F.vistaNombre)}</div>
        <h1>${esc(F.titulo)}</h1>
        <p class="idea">${esc(F.idea)}</p>
        <p class="foco"><b>La mirada va primero a:</b> ${esc(F.foco)}</p>
      </div>
      <div>
        <h2>Etiquetas</h2>
        ${chipsHTML}
        <div class="detalle vacio" id="detalle"><p>Toca una etiqueta para ver qué significa.</p></div>
      </div>
      <div>
        <h2>Paleta</h2>
        <div class="franja">${franja}</div>
        <div class="paleta">${paletaHTML}</div>
        <p class="nota">Colores dominantes del dibujo (sin el fondo); el % es su parte del dibujo. Toca uno para copiar su código.</p>
      </div>
      <div>
        <h2>En terreno</h2>
        <div class="terreno">${terrenoHTML}</div>
      </div>
      <div>
        <h2>Usar en una presentación</h2>
        <div class="usar">
          <button class="btn" id="c-link">Copiar link</button>
          <button class="btn" id="c-embed">Copiar link limpio</button>
          <button class="btn" id="c-iframe">Copiar &lt;iframe&gt;</button>
          <a class="btn" id="a-embed" target="_blank" rel="noopener" style="text-decoration:none">Abrir solo el lienzo ↗</a>
        </div>
        <p class="nota">El link limpio muestra solo la miniatura a pantalla completa (sin paneles), pensado para incrustarla o para un canal de presentación. Agrega <code>&amp;fija=1</code> para la imagen quieta.</p>
      </div>
    </aside>
  </main>
  <footer class="teclas"><span><kbd>←</kbd><kbd>→</kbd> anterior / siguiente</span><span><kbd>A</kbd> animada / fija</span><span><kbd>G</kbd> tercios</span><span><kbd>Z</kbd> zona segura</span><span><kbd>L</kbd> lupa</span><span><kbd>P</kbd> simular pantalla</span><span><kbd>R</kbd> reiniciar</span><span><kbd>F</kbd> pantalla completa</span></footer>
  <div class="aviso" id="aviso"></div>`;

  const $ = (id) => document.getElementById(id);
  const marco = $("marco"), anim = $("anim"), fija = $("fija"), wrap = $("wrap"), lupa = $("lupa"), cursor = $("cursor");
  const aviso = (t) => { const a = $("aviso"); a.textContent = t; a.classList.add("on"); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove("on"), 1600); };
  const seg = (id, v) => $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.v === v)));

  // ---------- animada / fija ----------
  let t0 = performance.now();
  const srcAnim = () => F.video + "&limpio=1";
  function modo(v) {
    marco.dataset.modo = v; seg("modo", v); mem.set("modo", v);
    marco.querySelector(".cargando").style.display = v === "animada" && !anim.dataset.ok ? "" : "none";
    if (v === "animada") { if (!anim.getAttribute("src")) { anim.src = srcAnim(); t0 = performance.now(); } }
    else { anim.removeAttribute("src"); delete anim.dataset.ok; }
    if (v !== "fija") lupaOn(false);
  }
  anim.addEventListener("load", () => { if (anim.getAttribute("src")) { anim.dataset.ok = "1"; marco.querySelector(".cargando").style.display = "none"; t0 = performance.now(); } });
  function reiniciar() { if (marco.dataset.modo === "animada") { anim.src = srcAnim() + "&r=" + Date.now(); t0 = performance.now(); } aviso("Animación reiniciada"); }
  // cursor de la línea de tiempo: orientativo (el ciclo real lo marca la propia animación)
  (function tic(now) { const ciclo = (F.dur + 2.5) * 1000, x = ((now - t0) % ciclo) / ciclo; cursor.style.left = `calc(${(x * 100).toFixed(2)}% - 1px)`; requestAnimationFrame(tic); })(performance.now());

  // ---------- capas ----------
  const toggle = (btn, ov) => { const on = btn.getAttribute("aria-pressed") !== "true"; btn.setAttribute("aria-pressed", String(on)); if (ov) ov.classList.toggle("on", on); return on; };
  $("b-t").onclick = () => toggle($("b-t"), $("ov-t"));
  $("b-s").onclick = () => toggle($("b-s"), $("ov-s"));
  function lupaOn(v) { $("b-l").setAttribute("aria-pressed", String(v)); marco.style.cursor = v ? "none" : ""; if (!v) lupa.style.display = "none"; }
  $("b-l").onclick = () => { const v = $("b-l").getAttribute("aria-pressed") !== "true"; if (v && marco.dataset.modo !== "fija") modo("fija"); lupaOn(v); if (v) aviso("Lupa ×3: pasa el cursor sobre la imagen"); };
  marco.addEventListener("mousemove", (ev) => {
    if ($("b-l").getAttribute("aria-pressed") !== "true") return;
    const r = marco.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, z = 3;
    lupa.style.display = "block"; lupa.style.left = x + "px"; lupa.style.top = y + "px";
    lupa.style.backgroundImage = `url("${fija.src}")`; lupa.style.backgroundSize = `${r.width * z}px ${r.height * z}px`;
    lupa.style.backgroundPosition = `${-(x * z - 95)}px ${-(y * z - 95)}px`;
  });
  marco.addEventListener("mouseleave", () => { lupa.style.display = "none"; });
  $("b-r").onclick = reiniciar;
  function pantalla() { if (document.fullscreenElement) document.exitFullscreen(); else if (marco.requestFullscreen) marco.requestFullscreen(); }
  $("b-f").onclick = pantalla;

  // ---------- simulación y tamaño ----------
  function sim(v) { marco.dataset.sim = v; seg("sim", v); mem.set("sim", v); }
  function tam(v) { wrap.dataset.t = v; seg("tam", v); mem.set("tam", v); }
  $("modo").onclick = (e) => { const b = e.target.closest("button"); if (b) modo(b.dataset.v); };
  $("sim").onclick = (e) => { const b = e.target.closest("button"); if (b) sim(b.dataset.v); };
  $("tam").onclick = (e) => { const b = e.target.closest("button"); if (b) tam(b.dataset.v); };

  // ---------- etiquetas ----------
  const det = $("detalle");
  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") !== "true";
    document.querySelectorAll(".chip").forEach((x) => x.setAttribute("aria-pressed", "false"));
    marco.classList.toggle("activo", on);
    if (!on) { det.className = "detalle vacio"; det.innerHTML = "<p>Toca una etiqueta para ver qué significa.</p>"; return; }
    c.setAttribute("aria-pressed", "true");
    const [k, v, d, col] = grupos[c.dataset.g][1][c.dataset.i];
    det.className = "detalle"; det.style.borderLeftColor = col || "";
    det.innerHTML = `<b>${esc(k)}${v ? " · " + esc(v) : ""}</b><p>${esc(d)}</p>`;
  }));

  // ---------- copiar ----------
  function copiar(t, msg) {
    const ok = () => aviso(msg || "Copiado");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, () => viejo());
    else viejo();
    function viejo() { const ta = document.createElement("textarea"); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { aviso("No se pudo copiar"); } ta.remove(); }
  }
  document.querySelectorAll(".color").forEach((b) => b.onclick = () => copiar(b.dataset.hex, "Color " + b.dataset.hex + " copiado"));
  const base = location.href.split(/[?#]/)[0], limpio = base + "?embed=1";
  $("a-embed").href = limpio;
  $("c-link").onclick = () => copiar(base, "Link copiado");
  $("c-embed").onclick = () => copiar(limpio, "Link limpio copiado");
  $("c-iframe").onclick = () => copiar(`<iframe src="${limpio}" width="1280" height="720" style="border:0" allowfullscreen title="${F.titulo.replace(/"/g, "")}"></iframe>`, "Código <iframe> copiado");

  // ---------- teclado ----------
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === "arrowleft") location.href = prev.archivo + location.search;
    else if (k === "arrowright") location.href = next.archivo + location.search;
    else if (embed) return;
    else if (k === "a") modo(marco.dataset.modo === "animada" ? "fija" : "animada");
    else if (k === "g") $("b-t").click();
    else if (k === "z") $("b-s").click();
    else if (k === "l") $("b-l").click();
    else if (k === "r") reiniciar();
    else if (k === "f") pantalla();
    else if (k === "p") { const v = SIM.map((s) => s[0]), j = (v.indexOf(marco.dataset.sim) + 1) % v.length; sim(v[j]); aviso("Simulación: " + SIM[j][1]); }
  });

  // ---------- estado inicial ----------
  sim(embed ? "oscura" : mem.get("sim", "oscura"));
  tam(embed ? "completa" : mem.get("tam", "completa"));
  modo(q.get("fija") === "1" ? "fija" : embed ? "animada" : mem.get("modo", "animada"));
  document.title = nn(F.n) + " · " + F.titulo + " · Miniaturas Elqui";
})();
