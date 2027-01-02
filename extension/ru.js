// Funções de texto e gramática. Nada aqui usa a internet.
(function (g) {
  const ACENTO = "\u0301";
  const VOGAIS = "аеёиоуыэюя";

  const temCirilico = (t) => /[\u0400-\u04FF]/.test(t);
  const semAcento = (t) => t.normalize("NFD").replace(/([\u0400-\u04FF](?:\u0308|\u0306)?)\u0301/g, "$1").normalize("NFC");
  const chave = (t) => semAcento(t).toLowerCase().replace(/ё/g, "е").trim();
  const limpar = (t) => semAcento(t).replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
  const palavras = (t) => semAcento(t).match(/\p{L}+(?:[-'’]\p{L}+)*/gu) || [];

  const TABELA = { а:"a", б:"b", в:"v", г:"g", д:"d", е:"e", ё:"yo", ж:"zh", з:"z", и:"i", й:"i", к:"k", л:"l", м:"m", н:"n", о:"o", п:"p", р:"r", с:"s", т:"t", у:"u", ф:"f", х:"kh", ц:"ts", ч:"ch", ш:"sh", щ:"shch", ъ:'"', ы:"y", ь:"'", э:"e", ю:"yu", я:"ya" };
  function transliterar(t) {
    return Array.from(semAcento(t)).map((c) => {
      const r = TABELA[c.toLowerCase()];
      if (r === undefined) return c;
      return c === c.toLowerCase() ? r : r.charAt(0).toUpperCase() + r.slice(1);
    }).join("");
  }

  // Divide a palavra em pedaços para pintar a vogal forte.
  function partesTonica(t) {
    const s = t.normalize("NFD").replace(/е\u0308/g, "ё").replace(/Е\u0308/g, "Ё").replace(/и\u0306/g, "й").replace(/И\u0306/g, "Й");
    const partes = [];
    let resto = "";
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const forte = (s[i + 1] === ACENTO && VOGAIS.includes(c.toLowerCase())) || c.toLowerCase() === "ё";
      if (forte) {
        if (resto) partes.push({ t: resto, forte: false });
        resto = "";
        const marcado = s[i + 1] === ACENTO;
        partes.push({ t: marcado ? c + ACENTO : c, forte: true });
        if (marcado) i++;
      } else resto += c;
    }
    if (resto) partes.push({ t: resto, forte: false });
    return partes;
  }

  // Dicas de leitura que saem direto das regras do russo.
  const SEM_V = ["много", "немного", "строго", "дорого", "недорого"];
  function dicasDeLeitura(comTonica) {
    const w = chave(comTonica);
    const dicas = [];
    if (/[ое]го$/.test(w) && w.length > 2 && !SEM_V.includes(w)) dicas.push("Na terminação -ого / -его, a letra г costuma soar como v.");
    const finais = { б:"п", в:"ф", г:"к", д:"т", ж:"ш", з:"с" };
    const ultima = w.replace(/ь$/, "").slice(-1);
    if (finais[ultima] && w.length > 1) dicas.push(`No fim da palavra, ${ultima} perde a voz e soa como ${finais[ultima]}.`);
    const partes = partesTonica(comTonica);
    const temForte = partes.some((p) => p.forte);
    if (temForte && partes.some((p) => !p.forte && /о/i.test(p.t))) dicas.push("O о que não é a sílaba forte soa quase como a.");
    return dicas;
  }

  const CASOS = {
    nominative: ["nominativo", "Nominativo: quem faz a ação. É a forma que aparece no dicionário."],
    genitive: ["genitivo", "Genitivo: a ideia de \"de\" (posse). Também vem depois de нет, у, из, без, для, до e после, e depois de números."],
    dative: ["dativo", "Dativo: para quem ou a quem. Também serve para idade, мне нра́вится e depois de к e по."],
    accusative: ["acusativo", "Acusativo: o objeto direto, quem ou o que recebe a ação. Com в e на, indica para onde se vai."],
    instrumental: ["instrumental", "Instrumental: com o quê ou com quem (com с), o instrumento, e a profissão em frases como рабо́тать учи́телем."],
    prepositional: ["prepositivo", "Prepositivo: só aparece depois de preposição. Lugar com в e на, assunto com о (sobre)."],
    locative: ["locativo", "Locativo: uma forma especial de lugar em poucas palavras, como в лесу́."],
    partitive: ["partitivo", "Partitivo: uma parte de algo, como ча́ю (um pouco de chá)."],
    vocative: ["vocativo", "Vocativo: forma de chamar alguém."],
  };
  const NOMES = {
    singular:"singular", plural:"plural", masculine:"masculino", feminine:"feminino", neuter:"neutro",
    animate:"animado", inanimate:"inanimado", "first-person":"1ª pessoa", "second-person":"2ª pessoa", "third-person":"3ª pessoa",
    present:"presente", past:"passado", future:"futuro", imperative:"imperativo", perfective:"perfectivo", imperfective:"imperfectivo",
    indicative:"", tense:"", form:"", of:"", the:"", and:"e", or:"ou", short:"forma curta", comparative:"comparativo", superlative:"superlativo",
    participle:"particípio", adverbial:"adverbial (gerúndio)", passive:"passivo", active:"ativo", diminutive:"diminutivo", augmentative:"aumentativo",
    alternative:"outra forma", spelling:"outra grafia", degree:"", gender:"", "all-gender":"", all:"", definite:"",
    ...Object.fromEntries(Object.entries(CASOS).map(([k, v]) => [k, v[0]])),
  };

  // Recebe a descrição em inglês ("genitive/accusative singular") e explica em português.
  function explicarForma(tags) {
    const limpas = tags.toLowerCase().replace(/[():;,]/g, " ").split(/\s+/).filter(Boolean);
    const soltas = limpas.flatMap((w) => w.split("/"));
    const titulo = limpas.map((w) => w.split("/").map((p) => (p in NOMES ? NOMES[p] : p)).filter(Boolean).join(" ou ")).filter(Boolean).join(" ");
    const porque = [];
    for (const k of Object.keys(CASOS)) if (soltas.includes(k)) porque.push(CASOS[k][1]);
    if (soltas.includes("past")) porque.push("No passado o verbo concorda com o gênero e o número, não com a pessoa: -л (ele), -ла (ela), -ло (neutro), -ли (plural).");
    if (soltas.includes("present")) porque.push("No presente a terminação muda com a pessoa: eu, você, ele, nós, vocês, eles.");
    if (soltas.includes("future") && soltas.includes("perfective")) porque.push("Verbo perfectivo conjugado como presente já significa futuro: a ação vai ser concluída.");
    if (soltas.includes("imperative")) porque.push("Imperativo: pedido ou ordem.");
    if (soltas.includes("short")) porque.push("Forma curta do adjetivo: usada depois do sujeito, como em он гото́в (ele está pronto).");
    return { titulo, porque };
  }

  // Lê a resposta do Google Tradutor.
  function lerTraducao(d) {
    const texto = (d && d[0] || []).map((s) => (s && typeof s[0] === "string" ? s[0] : "")).join("").trim();
    const opcoes = [];
    for (const bloco of (d && d[1]) || []) {
      if (!Array.isArray(bloco)) continue;
      opcoes.push({
        classe: String(bloco[0] || ""),
        termos: (bloco[2] || []).slice(0, 5).map((e) => ({ termo: String(e[0]), volta: (e[1] || []).slice(0, 3).map(String) })),
      });
    }
    return { texto, opcoes, idioma: (d && d[2]) || "", motor: (d && d[3]) || "" };
  }

  const CLASSES = { Noun:"substantivo", Verb:"verbo", Adjective:"adjetivo", Adverb:"advérbio", Pronoun:"pronome", Preposition:"preposição", Conjunction:"conjunção", Particle:"partícula", Interjection:"interjeição", Numeral:"numeral", Determiner:"determinante", Predicative:"predicativo", "Proper noun":"nome próprio", Participle:"particípio", Phrase:"expressão" };

  // Rótulos do Wiktionary que marcam gíria ou uso informal.
  const GIRIA = /^\([^)]*\b(slang|vulgar|colloquial|informal|internet|offensive|derogatory|idiomatic)\b[^)]*\)/i;
  const textoDe = (li) => {
    const copia = li.cloneNode(true);
    copia.querySelectorAll("ol, ul, dl, style, sup, .HQToggle, .maintenance-line").forEach((x) => x.remove());
    return copia.textContent.replace(/\s+/g, " ").trim();
  };

  // Lê a parte de uma língua numa página do Wiktionary (já transformada em documento).
  function lerWiktionary(doc, lingua = "Russian") {
    const blocos = [];
    let dentro = false, classe = "", tonica = "";
    for (const el of doc.querySelectorAll("h2, h3, h4, h5, strong.headword, ol")) {
      const nome = el.tagName;
      if (nome === "H2") { dentro = el.textContent.replace(/\[.*$/, "").trim() === lingua; classe = ""; continue; }
      if (!dentro) continue;
      if (/^H[345]$/.test(nome)) { const t = el.textContent.replace(/\[.*$/, "").trim(); if (CLASSES[t]) { classe = CLASSES[t]; tonica = ""; } continue; }
      if (nome === "STRONG") { if (el.getAttribute("lang") === "ru") tonica = el.textContent.trim(); continue; }
      if (!classe || el.parentElement.closest("ol")) continue;
      const bloco = { classe, tonica, sentidos: [], formas: [], girias: [] };
      for (const li of el.querySelectorAll("li")) {
        const s = textoDe(li);
        if (GIRIA.test(s) && !li.querySelector(":scope > .form-of-definition")) bloco.girias.push(s);
      }
      for (const li of el.children) {
        if (li.tagName !== "LI") continue;
        const eForma = li.querySelector(".form-of-definition");
        const alvo = li.querySelector(".form-of-definition-link");
        if (eForma && alvo) {
          const mencao = alvo.querySelector("[lang]") || alvo;
          const lema = mencao.textContent.trim();
          const sub = Array.from(li.querySelectorAll(":scope > ol > li, :scope > ul > li, :scope .form-of-definition ol > li")).map((x) => x.textContent.trim());
          let tags;
          if (sub.length) tags = sub;
          else {
            const antes = eForma.textContent.split(/\sof\s/)[0].replace(/\s*inflection\s*/i, "").trim();
            tags = antes ? [antes] : [];
          }
          for (const t of new Set(tags)) bloco.formas.push({ lema, tags: t, frase: sub.length ? t + " of " + lema : textoDe(li) });
          if (tags.length) continue;
        }
        const s = textoDe(li);
        if (s && !GIRIA.test(s)) bloco.sentidos.push(s);
      }
      if (bloco.sentidos.length || bloco.formas.length || bloco.girias.length) blocos.push(bloco);
    }
    return blocos;
  }

  // O que vai para a área "Palavras que já vi" do site (formato em russo/extensao/contrato-com-o-site.md).
  function paraSite(lista) {
    return JSON.stringify({ lupa: 1, palavras: lista.map((x) => ({
      termo: x.ru, lingua: x.lingua || (temCirilico(x.ru) ? "ru" : "en"),
      significado: x.pt || "", nota: x.nota || "", uso: x.uso || "", data: x.data || "",
    })) });
  }

  g.LupaRu = { temCirilico, semAcento, chave, limpar, palavras, transliterar, partesTonica, dicasDeLeitura, explicarForma, lerTraducao, lerWiktionary, paraSite };
})(globalThis);
