// Textos da janelinha e da barra em português, inglês e espanhol. A chave é o texto em português.
(function (g) {
  const T = {
    "Palavra ou frase": ["Word or sentence", "Palabra o frase"],
    "Traduzir": ["Translate", "Traducir"],
    "Abrir sozinho ao selecionar texto em russo": ["Open automatically when I select Russian text", "Abrir solo al seleccionar texto en ruso"],
    "Ajudar a escrever: traduz o que você digita em português, inglês ou espanhol": ["Writing help: translates what you type in Portuguese, English or Spanish", "Ayuda para escribir: traduce lo que escribes en portugués, inglés o español"],
    "Palavras que já vi": ["Words I've seen", "Palabras que ya vi"],
    "Treinar": ["Practice", "Practicar"],
    "Baixar CSV": ["Download CSV", "Descargar CSV"],
    "Copiar para o site": ["Copy to the site", "Copiar para el sitio"],
    "Quando você pede uma tradução, o texto selecionado vai para o Google Tradutor e a palavra para o Wiktionary. Com “Ajudar a escrever” ligado, o que você digita em caixas de texto (menos senha e e-mail) também vai para o Google Tradutor. O Urban Dictionary só é consultado se você tocar no botão dele. As palavras guardadas ficam neste navegador; elas só vão para o seu Caderno de russo se você levar.": [
      "When you ask for a translation, the selected text goes to Google Translate and the word to Wiktionary. With writing help on, what you type in text boxes (except passwords and e-mail) also goes to Google Translate. Urban Dictionary is only queried if you press its button. Saved words stay in this browser; they only go to your Russian notebook if you take them there.",
      "Cuando pides una traducción, el texto seleccionado va al Traductor de Google y la palabra a Wiktionary. Con la ayuda para escribir activada, lo que escribes en cajas de texto (menos contraseñas y correo) también va al Traductor de Google. Urban Dictionary solo se consulta si tocas su botón. Las palabras guardadas quedan en este navegador; solo van a tu Cuaderno de ruso si las llevas."],
    "Mostrar tradução": ["Show translation", "Mostrar traducción"],
    "Tirar da lista": ["Remove from list", "Quitar de la lista"],
    "Nada salvo ainda. Selecione uma palavra numa página e clique em “Guardar nas palavras vistas”.": ["Nothing saved yet. Select a word on a page and click “Guardar nas palavras vistas”.", "Nada guardado aún. Selecciona una palabra en una página y haz clic en “Guardar nas palavras vistas”."],
    "Copiado. Cole em “Palavras que já vi”, no Caderno.": ["Copied. Paste it into “Palavras que já vi” in the notebook.", "Copiado. Pégalo en “Palavras que já vi”, en el Cuaderno."],
    "Não consegui copiar. Tente de novo.": ["I couldn't copy. Try again.", "No pude copiar. Inténtalo de nuevo."],
    "Copiar": ["Copy", "Copiar"],
    "Copiado ✓": ["Copied ✓", "Copiado ✓"],
    "Não copiou": ["Not copied", "No se copió"],
    "Salvar": ["Save", "Guardar"],
    "Salvo ✓": ["Saved ✓", "Guardado ✓"],
    "F5 na página": ["Reload (F5)", "Recarga (F5)"],
    "Por quê?": ["Why?", "¿Por qué?"],
    "Trocar a língua (russo, inglês, espanhol)": ["Change language (Russian, English, Spanish)", "Cambiar idioma (ruso, inglés, español)"],
    "Copiar a tradução": ["Copy the translation", "Copiar la traducción"],
    "Salvar no Caderno": ["Save to the notebook", "Guardar en el Cuaderno"],
    "Explicar as palavras e o sentido": ["Explain the words and meaning", "Explicar las palabras y el sentido"],
    "Traduzindo…": ["Translating…", "Traduciendo…"],
    "Lupa: recarregue a página (F5).": ["Lupa: reload the page (F5).", "Lupa: recarga la página (F5)."],
    "Lupa: o Google não respondeu. Continue digitando para tentar de novo.": ["Lupa: Google didn't answer. Keep typing to try again.", "Lupa: Google no respondió. Sigue escribiendo para intentar de nuevo."],
  };
  const nav = (typeof navigator !== "undefined" && navigator.language || "pt").slice(0, 2);
  const ui = { lingua: ["en", "es"].includes(nav) ? nav : "pt" };
  ui.t = (s) => (ui.lingua !== "pt" && T[s] && T[s][ui.lingua === "en" ? 0 : 1]) || s;
  ui.usar = (l) => { if (["pt", "en", "es"].includes(l)) ui.lingua = l; };
  ui.pronto = g.chrome && chrome.storage ? chrome.storage.local.get("ui").then((r) => ui.usar(r.ui)) : Promise.resolve();
  g.chrome && chrome.storage && chrome.storage.onChanged && chrome.storage.onChanged.addListener((m) => { if (m.ui) { ui.usar(m.ui.newValue); ui.mudou && ui.mudou(); } });
  g.LupaUI = ui;
})(globalThis);
