// Ajuda a escrever: você digita em português, inglês ou espanhol e vê a frase em russo, inglês ou espanhol logo acima, palavra por palavra, em cores.
(function (g) {
  const CORES = ["#c92a2a", "#1864ab", "#2b8a3e", "#b35c00", "#862e9c", "#0b7285", "#a61e4d", "#5f3dc4"];
  // Palavrinhas que, traduzidas sozinhas, saem mal.
  const FIXAS = { "я": "eu", "меня": "me eu meu", "мне": "me mim eu", "ты": "você tu", "тебя": "você te", "тебе": "você te", "он": "ele", "она": "ela", "мы": "nós", "вы": "vocês você", "они": "eles elas",
    "мой": "meu", "моя": "minha", "мои": "meus minhas", "твой": "seu teu", "твоя": "sua tua", "в": "em no na para", "на": "em no na para sobre", "с": "com", "и": "e", "а": "e mas", "но": "mas", "не": "não", "что": "que", "как": "como",
    "где": "onde", "когда": "quando", "к": "para a", "у": "com de", "за": "por atrás", "по": "por", "из": "de", "от": "de", "до": "até", "для": "para", "о": "sobre de", "это": "isso isto é", "ли": "" };
  const VAZIAS = new Set("a o as os um uma de do da que e é se".split(" "));
  const norma = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const partes = (s) => String(s).match(/\p{L}[\p{L}\p{M}'-]*/gu) || [];

  // Gírias e abreviações: o tradutor erra se receber do jeito que se digita.
  const ABREV = { vc: "você", vcs: "vocês", q: "que", pq: "porque", oq: "o que", tb: "também", tbm: "também", n: "não", "ñ": "não", nn: "não", blz: "beleza", vlw: "valeu", obg: "obrigado",
    mds: "meu Deus", sdds: "saudades", hj: "hoje", agr: "agora", dnv: "de novo", dps: "depois", qnd: "quando", qdo: "quando", cmg: "comigo", ctg: "contigo", td: "tudo", msm: "mesmo",
    mt: "muito", mto: "muito", pfv: "por favor", pfvr: "por favor", tmj: "estamos juntos", vdd: "verdade", nd: "nada", "tô": "estou", "tá": "está", pra: "para" };
  const RISO = /(?<!\p{L})((?:k{2,}|(?:rs){2,}|(?:ha){2,}h?|(?:hua){2,}|(?:hue){2,}|(?:ja){2,}j?)(?!\p{L}))/giu;
  const ehRiso = (p) => new RegExp("^(?:" + RISO.source + ")$", "iu").test(p);
  const expandir = (s) => s.replace(/[\p{L}\p{M}]+/gu, (p) => {
    const e = ABREV[p.toLowerCase()];
    return !e ? p : p[0] !== p[0].toLowerCase() ? e[0].toUpperCase() + e.slice(1) : e;
  });

  // Traduz trecho por trecho: a risada vira a risada russa, o resto vai para o tradutor já por extenso.
  async function traduzirTexto(texto, traduz, lingua = "ru") {
    const pedacos = texto.split(RISO);
    const saida = [];
    for (let i = 0; i < pedacos.length; i++) {
      if (i % 2) { const r = { ru: "ахахах", en: "hahaha", es: "jajaja" }[lingua]; saida.push(pedacos[i] === pedacos[i].toUpperCase() ? r.toUpperCase() : r); }
      else if (/\p{L}/u.test(pedacos[i])) saida.push((await traduz(expandir(pedacos[i].trim()))).trim());
    }
    return saida.join(" ");
  }

  function nota(pt, glosa) {
    if (pt === glosa) return 10;
    let i = 0;
    while (i < pt.length && pt[i] === glosa[i]) i++;
    return i >= 3 && i >= Math.min(pt.length, glosa.length) - 3 ? i : 0;
  }

  // Liga cada palavra russa às palavras portuguesas pela glosa. O que não casa fica sem cor.
  function alinhar(frasePt, palavrasRu, glosas, fixas = true) {
    const pt = partes(frasePt).map((t) => ({ t, n: ehRiso(t) ? "risada" : norma(ABREV[t.toLowerCase()] ?? t), ru: -1 }));
    const ru = palavrasRu.map((t, i) => ({ t, glosa: /^(?:(?:ах){2,}а?х?|(?:ha){3}|(?:ja){3})$/i.test(t) ? "risada" : (fixas ? FIXAS[t.toLowerCase()] : undefined) ?? glosas[i] ?? "" }));
    const pares = [];
    ru.forEach((r, i) => partes(r.glosa).map(norma).forEach((gl) => pt.forEach((p, j) => {
      const n = nota(p.n, gl);
      if (n) pares.push({ i, j, gl, n: n - Math.abs(i / ru.length - j / pt.length) - (VAZIAS.has(gl) ? 2 : 0) });
    })));
    const usadas = new Set();
    pares.sort((a, b) => b.n - a.n).forEach((x) => {
      const chave = x.i + " " + x.gl;
      if (pt[x.j].ru >= 0 || usadas.has(chave)) return;
      // Glosa com várias opções (no, na, para): cada palavra russa pega uma só das palavras curtas.
      if (fixas && FIXAS[ru[x.i].t.toLowerCase()] !== undefined && pt.some((p) => p.ru === x.i)) return;
      pt[x.j].ru = x.i;
      usadas.add(chave);
    });
    ru.forEach((r, i) => { r.cor = pt.some((p) => p.ru === i) ? CORES[i % CORES.length] : ""; });
    return { pt, ru };
  }

  g.LupaEscrever = { alinhar, traduzirTexto };
  if (typeof document === "undefined" || window.__lupaEscrever) return;
  window.__lupaEscrever = true;

  const R = g.LupaRu;
  const t = (s) => (g.LupaUI ? g.LupaUI.t(s) : s);
  let ligado = false, host = null, raiz = null, campo = null, relogio = 0, vez = 0, dispensado = null, ultimo = "", res = null;
  // Língua para a qual traduz (a mesma escolha do cartão da Lupa).
  const LINGUAS = ["ru", "en", "es"];
  let alvo = "ru";
  chrome.storage.local.get("alvo").then((r) => { if (LINGUAS.includes(r.alvo)) alvo = r.alvo; });
  chrome.storage.onChanged.addListener((m) => {
    if (!m.alvo || !LINGUAS.includes(m.alvo.newValue) || m.alvo.newValue === alvo) return;
    alvo = m.alvo.newValue; vez++; ultimo = ""; res = null;
    if (host) traduzirAgora();
  });
  chrome.storage.local.get("escrever").then((r) => { ligado = r.escrever === true; });
  chrome.storage.onChanged.addListener((m) => { if (m.escrever) { ligado = m.escrever.newValue === true; if (!ligado) fechar(); } });

  // Nunca em senha, e-mail, telefone, cartão ou código.
  function campoDe(e) {
    const a = e.composedPath()[0];
    if (!a || !a.tagName) return null;
    if (/password|cc-|one-time/i.test(a.getAttribute("autocomplete") || "")) return null;
    if (a.tagName === "TEXTAREA") return a;
    if (a.tagName === "INPUT") return ["text", "search"].includes(a.type) && !/senha|pass|cart|card|cpf|codigo|code|user|login|mail/i.test(a.name + " " + a.id) ? a : null;
    if (!a.isContentEditable) return null;
    let c = a;
    while (c.parentElement && c.parentElement.isContentEditable) c = c.parentElement;
    return c;
  }

  const ehCaixa = (c) => c.tagName === "TEXTAREA" || c.tagName === "INPUT";

  // O texto do campo e, nas caixas ricas, onde cada pedaço dele está na página.
  function ler(c) {
    if (ehCaixa(c)) return { texto: c.value, nos: null };
    const passo = document.createTreeWalker(c, 4), nos = [];
    let texto = "", bloco = null, n;
    while ((n = passo.nextNode())) {
      const b = n.parentElement.closest("p,div,li");
      if (bloco && b !== bloco) texto += "\n";
      bloco = b;
      nos.push({ n, ini: texto.length });
      texto += n.nodeValue;
    }
    return { texto, nos };
  }

  // Tudo o que está escrito (até o fim de um texto muito longo).
  function ultimaFrase(texto) {
    const ini = Math.max(0, texto.length - 600);
    return { frase: texto.slice(ini), ini };
  }

  function palavrasEm(frase, ini) {
    return [...frase.matchAll(/\p{L}[\p{L}\p{M}'-]*/gu)].map((m) => ({ t: m[0], ini: ini + m.index, fim: ini + m.index + m[0].length }));
  }

  // Onde cada palavra digitada aparece na tela.
  function retangulos(c, lido, palavras) {
    if (lido.nos) {
      return palavras.map((p) => {
        const achar = (pos, noFim) => lido.nos.find((x) => (noFim ? pos > x.ini && pos <= x.ini + x.n.nodeValue.length : pos >= x.ini && pos < x.ini + x.n.nodeValue.length));
        const a = achar(p.ini), b = achar(p.fim, true);
        if (!a || !b) return [];
        const r = document.createRange();
        r.setStart(a.n, p.ini - a.ini);
        r.setEnd(b.n, p.fim - b.ini);
        return [...r.getClientRects()];
      });
    }
    // Caixa de texto comum: uma cópia invisível, com o mesmo estilo, diz onde cada palavra cai.
    const e = getComputedStyle(c), caixa = c.getBoundingClientRect(), copia = document.createElement("div");
    for (const k of ["boxSizing", "fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "lineHeight", "textTransform", "textIndent", "textAlign", "wordSpacing", "tabSize", "direction",
      "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth"]) copia.style[k] = e[k];
    const umaLinha = c.tagName === "INPUT";
    Object.assign(copia.style, { position: "fixed", visibility: "hidden", borderStyle: "solid", overflow: "hidden", left: caixa.left + "px", top: caixa.top + "px",
      width: caixa.width + "px", height: caixa.height + "px", whiteSpace: umaLinha ? "pre" : "pre-wrap", overflowWrap: umaLinha ? "normal" : "break-word" });
    let antes = 0;
    const marcas = palavras.map((p) => {
      copia.append(c.value.slice(antes, p.ini));
      const s = document.createElement("span");
      s.textContent = c.value.slice(p.ini, p.fim);
      copia.append(s);
      antes = p.fim;
      return s;
    });
    copia.append(c.value.slice(antes) + " ");
    document.documentElement.append(copia);
    copia.scrollTop = c.scrollTop;
    copia.scrollLeft = c.scrollLeft;
    // No campo de uma linha o navegador centraliza o texto na altura.
    const linha = parseFloat(e.lineHeight) || parseFloat(e.fontSize) * 1.2;
    const desce = umaLinha ? Math.max(0, (c.clientHeight - parseFloat(e.paddingTop) - parseFloat(e.paddingBottom) - linha) / 2) : 0;
    const saida = marcas.map((s) => [...s.getClientRects()].map((r) => ({ left: r.left, width: r.width, top: r.top + desce, bottom: r.bottom + desce }))
      .filter((r) => r.bottom <= caixa.bottom + 2 && r.top >= caixa.top - 2 && r.left >= caixa.left - 2 && r.left + r.width <= caixa.right + 2));
    copia.remove();
    return saida;
  }

  function fechar() { clearTimeout(relogio); vez++; ultimo = ""; res = null; host && host.remove(); host = raiz = null; }

  const no = (nome, estilo, texto) => {
    const n = document.createElement(nome);
    n.style.cssText = estilo;
    if (texto !== undefined) n.textContent = texto;
    return n;
  };

  function criarHost() {
    if (host) return;
    host = document.createElement("lupa-escrever");
    host.style.cssText = "all:initial;position:fixed;left:0;top:0;width:0;height:0;z-index:2147483646;pointer-events:none;";
    raiz = host.attachShadow({ mode: "closed" });
    document.documentElement.append(host);
  }

  // Botões pequenos. Nenhum tira o cursor da caixa onde você escreve.
  function botao(rotulo, dica, agir) {
    const b = no("button", "all:initial;pointer-events:auto;cursor:pointer;align-self:center;padding:0 6px;border-radius:5px;border:1px solid #b9c8c1;background:#fff;color:#23262b;font:600 11px/1.6 system-ui,sans-serif", rotulo);
    b.type = "button";
    b.title = dica;
    b.addEventListener("mousedown", (e) => { e.preventDefault(); e.stopPropagation(); });
    b.addEventListener("click", (e) => { if (e.isTrusted) agir(b); });
    return b;
  }

  const copiar = (texto, b) => navigator.clipboard.writeText(texto).then(() => { b.textContent = t("Copiado ✓"); }, () => { b.textContent = t("Não copiou"); });

  // Guarda a frase na mesma lista das palavras; o Caderno busca em "Trazer da Lupa".
  async function salvar(pt, ru, lingua, b) {
    try {
      const d = new Date();
      const item = { ru, lingua, pt, nota: "", uso: "", data: [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-") };
      const { caderno = [] } = await chrome.storage.local.get("caderno");
      await chrome.storage.local.set({ caderno: [item, ...caderno.filter((x) => R.chave(x.ru) !== R.chave(ru))].slice(0, 2000) });
      b.textContent = t("Salvo ✓");
    } catch (e) { b.textContent = t("F5 na página"); }
  }

  let janela = null;
  function fecharJanela() { janela && janela.remove(); janela = null; }
  function explicar(pt, ru, lingua) {
    fecharJanela();
    janela = document.createElement("lupa-porque");
    janela.style.cssText = "all:initial;position:fixed;z-index:2147483647;top:12px;right:12px;";
    const dentro = janela.attachShadow({ mode: "closed" });
    const folha = new CSSStyleSheet();
    folha.replaceSync(g.LupaCartao.CSS);
    dentro.adoptedStyleSheets = [folha];
    document.documentElement.append(janela);
    g.LupaCartao.criar(dentro, { fechar: fecharJanela }).porque(pt, ru, lingua);
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && janela) fecharJanela(); }, true);

  function avisar(texto) {
    if (!campo || !campo.isConnected) return;
    criarHost();
    const c = campo.getBoundingClientRect();
    raiz.replaceChildren(no("div", `all:initial;position:fixed;left:${Math.max(8, c.left)}px;top:${c.top > 40 ? c.top - 34 : c.bottom + 6}px;padding:3px 10px;border-radius:8px;background:#fcfcf7;color:#5d6470;border:1px solid #b9c8c1;font:13px/1.5 system-ui,sans-serif;pointer-events:none`, texto));
  }

  // Russo em cima da caixa, traços coloridos embaixo do que foi digitado. Não tem botão e não recebe clique.
  function desenhar() {
    if (!campo || !campo.isConnected || !res) return;
    const lido = ler(campo), { frase, ini } = ultimaFrase(lido.texto), palavras = palavrasEm(frase, ini);
    if (!palavras.length) return fechar();
    criarHost();
    // Enquanto a tradução nova não chega, cada palavra já traduzida mantém a cor.
    const sobra = res.a.pt.map((p) => ({ t: p.t.toLowerCase(), cor: p.ru >= 0 ? res.a.ru[p.ru].cor : "" }));
    const tracos = [];
    retangulos(campo, lido, palavras).forEach((rs, i) => {
      const j = sobra.findIndex((x) => x && x.t === palavras[i].t.toLowerCase());
      if (j < 0) return;
      const cor = sobra[j].cor;
      sobra[j] = null;
      if (cor) rs.forEach((r) => tracos.push(no("div", `position:fixed;left:${r.left}px;top:${r.bottom - 1}px;width:${r.width}px;height:3px;border-radius:2px;background:${cor};pointer-events:none`)));
    });
    const linha = no("div", "all:initial;position:fixed;display:flex;flex-wrap:wrap;gap:0 6px;box-sizing:border-box;max-width:min(720px,calc(100vw - 16px));max-height:40vh;overflow:hidden;padding:2px 8px;border-radius:7px;background:#fcfcf7;border:1px solid #b9c8c1;box-shadow:0 3px 10px rgba(20,40,30,.2);font:600 16px/1.35 Cambria,Georgia,serif;pointer-events:none");
    linha.lang = res.lingua;
    res.a.ru.forEach((r) => linha.append(no("span", `color:${r.cor || "#23262b"}`, r.t)));
    const { pt, ru, lingua, origem } = res;
    const botoes = no("span", "display:inline-flex;gap:4px;align-self:center;margin-left:2px");
    botoes.append(botao(lingua.toUpperCase(), t("Trocar a língua (russo, inglês, espanhol)"), () => {
      let i = LINGUAS.indexOf(lingua);
      do i = (i + 1) % 3; while (LINGUAS[i] === origem);
      chrome.storage.local.set({ alvo: LINGUAS[i] });
    }), botao(t("Copiar"), t("Copiar a tradução"), (b) => copiar(ru, b)), botao(t("Salvar"), t("Salvar no Caderno"), (b) => salvar(pt, ru, lingua, b)), botao(t("Por quê?"), t("Explicar as palavras e o sentido"), () => explicar(pt, ru, lingua)));
    linha.append(botoes);
    raiz.replaceChildren(linha, ...tracos);
    const c = campo.getBoundingClientRect(), h = linha.offsetHeight, l = linha.offsetWidth;
    linha.style.left = Math.max(8, Math.min(c.left, window.innerWidth - l - 8)) + "px";
    linha.style.top = (c.top - h - 6 >= 2 ? c.top - h - 6 : c.bottom + 6) + "px";
  }

  async function pedir(msg) {
    const r = await chrome.runtime.sendMessage(msg);
    if (!r || !r.ok) throw new Error(r && r.erro);
    return r.dados;
  }

  const vistas = new Map();

  async function traduzirAgora() {
    if (!campo || !campo.isConnected) return fechar();
    const frase = ultimaFrase(ler(campo).texto).frase.replace(/[\u200b\ufeff]/g, "").replace(/https?:\S+|\S+@\S+\.\S+/g, " ").replace(/[^\S\n]+/g, " ").replace(/ ?\n[ \n]*/g, "\n").trim();
    if (frase === ultimo) return desenhar();
    if (!/\p{L}/u.test(frase) || frase.startsWith("/")) return fechar();
    const russas = alvo === "ru" ? (frase.match(/[а-яё]/gi) || []).length : 0;
    if (russas > (frase.match(/[a-zà-ú]/gi) || []).length) return fechar();
    ultimo = frase;
    if (!res) avisar(t("Traduzindo…"));
    const minha = ++vez;
    let lingua = alvo, origem = "";
    const pedirTexto = async (texto, de, para) => R.lerTraducao(await pedir({ tipo: "traduzir", texto, de, para }));
    try {
      const ru = await traduzirTexto(frase, async (texto) => {
        let r = await pedirTexto(texto, origem || "auto", lingua);
        if (!origem) {
          // Reconhece em que língua você está escrevendo. Se for a mesma da tradução, mostra em russo.
          origem = { en: "en", es: "es", ca: "es" }[r.idioma] || "pt";
          if (origem === lingua) { lingua = "ru"; r = await pedirTexto(texto, origem, lingua); }
        }
        return r.texto;
      }, lingua);
      origem = origem || "pt";
      const palavras = partes(ru).slice(0, 90);
      if (!palavras.length || minha !== vez) return;
      const mostrar = () => { res = { lingua, origem, pt: frase, ru, a: alinhar(frase, palavras, palavras.map((p) => vistas.get(origem + lingua + p.toLowerCase()) || ""), origem === "pt" && lingua === "ru") }; desenhar(); };
      mostrar();
      const novas = [...new Set(palavras.map((p) => p.toLowerCase()))].filter((p) => !vistas.has(origem + lingua + p));
      if (!novas.length) return;
      try {
        const glosas = R.lerTraducao(await pedir({ tipo: "traduzir", texto: novas.join("\n"), de: lingua, para: origem })).texto.split("\n").map((x) => x.trim().toLowerCase());
        if (glosas.length === novas.length) novas.forEach((p, i) => vistas.set(origem + lingua + p, glosas[i]));
        if (vistas.size > 2000) vistas.clear();
      } catch (e) {}
      if (minha === vez) mostrar();
    } catch (e) {
      if (minha !== vez) return;
      ultimo = "";
      res = null;
      avisar(/context|receiving end/i.test(String(e && e.message)) ? t("Lupa: recarregue a página (F5).") : t("Lupa: o Google não respondeu. Continue digitando para tentar de novo."));
    }
  }

  let visto = "", espera = 0;
  function focado() {
    let a = document.activeElement;
    while (a && a.shadowRoot && a.shadowRoot.activeElement) a = a.shadowRoot.activeElement;
    return a && a !== document.body ? campoDe({ composedPath: () => [a] }) : null;
  }
  function olhar() {
    if (!ligado) return;
    const c = focado();
    if (!c || c === dispensado) return;
    if (c !== campo) { fechar(); campo = c; visto = ""; }
    const texto = ler(c).texto;
    if (texto === visto) return;
    visto = texto;
    if (!/\p{L}/u.test(texto)) return fechar();
    clearTimeout(relogio);
    const agora = Date.now();
    espera = espera || agora;
    relogio = setTimeout(() => { espera = 0; traduzirAgora(); }, Math.max(0, Math.min(180, espera + 600 - agora)));
    requestAnimationFrame(desenhar);
  }
  for (const tipo of ["input", "keyup", "paste", "focusin", "compositionend"]) window.addEventListener(tipo, () => { if (ligado) setTimeout(olhar, 30); }, true);
  setInterval(olhar, 200);
  document.addEventListener("scroll", () => { host && requestAnimationFrame(desenhar); }, true);
  window.addEventListener("resize", () => { host && desenhar(); });
  document.addEventListener("focusout", () => { setTimeout(() => { if (host && campo && !campo.matches(":focus-within")) fechar(); }, 150); }, true);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && host) { dispensado = campo; fechar(); }
    else if (e.key === "Enter" && !e.shiftKey && host) { fechar(); visto = ""; } // mensagem enviada
  }, true);
})(globalThis);
