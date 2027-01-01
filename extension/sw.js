// Só este arquivo fala com a internet, e só quando a extensão pede uma tradução.
const cache = new Map();

async function buscar(url, opcoes) {
  if (cache.has(url)) return cache.get(url);
  const controle = new AbortController();
  const relogio = setTimeout(() => controle.abort(), 12000);
  try {
    const r = await fetch(url, { ...opcoes, signal: controle.signal, credentials: "omit", referrerPolicy: "no-referrer" });
    const tipo = r.headers.get("content-type") || "";
    if (!r.ok || !tipo.includes("json")) throw new Error(r.status === 429 || !tipo.includes("json") ? "bloqueio" : "http " + r.status);
    const dados = await r.json();
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    cache.set(url, dados);
    return dados;
  } finally {
    clearTimeout(relogio);
  }
}

// Voz da internet (Google Tradutor), para computador sem voz instalada. Devolve os MP3 em base64.
async function voz(texto, lingua) {
  const pedacos = [];
  let atual = "";
  for (const p of String(texto).slice(0, 600).split(/\s+/)) {
    if (atual && (atual + " " + p).length > 180) { pedacos.push(atual); atual = p; }
    else atual = atual ? atual + " " + p : p;
  }
  if (atual) pedacos.push(atual.slice(0, 200));
  const saida = [];
  for (const q of pedacos) {
    const r = await fetch("https://translate.googleapis.com/translate_tts?" + new URLSearchParams({ ie: "UTF-8", client: "tw-ob", tl: lingua, q }), { credentials: "omit", referrerPolicy: "no-referrer", signal: AbortSignal.timeout(12000) });
    if (!r.ok || !(r.headers.get("content-type") || "").startsWith("audio")) throw new Error("sem áudio " + r.status);
    const b = new Uint8Array(await r.arrayBuffer());
    let bin = "";
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
    saida.push(btoa(bin));
  }
  return saida;
}

async function atender(msg) {
  if (msg.tipo === "voz" && ["ru", "en", "es"].includes(msg.lingua)) return voz(msg.texto, msg.lingua);
  if (msg.tipo === "traduzir") {
    const p = new URLSearchParams({ client: "gtx", sl: msg.de, tl: msg.para, hl: "pt-BR", q: String(msg.texto).slice(0, 3000) });
    return buscar("https://translate.googleapis.com/translate_a/single?dt=t&dt=bd&" + p);
  }
  if (msg.tipo === "dicionario") {
    const p = new URLSearchParams({ action: "parse", page: msg.palavra, prop: "text", format: "json", formatversion: "2", redirects: "1", origin: "*" });
    return buscar("https://en.wiktionary.org/w/api.php?" + p);
  }
  if (msg.tipo === "urban") {
    return buscar("https://api.urbandictionary.com/v0/define?" + new URLSearchParams({ term: String(msg.termo).slice(0, 80) }));
  }
  throw new Error("pedido desconhecido");
}

chrome.runtime.onMessage.addListener((msg, quem, responder) => {
  if (quem.id !== chrome.runtime.id) return false;
  atender(msg).then(
    (dados) => responder({ ok: true, dados }),
    (e) => responder({ ok: false, erro: String(e && e.message || e) })
  );
  return true;
});

// Botão direito: serve também onde o cartão não abre, como em PDF.
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => chrome.contextMenus.create({ id: "lupa", title: "Traduzir com a Lupa", contexts: ["selection"] }));
});
chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId !== "lupa" || !info.selectionText) return;
  const url = chrome.runtime.getURL("popup.html") + "?q=" + encodeURIComponent(info.selectionText.slice(0, 1500));
  chrome.windows.create({ url, type: "popup", width: 420, height: 640 });
});

// Extensão carregada de uma pasta: quando os arquivos da pasta ficam mais novos (update.bat / update.sh), recarrega sozinha.
async function olharVersaoNova() {
  try {
    const r = await fetch(chrome.runtime.getURL("manifest.json"), { cache: "no-store" });
    const nova = (await r.json()).version;
    const { recarregouPara } = await chrome.storage.local.get("recarregouPara");
    if (!nova || nova === chrome.runtime.getManifest().version) {
      if (recarregouPara) await chrome.storage.local.remove("recarregouPara");
      return;
    }
    if (recarregouPara === nova) return; // já tentou uma vez: não fica em volta
    await chrome.storage.local.set({ recarregouPara: nova });
    chrome.runtime.reload();
  } catch (e) {} // arquivo pela metade: tenta de novo no próximo minuto
}
chrome.alarms.get("versao").then((a) => { if (!a) chrome.alarms.create("versao", { periodInMinutes: 1 }); });
chrome.alarms.onAlarm.addListener((a) => { if (a.name === "versao") olharVersaoNova(); });
chrome.runtime.onStartup.addListener(olharVersaoNova);
