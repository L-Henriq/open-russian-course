// O cartão (uma folha de caderno russo). Usado na página e na janelinha da extensão.
(function (g) {
  const R = g.LupaRu;

  const CSS = `
  .lupa{--papel:#fcfcf7;--grade:#dbe7f2;--tinta:#1f3a8a;--professor:#bd2b22;--capa:#2f6b55;--grafite:#23262b;--fraco:#5d6470;
    width:360px;max-width:calc(100vw - 16px);max-height:min(520px,calc(100vh - 16px));display:flex;flex-direction:column;box-sizing:border-box;
    border-radius:4px 12px 12px 4px;overflow:hidden;border:1px solid #b9c8c1;border-left:6px solid var(--capa);
    box-shadow:0 2px 4px rgba(20,40,30,.18),0 16px 40px rgba(20,40,30,.24);
    background:var(--papel);color:var(--grafite);font:14px/1.45 "Segoe UI",system-ui,sans-serif;text-align:left;letter-spacing:normal;text-transform:none}
  .lupa *{box-sizing:border-box;margin:0;padding:0}
  .corpo{overflow:auto;overscroll-behavior:contain;padding:12px 16px 14px 48px;
    background-image:linear-gradient(90deg,transparent 35px,#e9938d 35px,#e9938d 36.5px,transparent 36.5px),
      linear-gradient(var(--grade) 1px,transparent 1px),linear-gradient(90deg,var(--grade) 1px,transparent 1px);
    background-size:100% 100%,18px 18px,18px 18px;background-attachment:local}
  .topo{display:flex;justify-content:space-between;gap:8px;align-items:flex-start}
  .ru{font-family:Cambria,"PT Serif",Georgia,"Times New Roman",serif;color:var(--tinta)}
  .cabeca{font-size:34px;line-height:1.15;overflow-wrap:anywhere}
  .cabeca b{font-weight:inherit;color:var(--professor)}
  .frase-ru{font-size:21px;line-height:1.5}
  .translit{color:var(--fraco);font-style:italic}
  .traducao{font-size:20px;font-weight:600;line-height:1.3;margin-top:8px}
  .origem{color:var(--fraco);margin-bottom:2px}
  h3{font-size:13px;font-weight:700;margin:14px 0 4px;color:var(--grafite)}
  .porque h3,.porque strong{color:var(--professor)}
  .porque p{margin-top:6px}
  .porque strong{font-weight:700}
  .botoes{display:flex;gap:6px;flex:none}
  .seletor{display:flex;flex-wrap:wrap;gap:4px;align-items:center;font-size:12px;color:var(--fraco);margin-bottom:8px}
  .seletor button{font-size:12px;padding:2px 8px}
  .seletor button[aria-pressed="true"]{background:var(--tinta);border-color:var(--tinta);color:#fff}
  .linha{margin-top:12px}
  ul{padding-left:16px}
  li{margin:2px 0}
  .classe{color:var(--capa);font-weight:700}
  button{font:inherit;cursor:pointer;border:1px solid #b9c8c1;background:#fff;color:var(--grafite);border-radius:6px;padding:5px 10px}
  button:hover{border-color:var(--capa)}
  button:focus-visible,a:focus-visible{outline:2px solid var(--tinta);outline-offset:2px}
  button.principal{background:var(--capa);border-color:var(--capa);color:#fff}
  .redondo{border-radius:50%;width:30px;height:30px;padding:0;flex:none;font-size:16px;line-height:1}
  .chips{display:flex;flex-wrap:wrap;gap:6px}
  .chips button{font-family:Cambria,Georgia,serif;color:var(--tinta);font-size:16px}
  .par0{--c:#0b7285}.par1{--c:#862e9c}.par2{--c:#a05a00}.par3{--c:#364fc7}.par4{--c:#5c940d}
  .origem span.chute,.frase-ru span.chute{border-bottom-style:dashed}
  .cabeca:is(.par0,.par1,.par2,.par3,.par4){color:var(--c)}
  button:is(.par0,.par1,.par2,.par3,.par4){color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-color:var(--c);border-bottom-width:4px}
  .quem{--c:#2f6fdb}.acao{--c:#d9480f}.coisa{--c:#2b8a3e}.qualidade{--c:#8a3ec2}.dono{--c:#c2255c}.outra{--c:#6c757d}
  .frase-ru span[class],.origem span[class]{color:var(--c);border-bottom:3px solid var(--c)}
  .origem span[class]{font-weight:700}
  .cabeca:is(.quem,.acao,.coisa,.qualidade,.dono,.outra){color:var(--c)}
  button:is(.quem,.acao,.coisa,.qualidade,.dono,.outra){color:var(--c);background:color-mix(in srgb,var(--c) 12%,#fff);border-color:var(--c);border-bottom-width:4px}
  .legenda{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px;font-size:11px;font-weight:700;color:#fff}
  .legenda span{background:var(--c);border-radius:999px;padding:1px 8px}
  .rodape{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;margin-top:16px}
  .rodape a,.erro a{color:var(--tinta)}
  .corrigir .escolha{display:block;width:100%;text-align:left;margin-top:6px}
  .corrigir .escolha small{color:var(--fraco)}
  .corrigir .colar{display:flex;gap:6px;margin-top:8px}
  .corrigir input{flex:1;min-width:0;font:inherit;padding:5px 8px;border:1px solid #b9c8c1;border-radius:6px}
  .fonte{font-size:11px;color:var(--fraco);margin-top:8px}
  .aviso{color:var(--fraco);margin-top:8px}
  .erro{margin-top:8px;padding:8px;border:1px dashed var(--professor);border-radius:6px;background:#fff}
  `;

  function el(nome, atributos, ...filhos) {
    const n = document.createElement(nome);
    for (const [k, v] of Object.entries(atributos || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === "onclick") n.addEventListener("click", v);
      else n.setAttribute(k, v);
    }
    for (const f of filhos.flat()) if (f !== null && f !== undefined && f !== false) n.append(f);
    return n;
  }

  async function pedir(msg) {
    let r;
    try { r = await chrome.runtime.sendMessage(msg); }
    catch { throw new Error("recarregar"); }
    if (!r || !r.ok) throw new Error(r ? r.erro : "sem resposta");
    return r.dados;
  }

  // Toda tradução mostrada fica salva sozinha, sem clique.
  const anotar = (origem, saida, de) => { if (g.LupaMemoria && saida && saida.trim().toLowerCase() !== String(origem).trim().toLowerCase()) g.LupaMemoria.guardar(origem, saida, de, "auto"); };
  const traduzir = async (texto, de, para) => R.lerTraducao(await pedir({ tipo: "traduzir", texto, de, para }));

  const LINGUAS = { ru: "Russian", en: "English", es: "Spanish" };
  const NOME = { pt: "Português", ru: "Russo", en: "Inglês", es: "Espanhol" };
  const VOZ = { ru: "russa", en: "em inglês", es: "em espanhol" };

  async function dicionario(palavra, lingua = "ru") {
    const tentativas = [palavra.toLowerCase()];
    if (palavra !== tentativas[0]) tentativas.push(palavra);
    for (const t of tentativas) {
      const d = await pedir({ tipo: "dicionario", palavra: t });
      if (d && d.parse) {
        const doc = new DOMParser().parseFromString(d.parse.text, "text/html");
        const blocos = R.lerWiktionary(doc, LINGUAS[lingua]);
        if (blocos.length) return blocos;
      }
    }
    return [];
  }

  function doCurso(palavra) {
    const k = R.chave(palavra);
    return (g.LupaCurso || []).filter((e) => R.chave(e.ru) === k);
  }

  async function emPortugues(texto) {
    try { return (await traduzir(texto, "en", "pt")).texto || texto; }
    catch { return texto + " (em inglês)"; }
  }

  // Vários textos num pedido só, para o Google não bloquear por excesso.
  async function variosEmPortugues(textos) {
    if (!textos.length) return [];
    const curtos = textos.map((t) => t.replace(/\s+/g, " ").slice(0, 250));
    try {
      const r = (await traduzir(curtos.join("\n"), "en", "pt")).texto.split("\n").map((x) => x.trim()).filter(Boolean);
      if (r.length === curtos.length) return r;
    } catch { return curtos.map((t) => t + " (em inglês)"); }
    return Promise.all(curtos.map(emPortugues));
  }

  // Sentidos, gírias e formas de uma palavra ou expressão, já em português.
  async function consultarWiki(palavra, lingua) {
    const blocos = await dicionario(palavra, lingua);
    let fontes = blocos.filter((b) => b.sentidos.length || b.girias.length).map((b) => ({ ...b, lema: "" }));
    // Se a palavra é só uma forma, busca o sentido na forma de dicionário.
    const lema = blocos.flatMap((b) => b.formas).find((f) => R.chave(f.lema) !== R.chave(palavra));
    if (!fontes.length && lema) {
      const doLema = await dicionario(R.semAcento(lema.lema), lingua);
      fontes = doLema.filter((b) => b.sentidos.length || b.girias.length).map((b) => ({ ...b, lema: lema.lema }));
    }
    const pegar = (campo, porBloco, total) => fontes.flatMap((b) => b[campo].slice(0, porBloco).map((texto) => ({ classe: b.classe, lema: b.lema, texto }))).slice(0, total);
    const a = pegar("sentidos", 3, 6), b = pegar("girias", 4, 5);
    const textos = await variosEmPortugues([...a, ...b].map((p) => p.texto));
    const sentidos = a.map((p, n) => ({ ...p, texto: textos[n] }));
    const girias = b.map((p, n) => ({ ...p, texto: textos[a.length + n] }));
    return { blocos, sentidos, girias };
  }

  // Gíria e expressão conhecida: o que quer dizer na conversa e outros jeitos de falar.
  const secaoFala = (titulo, linhas, nota) => el("div", null, el("h3", null, titulo), el("ul", null, linhas), nota ? el("div", { class: "aviso" }, nota) : null);
  const jeitos = (fala) => fala ? secaoFala("Jeito natural de falar", fala.outros.length ? [el("li", null, "Também dá para dizer: ", el("span", { class: "ru" }, fala.outros.join(", ")))] : [], fala.nota) : null;
  const naConversa = (fala) => fala ? secaoFala("Na conversa", fala.sentidos.map((s) => el("li", null, s)), fala.nota) : null;
  // O texto original com a cor da palavra russa correspondente. Sem correspondência certa, fica sem cor.
  const ARTIGOS = new Set("a o os as um uma de do da the an of el la los las un".split(" "));
  // Cada palavra russa tem a cor do seu papel; quem ainda não tem papel ganha uma cor própria, para o par aparecer.
  const corDoPar = (p, i, classe) => classe(p) || "par" + (i % 5);
  function originalPintado(texto, palavrasRu, glosas, de, classe) {
    const a = g.LupaEscrever.alinhar(texto, palavrasRu, glosas, de);
    let j = 0;
    return String(texto).split(/(\p{L}[\p{L}\p{M}'-]*)/u).map((x, i) => {
      if (!(i % 2)) return x;
      const par = a.pt[j++], cor = par && par.ru >= 0 ? corDoPar(palavrasRu[par.ru], par.ru, classe) : null;
      return cor && (cor === "outra" || !ARTIGOS.has(x.toLowerCase())) ? el("span", { class: par.chute ? cor + " chute" : cor, title: par.chute ? "Par escolhido pela posição na frase" : null }, x) : x;
    });
  }
  const russoPintado = (texto, classe) => String(texto).split(/([\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*)/u).map((x, i) => i % 2 && classe(R.semAcento(x)) ? el("span", { class: classe(R.semAcento(x)) }, x) : x);
  const semPonto = (x) => x.trim().toLowerCase().replace(/[.!?,;:…]+$/, "");

  const itemDicionario = (x) => el("li", null, el("span", { class: "classe" }, x.classe + (x.lema ? " " + x.lema : "") + ": "), x.texto);
  const secao = (titulo, lista) => lista.length ? el("div", null, el("h3", null, titulo), el("ul", null, lista.map(itemDicionario))) : null;

  // Urban Dictionary só é consultado quando a pessoa pede.
  function urban(termo, estado, desenhar) {
    if (!estado.ud) {
      return el("div", { class: "linha" }, el("button", { type: "button", onclick: async () => {
        estado.ud = { carregando: true }; desenhar();
        try {
          const d = await pedir({ tipo: "urban", termo });
          const melhores = ((d && d.list) || []).slice().sort((a, b) => (b.thumbs_up || 0) - (a.thumbs_up || 0)).slice(0, 2);
          const limpo = (t) => String(t || "").replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim().slice(0, 280);
          estado.ud = { itens: await Promise.all(melhores.map(async (m) => ({ sentido: await emPortugues(limpo(m.definition)), exemplo: limpo(m.example) }))) };
        } catch { estado.ud = { erro: true }; }
        desenhar();
      } }, "Ver gíria no Urban Dictionary"));
    }
    const u = estado.ud;
    return el("div", null, el("h3", null, "No Urban Dictionary"),
      u.carregando ? el("div", { class: "aviso" }, "Procurando…") : null,
      u.erro ? el("div", { class: "aviso" }, "O Urban Dictionary não respondeu agora.") : null,
      u.itens && !u.itens.length ? el("div", { class: "aviso" }, "Nada sobre isso lá.") : null,
      u.itens && u.itens.length ? el("ul", null, u.itens.map((i) => el("li", null, i.sentido, i.exemplo ? el("div", { class: "translit" }, "Ex.: " + i.exemplo) : null))) : null,
      el("div", { class: "fonte" }, "Escrito por usuários: pode estar errado ou ser grosseiro."));
  }

  const escolha = (rotulo, opcoes, atual, aoEscolher) => el("div", { class: "seletor" }, el("span", null, rotulo),
    opcoes.map((k) => el("button", { type: "button", "aria-pressed": String(k === atual), onclick: () => aoEscolher(k) }, NOME[k])));

  function criar(alvo, opcoes = {}) {
    const corpo = el("div", { class: "corpo", "aria-live": "polite" });
    const cartao = el("div", { class: "lupa", role: "dialog", "aria-label": "Lupa: tradução" }, corpo);
    alvo.append(cartao);
    let vez = 0;

    const botaoFechar = () => opcoes.fechar ? el("button", { class: "redondo", type: "button", title: "Fechar (Esc)", "aria-label": "Fechar", onclick: () => { calar(); opcoes.fechar(); } }, "×") : null;

    // Sem voz instalada, o áudio vem da internet. Toca pelo AudioContext, que as regras das páginas não bloqueiam.
    let som = null, fonte = null, pedido = 0;
    function calar() {
      pedido++;
      try { fonte && fonte.stop(); } catch (e) {}
      fonte = null;
      window.speechSynthesis && speechSynthesis.cancel();
    }
    async function falarOnline(texto, aviso, lingua) {
      const meu = pedido;
      aviso.textContent = "Carregando o áudio…";
      try {
        som = som || new AudioContext();
        som.resume();
        const r = await chrome.runtime.sendMessage({ tipo: "voz", texto, lingua });
        if (!r || !r.ok) throw new Error(r && r.erro);
        for (const b64 of r.dados) {
          const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
          const audio = await som.decodeAudioData(bytes.buffer);
          if (meu !== pedido || !aviso.isConnected) return;
          aviso.textContent = "";
          fonte = som.createBufferSource();
          fonte.buffer = audio;
          fonte.connect(som.destination);
          await new Promise((fim) => { fonte.onended = fim; fonte.start(); });
          if (meu !== pedido) return;
        }
      } catch (e) {
        if (meu === pedido) aviso.textContent = "Não consegui o áudio agora. Confira a internet e tente de novo; se a extensão acabou de ser atualizada, recarregue a página (F5).";
      }
    }

    function falar(texto, aviso, lingua = "ru") {
      calar();
      const limpo = R.semAcento(texto);
      const voz = window.speechSynthesis && speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith(lingua));
      if (!voz) return falarOnline(limpo, aviso, lingua);
      aviso.textContent = "";
      const u = new SpeechSynthesisUtterance(limpo);
      u.voice = voz; u.lang = voz.lang; u.rate = 0.85;
      speechSynthesis.speak(u);
    }

    async function salvar(item, botao) {
      const d = new Date();
      item.data = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
      // A frase onde a palavra apareceu.
      if (item.uso === undefined) item.uso = opcoes.uso || "";
      if (R.chave(item.uso) === R.chave(item.ru)) item.uso = "";
      const { caderno = [] } = await chrome.storage.local.get("caderno");
      const resto = caderno.filter((x) => R.chave(x.ru) !== R.chave(item.ru));
      await chrome.storage.local.set({ caderno: [item, ...resto].slice(0, 2000) });
      botao.textContent = "Guardada";
      opcoes.salvou && opcoes.salvou();
    }

    const titulo = (texto, cor) => el("div", { class: ["cabeca ru", cor].filter(Boolean).join(" "), lang: "ru" }, R.partesTonica(texto).map((p) => p.forte ? el("b", null, p.t) : p.t));

    const erroDe = (e, texto, para) => {
      if (String(e.message) === "recarregar") return el("div", { class: "erro" }, "A extensão foi atualizada. Recarregue esta página (F5).");
      const url = "https://translate.google.com/?" + new URLSearchParams({ sl: "auto", tl: para, text: texto });
      return el("div", { class: "erro" }, "O tradutor não respondeu (sem internet, ou o Google limitou os pedidos). Tente de novo daqui a pouco. ",
        el("a", { href: url, target: "_blank", rel: "noreferrer" }, "Abrir no Google Tradutor"));
    };

    // ---------- memória: lembrar a tradução boa ou trocar por outra ----------
    function memoriaBarra(ctx, ru) {
      if (!g.LupaMemoria || !ctx.refazer) return null;
      const aviso = el("div", { class: "aviso" }), painel = el("div", { class: "corrigir" });
      const guardar = async (escolhida, como) => { await g.LupaMemoria.guardar(ctx.origem, escolhida, ctx.de, como); ctx.refazer(); };
      const dela = ctx.memoria && ctx.memoria.como !== "auto"; // marcada pela pessoa, não salva sozinha
      const botaoBoa = el("button", { type: "button", onclick: async () => { await g.LupaMemoria.guardar(ctx.origem, ru, ctx.de, "lembrada"); aviso.textContent = "Guardada. Da próxima vez vem esta."; } }, "Boa, lembrar");
      const botaoCorrigir = el("button", { type: "button", onclick: async () => {
        painel.replaceChildren(el("div", { class: "aviso" }, "Procurando outras versões…"));
        let outras = [];
        try { outras = (await pedir({ tipo: "opcoes", texto: ctx.origem, de: ctx.de })) || []; } catch {}
        const vistas = new Set([ru.toLowerCase()]);
        const extras = [...outras, ...((ctx.fala && ctx.fala.outros) || []).map((x) => ({ motor: "Frasário", texto: x }))]
          .filter((x) => x.texto && !vistas.has(x.texto.toLowerCase()) && vistas.add(x.texto.toLowerCase()));
        const campo = el("input", { type: "text", lang: "ru", placeholder: "Ou cole outra em russo", "aria-label": "Outra tradução em russo" });
        painel.replaceChildren(...[
          el("h3", null, extras.length ? "Toque na melhor" : "Não achei outra versão agora"),
          ...extras.map((x) => el("button", { type: "button", class: "escolha", onclick: () => guardar(x.texto, "corrigida") }, el("span", { class: "ru" }, x.texto), el("small", null, " " + x.motor))),
          el("div", { class: "colar" }, campo, el("button", { type: "button", onclick: () => { if (R.temCirilico(campo.value)) guardar(campo.value.trim(), "corrigida"); else campo.focus(); } }, "Guardar")),
        ]);
      } }, "Corrigir");
      const esquecer = ctx.memoria ? el("button", { type: "button", onclick: async () => { await g.LupaMemoria.esquecer(ctx.origem); ctx.refazer(); } }, "Esquecer") : null;
      return el("div", { class: "memoria" }, ctx.memoria ? el("div", { class: "aviso" }, !dela ? "Salva de uma vez anterior: os tradutores não responderam agora." : ctx.memoria.como === "corrigida" ? "Sua correção guardada." : "Tradução que você guardou.") : null,
        el("div", { class: "rodape" }, ...[dela ? null : botaoBoa, botaoCorrigir, esquecer].filter(Boolean)), aviso, painel);
    }

    // ---------- uma palavra russa ----------
    function verbete(palavra, ctx = {}) {
      const minha = ++vez;
      const locais = g.LupaDic.procurar(palavra);
      const curso = doCurso(palavra);
      const dito = g.LupaFalas.doRusso(palavra);
      const simples = g.LupaFalas.glosa(palavra);
      const s = { trad: null, erroTrad: null, blocos: null, sentidos: [], girias: [], erroDic: null };
      let botaoSalvo = false;
      let cor = "";

      const tonica = () => {
        if (curso[0]) return curso[0].ru;
        if (locais[0]) return locais[0].tonica;
        const b = (s.blocos || []).find((x) => x.tonica && R.chave(x.tonica) === R.chave(palavra));
        return b ? b.tonica : palavra;
      };

      function desenhar() {
        if (minha !== vez) return;
        const forte = tonica();
        const aviso = el("div", { class: "aviso" });
        const principal = curso[0] ? curso[0].pt : locais[0] ? locais[0].entrada.sentidos.join("; ") : simples || (dito ? dito.pt : s.trad ? s.trad.texto.toLowerCase() : null);

        const porque = [];
        const vistos = new Set();
        const ditas = new Set();
        const novas = (lista) => lista.filter((x) => !ditas.has(x) && ditas.add(x)).join(" ");
        const analisadas = new Set(locais.filter((a) => a.forma).map((a) => R.chave(a.entrada.palavra)));
        for (const a of locais) {
          if (a.forma) {
            const f = R.explicarForma(a.forma);
            porque.push(el("p", null, el("strong", null, forte), " é ", f.titulo, " de ", el("strong", { class: "ru" }, a.entrada.palavra), ". ", novas(f.porque)));
          }
          if (!vistos.has(a.entrada.palavra)) { vistos.add(a.entrada.palavra); porque.push(...a.entrada.nota.split("\n").map((linha) => el("p", null, linha))); }
        }
        const formas = new Map();
        for (const b of s.blocos || []) for (const f of b.formas) formas.set(R.chave(f.lema) + "|" + f.tags, { ...f, classe: b.classe });
        for (const f of Array.from(formas.values()).filter((f) => !analisadas.has(R.chave(f.lema))).slice(0, 6)) {
          const x = R.explicarForma(f.tags);
          const simples = /alternative|spelling/i.test(f.tags);
          porque.push(el("p", null, f.classe, ": ", el("strong", null, x.titulo || f.tags), " de ", el("strong", { class: "ru" }, f.lema), simples ? "." : ". " + novas(x.porque)));
        }
        const dicas = R.dicasDeLeitura(forte);
        if (curso[0]) dicas.unshift("Leia: " + curso[0].pr + ".");
        if (dicas.length) porque.push(el("p", null, dicas.join(" ")));
        if (curso[0] && curso[0].par) porque.push(el("p", null, "Par de aspecto (ação em andamento / concluída): ", el("span", { class: "ru" }, curso[0].par), "."));

        const porqueCurto = () => {
          const a = locais.find((x) => x.forma), f = Array.from(formas.values())[0];
          if (a) return R.explicarForma(a.forma).titulo + " de " + a.entrada.palavra;
          return f ? R.explicarForma(f.tags).titulo + " de " + f.lema : "";
        };

        const salvarBotao = el("button", { class: "principal", type: "button" }, botaoSalvo ? "Guardada" : "Guardar nas palavras vistas");
        salvarBotao.addEventListener("click", async () => {
          botaoSalvo = true;
          const forma = porqueCurto();
          await salvar({ ru: forte, lingua: "ru", pt: principal || "", nota: [forma, locais[0] ? locais[0].entrada.nota.replace(/\n/g, " ") : ""].filter(Boolean).join(". ").slice(0, 400),
            uso: ctx.origem ? "" : ctx.frase }, salvarBotao);
        });

        const outras = (ctx.opcoes || []).flatMap((o) => o.termos).filter((t) => R.chave(t.termo) !== R.chave(palavra)).slice(0, 4);

        corpo.replaceChildren(...[
          ctx.voltar ? el("button", { type: "button", onclick: ctx.voltar }, "Voltar à frase") : null,
          ctx.seletor ? ctx.seletor() : null,
          ctx.origem ? el("div", { class: "origem" }, "“", cor ? el("span", { class: cor }, ctx.origem) : ctx.origem, "” em russo:") : null,
          el("div", { class: "topo" }, titulo(forte, cor), el("div", { class: "botoes" },
            el("button", { class: "redondo", type: "button", title: "Ouvir", "aria-label": "Ouvir a pronúncia", onclick: () => falar(forte, aviso) }, "🔊"), botaoFechar())),
          el("div", { class: "translit" }, R.transliterar(palavra), curso[0] ? "  (lição " + curso[0].licao + " do seu curso)" : ""),
          aviso,
          principal ? el("div", { class: "traducao" }, principal) : s.erroTrad ? null : el("div", { class: "aviso" }, "Traduzindo…"),
          s.erroTrad ? erroDe(s.erroTrad, palavra, "pt") : null,
          s.trad && principal && R.chave(s.trad.texto) !== R.chave(principal) ? el("div", { class: "aviso" }, "Google: " + s.trad.texto.toLowerCase()) : null,
          ctx.fala ? jeitos(ctx.fala) : naConversa(dito),
          ctx.origem ? memoriaBarra(ctx, palavra) : null,
          outras.length ? el("div", null, el("h3", null, "Outras formas de dizer"), el("ul", null, outras.map((t) => el("li", null, el("span", { class: "ru" }, t.termo), " (" + t.volta.join(", ") + ")")))) : null,
          porque.length ? el("div", { class: "porque" }, el("h3", null, "Por que é assim"), porque) : null,
          secao("Gíria e uso informal", s.girias),
          secao("No dicionário", s.sentidos),
          s.blocos === null && !s.erroDic ? el("div", { class: "aviso" }, "Procurando no dicionário…") : null,
          s.erroDic ? el("div", { class: "aviso" }, "Não consegui abrir o dicionário agora.") : null,
          s.blocos && !s.blocos.length && !locais.length ? el("div", { class: "aviso" }, "Não achei explicação automática para esta palavra. A tradução acima é só do Google.") : null,
          el("div", { class: "rodape" }, salvarBotao,
            el("a", { href: "https://en.wiktionary.org/wiki/" + encodeURIComponent(palavra.toLowerCase()) + "#Russian", target: "_blank", rel: "noreferrer" }, "Ver tabela completa")),
          el("div", { class: "fonte" }, "Tradução: Google. Dicionário: Wiktionary (em inglês, traduzido pelo Google)."),
        ].filter(Boolean));
      }

      desenhar();
      g.LupaPapeis.colorir(palavra, (p) => dicionario(p), (mapa) => { cor = mapa.get(R.semAcento(palavra).toLowerCase()) || ""; desenhar(); }, () => minha === vez);

      traduzir(palavra, "ru", "pt").then((t) => { s.trad = t; if (!ctx.origem) anotar(palavra, t.texto, "ru"); desenhar(); }, (e) => { s.erroTrad = e; desenhar(); });

      consultarWiki(palavra, "ru").then((w) => { if (minha === vez) { Object.assign(s, w); desenhar(); } })
        .catch((e) => { s.erroDic = e; s.blocos = s.blocos || []; desenhar(); });
    }

    // ---------- uma palavra em inglês ou espanhol ----------
    function estrangeiro(palavra, lingua, ctx = {}) {
      const minha = ++vez;
      const s = { trad: ctx.trad || null, erroTrad: null, blocos: null, sentidos: [], girias: [], formas: [], erroDic: false, ud: null };
      let salvo = false;

      function desenhar() {
        if (minha !== vez) return;
        const aviso = el("div", { class: "aviso" });
        const principal = ctx.origem ? ctx.origem : s.trad ? s.trad.texto : null;
        const salvarBotao = el("button", { class: "principal", type: "button" }, salvo ? "Guardada" : "Guardar nas palavras vistas");
        salvarBotao.addEventListener("click", () => { salvo = true; salvar({ ru: palavra, lingua, pt: principal || "", nota: [s.formas[0], s.girias[0] && s.girias[0].texto].filter(Boolean).join(". ").slice(0, 400), uso: ctx.origem ? "" : ctx.frase }, salvarBotao); });
        const outras = ((s.trad && s.trad.opcoes) || []).map((o) => ({ classe: o.classe, lema: "", texto: o.termos.slice(0, 4).map((t) => t.termo).join(", ") })).slice(0, 4);
        const verRusso = async () => {
          try {
            const t = await traduzir(palavra, lingua, "ru");
            const voltar = () => estrangeiro(palavra, lingua, ctx);
            if (R.palavras(t.texto).length === 1 && R.temCirilico(t.texto)) verbete(R.limpar(t.texto), { origem: palavra, voltar });
            else frase(t.texto, "ru", { origem: palavra, voltar });
          } catch (e) { s.erroTrad = e; desenhar(); }
        };
        corpo.replaceChildren(...[
          ctx.voltar ? el("button", { type: "button", onclick: ctx.voltar }, ctx.rotuloVoltar || "Voltar à frase") : null,
          ctx.seletor ? ctx.seletor() : null,
          el("div", { class: "topo" }, el("div", { class: "cabeca ru", lang: lingua }, palavra), el("div", { class: "botoes" },
            el("button", { class: "redondo", type: "button", title: "Ouvir", "aria-label": "Ouvir a pronúncia", onclick: () => falar(palavra, aviso, lingua) }, "🔊"), botaoFechar())),
          el("div", { class: "translit" }, NOME[lingua]),
          aviso,
          principal ? el("div", { class: "traducao" }, principal) : s.erroTrad ? null : el("div", { class: "aviso" }, "Traduzindo…"),
          s.erroTrad ? erroDe(s.erroTrad, palavra, "pt") : null,
          s.formas.length ? el("div", { class: "porque" }, el("h3", null, "Por que é assim"), s.formas.map((f) => el("p", null, f))) : null,
          outras.length ? secao("Outros sentidos", outras) : null,
          secao("Gíria e uso informal", s.girias),
          secao("No dicionário", s.sentidos),
          s.blocos === null && !s.erroDic ? el("div", { class: "aviso" }, "Procurando no dicionário…") : null,
          s.erroDic ? el("div", { class: "aviso" }, "Não consegui abrir o dicionário agora.") : null,
          s.blocos && !s.blocos.length ? el("div", { class: "aviso" }, "O Wiktionary não tem essa palavra.") : null,
          urban(palavra, s, desenhar),
          el("div", { class: "rodape" }, salvarBotao, el("button", { type: "button", onclick: verRusso }, "Ver em russo"),
            el("a", { href: "https://en.wiktionary.org/wiki/" + encodeURIComponent(palavra.toLowerCase()) + "#" + LINGUAS[lingua], target: "_blank", rel: "noreferrer" }, "Wiktionary")),
          el("div", { class: "fonte" }, "Tradução: Google. Dicionário: Wiktionary (em inglês, traduzido pelo Google)."),
        ].filter(Boolean));
      }

      desenhar();
      if (!s.trad) traduzir(palavra, lingua, "pt").then((t) => { s.trad = t; desenhar(); }, (e) => { s.erroTrad = e; desenhar(); });
      consultarWiki(palavra, lingua).then(async (w) => {
        if (minha !== vez) return;
        Object.assign(s, { blocos: w.blocos, sentidos: w.sentidos, girias: w.girias });
        desenhar();
        const frases = Array.from(new Set(w.blocos.flatMap((b) => b.formas).map((f) => f.frase))).slice(0, 4);
        s.formas = await variosEmPortugues(frases);
        desenhar();
      }).catch(() => { s.erroDic = true; s.blocos = s.blocos || []; desenhar(); });
    }

    // ---------- duas palavras ou mais ----------
    // ctx.origem: o texto original em português, quando "texto" já é a tradução dele.
    function frase(texto, lingua, ctx = {}) {
      const minha = ++vez;
      const s = { t: ctx.trad || null, erro: null, sentidos: [], girias: [], ud: null };
      const voltar = () => { ++vez; frase(texto, lingua, ctx); };
      const lista = R.palavras(texto);
      const curta = lista.length >= 2 && lista.length <= 5;
      const dito = lingua === "ru" && !ctx.origem ? g.LupaFalas.doRusso(texto) : null;
      let papeis = new Map(), glosas = [];

      function desenhar() {
        if (minha !== vez) return;
        const aviso = el("div", { class: "aviso" });
        const chips = Array.from(new Set(lista.filter((p) => lingua !== "ru" || R.temCirilico(p)))).slice(0, 40);
        const traducao = ctx.origem ? null : dito ? dito.pt : s.t ? s.t.texto : null;
        const salvarBotao = el("button", { class: "principal", type: "button" }, "Guardar nas palavras vistas");
        salvarBotao.addEventListener("click", () => salvar({ ru: texto, lingua, pt: ctx.origem || traducao || "", nota: s.girias[0] ? s.girias[0].texto.slice(0, 400) : "", uso: ctx.origem ? "" : undefined }, salvarBotao));
        const abrir = (p) => lingua === "ru" ? verbete(p, { voltar, frase: texto }) : estrangeiro(p, lingua, { voltar, frase: texto });
        const papel = (p) => papeis.get(p.toLowerCase()) || null;
        // Com o texto original na tela, toda palavra russa ganha cor, para dar para achar o par.
        const classe = (p) => papel(p) || (ctx.origem && lingua === "ru" ? "par" + (Math.max(0, chips.findIndex((x) => x.toLowerCase() === p.toLowerCase())) % 5) : null);
        const presentes = g.LupaPapeis.ORDEM.filter((k) => chips.some((p) => papel(p) === k));
        corpo.replaceChildren(...[
          ctx.voltar ? el("button", { type: "button", onclick: ctx.voltar }, "Voltar") : null,
          ctx.seletor ? ctx.seletor() : null,
          el("div", { class: "topo" },
            el("div", null,
              ctx.origem ? el("div", { class: "origem" }, originalPintado(ctx.origem, chips, glosas, ctx.de || "pt", papel)) : null,
              el("div", { class: "frase-ru ru", lang: lingua }, lingua !== "ru" ? texto : russoPintado(texto, classe))),
            el("div", { class: "botoes" },
              el("button", { class: "redondo", type: "button", title: "Ouvir", "aria-label": "Ouvir a frase", onclick: () => falar(texto, aviso, lingua) }, "🔊"),
              botaoFechar())),
          lingua === "ru" ? el("div", { class: "translit" }, R.transliterar(texto)) : null,
          aviso,
          traducao ? el("div", { class: "traducao" }, traducao) : null,
          !ctx.origem && !dito && !s.t && !s.erro ? el("div", { class: "aviso" }, "Traduzindo…") : null,
          s.erro && !dito ? erroDe(s.erro, texto, "pt") : null,
          ctx.fala ? jeitos(ctx.fala) : naConversa(dito),
          ctx.origem && lingua === "ru" ? memoriaBarra(ctx, texto) : null,
          secao("Como expressão: gíria", s.girias),
          secao("Como expressão", s.sentidos),
          curta && lingua !== "ru" ? urban(texto, s, desenhar) : null,
          chips.length ? el("div", null, el("h3", null, "Toque numa palavra para entender"), el("div", { class: "chips" },
            chips.map((p) => el("button", { type: "button", class: classe(p), title: papel(p) ? g.LupaPapeis.NOMES[papel(p)] : null, onclick: () => abrir(p) }, p))),
            presentes.length ? el("div", { class: "legenda" }, presentes.map((k) => el("span", { class: k }, g.LupaPapeis.NOMES[k]))) : null) : null,
          ctx.origem || dito || s.t ? el("div", { class: "rodape" }, salvarBotao) : null,
          el("div", { class: "fonte" }, ctx.memoria ? "Da sua memória de traduções." : dito || ctx.fala || ctx.frasario ? "Expressão do frasário da Lupa." : "Tradução automática: " + (ctx.motor || (s.t && s.t.motor) || "Google") + ". Pode errar em frases."),
        ].filter(Boolean));
      }

      desenhar();
      // O que cada palavra russa quer dizer, para achar a par dela no texto original.
      if (lingua === "ru" && ctx.origem) {
        const unicas = Array.from(new Set(lista.filter((p) => R.temCirilico(p)))).slice(0, 40), de = ctx.de || "pt";
        traduzir(unicas.join("\n").toLowerCase(), "ru", de).then(async (t) => {
          let g2 = t.texto.split("\n").map(semPonto);
          // Se o tradutor juntou linhas, pede palavra por palavra.
          if (g2.length !== unicas.length) g2 = await Promise.all(unicas.map((p) => traduzir(p.toLowerCase(), "ru", de).then((x) => semPonto(x.texto), () => "")));
          if (g2.length === unicas.length) { glosas = unicas.map((p, i) => (de === "pt" && g.LupaFalas.glosa(p)) || g2[i]); desenhar(); }
        }, () => {});
      }
      // As cores chegam aos poucos, conforme o dicionário responde.
      if (lingua === "ru") g.LupaPapeis.colorir(texto, (p) => dicionario(p), (mapa) => { papeis = mapa; desenhar(); }, () => minha === vez);
      if (!ctx.origem && !s.t) traduzir(texto, lingua, "pt").then((t) => { s.t = t; anotar(texto, t.texto, lingua); desenhar(); }, (e) => { s.erro = e; desenhar(); });
      // Frases curtas podem ser uma expressão que está no dicionário.
      if (curta) consultarWiki(texto.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""), lingua)
        .then((w) => { s.sentidos = w.sentidos; s.girias = w.girias; desenhar(); }, () => {});
    }

    // ---------- texto em letras latinas: português, inglês ou espanhol ----------
    async function latino(texto, de) {
      const minha = ++vez;
      corpo.replaceChildren(el("div", { class: "topo" }, el("div", { class: "aviso" }, "Traduzindo…"), el("div", { class: "botoes" }, botaoFechar())));
      try {
        const F = g.LupaFalas;
        // O que a pessoa já marcou ou corrigiu vale antes de tudo.
        const lembrado = g.LupaMemoria ? await g.LupaMemoria.achar(texto) : null;
        if (!de) de = (lembrado && lembrado.de) || F.origemDe(texto);
        if (!de) {
          const i = (await traduzir(texto, "auto", "ru")).idioma;
          de = ["pt", "en", "es"].includes(i) ? i : i === "gl" ? "pt" : i === "ca" ? "es" : "en";
        }
        if (minha !== vez) return;
        const idiomas = () => escolha("O texto é:", ["pt", "en", "es"], de, (k) => latino(texto, k));
        // Com expressão conhecida ou risada, monta por partes; senão, manda tudo ao Google já por extenso.
        const porPartes = F.analisar(texto, de).partes.some((p) => p.fala) || new RegExp(F.RISO.source, "iu").test(texto);
        let motor = "";
        const pedirRu = async (x) => { const r = await traduzir(x, de, "ru"); motor = r.motor || motor; return r.texto; };
        let t = lembrado ? { texto: lembrado.ru, opcoes: [] }
          : porPartes
          ? { texto: await F.traduzirTexto(texto, pedirRu, "ru", de), opcoes: [] }
          : await traduzir(F.arrumar(texto, de), de, "ru");
        // Frase sem expressão conhecida: confere a pontuação e os sinais do russo.
        motor = motor || t.motor || "";
        if (!lembrado && !porPartes && R.temCirilico(t.texto)) {
          const inteira = F.arrumar(texto, de);
          const prontos = new Map([[inteira.trim(), t.texto]]);
          const ru = await F.pontuar(inteira, async (x) => prontos.get(x) ?? (await traduzir(x, de, "ru")).texto);
          t = { ...t, texto: F.tipografia(ru) };
        }
        // Nada veio em russo: a língua foi mal adivinhada. Deixa o Google descobrir.
        if (!R.temCirilico(t.texto)) {
          const outra = await traduzir(texto, "auto", "ru");
          if (R.temCirilico(outra.texto)) {
            t = { ...outra, texto: F.tipografia(outra.texto) };
            if (["pt", "en", "es"].includes(outra.idioma)) de = outra.idioma;
          }
        }
        if (minha !== vez) return;
        const ctx = { origem: texto, de, opcoes: t.opcoes, fala: lembrado ? null : F.explicar(texto, t.texto), seletor: idiomas, motor, memoria: lembrado, refazer: () => latino(texto, de) };
        if (!lembrado) anotar(texto, t.texto, de);
        const uma = R.palavras(texto).length === 1 && R.palavras(t.texto).length === 1;
        return uma && R.temCirilico(t.texto) ? verbete(R.limpar(t.texto), ctx) : frase(t.texto, "ru", ctx);
      } catch (e) {
        if (minha !== vez) return;
        // Sem tradutor: vale a que foi salva sozinha da outra vez.
        const velha = g.LupaMemoria ? await g.LupaMemoria.achar(texto, true) : null;
        if (velha && R.temCirilico(velha.ru)) return frase(velha.ru, "ru", { origem: texto, de: de || velha.de || "pt", opcoes: [], memoria: velha, refazer: () => latino(texto, de) });
        corpo.replaceChildren(el("div", { class: "topo" }, el("div", null, texto), el("div", { class: "botoes" }, botaoFechar())), erroDe(e, texto, "pt"));
      }
    }

    function consultar(texto) {
      const t = texto.replace(/\s+/g, " ").trim().slice(0, 1500);
      if (!t) return;
      corpo.scrollTop = 0;
      if (!R.temCirilico(t)) return latino(t);
      const p = R.palavras(t);
      if (p.length === 1) return verbete(p[0]);
      frase(t, "ru");
    }

    // ---------- "Por quê?" da ajuda para escrever ----------
    // Em palavras simples: o que cada palavra quer dizer e por que está daquele jeito.
    function porque(pt, ru, lingua = "ru") {
      const minha = ++vez;
      const lista = Array.from(new Map((lingua === "ru" ? R.palavras(ru).filter(R.temCirilico) : ru.match(/\p{L}[\p{L}\p{M}'’-]*/gu) || []).map((p) => [p.toLowerCase(), p])).values()).slice(0, 14);
      const s = { volta: null, sentidos: [], formas: {} };
      const voltar = () => porque(pt, ru, lingua);
      const simples = (tags, lema) => {
        const motivo = R.explicarForma(tags).porque.map((t) => t.replace(/^[^:.]+: /, "")).join(" ");
        return [lema ? "Vem de " + lema + "." : "", motivo.charAt(0).toUpperCase() + motivo.slice(1)].filter(Boolean).join(" ");
      };
      const F = g.LupaFalas;
      const dita = lingua === "ru" ? F.explicar(pt, ru) : null;
      const oSentido = () => {
        if (dita) return el("div", null, el("h3", null, "O sentido"), el("p", null, "É o jeito natural de falar isso em russo." + (dita.nota ? " " + dita.nota : "")),
          dita.outros.length ? el("p", null, "Também dá para dizer: ", el("span", { class: "ru" }, dita.outros.join(", "))) : null);
        return el("div", null, el("h3", null, "O sentido"), el("p", null, s.volta === null ? "Conferindo…" : s.volta ? "O " + NOME[lingua].toLowerCase() + ", lido de volta em português, diz: “" + s.volta + "”" : "Não consegui conferir agora."));
      };
      const simplesDe = (p) => (lingua === "ru" ? F.glosa(p) : "");
      let papeis = new Map();
      function desenhar() {
        if (minha !== vez) return;
        const aviso = el("div", { class: "aviso" });
        corpo.replaceChildren(
          el("div", { class: "topo" },
            el("div", null, el("div", { class: "origem" }, lingua === "ru" ? originalPintado(pt, lista, lista.map((p, i) => simplesDe(p) || s.sentidos[i] || ""), g.LupaFalas.origemDe(pt) || "pt", (p) => papeis.get(R.semAcento(p).toLowerCase())) : pt), el("div", { class: "frase-ru ru", lang: lingua }, lingua === "ru" ? russoPintado(ru, (p) => papeis.get(p.toLowerCase())) : ru)),
            el("div", { class: "botoes" }, el("button", { class: "redondo", type: "button", title: "Ouvir", "aria-label": "Ouvir a frase", onclick: () => falar(ru, aviso, lingua) }, "🔊"), botaoFechar())),
          aviso,
          oSentido(),
          el("div", { class: "porque" }, el("h3", null, "Palavra por palavra"), lista.map((p, i) => el("p", null,
            el("button", { type: "button", class: ["ru", papeis.get(R.semAcento(p).toLowerCase())].filter(Boolean).join(" "), title: g.LupaPapeis.NOMES[papeis.get(R.semAcento(p).toLowerCase())] || null, onclick: () => lingua === "ru" ? verbete(p.toLowerCase(), { voltar, frase: ru }) : estrangeiro(p.toLowerCase(), lingua, { voltar, frase: ru }) }, p),
            " " + (simplesDe(p) || s.sentidos[i] || "…") + ". " + (s.formas[p] || "")))),
          el("div", { class: "fonte" }, "Toque numa palavra para ver mais. Tradução automática: pode errar."),
        );
      }
      desenhar();
      if (lingua === "ru") g.LupaPapeis.colorir(ru, (p) => dicionario(p), (mapa) => { papeis = mapa; desenhar(); }, () => minha === vez);
      if (!dita) traduzir(ru, lingua, "pt").then((t) => { s.volta = t.texto; desenhar(); }, () => { s.volta = ""; desenhar(); });
      traduzir(lista.join("\n").toLowerCase(), lingua, "pt").then((t) => { s.sentidos = t.texto.split("\n").map((x) => x.trim().toLowerCase().replace(/[.!?,;:…]+$/, "")); desenhar(); }, () => {});
      (async () => {
        for (const p of lingua === "ru" ? lista : []) {
          if (minha !== vez) return;
          const local = g.LupaDic.procurar(p.toLowerCase()).find((a) => a.forma);
          if (local) s.formas[p] = simples(local.forma, local.entrada.palavra);
          else {
            try {
              const f = (await dicionario(p)).flatMap((b) => b.formas)[0];
              if (f) s.formas[p] = simples(f.tags, R.chave(f.lema) === R.chave(p) ? "" : f.lema);
            } catch (e) { continue; }
          }
          desenhar();
        }
      })();
    }

    return { consultar, porque, elemento: cartao, parar: () => { ++vez; } };
  }

  g.LupaCartao = { criar, CSS };
})(globalThis);
