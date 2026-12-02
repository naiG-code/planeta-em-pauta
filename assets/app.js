(function () {
  "use strict";
  var D = window.DADOS;
  var calmo = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s) { return document.querySelector(s); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var nf1 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  var nf12 = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 2 });
  var pct = function (c, n) { return Math.round((c * 100) / n); };
  var BM = "Ciências do Mar (BICT-Mar)";
  var curto = function (a) { return a === BM ? "BICT-Mar" : a; };

  /* ---------- contadores ---------- */
  var conts = document.querySelectorAll("[data-conta]");
  if (!calmo && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var alvo = +en.target.dataset.conta, t0 = performance.now();
        (function passo(t) {
          var p = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - p, 3);
          en.target.textContent = Math.round(alvo * e);
          if (p < 1) requestAnimationFrame(passo);
        })(t0);
      });
    }, { threshold: 0.6 });
    conts.forEach(function (c) { io.observe(c); });
  }

  /* ---------- revista ---------- */
  var PAGINAS = [
    "Capa: Planeta em Pauta. Alerta climático: o Brasil está preparado para um Super El Niño?",
    "O que são as mudanças climáticas?",
    "Como afetam as nossas vidas?",
    "COP31: o mundo se reúne para discutir o futuro do clima",
    "Super El Niño: o Pacífico está esquentando e o mundo pode sentir os efeitos",
    "A crise climática tem cor, território e fatores sociais",
    "A problemática dos microplásticos",
    "Seca em Roraima e queimadas no Pará e no Amapá",
    "A ciência como aliada no enfrentamento à crise climática",
    "E nas profissões? O que dizem os outros cursos",
    "Quem se sente mais preparado?",
    "O que já se sente e o que pode ser feito",
    "Outros cursos, outros olhares"
  ];
  var livro = $("#livro"), btAnt = $("#ant"), btProx = $("#prox"), rotPag = $("#pag");
  var total = PAGINAS.length, pf = null, iniciado = false;

  function paginas() {
    return PAGINAS.map(function (alt, i) {
      var d = el("div", "pagina");
      var img = new Image(900, 1273);
      img.src = "revista/p" + String(i + 1).padStart(2, "0") + ".jpg";
      img.alt = "Página " + (i + 1) + ": " + alt;
      img.decoding = "async";
      d.appendChild(img);
      return d;
    });
  }
  function rotulo(i) {
    var paisagem = pf && pf.getOrientation && pf.getOrientation() === "landscape";
    if (i === 0) return "Capa";
    if (paisagem && i + 1 < total) return "Páginas " + (i + 1) + "–" + (i + 2) + " de " + total;
    return "Página " + (i + 1) + " de " + total;
  }
  function atualiza(i) {
    rotPag.textContent = rotulo(i);
    btAnt.disabled = i <= 0;
    var paisagem = pf && pf.getOrientation && pf.getOrientation() === "landscape";
    btProx.disabled = paisagem ? i + 2 >= total : i + 1 >= total;
  }
  function simples() {
    livro.className = "livro simples";
    paginas().forEach(function (p) { livro.appendChild(p); });
    var passo = function (dir) { livro.scrollBy({ left: dir * livro.clientWidth * 0.8, behavior: calmo ? "auto" : "smooth" }); };
    btAnt.onclick = function () { passo(-1); };
    btProx.onclick = function () { passo(1); };
    rotPag.textContent = total + " páginas";
  }
  function iniciaLivro() {
    if (iniciado) return; iniciado = true;
    if (!(window.St && window.St.PageFlip)) { simples(); return; }
    try {
      // a página (e os controles) devem caber na altura da tela
      var maxH = Math.max(420, Math.min(735, window.innerHeight - 230));
      var maxW = Math.round(maxH * 900 / 1273);
      pf = new St.PageFlip(livro, {
        width: 450, height: 636, size: "stretch",
        minWidth: 240, maxWidth: maxW, minHeight: 340, maxHeight: maxH,
        showCover: true, usePortrait: true, mobileScrollSupport: true,
        maxShadowOpacity: 0.35, flippingTime: calmo ? 1 : 700, drawShadow: !calmo
      });
      pf.loadFromHTML(paginas());
      pf.on("flip", function (e) { atualiza(e.data); });
      pf.on("changeOrientation", function () { atualiza(pf.getCurrentPageIndex()); });
      btAnt.onclick = function () { pf.flipPrev(); };
      btProx.onclick = function () { pf.flipNext(); };
      atualiza(0);
    } catch (err) {
      livro.innerHTML = ""; pf = null; simples();
    }
  }
  $("#leitor").addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); btProx.click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); btAnt.click(); }
  });
  if ("IntersectionObserver" in window) {
    var ioL = new IntersectionObserver(function (ents) {
      if (ents.some(function (en) { return en.isIntersecting; })) { ioL.disconnect(); iniciaLivro(); }
    }, { rootMargin: "900px 0px" });
    ioL.observe($("#revista"));
  } else { window.addEventListener("load", iniciaLivro); }

  /* ---------- gráficos ---------- */
  var sel = null; // nome da área ou null = todas
  var IMP_IDX = [0, 1, 2, 3, 4, 5, 6]; // sem "Resposta aberta"
  var ACT_IDX = [0, 1, 2, 3, 4];
  var CURTO_IMP = ["Infraestrutura e rotina de trabalho", "Vulnerabilidade social", "Adaptar protocolos e políticas", "Saúde física e mental", "Insegurança alimentar", "Aumento de doenças", "Ainda não percebe impactos"];
  var CURTO_ACT = ["Políticas públicas de adaptação e saneamento", "Educação ambiental nos territórios", "Parcerias universidade, poder público e comunidades", "Clima nas disciplinas", "Extensão e pesquisa interdisciplinares"];
  var area = function (nome) { return D.areas.filter(function (a) { return a.area === nome; })[0]; };
  var grupo = function () { return sel ? area(sel) : D.total; };

  // filtro
  var filtro = $("#filtro");
  var opcoes = [null].concat(D.areas.map(function (a) { return a.area; }));
  opcoes.forEach(function (op) {
    var b = el("button", "chip");
    b.type = "button"; b.setAttribute("role", "radio");
    b.dataset.area = op || "";
    b.innerHTML = (op === BM ? '<span class="pt" aria-hidden="true"></span>' : "") + (op ? curto(op) : "Todas as áreas");
    b.addEventListener("click", function () { escolhe(op); });
    filtro.appendChild(b);
  });
  filtro.addEventListener("keydown", function (e) {
    if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].indexOf(e.key) < 0) return;
    e.preventDefault();
    var i = opcoes.indexOf(sel), d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : -1;
    var n = (i + d + opcoes.length) % opcoes.length;
    escolhe(opcoes[n]); filtro.children[n].focus();
  });

  function linha(rotHtml, frac, valTxt, cls, clicavel, aria) {
    var b = el(clicavel ? "button" : "div", "bar");
    if (clicavel) { b.type = "button"; b.setAttribute("aria-label", aria); }
    b.innerHTML = '<span class="rot">' + rotHtml + '</span><span class="trilha"><span class="enche ' + cls + '" style="width:0"></span><span class="val" style="left:0">' + valTxt + "</span></span>";
    return b;
  }
  function anima(cont, fracs) {
    var fazer = function () {
      cont.querySelectorAll(".bar").forEach(function (b, i) {
        var w = (fracs[i] * 100).toFixed(2) + "%";
        b.querySelector(".enche").style.width = w;
        b.querySelector(".val").style.left = w;
      });
    };
    if (calmo) fazer(); else requestAnimationFrame(function () { requestAnimationFrame(fazer); });
  }

  function graficoPreparo() {
    var g = $("#g-prep"); g.innerHTML = "";
    var fr = [];
    D.areas.forEach(function (a) {
      var cls = a.area === BM ? "bm" : (sel && a.area === sel ? "on" : "");
      if (sel && a.area !== sel) cls += " apaga";
      var rot = curto(a.area) + " <small>(" + a.n + ")</small>";
      var b = linha(rot, a.mean / 5, nf1.format(a.mean), cls, true,
        curto(a.area) + ": nota média " + nf1.format(a.mean) + " em " + a.n + " respostas. Filtrar por esta área.");
      b.addEventListener("click", function () { escolhe(sel === a.area ? null : a.area); });
      g.appendChild(b); fr.push(a.mean / 5);
    });
    var trilha = g.querySelector(".trilha");
    var m = el("span", "media"); m.style.left = (D.total.mean / 5 * 100) + "%"; m.title = "Média geral";
    // linha de média sobre todas as trilhas
    var cx = el("div"); cx.style.cssText = "position:absolute;top:0;bottom:0;right:0;pointer-events:none";
    g.appendChild(cx);
    requestAnimationFrame(function () {
      var r = g.getBoundingClientRect(), t = trilha.getBoundingClientRect();
      cx.style.left = (t.left - r.left) + "px";
      cx.appendChild(m);
    });
    anima(g, fr);
  }
  function topos(vals) {
    var pos = vals.filter(function (v) { return v > 0; }).sort(function (a, b) { return b - a; });
    var corte = pos.length >= 3 ? pos[2] : (pos.length ? pos[pos.length - 1] : Infinity);
    return function (v) { return v > 0 && v >= corte; };
  }
  function graficoLista(id, idxs, rots, chave) {
    var gr = grupo(), g = $(id); g.innerHTML = "";
    var vals = idxs.map(function (i) { return gr[chave][i]; });
    var eTopo = topos(vals), fr = [];
    idxs.forEach(function (i, k) {
      var p = pct(vals[k], gr.n);
      var cls = eTopo(vals[k]) ? (sel === BM ? "bm" : "on") : "";
      g.appendChild(linha(rots[k], p / 100, p + "%", cls, false));
      fr.push(p / 100);
    });
    anima(g, fr);
    return vals;
  }
  function maiores(vals, rots) {
    var mx = Math.max.apply(null, vals);
    return { v: mx, nomes: rots.filter(function (_, i) { return vals[i] === mx; }) };
  }
  function junta(l) { return l.length > 1 ? l.slice(0, -1).join("”, “") + "” e “" + l[l.length - 1] : l[0]; }

  function frases(vImp, vAct) {
    var g = grupo(), fp = $("#f-prep"), fi = $("#f-imp"), fa = $("#f-act");
    if (!sel) {
      fp.textContent = "Média de 2,8 em 5: Saúde e Humanas lideram; Engenharias e Tecnologia ficam por último.";
      fi.textContent = "Infraestrutura, vulnerabilidade social e protocolos lideram; só 13% não percebem impacto.";
      fa.textContent = "Para 75%, o caminho passa por políticas públicas de adaptação e saneamento.";
      return;
    }
    var c = curto(sel), dif = g.mean - D.total.mean;
    if (sel === BM) {
      fp.innerHTML = "BICT-Mar dá nota 5,0 nas 3 respostas: um contraste, não um retrato do conjunto.";
      fi.textContent = "No BICT-Mar, 2 das 3 respostas descreveram os impactos com palavras próprias (veja em Vozes).";
    } else {
      fp.textContent = c + ": média " + nf1.format(g.mean) + " em " + g.n + " respostas, " + (Math.abs(dif) < 0.05 ? "igual à" : dif > 0 ? "acima da" : "abaixo da") + " média geral.";
      var mi = maiores(vImp, CURTO_IMP);
      fi.textContent = "Em " + c + (mi.nomes.length > 1 ? ", empatados no topo: “" : ", o mais citado: “") + junta(mi.nomes) + "” (" + pct(mi.v, g.n) + "%).";
    }
    var ma = maiores(vAct, CURTO_ACT);
    fa.textContent = (sel === BM ? "No BICT-Mar" : "Em " + c) + (ma.nomes.length > 1 ? ", as ações mais pedidas: “" : ", a ação mais pedida: “") + junta(ma.nomes) + "” (" + pct(ma.v, g.n) + "% cada).".replace(" cada", ma.nomes.length > 1 ? " cada" : "");
    if (g.n < 5) fp.insertAdjacentHTML("beforeend", ' <span class="aviso">Poucas respostas: leia como tendência</span>');
  }

  function listaCursos() {
    var cont = $("#lista-cursos"), ul = el("ul", "cursos");
    (sel ? [area(sel)] : D.areas).forEach(function (a) {
      if (!sel) ul.appendChild(el("li", "grupo", curto(a.area)));
      a.cursos.forEach(function (c) {
        var li = el("li", null, "<span>" + c.curso + " <small>(" + c.n + ")</small></span><b>" + nf12.format(c.mean) + "</b>");
        ul.appendChild(li);
      });
    });
    cont.innerHTML = "";
    cont.appendChild(ul);
    cont.appendChild(el("p", "nota", "(n) = respostas do curso · cursos com 1 ou 2 respostas refletem opiniões individuais"));
  }

  function escolhe(op) {
    sel = op;
    Array.prototype.forEach.call(filtro.children, function (b) {
      var on = (b.dataset.area || null) === sel;
      b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1;
    });
    graficoPreparo();
    var vi = graficoLista("#g-imp", IMP_IDX, CURTO_IMP, "imp");
    var va = graficoLista("#g-act", ACT_IDX, CURTO_ACT, "act");
    frases(vi, va);
    listaCursos();
  }

  // desenha quando a seção se aproxima (para a animação ser vista)
  escolhe(null);
  if ("IntersectionObserver" in window && !calmo) {
    var ioG = new IntersectionObserver(function (ents) {
      if (ents.some(function (en) { return en.isIntersecting; })) { ioG.disconnect(); escolhe(sel); }
    }, { threshold: 0.15 });
    ioG.observe($("#dados"));
  }
  var redes;
  window.addEventListener("resize", function () { clearTimeout(redes); redes = setTimeout(graficoPreparo, 200); });

  /* ---------- vozes ---------- */
  var trilho = $("#trilho"), itens = trilho.children, pts = $("#pontos");
  for (var i = 0; i < itens.length; i++) pts.appendChild(el("i"));
  function passoV() { return itens[0].getBoundingClientRect().width + 16; }
  function idxV() { return Math.round(trilho.scrollLeft / passoV()); }
  function marca() {
    var k = idxV(), fim = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 4;
    if (fim) k = itens.length - 1;
    Array.prototype.forEach.call(pts.children, function (p, j) { p.classList.toggle("on", j === k); });
    $("#v-ant").disabled = trilho.scrollLeft <= 4;
    $("#v-prox").disabled = fim;
  }
  $("#v-ant").addEventListener("click", function () { trilho.scrollBy({ left: -passoV(), behavior: calmo ? "auto" : "smooth" }); });
  $("#v-prox").addEventListener("click", function () { trilho.scrollBy({ left: passoV(), behavior: calmo ? "auto" : "smooth" }); });
  trilho.addEventListener("scroll", function () { requestAnimationFrame(marca); }, { passive: true });
  trilho.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); $("#v-prox").click(); }
    if (e.key === "ArrowLeft") { e.preventDefault(); $("#v-ant").click(); }
  });
  window.addEventListener("resize", marca);
  marca();
})();
