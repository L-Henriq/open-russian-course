// Ajuda a escrever: você digita em português, inglês ou espanhol e vê a frase em russo, inglês ou espanhol logo acima, palavra por palavra, em cores.
(function (g) {
  const CORES = ["#c92a2a", "#1864ab", "#2b8a3e", "#b35c00", "#862e9c", "#0b7285", "#a61e4d", "#5f3dc4"];
  // Palavrinhas que, traduzidas sozinhas, saem mal.
  const FIXAS = { "я": "eu", "меня": "me eu meu", "мне": "me mim eu", "ты": "você tu", "тебя": "você te", "тебе": "você te", "он": "ele", "она": "ela", "мы": "nós", "вы": "vocês você", "они": "eles elas",
    "мой": "meu", "моя": "minha", "мои": "meus minhas", "твой": "seu teu", "твоя": "sua tua", "в": "em no na nos nas num numa para ao", "на": "em no na nos nas num numa para sobre ao", "во": "em no na", "со": "com", "с": "com", "и": "e", "а": "e mas", "но": "mas", "не": "não", "что": "que", "как": "como",
    "где": "onde", "когда": "quando", "к": "para a", "у": "com de", "за": "por atrás", "по": "por", "из": "de do da dos das", "от": "de do da", "до": "até", "для": "para pra pro", "о": "sobre de do da", "об": "sobre de do da", "без": "sem", "под": "embaixo sob", "над": "sobre acima", "перед": "antes frente", "после": "depois após", "это": "isso isto é", "этот": "esse este isso", "эта": "essa esta isso", "эти": "esses essas estes isso", "эту": "essa esta isso", "этом": "isso isto esse esta", "этого": "isso isto disso", "мое": "meu minha", "моё": "meu minha", "твое": "teu seu", "твоё": "teu seu", "свои": "meus seus", "свою": "minha sua", "ли": "" };
  const FIXAS_DE = {
    en: { "я": "i me", "меня": "me my", "мне": "me i", "ты": "you", "тебя": "you", "тебе": "you", "он": "he", "она": "she", "мы": "we us", "вы": "you", "они": "they", "в": "in at to into on", "на": "on in at to", "с": "with from", "и": "and", "а": "and but", "но": "but", "не": "not dont no", "что": "that what", "как": "how like", "где": "where", "когда": "when", "к": "to", "у": "have at", "за": "for behind", "по": "by on", "из": "from of", "от": "from of", "для": "for", "о": "about of", "это": "this it that is", "этот": "this that", "эта": "this that", "эти": "these those", "эту": "this that", "этом": "this that it", "этого": "this that it", "мой": "my", "моя": "my", "мое": "my", "моё": "my", "мои": "my", "свои": "my your", "свою": "my your", "ли": "" },
    es: { "я": "yo me", "меня": "me yo", "мне": "me yo", "ты": "tu te", "тебя": "te tu", "тебе": "te tu", "он": "el", "она": "ella", "мы": "nosotros nos", "вы": "ustedes", "они": "ellos", "в": "en a al", "на": "en a al sobre", "с": "con", "и": "y", "а": "y pero", "но": "pero", "не": "no", "что": "que", "как": "como", "где": "donde", "когда": "cuando", "к": "a al", "у": "de en", "за": "por detras", "по": "por", "из": "de del", "от": "de del", "для": "para", "о": "sobre de del", "это": "esto eso es", "этот": "este ese", "эта": "esta esa", "эти": "estos esos", "эту": "esta esa", "этом": "esto eso", "этого": "esto eso", "мой": "mi", "моя": "mi", "мое": "mi me", "моё": "mi me", "мои": "mis", "ли": "" },
  };
  const PRONOMES = new Set("eu tu voce ele ela i you he she it we they yo el ella".split(" "));
  const CONTRACOES = { no: "em", na: "em", nos: "em", nas: "em", num: "em", numa: "em", do: "de", da: "de", dos: "de", das: "de", ao: "para", aos: "para", pro: "para", pela: "por", pelo: "por",
    nisso: "em isso", nisto: "em isto", disso: "de isso", disto: "de isto", nesse: "em esse isso", nessa: "em essa isso", neste: "em este isso", nesta: "em esta isso", desse: "de esse isso", dessa: "de essa isso", dele: "de ele", dela: "de ela" };
  const VAZIAS = new Set("a o as os um uma de do da que e é se".split(" "));
  const norma = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const partes = (s) => String(s).match(/\p{L}[\p{L}\p{M}'-]*/gu) || [];

  // Gírias e abreviações: o tradutor erra se receber do jeito que se digita.
  const ABREV = { ce: "você", "cê": "você", vc: "você", vcs: "vocês", q: "que", pq: "porque", oq: "o que", tb: "também", tbm: "também", n: "não", "ñ": "não", nn: "não", blz: "beleza", vlw: "valeu", obg: "obrigado",
    mds: "meu Deus", sdds: "saudades", hj: "hoje", agr: "agora", dnv: "de novo", dps: "depois", qnd: "quando", qdo: "quando", cmg: "comigo", ctg: "contigo", td: "tudo", msm: "mesmo",
    mt: "muito", mto: "muito", pfv: "por favor", pfvr: "por favor", tmj: "estamos juntos", vdd: "verdade", nd: "nada", "tô": "estou", "tá": "está", pra: "para" };
  const F = () => g.LupaFalas;
  const ehRiso = (p) => F().ehRiso(p);
  const traduzirTexto = (texto, traduz, lingua, origem) => F().traduzirTexto(texto, traduz, lingua, origem);

  function nota(pt, glosa) {
    if (pt === glosa) return 10;
    // Terminações do inglês e do espanhol: "doing" casa com "do", "keys" com "key".
    const [curta, longa] = pt.length < glosa.length ? [pt, glosa] : [glosa, pt];
    if (curta.length >= 2 && longa.startsWith(curta) && /^(s|es|ed|d|ing)$/.test(longa.slice(curta.length))) return 6;
    let i = 0;
    while (i < pt.length && pt[i] === glosa[i]) i++;
    return i >= 3 && i >= Math.min(pt.length, glosa.length) - 3 ? i : 0;
  }

  // Liga cada palavra do texto original a uma palavra russa: primeiro pelo significado (glosa),
  // depois, para o que sobrar, pela posição na frase. Só artigo fica sem par (o russo não tem).
  const ARTIGOS = new Set("a o os as um uma uns umas the an el la los las un una unos unas".split(" "));
  // Preposições, auxiliares e afins: sem par próprio, acompanham a palavra seguinte (no russo viram terminação).
  const APOIO = new Set("de do da dos das no na nos nas num numa em ao aos pra para pro pela pelo com que se me te lhe vou vai vamos vao estou esta estao to ta ser estar foi ser tem ter of to the a will would do does did am is are be been im i'm ill i'll en del al lo le voy va estoy gonna wanna some ni estas estan estamos estais sao somos voy".split(" "));
  function alinhar(frasePt, palavrasRu, glosas, fixas = true) {
    const lingua = fixas === true ? "pt" : fixas || "";
    const tabela = lingua === "pt" ? FIXAS : FIXAS_DE[lingua] || {};
    const pt = partes(frasePt).map((t) => ({ t, n: ehRiso(t) ? "risada" : norma(lingua === "pt" || !lingua ? ABREV[t.toLowerCase()] ?? t : t), w: norma(t), ru: -1, chute: false }));
    // Contrações do português: "nisso" também casa com "em" e "isso".
    if (lingua === "pt") pt.forEach((p) => { p.junto = CONTRACOES[p.w] || ""; });
    const ru = palavrasRu.map((t, i) => ({ t, glosa: /^(?:(?:ах){2,}а?х?|(?:ha){3}|(?:ja){3})$/i.test(t) ? "risada" : tabela[t.toLowerCase()] ?? glosas[i] ?? "" }));
    const pares = [];
    ru.forEach((r, i) => partes(r.glosa).map(norma).forEach((gl) => pt.forEach((p, j) => {
      let n = Math.max(...(p.n + " " + (p.junto || "")).trim().split(/\s+/).map((x) => nota(x, gl)));
      // Em glosa de várias palavras ("you do"), o pronome vale menos que o verbo.
      if (n && PRONOMES.has(gl) && partes(r.glosa).length > 1 && tabela[r.t.toLowerCase()] === undefined) n -= 6;
      if (n) pares.push({ i, j, gl, n: n - 3 * Math.abs(i / ru.length - j / pt.length) - (VAZIAS.has(gl) ? 2 : 0) });
    })));
    const usadas = new Set();
    pares.sort((a, b) => b.n - a.n).forEach((x) => {
      const chave = x.i + " " + x.gl;
      if (pt[x.j].ru >= 0 || usadas.has(chave)) return;
      // Glosa com várias opções (no, na, para): cada palavra russa pega uma só das palavras curtas.
      if (tabela[ru[x.i].t.toLowerCase()] !== undefined && pt.some((p) => p.ru === x.i)) return;
      // Artigo nunca rouba a palavra russa de uma palavra de verdade.
      if (ARTIGOS.has(pt[x.j].n)) return;
      pt[x.j].ru = x.i;
      usadas.add(chave);
    });
    preencher(pt, ru);
    ru.forEach((r, i) => { r.cor = pt.some((p) => p.ru === i) ? CORES[i % CORES.length] : ""; });
    return { pt, ru };
  }

  // Palavrinhas russas (preposições e partículas): só vão por posição para palavrinhas, nunca para verbo ou substantivo.
  const SUJEITOS = new Set("я ты он она оно мы вы они".split(" "));
  const MIUDAS = new Set("в во на с со по к ко у о об за из от до для и а но же бы ли то не".split(" "));
  function preencher(pt, ru) {
    if (!ru.length) return;
    const artigo = (p) => ARTIGOS.has(p.w);
    const apoio = (p) => APOIO.has(p.w) || APOIO.has(p.n);
    const conta = (p) => !artigo(p) && p.n !== "risada";
    const miuda = (i) => MIUDAS.has(ru[i].t.toLowerCase());
    const oculto = (i) => SUJEITOS.has(ru[i].t.toLowerCase()); // "я", "ты": quem digita costuma omitir
    const livre = (i) => !pt.some((p) => p.ru === i) && ru[i].glosa !== "risada";
    const chutar = (j, i) => { pt[j].ru = i; pt[j].chute = true; };
    // Âncoras: pares por significado, em ordem crescente dos dois lados.
    const fixos = pt.map((p, j) => ({ j, i: p.ru })).filter((x) => x.i >= 0);
    const melhor = fixos.map(() => [1, -1]);
    for (let a = 0; a < fixos.length; a++) for (let b = 0; b < a; b++) if (fixos[b].i <= fixos[a].i && melhor[b][0] + 1 > melhor[a][0]) melhor[a] = [melhor[b][0] + 1, b];
    let fim = melhor.reduce((m, x, k) => (m < 0 || x[0] > melhor[m][0] ? k : m), -1);
    const ancoras = [];
    while (fim >= 0) { ancoras.unshift(fixos[fim]); fim = melhor[fim][1]; }
    const marcos = [{ j: -1, i: -1 }, ...ancoras, { j: pt.length, i: ru.length }];
    const vaos = marcos.slice(1).map((d, k) => ({ a: marcos[k], d }));
    const entre = (v, n, dentro) => Array.from({ length: n }, (_, x) => x).filter((x) => x > v.a[dentro] && x < v.d[dentro]);
    const perto = (j, livres) => { const alvo = (j / Math.max(1, pt.length - 1)) * (ru.length - 1); return livres.sort((a, b) => Math.abs(a - alvo) - Math.abs(b - alvo))[0]; };
    // 1. Em cada vão entre âncoras, as palavras com sentido pegam, na ordem, as russas livres do vão.
    for (const v of vaos) {
      const meus = entre(v, pt.length, "j").filter((j) => pt[j].ru < 0 && conta(pt[j]) && !apoio(pt[j]));
      const deles = entre(v, ru.length, "i").filter((i) => livre(i) && !miuda(i) && !oculto(i));
      const n = Math.min(meus.length, deles.length);
      // Com mais palavras que russas, ficam as mais longas (costumam ser as que carregam o sentido).
      const quem = meus.length > n ? [...meus].sort((x, y) => pt[y].w.length - pt[x].w.length).slice(0, n).sort((x, y) => x - y) : meus;
      for (let k = 0; k < n; k++) chutar(quem[k], deles[Math.floor((k + 0.5) * deles.length / n)]);
    }
    // 2. Quem sobrou pega uma russa livre em outro ponto da frase (a ordem do russo é livre); senão, junta-se à vizinha.
    pt.forEach((p, j) => {
      if (p.ru >= 0 || !conta(p) || apoio(p)) return;
      const livres = ru.map((_, i) => i).filter((i) => livre(i) && !miuda(i) && !oculto(i));
      const viz = pt.slice(0, j).reverse().find((x) => x.ru >= 0) || pt.slice(j + 1).find((x) => x.ru >= 0);
      chutar(j, livres.length ? perto(j, livres) : viz ? viz.ru : perto(j, ru.map((_, i) => i)));
    });
    // 3. Palavrinhas: a russa livre do mesmo vão (de preferência outra palavrinha); senão, acompanham a palavra seguinte.
    pt.forEach((p, j) => {
      if (p.ru >= 0 || !conta(p)) return;
      const v = vaos.find((x) => j > x.a.j && j < x.d.j);
      const livres = v ? entre(v, ru.length, "i").filter(livre) : [];
      const viz = pt.slice(j + 1).find((x) => x.ru >= 0 && !apoio(x)) || pt.slice(0, j).reverse().find((x) => x.ru >= 0);
      const m = livres.find(miuda);
      chutar(j, m !== undefined ? m : livres.length ? perto(j, livres) : viz ? viz.ru : perto(j, ru.map((_, i) => i)));
    });
    // "o que" é uma coisa só.
    pt.forEach((p, j) => { if (p.w === "o" && pt[j + 1] && pt[j + 1].n === "que" && pt[j + 1].ru >= 0) { p.ru = pt[j + 1].ru; p.n = "oque"; p.chute = pt[j + 1].chute; } });
  }


  g.LupaEscrever = { alinhar, traduzirTexto };
  if (typeof document === "undefined" || window.__lupaEscrever || /-extension:$/.test(location.protocol)) return;
  window.__lupaEscrever = true;

  const R = g.LupaRu;
  const t = (s) => (g.LupaUI ? g.LupaUI.t(s) : s);
  let ligado = false, host = null, raiz = null, campo = null, relogio = 0, vez = 0, dispensado = null, ultimo = "", res = null;
  const alvo = "ru"; // o foco é o russo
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
    const { pt, ru, lingua } = res;
    const botoes = no("span", "display:inline-flex;gap:4px;align-self:center;margin-left:2px");
    botoes.append(botao(t("Copiar"), t("Copiar a tradução"), (b) => { if (lingua === "ru" && g.LupaMemoria) g.LupaMemoria.guardar(pt, ru, res.origem, "auto"); copiar(ru, b); }), botao(t("Salvar"), t("Salvar no Caderno"), (b) => salvar(pt, ru, lingua, b)), botao(t("Por quê?"), t("Explicar as palavras e o sentido"), () => explicar(pt, ru, lingua)));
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
  let anotacao = 0, anotada = "";

  async function traduzirAgora() {
    if (!campo || !campo.isConnected) return fechar();
    const frase = ultimaFrase(ler(campo).texto).frase.replace(/[\u200b\ufeff]/g, "").replace(/https?:\S+|\S+@\S+\.\S+/g, " ").replace(/[^\S\n]+/g, " ").replace(/ ?\n[ \n]*/g, "\n").trim();
    if (frase === ultimo) return desenhar();
    if (!/\p{L}/u.test(frase) || frase.startsWith("/")) return fechar();
    const russas = (frase.match(/[а-яё]/gi) || []).length;
    if (russas > (frase.match(/[a-zà-ú]/gi) || []).length) return fechar();
    ultimo = frase;
    if (!res) avisar(t("Traduzindo…"));
    const minha = ++vez;
    // Reconhece a língua aqui mesmo quando dá; senão o Google diz.
    let origem = F().origemDe(frase), lingua = alvo;
    const pedirTexto = async (texto, de, para) => R.lerTraducao(await pedir({ tipo: "traduzir", texto, de, para, escrevendo: true }));
    try {
      const lembrado = lingua === "ru" && g.LupaMemoria ? await g.LupaMemoria.achar(frase) : null;
      if (lembrado) origem = origem || lembrado.de || "pt";
      const ru = lembrado ? lembrado.ru : await traduzirTexto(frase, async (texto) => {
        let r = await pedirTexto(texto, origem || "auto", lingua);
        if (!origem) {
          origem = { en: "en", es: "es", ca: "es" }[r.idioma] || "pt";
        }
        return r.texto;
      }, () => lingua, origem);
      origem = origem || "pt";
      const palavras = partes(ru).slice(0, 90);
      if (!palavras.length || minha !== vez) return;
      // Salva sozinha quando a frase para de mudar (ou ao copiar).
      clearTimeout(anotacao);
      if (lingua === "ru" && !lembrado) anotacao = setTimeout(() => { if (g.LupaMemoria) { g.LupaMemoria.guardar(frase, ru, origem, "auto", anotada); anotada = frase; } }, 1500);
      const mostrar = () => { res = { lingua, origem, pt: frase, ru, a: alinhar(frase, palavras, palavras.map((p) => (origem === "pt" && lingua === "ru" && F().glosa(p)) || vistas.get(origem + lingua + p.toLowerCase()) || ""), lingua === "ru" && origem) }; desenhar(); };
      mostrar();
      const novas = [...new Set(palavras.map((p) => p.toLowerCase()))].filter((p) => !vistas.has(origem + lingua + p));
      if (!novas.length) return;
      try {
        const glosas = R.lerTraducao(await pedir({ tipo: "traduzir", texto: novas.join("\n"), de: lingua, para: origem })).texto.split("\n").map((x) => x.trim().toLowerCase().replace(/[.!?,;:…]+$/, ""));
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
