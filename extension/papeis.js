// Papel de cada palavra russa na frase, com as mesmas cores da aba Palavras do Caderno.
// Só colore quando dá para saber: palavra de duas classes fica sem cor.
(function (g) {
  const R = g.LupaRu;
  const NOMES = { quem: "Quem", acao: "Ação", coisa: "Coisa ou pessoa", qualidade: "Como é", dono: "De quem / de quê", outra: "Ligação" };
  const ORDEM = Object.keys(NOMES);
  const lista = (s) => new Set(s.split(" "));
  // Palavrinhas que não precisam de dicionário ("ё" já vira "е").
  const FIXAS = {
    quem: lista("я ты он она оно мы вы они кто"),
    dono: lista("мой моя мое мои моего моей моему моим моих моими моем мою твой твоя твое твои твоего твоей твоему твоим твоих твоими твоем твою наш наша наше наши нашего нашей нашему нашим наших нашими нашем нашу ваш ваша ваше ваши вашего вашей вашему вашим ваших вашими вашем вашу свой своя свое свои своего своей своему своим своих своими своем свою"),
    outra: lista("в во на с со к ко по у о об обо за под над из от до для без при про через между перед около после вместо кроме ради и а но или что чтобы если когда потому как хотя то не ни же ли бы б ведь вот вон уж даже только лишь уже еще разве неужели пусть да нет"),
  };
  const DA_CLASSE = { "verbo": "acao", "adjetivo": "qualidade", "particípio": "qualidade", "substantivo": "coisa", "nome próprio": "coisa",
    "advérbio": "outra", "preposição": "outra", "conjunção": "outra", "partícula": "outra", "interjeição": "outra" };

  function fixo(p) {
    const k = R.chave(p);
    return ORDEM.find((papel) => FIXAS[papel] && FIXAS[papel].has(k)) || "";
  }
  // Blocos do Wiktionary: um papel só, ou nenhum.
  function doDicionario(blocos) {
    const achados = new Set(blocos.map((b) => DA_CLASSE[b.classe] || "?"));
    return achados.size === 1 && !achados.has("?") ? [...achados][0] : "";
  }
  const podeSerGenitivo = (blocos) => blocos.some((b) => b.formas.some((f) => /genitive/.test(f.tags)));

  // O dicionário nem sempre tem a página da forma ("автомати́ческой"). Pela terminação, monta a forma de
  // dicionário do adjetivo; só vale se o dicionário confirmar que ela é mesmo um adjetivo.
  const TERMINACAO = /^(.{3,}?)(ыми|ими|ого|его|ому|ему|ый|ий|ой|ей|ая|яя|ое|ее|ые|ие|ым|им|ом|ем|ых|их|ую|юю)$/;
  const MOLE = lista("ий яя ее его ему ей им ем их юю ие ими");
  function lemasDeAdjetivo(p) {
    const m = p.match(TERMINACAO);
    if (!m) return [];
    const [, raiz, fim] = m;
    const finais = /[гкхжчшщ]$/.test(raiz) ? ["ий", "ой"] : MOLE.has(fim) ? ["ий"] : ["ый", "ой"];
    return finais.map((f) => raiz + f).filter((l) => l !== p);
  }
  // "adjetivo" com certeza, "talvez" (também é substantivo) ou nada.
  function comoAdjetivo(blocos) {
    const classes = new Set(blocos.map((b) => b.classe));
    if (classes.has("verbo") || !(classes.has("adjetivo") || classes.has("particípio"))) return "";
    return [...classes].every((c) => c === "adjetivo" || c === "particípio") ? "adjetivo" : "talvez";
  }

  // Palavra que é adjetivo e também substantivo ("ру́сской"): antes de um substantivo, é adjetivo.
  function acertarAdjetivo(texto, mapa, talvez) {
    let anterior = "";
    for (const [i, x] of R.semAcento(texto).split(/([\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*)/u).entries()) {
      if (!(i % 2)) { if (/[^\s]/.test(x)) anterior = ""; continue; }
      const p = x.toLowerCase();
      if (anterior && (mapa.get(p) === "coisa" || mapa.get(p) === "dono")) mapa.set(anterior, "qualidade");
      anterior = talvez.has(p) && !mapa.has(p) ? p : "";
    }
    return mapa;
  }

  // Substantivo no genitivo logo depois de outro substantivo diz "de quem / de quê" (adjetivos podem vir no meio).
  function acertarDono(texto, mapa, genitivos) {
    let antes = "";
    for (const pedaco of R.semAcento(texto).split(/([\p{L}\p{M}]+(?:[-'’][\p{L}\p{M}]+)*)/u).map((x, i) => [x, i % 2])) {
      const [x, palavra] = pedaco;
      if (!palavra) { if (/[^\s]/.test(x)) antes = ""; continue; }
      const p = x.toLowerCase(), papel = mapa.get(p);
      if (papel === "coisa" && antes === "coisa" && genitivos.has(p)) mapa.set(p, "dono");
      if (papel !== "qualidade" && papel !== "dono") antes = mapa.get(p) || "";
    }
    return mapa;
  }

  async function colorir(texto, consultar, mostrar, vale) {
    const palavras = Array.from(new Set((R.semAcento(texto).match(/\p{L}+(?:[-'’]\p{L}+)*/gu) || []).map((p) => p.toLowerCase()))).filter(R.temCirilico).slice(0, 30);
    const mapa = new Map(), genitivos = new Set(), talvez = new Set();
    for (const p of palavras) if (fixo(p)) mapa.set(p, fixo(p));
    if (mapa.size) mostrar(mapa);
    const faltam = palavras.filter((p) => !mapa.has(p));
    // Poucos pedidos por vez, para o dicionário não bloquear.
    for (let i = 0; i < faltam.length && vale(); i += 3) {
      await Promise.all(faltam.slice(i, i + 3).map(async (p) => {
        try {
          const blocos = await consultar(p);
          let papel = doDicionario(blocos), adjetivo = comoAdjetivo(blocos);
          if (podeSerGenitivo(blocos)) genitivos.add(p);
          for (const lema of blocos.length ? [] : lemasDeAdjetivo(p)) {
            adjetivo = comoAdjetivo(await consultar(lema));
            if (adjetivo) break;
          }
          if (!papel && adjetivo === "adjetivo") papel = "qualidade";
          else if (!papel && adjetivo) talvez.add(p);
          if (papel) mapa.set(p, papel);
        } catch (e) {}
      }));
      if (vale()) mostrar(acertarDono(texto, acertarAdjetivo(texto, new Map(mapa), talvez), genitivos));
    }
  }

  g.LupaPapeis = { colorir, fixo, doDicionario, lemasDeAdjetivo, acertarDono, NOMES, ORDEM };
})(globalThis);
