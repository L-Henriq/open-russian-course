// Observa a seleção de texto e mostra o botão ou o cartão.
(function () {
  if (window.__lupa) return;
  window.__lupa = true;
  const R = globalThis.LupaRu;

  let auto = true;
  chrome.storage.local.get("auto").then((r) => { auto = r.auto !== false; });
  chrome.storage.onChanged.addListener((m) => { if (m.auto) auto = m.auto.newValue !== false; });

  let host = null, observador = null;

  function fechar() {
    observador && observador.disconnect();
    host && host.remove();
    host = observador = null;
    window.speechSynthesis && speechSynthesis.cancel();
  }

  function novoHost(css) {
    fechar();
    host = document.createElement("lupa-russo");
    host.style.cssText = "all:initial;position:fixed;z-index:2147483647;top:0;left:0;";
    const raiz = host.attachShadow({ mode: "closed" });
    const folha = new CSSStyleSheet();
    folha.replaceSync(css);
    raiz.adoptedStyleSheets = [folha];
    document.documentElement.append(host);
    return raiz;
  }

  // Coloca perto da seleção sem sair da tela.
  function posicionar(ret, largura, altura) {
    const x = Math.max(8, Math.min(ret.left, window.innerWidth - largura - 8));
    let y = ret.bottom + 8;
    if (y + altura > window.innerHeight - 8) y = ret.top - altura - 8;
    if (y < 8) y = Math.max(8, window.innerHeight - altura - 8);
    host.style.left = x + "px";
    host.style.top = y + "px";
  }

  function abrirCartao(texto, ret, uso) {
    const raiz = novoHost(globalThis.LupaCartao.CSS);
    const c = globalThis.LupaCartao.criar(raiz, { fechar, uso });
    c.consultar(texto);
    const ajustar = () => host && posicionar(ret, c.elemento.offsetWidth, c.elemento.offsetHeight);
    observador = new ResizeObserver(ajustar);
    observador.observe(c.elemento);
    ajustar();
  }

  function abrirBotao(texto, ret, uso) {
    const raiz = novoHost(`button{all:initial;cursor:pointer;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;
      background:#fcfcf7;color:#1f3a8a;border:2px solid #2f6b55;font:700 19px Cambria,Georgia,serif;box-shadow:0 4px 14px rgba(20,40,30,.35)}
      button:focus-visible{outline:2px solid #1f3a8a;outline-offset:2px}`);
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = "Я";
    b.title = "Traduzir e explicar";
    b.setAttribute("aria-label", b.title);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.addEventListener("click", () => abrirCartao(texto, ret, uso));
    raiz.append(b);
    posicionar(ret, 34, 34);
  }

  // A frase em volta da seleção. Fica no navegador; só é guardada se você guardar a palavra.
  const limparUso = s => { s = String(s || ""); if (/^[^—]{0,60}—\s*(\d|hoje|ontem|hoy|ayer|today|yesterday|сегодня|вчера)/i.test(s)) s = s.replace(/^[^—]{0,60}—[^:]{0,40}?\d{1,2}:\d{2}(\s*[ap]\.?\s?m\.?)?([^:]{0,40}?20\d\d[^:\d]{0,10}\d{1,2}:\d{2}(\s*[ap]\.?\s?m\.?)?)?/i, ""); return s.replace(/^\s*(@[^\s]+\s*[-–—:,]?\s*)+/, "").trim(); };
  function fraseEmVolta(sel, texto) {
    const no = sel.anchorNode && (sel.anchorNode.nodeType === 1 ? sel.anchorNode : sel.anchorNode.parentElement);
    if (!no) return "";
    const bloco = no.closest("p,li,td,th,dd,dt,blockquote,figcaption,h1,h2,h3,h4,h5") || no;
    const frases = limparUso(bloco.textContent.replace(/\s+/g, " ")).split(/(?<=[.!?…])\s+/);
    const limpo = texto.replace(/\s+/g, " ");
    const achada = (frases.find((f) => f.includes(limpo)) || "").trim();
    if (achada.length <= 240) return achada;
    const i = Math.max(0, achada.indexOf(limpo) - 100);
    return "…" + achada.slice(i, i + 220).trim() + "…";
  }

  function lerSelecao(evento) {
    const a = document.activeElement;
    const campo = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA");
    if (campo && a.type === "password") return null;
    let texto = "", ret = null, selecao = null;
    if (campo && typeof a.selectionStart === "number") {
      texto = a.value.slice(a.selectionStart, a.selectionEnd);
      const x = evento.clientX || a.getBoundingClientRect().left, y = evento.clientY || a.getBoundingClientRect().bottom;
      ret = { left: x, top: y - 12, bottom: y + 12 };
    } else {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
      selecao = sel;
      texto = sel.toString();
      ret = sel.getRangeAt(0).getBoundingClientRect();
    }
    texto = texto.trim();
    if (!/\p{L}/u.test(texto) || texto.length > 1500) return null;
    const editavel = campo || !!(a && a.isContentEditable);
    return { texto, ret, editavel, uso: selecao && !editavel ? fraseEmVolta(selecao, texto) : "" };
  }

  const dentro = (e) => host && e.composedPath().includes(host);

  function aoSoltar(e) {
    if (!e.isTrusted || dentro(e)) return;
    setTimeout(() => {
      const s = lerSelecao(e);
      if (!s) return;
      // Direto só para russo curto, fora de campos de texto. O resto (português, inglês, espanhol) só vai com um clique.
      if (auto && !s.editavel && R.temCirilico(s.texto) && s.texto.length <= 250) abrirCartao(s.texto, s.ret, s.uso);
      else abrirBotao(s.texto, s.ret, s.uso);
    }, 10);
  }

  document.addEventListener("mouseup", (e) => { if (e.button === 0) aoSoltar(e); }, true);
  document.addEventListener("keyup", (e) => { if (e.key === "Shift") aoSoltar(e); }, true);
  document.addEventListener("mousedown", (e) => { if (host && !dentro(e)) fechar(); }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && host) fechar(); }, true);
})();
