/* Índice de las 44 miniaturas: filtros por etapa, tipo y vista; búsqueda; cada tarjeta abre su HTML propio. */
(function () {
  "use strict";
  const A = window.FICHAS, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const nn = (n) => String(n).padStart(2, "0");
  const etapas = [...new Map(A.map((f) => [f.etapa, f])).values()];
  const vistas = [...new Map(A.map((f) => [f.vista, f.vistaNombre])).entries()];
  const TIPOS = { dato: "● Dato", esquema: "◌ Esquema", limite: "▲ Límite" };
  const tipos = [...new Set(A.map((f) => f.tipo))];
  const st = { etapa: null, vista: null, tipo: null, txt: "" };

  document.getElementById("app").innerHTML = `
  <header class="cab">
    <div class="kicker">Río Elqui · Vicuña · serie de miniaturas</div>
    <h1>44 miniaturas, <em>una página cada una</em></h1>
    <p>Cada pieza tiene su propio HTML con la miniatura animada o fija, su paleta, sus elementos visuales y cómo se comporta en proyector, diapositiva o móvil. Abre cualquiera y recorre la serie con ← →.</p>
  </header>
  <div class="filtros">
    <div class="chips" id="f-etapa">${etapas.map((e) => `<button class="chip" data-v="${e.etapa}" style="--pc:${e.color}" aria-pressed="false"><i class="pt"></i>${e.etapa} · ${esc(e.etapaTag)}</button>`).join("")}</div>
    <div class="chips" id="f-vista">${vistas.map(([v, t]) => `<button class="chip" data-v="${v}" style="--pc:#9fb3b7" aria-pressed="false">${esc(t)}</button>`).join("")}</div>
    <div class="chips" id="f-tipo">${tipos.map((t) => `<button class="chip" data-v="${t}" style="--pc:#9fb3b7" aria-pressed="false">${TIPOS[t] || t}</button>`).join("")}</div>
    <input class="buscar" id="buscar" type="search" placeholder="Buscar por título o elemento…" aria-label="Buscar">
    <span class="cuenta" id="cuenta"></span>
  </div>
  <main class="galeria" id="galeria"></main>`;

  const gal = document.getElementById("galeria");
  function pinta() {
    const t = st.txt.trim().toLowerCase();
    const vis = A.filter((f) => (!st.etapa || f.etapa === st.etapa) && (!st.vista || f.vista === st.vista) && (!st.tipo || f.tipo === st.tipo) &&
      (!t || (f.titulo + " " + f.idea + " " + f.elementos.map((e) => e[0]).join(" ")).toLowerCase().includes(t)));
    let html = "", et = null;
    vis.forEach((f) => {
      if (f.etapa !== et) { et = f.etapa; html += `<div class="etapa-sep" style="--pc:${f.color}">${f.etapa} · ${esc(f.etapaNombre)}</div>`; }
      html += `<a class="tarjeta" href="${f.archivo}" style="--pc:${f.color}">
        <div class="img"><img src="${f.img}" alt="" loading="lazy"><span class="n">${nn(f.n)}</span>
        <div class="franja">${f.paleta.map((p) => `<i style="flex:${p[1]};background:${p[0]}"></i>`).join("")}</div></div>
        <div class="pie"><span>cap ${f.cap}/${f.caps} · ${esc(f.vistaNombre)} · ${TIPOS[f.tipo] || f.tipo}</span><b>${esc(f.titulo)}</b><p class="idea-mini">${esc(f.idea)}</p></div></a>`;
    });
    gal.innerHTML = html || `<p style="color:var(--tenue)">Ninguna miniatura coincide con el filtro.</p>`;
    document.getElementById("cuenta").textContent = vis.length + " de 44";
  }
  [["f-etapa", "etapa"], ["f-vista", "vista"], ["f-tipo", "tipo"]].forEach(([id, k]) => {
    document.getElementById(id).addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      st[k] = st[k] === b.dataset.v ? null : b.dataset.v;
      document.querySelectorAll(`#${id} button`).forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.v === st[k])));
      pinta();
    });
  });
  document.getElementById("buscar").addEventListener("input", (e) => { st.txt = e.target.value; pinta(); });
  pinta();
})();
