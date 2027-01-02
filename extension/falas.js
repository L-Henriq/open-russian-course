// Reconhece gírias e expressões (frases.js) antes de mandar o texto para o Google. Nada aqui usa a internet.
(function (g) {
  const DE = ["pt", "en", "es"];
  const semMarcas = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");

  // Jeitos diferentes de digitar a mesma palavra. Vale só para comparar com o frasário.
  const IGUAIS = {
    pt: { vc: "voce", vcs: "voces", ce: "voce", oce: "voce", ocs: "voces", q: "que", oq: "o que", pq: "porque", tb: "tambem", tbm: "tambem", tmb: "tambem", n: "nao", nn: "nao", num: "nao",
      ta: "esta", to: "estou", tamo: "estamos", tao: "estao", pra: "para", pro: "para o", mt: "muito", mto: "muito", mta: "muita", dnv: "de novo", dps: "depois", hj: "hoje", agr: "agora",
      qnd: "quando", qdo: "quando", cmg: "comigo", ctg: "contigo", ctz: "com certeza", msm: "mesmo", mrm: "mesmo", td: "tudo", tdo: "tudo", nd: "nada", sdd: "saudade", sdds: "saudades", blz: "beleza", mds: "meu deus", eae: "e ai", eai: "e ai", iai: "e ai", obgd: "obrigado", vdd: "verdade", eh: "e" },
    en: { u: "you", r: "are", ur: "your", im: "i am", dont: "do not", cant: "cannot", gonna: "going to", wanna: "want to", gotta: "got to", thx: "thanks", thnx: "thanks", ty: "thank you", pls: "please", plz: "please", abt: "about", rly: "really", pic: "picture" },
    es: { q: "que", k: "que", xq: "porque", pq: "porque", tb: "tambien", tmb: "tambien", toy: "estoy", ta: "esta", porfa: "por favor", porfis: "por favor", dnd: "donde", bn: "bien", xfa: "por favor" },
  };

  function chave(texto, lingua) {
    let s = semMarcas(String(texto).toLowerCase()).replace(/['’`´]/g, "").replace(/[^a-z0-9ñ]+/g, " ");
    s = s.replace(/([a-jl-z])\1{2,}/g, "$1").trim(); // "siiiim" vira "sim"
    const mapa = IGUAIS[lingua] || {};
    return s.split(" ").map((p) => mapa[p] ?? p).join(" ");
  }
  const chaveRu = (t) => String(t).toLowerCase().normalize("NFD").replace(/\u0301/g, "").normalize("NFC").replace(/ё/g, "е").replace(/[^а-я0-9-]+/g, " ").trim();

  // ---------- índice ----------
  const indice = { pt: new Map(), en: new Map(), es: new Map() };
  const russo = new Map();
  const ENTRADAS = g.LupaFrases.map((linha) => {
    const [pt, en, es, ru, nota = ""] = linha.split("|").map((x) => x.trim());
    const lista = (s) => s.split("/").map((x) => x.trim()).filter(Boolean);
    return { pt: lista(pt), en: lista(en), es: lista(es), ru: lista(ru), nota };
  });
  for (const e of ENTRADAS) {
    for (const l of DE) for (let v of e[l]) {
      const solo = v.startsWith("=");
      if (solo) v = v.slice(1);
      const q = v.endsWith("?");
      const k = chave(v, l);
      if (!k) continue;
      if (!indice[l].has(k)) indice[l].set(k, []);
      indice[l].get(k).push({ e, q, solo });
    }
    e.pt = e.pt.map((v) => v.replace(/^=/, ""));
    e.ru.forEach((v, i) => {
      const k = chaveRu(v);
      if (!russo.has(k)) russo.set(k, []);
      russo.get(k).push({ e, ordem: i });
    });
  }

  // ---------- um erro de digitação ----------
  const TECLAS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const onde = (c) => { for (let y = 0; y < 3; y++) { const x = TECLAS[y].indexOf(c); if (x >= 0) return [y, x]; } return null; };
  const vizinhas = (a, b) => { const p = onde(a), q = onde(b); return !!p && !!q && Math.abs(p[0] - q[0]) <= 1 && Math.abs(p[1] - q[1]) <= 1; };
  // Só palavras de 5 letras ou mais, e nunca a última letra (é ela que muda gênero e pessoa).
  function quaseIgual(a, b) {
    if (a.length < 5 || b.length < 5 || a.at(-1) !== b.at(-1)) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) {
      if (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2)) return true; // letras trocadas
      return a.slice(i + 1) === b.slice(i + 1) && vizinhas(a[i], b[i]) && i > 0; // tecla do lado
    }
    const [curta, longa] = a.length < b.length ? [a, b] : [b, a];
    return longa.length - curta.length === 1 && i > 0 && curta.slice(i) === longa.slice(i + 1); // letra a mais ou a menos
  }
  function comErro(k, lingua) {
    if (k.length < 8) return null;
    const a = k.split(" ");
    for (const [outra, lista] of indice[lingua]) {
      const b = outra.split(" ");
      if (a.length !== b.length) continue;
      const diferentes = a.map((p, i) => (p === b[i] ? -1 : i)).filter((i) => i >= 0);
      if (diferentes.length === 1 && quaseIgual(a[diferentes[0]], b[diferentes[0]])) return lista;
    }
    return null;
  }

  // Escrito colado ou esticado: "fodaase", "fodase" e "foda-se" são a mesma coisa.
  const juntar = (k) => k.replace(/ /g, "").replace(/([aiu])\1+/g, "$1");
  const colados = {};
  function colado(k, lingua) {
    if (!colados[lingua]) {
      colados[lingua] = new Map();
      for (const [outra, lista] of indice[lingua]) if (!colados[lingua].has(juntar(outra))) colados[lingua].set(juntar(outra), lista);
    }
    const j = juntar(k);
    return j.length >= 5 ? colados[lingua].get(j) || null : null;
  }

  function procurar(trecho, lingua, q, inteiro, erro) {
    const k = chave(trecho, lingua);
    if (!k) return null;
    const lista = indice[lingua].get(k) || colado(k, lingua) || (erro ? comErro(k, lingua) : null);
    if (!lista) return null;
    const servem = lista.filter((x) => inteiro || !x.solo);
    return servem.find((x) => x.q === q) || servem[0] || null;
  }

  const VOCATIVOS = { mano: ["чувак", "bro", "tío", "mano"], cara: ["чувак", "man", "tío", "cara"], vei: ["чувак", "dude", "tío", "véi"], veio: ["чувак", "dude", "tío", "véi"], parca: ["бро", "bro", "colega", "parça"], irmao: ["брат", "bro", "hermano", "irmão"],
    bro: ["бро", "bro", "bro", "mano"], man: ["чувак", "man", "tío", "cara"], dude: ["чувак", "dude", "tío", "cara"], wey: ["чувак", "dude", "güey", "cara"], guey: ["чувак", "dude", "güey", "cara"], tio: ["чувак", "man", "tío", "cara"], boludo: ["чувак", "dude", "boludo", "cara"] };

  // Uma oração, com ou sem "mano", "cara", "véi" no fim.
  function casar(trecho, lingua, q, inteiro, erro) {
    let a = procurar(trecho, lingua, q, inteiro, erro);
    if (a) return { ...a, vocativo: null };
    const m = trecho.match(/^(.*\S)[\s,]+([\p{L}\p{M}]+)\s*$/u);
    if (!m) return null;
    const voc = VOCATIVOS[semMarcas(m[2].toLowerCase()).replace(/(.)\1{2,}/g, "$1")];
    if (!voc) return null;
    a = procurar(m[1].replace(/[,\s]+$/, ""), lingua, q, inteiro, erro);
    return a ? { ...a, vocativo: voc } : null;
  }

  // "nossa que legal", "mds que mico": uma interjeição conhecida na frente de uma expressão conhecida.
  const INTERJEICOES = /^(nossa senhora|meu deus|nossa|mds|aff+e?|eita|vish|vixe|puts|putz|poxa|caramba|oi|uai|oxe|nó|pô|blz|beleza|valeu|vlw|ok|e aí|eae)[\s,]+(.+)$/iu;
  function composta(trecho, lingua, q, erro) {
    const m = trecho.replace(/([^kK])\1{2,}/g, "$1").match(INTERJEICOES);
    if (!m) return null;
    const a = casar(m[1], lingua, false, false, false), b = casar(m[2], lingua, q, false, erro);
    return a && b ? [{ ...a, q: false }, b] : null;
  }

  // ---------- em que língua está ----------
  const PISTAS = {
    pt: /(?<![\p{L}])(não|você|vc|vcs|tá|tô|pra|isso|aí|né|eu|uma|muito|mt|mto|obrigad[oa]|valeu|vlw|então|também|tbm|tudo|blz|mesmo|agora|hoje|amanhã|fazer|fazendo|quero|tenho|vou|meu|minha|com|dele|essa|esse|ele|ela|cê|uai|ôxe|oxe|pessoal|galera|cara|do|da|nao|voce|ja|pera|peraí|volto|mds|obg|hj|agr|sdds|sla)(?![\p{L}])|ção|ões|ã|õ|lh|nh|ç/giu,
    es: /(?<![\p{L}])(estoy|estás|tú|usted|qué|cómo|pero|muy|gracias|hola|también|y|el|los|las|eres|tienes|tengo|vale|güey|wey|quiero|voy|hoy|mañana|ahora|esto|eso|este|esta|con|hacer|haciendo|mucho|bueno|yo|él|ella|sí)(?![\p{L}])|ñ|¿|¡/giu,
    en: /(?<![\p{L}'’])(the|you|i|is|are|am|what|don['’]?t|i['’]?m|thanks|please|gonna|wanna|it|it['’]s|my|does|have|of|this|that|with|and|not|can|will|was|your|how|why|just|let['’]s|got|idk|bro)(?![\p{L}'’])/giu,
  };
  function pista(texto) {
    const notas = DE.map((l) => [l, (texto.match(PISTAS[l]) || []).length]).sort((a, b) => b[1] - a[1]);
    // Em texto curto, uma pista só basta se nenhuma outra língua aparecer.
    const [um, dois] = [notas[0][1], notas[1][1]];
    return (um >= 2 && um >= 2 * dois) || (um === 1 && !dois && texto.length <= 60) ? notas[0][0] : "";
  }

  // Separa o texto em partes que o frasário conhece e partes que vão para o tradutor.
  function partir(texto, lingua, erro) {
    const partes = [];
    const resto = (t, sep) => {
      const ant = partes[partes.length - 1];
      if (ant && !ant.fala && !/[.!?…\n]/.test(ant.sep)) { ant.texto += ant.sep + " " + t; ant.sep = sep; }
      else partes.push({ texto: t, sep });
    };
    const frases = texto.split(/([.!?…]+|\n+)/);
    const so = frases.filter((x, i) => i % 2 === 0 && /\p{L}/u.test(x)).length === 1;
    for (let i = 0; i < frases.length; i += 2) {
      let frase = frases[i].trim(), fim = (frases[i + 1] || "").replace(/\n+/g, "\n");
      // A vírgula ou o traço que sobra no fim (antes de uma risada, por exemplo) também é pontuação.
      const cauda = frase.match(SOBRA);
      if (cauda) { frase = frase.slice(0, cauda.index); fim = cauda[0].trim() + fim; }
      if (!/\p{L}/u.test(frase)) { if (partes.length) partes[partes.length - 1].sep += fim; continue; }
      const q = fim.includes("?");
      const guardar = (o, sep, qs, inteiro) => {
        const a = casar(o, lingua, qs, inteiro, erro);
        if (a) { partes.push({ fala: a, sep, original: o }); return true; }
        const c = composta(o, lingua, qs, erro);
        if (c) { partes.push({ fala: c[0], sep: ",", original: o }, { fala: c[1], sep, original: c[1] && o.replace(/([^kK])\1{2,}/g, "$1").replace(INTERJEICOES, "$2") }); return true; }
        return false;
      };
      if (guardar(frase, fim, q, so)) continue;
      const oracoes = frase.split(/([,;:]+)/);
      // Só na ponta da frase (ou quando a frase toda é conhecida): no meio, o tradutor precisa do contexto.
      const tudo = oracoes.every((o, j) => j % 2 || !o.trim() || casar(o.trim(), lingua, false, false, erro));
      for (let j = 0; j < oracoes.length; j += 2) {
        const o = oracoes[j].trim(), ultima = j + 2 >= oracoes.length, sep = ultima ? fim : oracoes[j + 1];
        if (!o) continue;
        const ponta = j === 0 || ultima || tudo;
        if (!ponta || /["“”«»]/.test(o) || !guardar(o, sep, q && ultima, false)) resto(o, sep);
      }
    }
    return partes;
  }

  // Quanto do texto o frasário cobre em cada língua; a dica (já sabida) desempata.
  function analisar(texto, dica = "") {
    const palpite = dica || pista(texto);
    let melhor = null;
    for (const l of DE) {
      if (dica && l !== dica) continue;
      const partes = partir(texto, l, palpite ? l === palpite : l === "pt");
      const cobertas = partes.filter((p) => p.fala).reduce((n, p) => n + p.original.length, 0);
      const nota = cobertas ? cobertas + (l === palpite ? 1000 : 0) + (l === "pt" ? 0.5 : 0) : 0;
      if (!melhor || nota > melhor.nota) melhor = { nota, origem: l, partes, cobertas };
    }
    // Uma língua com pista clara vale mais que uma coincidência em outra (a não ser que o frasário cubra tudo).
    if (!dica && palpite && melhor.origem !== palpite && !melhor.partes.every((p) => p.fala)) melhor = { nota: 0, origem: palpite, partes: partir(texto, palpite, true), cobertas: 0 };
    const achou = melhor.partes.some((p) => p.fala);
    const toda = achou && melhor.partes.every((p) => p.fala);
    // Sem pista e só um pedacinho conhecido: melhor deixar o Google descobrir a língua.
    return { partes: melhor.partes, origem: dica || palpite || (toda ? melhor.origem : ""), toda };
  }

  const NAO_BAIXAR = /^I(?=$|['’ ])/;
  // Escreve uma parte conhecida na língua pedida, com a pontuação e a maiúscula de quem digitou.
  function montar(parte, destino) {
    const { e, q, vocativo } = parte.fala;
    let t = (e[destino] || e.ru)[0].replace(/^=/, "").replace(/[?!.…]+$/, "");
    const primeira = (parte.original || "").match(/\p{L}/u);
    const minuscula = primeira && primeira[0] === primeira[0].toLowerCase();
    t = minuscula && !NAO_BAIXAR.test(t) && !/^\p{Lu}{2}/u.test(t) ? t.replace(/\p{L}/u, (c) => c.toLowerCase()) : t.replace(/\p{L}/u, (c) => c.toUpperCase());
    if (vocativo) t += ", " + vocativo[{ ru: 0, en: 1, es: 2, pt: 3 }[destino] ?? 0];
    let sep = parte.sep || "";
    if (q && !sep.includes("?") && !/[.!…,;:—–]/.test(sep)) sep = "?" + sep;
    if (/^[—–-]/.test(sep)) sep = " —" + sep.slice(1);
    return t + sep;
  }

  // ---------- arruma o que vai para o Google ----------
  const ARRUMAR = {
    pt: { vc: "você", vcs: "vocês", "cê": "você", "ocê": "você", q: "que", pq: "porque", oq: "o que", tb: "também", tbm: "também", tmb: "também", n: "não", "ñ": "não", nn: "não", naum: "não", blz: "beleza", vlw: "valeu", obg: "obrigado", mds: "meu Deus", sdds: "saudades", sdd: "saudade", hj: "hoje", agr: "agora", dnv: "de novo", dps: "depois", qnd: "quando", qdo: "quando", cmg: "comigo", ctg: "contigo", ctz: "com certeza", td: "tudo", msm: "mesmo", mt: "muito", mto: "muito", mta: "muita", "mó": "muito", pfv: "por favor", pfvr: "por favor", vdd: "verdade", nd: "nada", tmj: "estamos juntos", "tô": "estou", "to": "estou", "tá": "está", "ta": "está", tamo: "estamos", vamo: "vamos", vambora: "vamos", pra: "para", kd: "cadê", cadê: "onde está",
      voce: "você", voces: "vocês", nao: "não", "já": "já", ja: "já", ate: "até", entao: "então", amanha: "amanhã", tambem: "também", so: "só", ne: "né", mae: "mãe", ninguem: "ninguém", alguem: "alguém", porem: "porém", serio: "sério", sao: "são",
      trampo: "trabalho", grana: "dinheiro", breja: "cerveja", "busão": "ônibus", busao: "ônibus", facul: "faculdade", zap: "WhatsApp", fds: "fim de semana", niver: "aniversário", miga: "amiga", sqn: "só que não", "rolê": "passeio", role: "passeio", "véi": "cara", vei: "cara" },
    en: { u: "you", r: "are", ur: "your", im: "I'm", dont: "don't", cant: "can't", idk: "I don't know", brb: "I'll be right back", thx: "thanks", thnx: "thanks", ty: "thank you", pls: "please", plz: "please", rn: "right now", tbh: "to be honest", imo: "in my opinion", btw: "by the way", omg: "oh my God", ikr: "I know, right", ngl: "not gonna lie", fr: "for real", wyd: "what are you doing", wya: "where are you", hbu: "how about you", nvm: "never mind", gtg: "I have to go", lmk: "let me know", smth: "something", sth: "something", bc: "because", cuz: "because", tho: "though", abt: "about", rly: "really" },
    es: { q: "que", k: "que", xq: "porque", pq: "porque", tb: "también", tmb: "también", toy: "estoy", ta: "está", porfa: "por favor", porfis: "por favor", xfa: "por favor", dnd: "dónde", bn: "bien", finde: "fin de semana", peli: "película", compu: "computadora" },
    "": { vc: "você", vcs: "vocês", q: "que", pq: "porque", oq: "o que", tb: "também", tbm: "também", blz: "beleza", vlw: "valeu", obg: "obrigado", mds: "meu Deus", sdds: "saudades", hj: "hoje", agr: "agora", dnv: "de novo", dps: "depois", cmg: "comigo", msm: "mesmo", mto: "muito", pfv: "por favor", pfvr: "por favor", tmj: "estamos juntos", vdd: "verdade", "tô": "estou", "tá": "está", pra: "para" },
  };
  function arrumar(texto, lingua) {
    let s = String(texto);
    const mapa = ARRUMAR[lingua] || ARRUMAR[""];
    if (lingua === "pt") {
      s = s.replace(/(?<![\p{L}])(pra caramba|pra caralho|pra cacete|demais da conta|pakas|pra burro)(?![\p{L}])/giu, "muito")
        .replace(/(?<![\p{L}])(que (massa|da hora|dahora|maneiro))(?![\p{L}])/giu, "que legal")
        .replace(/(?<![\p{L}])(isso|esse|essa|por|fica|tá|ta|está|espera|pera|olha|segura|manda|fala|e) ai(?![\p{L}])/giu, "$1 aí");
    }
    return s.replace(/[\p{L}\p{M}]+/gu, (p) => {
      const k = p.toLowerCase();
      const e = Object.hasOwn(mapa, k) ? mapa[k] : undefined;
      if (e === undefined) return p.replace(/([^kK\P{L}])\1{2,}/gu, "$1");
      return p[0] !== p[0].toLowerCase() ? e.charAt(0).toUpperCase() + e.slice(1) : e;
    });
  }

  // ---------- pontuação e sinais do russo ----------
  // Vírgula, ponto e vírgula, dois-pontos ou travessão sobrando no fim de um trecho.
  const SOBRA = /(\s*[,;:—–]+|\s+-+)\s*$/;
  // Palavra ou dupla solta depois da vírgula, no fim: em russo a vírgula fica.
  const SOLTAS = /^(né|tá|viu|hein|ok|beleza|blz|genial|legal|show|top|claro|sério|certo|sabe|obrigad[oa]|valeu|por favor|tchau|mano|cara|véi|amor|gente|galera|pessoal|não é|bro|man|dude|right|please|thanks|thank you|eh|vale|verdad|por favor|gracias|tío)$/iu;
  async function pontuar(trecho, traduz) {
    const limpo = String(trecho).trim();
    const ponta = (limpo.match(SOBRA) || [""])[0].trim();
    const corpo = limpo.replace(SOBRA, "");
    let r = String(await traduz(corpo)).trim();
    // O tradutor às vezes come a vírgula ("assim eu treino, genial"): traduz as duas partes e devolve a vírgula.
    const m = corpo.match(/^([\s\S]*[\p{L}\p{M}])\s*,\s*([\p{L}\p{M}'’ -]+?)([.!?…]*)$/u);
    if (m && !/[,;:—–]/.test(r) && (SOLTAS.test(m[2]) || /^\p{Lu}\p{Ll}+$/u.test(m[2]))) {
      const a = String(await traduz(m[1])).trim().replace(/[.!?…,;:]+$/, "");
      let b = String(await traduz(m[2] + m[3])).trim();
      if (m[2][0] === m[2][0].toLowerCase()) b = b.replace(/\p{L}/u, (c) => c.toLowerCase());
      if (a && b) r = a + ", " + b;
    }
    if (ponta) r = r.replace(/[.,;:]+$/, "") + (/^[—–-]/.test(ponta) ? " —" : ponta);
    return r;
  }

  // Palavras em que o ё não deixa dúvida. "все/всё", "чем/чём" e parecidas ficam como vieram.
  const COM_YO = new Map("актёр актёра актёры алё бьёт везёт вернёшь вернёшься весёлая весёлые весёлый вишнёвый включён возьмём возьмёшь воспрещён восьмёрке вошёл вперёд встаёшь выдаёт даёт даёшь дешёвка дешёвый днём дождёмся дойдёт дёшево ещё её ждём ждёт живёт живёте живёшь жильё жёлтое жёлтые жёлтый жёстко забьём завёл замёрз замётано зачёт зашёл зелёная зелёного зелёную зелёный идём идёт идёте идёшь кладём козёл костёр кошелёк лёг лёгкий лёгким лёд лёха лёхи молодёжь моё моём мёд мёда мёдом надёжный найдём найдёте нальёшь начнём начнётся начнёшь нашёл несёт несёшь неё нёс обойдётся объём отвезёт отвёз отдохнём отменён отошёл отчёт отчёта партнёр перейдём перейдёшь перекрёстка перекрёсток перенесём перенёс перерасчёт перешёл подведём подошёл пойдём пойдёт пойдёшь понесём почём пошёл поёт приведёт привезёт привёз придёт придёшь признаёт принесёт принесёшь припёрся пришлём пришёл приём пройдёт прорвёмся прошёл прощён пьём пьёшь пятёрка пятёрку пёс пётр разберёмся разведём разведённые разожжёт растёт расхлёбываем расхлёбывать ребёнка ребёнком ребёнок режиссёр репортёр самолёт своём селёдка семьёй серьёзная серьёзно серьёзный сечёшь сошёл счёт твоё твоём течёт тяжёлая тяжёлый тёлка тёмное тёмные тёмными тёплая тёплую тёплый тёте тётя удалёнка удалённой уйдёшь унёс устаёт учёба учёбе учёбу учёбы учёные учёным ушёл четвёртого четвёртом чё чёлка чёлку чёрная чёрной чёрную чёрный чёрту шёл ёлки ёлку".split(" ").map((p) => [p.replace(/ё/g, "е"), p]));
  // Deixa o russo escrito como na Rússia: aspas «», travessão — e o ё.
  function tipografia(texto) {
    return String(texto)
      .replace(/["“„]([^"“”„\n]*[а-яё][^"“”„\n]*)["”“]/giu, "«$1»")
      .replace(/(?<=\S)[ \t]+[-–][ \t]+(?=\S)/g, (x, i, t) => (/\d[ \t]*$/.test(t.slice(0, i)) && /^\d/.test(t.slice(i + x.length)) ? x : " — "))
      .replace(/[а-яё]+/giu, (p) => {
        const c = COM_YO.get(p.toLowerCase());
        if (!c) return p;
        if (p === p.toLowerCase()) return c;
        return p === p.toUpperCase() ? c.toUpperCase() : c.charAt(0).toUpperCase() + c.slice(1);
      });
  }

  // ---------- lendo russo ----------
  function doRusso(texto) {
    const lista = russo.get(chaveRu(texto));
    if (!lista) return null;
    const ordenada = lista.slice().sort((a, b) => a.ordem - b.ordem);
    const sentidos = Array.from(new Set(ordenada.map((x) => x.e.pt.slice(0, 2).join(", ").replace(/\?/g, "")))).slice(0, 3);
    return { pt: ordenada[0].e.pt[0], sentidos, nota: ordenada[0].e.nota };
  }

  const GLOSAS = new Map();
  for (const par of g.LupaGlosas.split(";")) {
    const i = par.indexOf("=");
    if (i > 0) GLOSAS.set(chaveRu(par.slice(0, i)), par.slice(i + 1).trim());
  }
  const glosa = (palavra) => GLOSAS.get(chaveRu(palavra)) || "";

  // Outros jeitos de dizer em russo a mesma coisa, para um texto inteiro que o frasário conhece.
  function explicar(origem, emRusso) {
    const a = analisar(origem);
    if (!a.toda || a.partes.length !== 1) return null;
    const { e } = a.partes[0].fala;
    const escrito = chaveRu(emRusso);
    if (!e.ru.some((v) => escrito.startsWith(chaveRu(v)))) return null;
    return { nota: e.nota, outros: e.ru.filter((v) => !escrito.startsWith(chaveRu(v))) };
  }

  // kkkk, rsrs, haha, jaja, ksks: vira a risada da língua de destino.
  const RISO = /(?<!\p{L})((?:k{2,}|(?:ks){2,}k?|(?:rs){2,}|(?:ha){2,}h?|(?:hua){2,}|(?:hue){2,}|(?:ja){2,}j?)(?!\p{L}))/giu;
  const ehRiso = (p) => new RegExp("^(?:" + RISO.source + ")$", "iu").test(p);

  // Traduz um texto inteiro: expressões conhecidas saem do frasário, o resto vai por extenso para o tradutor.
  // "lingua" pode ser uma função, porque o destino só fica certo depois que o Google diz em que língua você escreveu.
  async function traduzirTexto(texto, traduz, lingua = "ru", origem = "") {
    const qual = typeof lingua === "function" ? lingua : () => lingua;
    const pedacos = String(texto).split(RISO);
    const saida = [];
    const doGoogle = async (trecho, de) => {
      const r = await pontuar(arrumar(trecho.trim(), de), traduz);
      const quebra = /\n\s*$/.test(trecho) ? "\n" : "";
      saida.push(() => r + quebra);
    };
    for (let i = 0; i < pedacos.length; i++) {
      if (i % 2) {
        const riso = pedacos[i];
        saida.push(() => { const r = { ru: "ахахах", en: "hahaha", es: "jajaja", pt: "kkkk" }[qual()]; return riso === riso.toUpperCase() ? r.toUpperCase() : r; });
      } else if (/\p{L}/u.test(pedacos[i])) {
        const a = analisar(pedacos[i], origem);
        const de = origem || a.origem;
        if (!a.partes.some((p) => p.fala)) await doGoogle(pedacos[i], de);
        else for (const p of a.partes) {
          if (p.fala) saida.push(() => montar(p, qual()));
          else await doGoogle(p.texto + p.sep, de);
        }
      }
    }
    const junto = saida.map((f) => f()).join(" ").replace(/ *\n */g, "\n").trim();
    return qual() === "ru" ? tipografia(junto) : junto;
  }

  // Em que língua a pessoa escreveu, ignorando as risadas.
  const origemDe = (texto) => analisar(String(texto).replace(RISO, " ")).origem;

  g.LupaFalas = { traduzirTexto, origemDe, RISO, ehRiso, analisar, montar, arrumar, pista, doRusso, glosa, explicar, chave, pontuar, tipografia, ENTRADAS, GLOSAS };
})(globalThis);
