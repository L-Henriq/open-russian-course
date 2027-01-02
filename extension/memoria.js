// Memória de traduções. Toda tradução é salva sozinha ("auto"); a que a pessoa marca ou corrige ("lembrada",
// "corrigida") vale antes de qualquer tradutor. A automática só responde se os tradutores falharem,
// para um erro de máquina não ficar preso. Fica só neste navegador (dá para baixar em Ajustes).
(function (g) {
  const chave = (t) => String(t).toLowerCase().replace(/\s+/g, " ").trim().replace(/[.!…]+$/, "").trim();
  const MAXIMO = 8000, TAMANHO = 3000000; // o navegador dá uns 10 MB à extensão toda
  async function tudo() {
    try { return (await chrome.storage.local.get("memoria")).memoria || {}; } catch { return {}; }
  }
  // comAutomatica: também aceita as salvas sozinhas (quando os tradutores não respondem).
  async function achar(texto, comAutomatica) {
    const m = await tudo(), k = chave(texto);
    const e = k && Object.hasOwn(m, k) ? m[k] : null;
    return e && (comAutomatica || e.como !== "auto") ? e : null;
  }
  // Passou do limite: saem primeiro as automáticas mais antigas.
  function aparar(m) {
    const pesos = Object.keys(m).map((k) => ({ k, auto: m[k].como === "auto" ? 0 : 1, q: m[k].q || 0, n: JSON.stringify(m[k]).length + k.length })).sort((a, b) => a.auto - b.auto || a.q - b.q);
    let total = pesos.reduce((s, x) => s + x.n, 0), quantas = pesos.length;
    for (const x of pesos) {
      if (total <= TAMANHO && quantas <= MAXIMO) break;
      delete m[x.k]; total -= x.n; quantas--;
    }
  }
  let fila = Promise.resolve(); // uma gravação de cada vez
  const naFila = (f) => (fila = fila.then(f, f));
  // antes: texto incompleto que esta frase substitui (quem digita passa por "bom di" até "bom dia").
  function guardar(origem, ru, de, como = "lembrada", antes) {
    return naFila(async () => {
      const k = chave(origem);
      if (!k || !ru) return;
      const m = await tudo();
      if (como === "auto" && m[k] && m[k].como !== "auto") return; // a da pessoa manda
      const velha = antes ? chave(antes) : "";
      if (velha && velha !== k && k.startsWith(velha) && m[velha] && m[velha].como === "auto") delete m[velha];
      m[k] = { o: String(origem).trim().slice(0, 500), ru: String(ru).trim().slice(0, 800), de: de || "", como, q: Date.now() };
      aparar(m);
      await chrome.storage.local.set({ memoria: m });
    }).catch(() => {});
  }
  function esquecer(texto) {
    return naFila(async () => {
      const m = await tudo();
      delete m[chave(texto)];
      await chrome.storage.local.set({ memoria: m });
    });
  }
  g.LupaMemoria = { chave, tudo, achar, guardar, esquecer, aparar };
})(globalThis);
