// Explicações escritas à mão para as palavras que mais confundem. Funciona sem internet.
(function (g) {
  const E = (palavra, sentidos, nota, formas = "") => ({ palavra, sentidos, nota, formas });
  const VERBO = (...f) => {
    const c = ["1s", "2s", "3s", "1p", "2p", "3p", "pm", "pf", "pn", "pp"];
    return f.map((x, i) => x && x + "=" + c[i]).filter(Boolean).join(";");
  };

  const ENTRADAS = [
    E("есть", ["comer", "há, existe; tem"],
      "São duas palavras com a mesma escrita.\nесть = comer (verbo irregular: ем, ешь, ест, еди́м, еди́те, едя́т; perfectivo съесть ou пое́сть).\nесть = há, existe (é o presente de быть).\nPara separar: com uma comida depois é comer (есть суп); com у меня́, у тебя́ é ter (у меня́ есть брат, ao pé da letra \"junto de mim há um irmão\").",
      VERBO("ем", "ешь", "ест", "еди́м", "еди́те", "едя́т", "ел", "е́ла", "е́ло", "е́ли")),
    E("быть", ["ser, estar", "haver, existir"],
      "No presente o russo não usa \"ser/estar\": Я студе́нт (eu sou estudante). No presente só sobra есть, com sentido de \"há\". No passado concorda com o sujeito: был, была́, бы́ло, бы́ли.",
      "бу́ду=fut1s;бу́дешь=fut2s;бу́дет=fut3s;бу́дем=fut1p;бу́дете=fut2p;бу́дут=fut3p;был=pm;была́=pf;бы́ло=pn;бы́ли=pp"),
    E("нет", ["não", "não há, não tem"], "Sozinho é \"não\". Para dizer que algo falta, нет pede o genitivo: у меня́ нет бра́та (não tenho irmão)."),
    E("у", ["junto de, na casa de", "(com есть) ter"], "Pede o genitivo: у меня́, у тебя́, у бра́та. É assim que o russo diz \"ter\"."),
    E("я", ["eu"], "Muda conforme o caso: меня́ (genitivo e acusativo), мне (dativo e prepositivo), мной (instrumental).", "меня́=gacc;мне=dpre;мной=ins"),
    E("ты", ["você, tu"], "Informal. Muda conforme o caso: тебя́, тебе́, тобо́й.", "тебя́=gacc;тебе́=dpre;тобо́й=ins"),
    E("он", ["ele"], "его́ também quer dizer \"dele\" e não muda. Em его́ o г soa como v: ye-VÓ.", "его́=gacc;ему́=dat"),
    E("она́", ["ela"], "её também quer dizer \"dela\" e não muda.", "её=gacc;ей=dat"),
    E("вчера́", ["ontem"], "Não confunda com ве́чер (noite). \"Ontem à noite\" é вчера́ ве́чером."),
    E("ве́чер", ["noite (do fim da tarde até dormir)"], "ве́чером é \"à noite\": o instrumental vira advérbio de tempo, como у́тром (de manhã), днём (de dia), но́чью (de madrugada). Não confunda com вчера́ (ontem).", "ве́чером=ins;ве́чера=gs"),
    E("сего́дня", ["hoje"], "O г soa como v: si-VÓ-dnia."),
    E("за́втра", ["amanhã"], "Parecida com за́втрак, que é café da manhã."),
    E("друг", ["amigo"], "\"Com um amigo\" é с дру́гом (instrumental), nunca с друг. O plural é irregular: друзья́. Não confunda com друго́й (outro).", "дру́га=gacc;дру́гу=dat;дру́гом=ins;друзья́=pl;друзе́й=gaccpl"),
    E("друго́й", ["outro, diferente"], "Vem antes do substantivo e concorda com ele: друго́й день, друга́я кни́га."),
    E("люби́мый", ["favorito, querido"], "Não confunda com любо́й, que é \"qualquer\"."),
    E("любо́й", ["qualquer"], "Não confunda com люби́мый, que é \"favorito\"."),
    E("люби́ть", ["amar", "gostar muito"], "Na primeira pessoa entra um л: я люблю́. Depois vem o acusativo ou o infinitivo: люблю́ чита́ть.",
      VERBO("люблю́", "лю́бишь", "лю́бит", "лю́бим", "лю́бите", "лю́бят", "люби́л", "люби́ла", "люби́ло", "люби́ли")),
    E("нра́виться", ["agradar (é como se diz \"gostar\")"], "A frase é ao contrário do português: quem gosta fica no dativo e a coisa é o sujeito. Мне нра́вится го́род = \"a cidade me agrada\".",
      "нра́вится=3s;нра́вятся=3p;нра́вился=pm;нра́вилась=pf;понра́вился=pm;понра́вилась=pf;понра́вилось=pn;понра́вились=pp"),
    E("мир", ["paz", "mundo"], "Uma palavra, dois sentidos. O contexto decide: во всём ми́ре (no mundo todo)."),
    E("за́мок", ["castelo"], "A sílaba forte muda o sentido: за́мок é castelo, замо́к é fechadura ou cadeado."),
    E("мука́", ["farinha"], "A sílaba forte muda o sentido: мука́ é farinha, му́ка é sofrimento."),
    E("уже́", ["já"], "у́же, com a força no começo, é \"mais estreito\"."),
    E("сто́ить", ["custar", "valer a pena"], "сто́ит (custa) e стои́т (está em pé) se escrevem igual sem o acento.", "сто́ит=3s;сто́ят=3p"),
    E("стоя́ть", ["estar em pé, estar (parado)"], "стои́т (está em pé) e сто́ит (custa) se escrevem igual sem o acento.",
      VERBO("стою́", "стои́шь", "стои́т", "стои́м", "стои́те", "стоя́т", "стоя́л", "стоя́ла", "стоя́ло", "стоя́ли")),
    E("идти́", ["ir a pé (agora, numa direção)"], "идти́ é uma ida só, em andamento. ходи́ть é o hábito ou a ida e volta. De veículo se usa е́хать. O passado é irregular: шёл, шла, шли.",
      VERBO("иду́", "идёшь", "идёт", "идём", "идёте", "иду́т", "шёл", "шла", "шло", "шли")),
    E("ходи́ть", ["ir a pé (sempre, ou ida e volta)"], "Hábito: я хожу́ в парк (costumo ir ao parque). Uma ida só, agora, é идти́.",
      VERBO("хожу́", "хо́дишь", "хо́дит", "хо́дим", "хо́дите", "хо́дят", "ходи́л", "ходи́ла", "ходи́ло", "ходи́ли")),
    E("е́хать", ["ir de veículo (agora, numa direção)"], "De carro, ônibus ou trem. O hábito é е́здить. A pé é идти́.",
      VERBO("е́ду", "е́дешь", "е́дет", "е́дем", "е́дете", "е́дут", "е́хал", "е́хала", "е́хало", "е́хали")),
    E("е́здить", ["ir de veículo (sempre, ou ida e volta)"], "Hábito ou ida e volta. Uma ida só, agora, é е́хать.",
      VERBO("е́зжу", "е́здишь", "е́здит", "е́здим", "е́здите", "е́здят", "е́здил", "е́здила", "е́здило", "е́здили")),
    E("игра́ть", ["jogar", "tocar (instrumento)", "brincar"], "Jogo ou esporte: игра́ть в + acusativo (в футбо́л). Instrumento: игра́ть на + prepositivo (на гита́ре). Para o passado troque -ть por -л: игра́л.",
      VERBO("игра́ю", "игра́ешь", "игра́ет", "игра́ем", "игра́ете", "игра́ют", "игра́л", "игра́ла", "игра́ло", "игра́ли")),
    E("жить", ["viver, morar"], "O presente ganha um в: живу́, живёшь. No feminino do passado a força vai para o fim: жила́.",
      VERBO("живу́", "живёшь", "живёт", "живём", "живёте", "живу́т", "жил", "жила́", "жи́ло", "жи́ли")),
    E("хоте́ть", ["querer"], "Irregular: o singular usa хоч- e o plural хот-.",
      VERBO("хочу́", "хо́чешь", "хо́чет", "хоти́м", "хоти́те", "хотя́т", "хоте́л", "хоте́ла", "хоте́ло", "хоте́ли")),
    E("мочь", ["poder, conseguir"], "Depois vem o infinitivo: я могу́ прийти́. Há troca de г e ж: могу́, мо́жешь.",
      VERBO("могу́", "мо́жешь", "мо́жет", "мо́жем", "мо́жете", "мо́гут", "мог", "могла́", "могло́", "могли́")),
    E("пить", ["beber"], "O presente é curto e com ь: пью, пьёшь.",
      VERBO("пью", "пьёшь", "пьёт", "пьём", "пьёте", "пьют", "пил", "пила́", "пи́ло", "пи́ли")),
    E("спать", ["dormir"], "Na primeira pessoa entra um л: я сплю.",
      VERBO("сплю", "спишь", "спит", "спим", "спи́те", "спят", "спал", "спала́", "спа́ло", "спа́ли")),
    E("ви́деть", ["ver"], "Na primeira pessoa o д vira ж: я ви́жу.",
      VERBO("ви́жу", "ви́дишь", "ви́дит", "ви́дим", "ви́дите", "ви́дят", "ви́дел", "ви́дела", "ви́дело", "ви́дели")),
    E("писа́ть", ["escrever"], "O с vira ш no presente: пишу́. Cuidado com a força: пи́сать, com a força no começo, é \"fazer xixi\".",
      VERBO("пишу́", "пи́шешь", "пи́шет", "пи́шем", "пи́шете", "пи́шут", "писа́л", "писа́ла", "писа́ло", "писа́ли")),
    E("о́чень", ["muito (intensidade)"], "о́чень vai com adjetivo, advérbio e verbo de sentimento (о́чень хорошо́). Para quantidade é мно́го."),
    E("мно́го", ["muito, muitos (quantidade)"], "Pede o genitivo: мно́го воды́, мно́го друзе́й. Para intensidade é о́чень. Aqui o г soa como g mesmo."),
    E("дом", ["casa, prédio"], "Três parecidas: до́ма (em casa), домо́й (para casa) e дома́ (casas, ou prédios).", "дома́=pl"),
    E("до́ма", ["em casa"], "Parado em casa é до́ма. Indo para casa é домо́й. дома́, com a força no fim, é \"casas\" ou \"prédios\"."),
    E("домо́й", ["para casa"], "Indica direção: иду́ домо́й. Parado em casa é до́ма."),
    E("где", ["onde (parado)"], "Para direção é куда́ (para onde) e para origem é отку́да (de onde)."),
    E("куда́", ["para onde"], "Pergunta a direção; a resposta usa в ou на com acusativo. Para lugar parado é где."),
    E("что", ["o que", "que"], "Lê-se shto."),
    E("пожа́луйста", ["por favor", "de nada"], "Serve para pedir e para responder a спаси́бо. Na fala encurta: pa-JÁ-lsta."),
    E("здра́вствуйте", ["olá (formal)"], "O primeiro в não se pronuncia."),
    E("в", ["em, dentro de", "para (direção)"], "Lugar parado pede o prepositivo (в Брази́лии). Movimento para lá pede o acusativo (в Брази́лию)."),
    E("на", ["em, sobre", "para (direção)"], "Lugar parado pede o prepositivo (на рабо́те). Movimento para lá pede o acusativo (на рабо́ту)."),
    E("с", ["com", "de, desde"], "Com o instrumental é \"com\" (с дру́гом). Com o genitivo é \"de cima de\" ou \"desde\" (с утра́)."),
    E("о", ["sobre, a respeito de"], "Pede o prepositivo: о бра́те. Antes de vogal vira об."),
    E("Брази́лия", ["Brasil"], "Nomes em -ия fazem o prepositivo em -ии: в Брази́лии.", "Брази́лии=gdpre;Брази́лию=acc"),
  ];

  const CODIGOS = {
    "1s":"first-person singular present", "2s":"second-person singular present", "3s":"third-person singular present",
    "1p":"first-person plural present", "2p":"second-person plural present", "3p":"third-person plural present",
    fut1s:"first-person singular future", fut2s:"second-person singular future", fut3s:"third-person singular future",
    fut1p:"first-person plural future", fut2p:"second-person plural future", fut3p:"third-person plural future",
    pm:"masculine singular past", pf:"feminine singular past", pn:"neuter singular past", pp:"plural past",
    gacc:"genitive/accusative", dpre:"dative/prepositional", dat:"dative", ins:"instrumental", acc:"accusative",
    gs:"genitive singular", pl:"nominative plural", gaccpl:"genitive/accusative plural", gdpre:"genitive/dative/prepositional",
  };

  function procurar(texto) {
    const k = g.LupaRu.chave(texto);
    const achados = [];
    for (const e of ENTRADAS) {
      if (g.LupaRu.chave(e.palavra) === k) achados.push({ entrada: e, forma: null, tonica: e.palavra });
      for (const par of e.formas ? e.formas.split(";") : []) {
        const [f, c] = par.split("=");
        if (g.LupaRu.chave(f) === k) achados.push({ entrada: e, forma: CODIGOS[c], tonica: f });
      }
    }
    return achados;
  }

  g.LupaDic = { procurar, ENTRADAS, CODIGOS };
})(globalThis);
