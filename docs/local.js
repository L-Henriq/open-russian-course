/* Used only when the page is hosted on its own (GitHub Pages, a local server, any static host).
   Inside Claude the page already has window.claude and this file does nothing.
   It adds two things: "bring your own AI" and a backup of your progress.
   No key ships with this project. A key you type stays in your browser and is sent only to the provider you pick. */
"use strict";
(() => {
  if (window.claude && window.claude.use) return;

  const STORE = "rn-ai";
  const readCfg = () => { try { return JSON.parse(sessionStorage.getItem(STORE) || localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
  const writeCfg = (cfg, remember) => {
    sessionStorage.removeItem(STORE); localStorage.removeItem(STORE);
    if (cfg.provider) (remember ? localStorage : sessionStorage).setItem(STORE, JSON.stringify(cfg));
  };

  const TEXT = {
    en: { open: "AI & backup", title: "AI and backup", intro: "Lessons, cards, quizzes and audio work without any AI. Explanations, free conversation, writing correction, new activities and EN/ES translation of the screen need one.",
      mode: "Which AI", off: "None", manual: "No key: I copy the prompt into my own chat and paste the answer back", custom: "Other, OpenAI-compatible (Ollama, LM Studio, OpenRouter…)",
      base: "Base URL", key: "API key", keyWarn: "Your key is stored in this browser only. Any page on the same web address (for GitHub Pages, all pages of that account) could read it. Use a key with a low spending limit, and do not type it on a shared computer. API use is billed by the provider.",
      remember: "Remember the key on this device", load: "Load models", model: "Model", save: "Save and reload", close: "Close",
      loaded: "models found", needKey: "Type the key first.", needModel: "Load the models and pick one.",
      backup: "Backup", backupHelp: "Your progress and saved words live in this browser. Download a file to keep them or move them to another device.", down: "Download backup", up: "Restore backup", badFile: "That file is not a backup from this app.",
      step1: "1. Copy this prompt and paste it into your AI (Claude, ChatGPT, Gemini…).", copy: "Copy prompt", copied: "Copied ✓", step2: "2. Paste the whole answer here.", use: "Use the answer", cancel: "Cancel", badAnswer: "I could not read that answer. It has to include the {…} block.",
      badKey: "The provider rejected the key. Check it in AI & backup.", busy: "The provider is limiting requests, or the quota ran out.", failed: "The AI did not answer: ", needApi: "Translating the screen needs an API key (AI & backup)." },
    pt: { open: "IA e cópia", title: "IA e cópia de segurança", intro: "Lições, cartões, testes e áudio funcionam sem IA. Explicações, conversa livre, correção de escrita, atividades novas e a tradução da tela para EN/ES precisam de uma.",
      mode: "Qual IA", off: "Nenhuma", manual: "Sem chave: eu copio o pedido para o meu chat e colo a resposta", custom: "Outra, compatível com OpenAI (Ollama, LM Studio, OpenRouter…)",
      base: "Endereço da API", key: "Chave da API", keyWarn: "A chave fica guardada só neste navegador. Qualquer página do mesmo endereço (no GitHub Pages, todas as páginas daquela conta) consegue lê-la. Use uma chave com limite de gasto baixo e não digite em computador compartilhado. O uso da API é cobrado pelo provedor.",
      remember: "Lembrar a chave neste aparelho", load: "Carregar modelos", model: "Modelo", save: "Salvar e recarregar", close: "Fechar",
      loaded: "modelos encontrados", needKey: "Digite a chave primeiro.", needModel: "Carregue os modelos e escolha um.",
      backup: "Cópia de segurança", backupHelp: "Seu progresso e as palavras salvas ficam neste navegador. Baixe um arquivo para guardar ou levar para outro aparelho.", down: "Baixar cópia", up: "Restaurar cópia", badFile: "Esse arquivo não é uma cópia deste app.",
      step1: "1. Copie este pedido e cole na sua IA (Claude, ChatGPT, Gemini…).", copy: "Copiar pedido", copied: "Copiado ✓", step2: "2. Cole aqui a resposta inteira.", use: "Usar a resposta", cancel: "Cancelar", badAnswer: "Não consegui ler essa resposta. Ela precisa ter o bloco {…}.",
      badKey: "O provedor recusou a chave. Confira em IA e cópia.", busy: "O provedor está limitando os pedidos, ou o saldo acabou.", failed: "A IA não respondeu: ", needApi: "Traduzir a tela precisa de uma chave de API (IA e cópia)." },
    es: { open: "IA y copia", title: "IA y copia de seguridad", intro: "Lecciones, tarjetas, pruebas y audio funcionan sin IA. Explicaciones, conversación libre, corrección, actividades nuevas y la traducción de la pantalla necesitan una.",
      mode: "Qué IA", off: "Ninguna", manual: "Sin clave: copio el pedido en mi chat y pego la respuesta", custom: "Otra, compatible con OpenAI (Ollama, LM Studio, OpenRouter…)",
      base: "Dirección de la API", key: "Clave de API", keyWarn: "La clave se guarda solo en este navegador. Cualquier página de la misma dirección (en GitHub Pages, todas las de esa cuenta) puede leerla. Usa una clave con un límite de gasto bajo y no la escribas en un equipo compartido. El proveedor cobra el uso.",
      remember: "Recordar la clave en este equipo", load: "Cargar modelos", model: "Modelo", save: "Guardar y recargar", close: "Cerrar",
      loaded: "modelos encontrados", needKey: "Escribe la clave primero.", needModel: "Carga los modelos y elige uno.",
      backup: "Copia de seguridad", backupHelp: "Tu progreso y las palabras guardadas quedan en este navegador. Descarga un archivo para guardarlos o llevarlos a otro equipo.", down: "Descargar copia", up: "Restaurar copia", badFile: "Ese archivo no es una copia de esta app.",
      step1: "1. Copia este pedido y pégalo en tu IA (Claude, ChatGPT, Gemini…).", copy: "Copiar pedido", copied: "Copiado ✓", step2: "2. Pega aquí la respuesta entera.", use: "Usar la respuesta", cancel: "Cancelar", badAnswer: "No pude leer esa respuesta. Tiene que incluir el bloque {…}.",
      badKey: "El proveedor rechazó la clave. Revísala en IA y copia.", busy: "El proveedor está limitando los pedidos, o se acabó el saldo.", failed: "La IA no respondió: ", needApi: "Traducir la pantalla necesita una clave de API (IA y copia)." },
  };
  const lang = () => { try { const v = localStorage.getItem("caderno-idioma"); if (TEXT[v]) return v; } catch (e) {} return "pt"; };
  /* The settings follow the page language; a first visit with an English or Spanish browser gets that language here. */
  const L = () => { try { if (!localStorage.getItem("caderno-idioma")) { const n = (navigator.language || "").slice(0, 2); if (n === "en" || n === "es") return TEXT[n]; if (n !== "pt") return TEXT.en; } } catch (e) {} return TEXT[lang()]; };

  /* ---------- providers ---------- */
  async function http(url, headers, body) {
    const r = await fetch(url, body ? { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) } : { headers });
    let data = null;
    try { data = await r.json(); } catch (e) {}
    if (!r.ok) { const err = new Error((data && data.error && data.error.message) || "HTTP " + r.status); err.status = r.status; throw err; }
    return data;
  }
  const openaiLike = {
    headers: c => (c.key ? { authorization: "Bearer " + c.key } : {}),
    async models(c) { return (await http(c.base + "/models", this.headers(c))).data.map(m => m.id).sort(); },
    async ask(c, prompt) {
      const d = await http(c.base + "/chat/completions", this.headers(c), { model: c.model, messages: [{ role: "user", content: prompt }] });
      return d.choices[0].message.content;
    },
  };
  const PROVIDERS = {
    anthropic: {
      name: "Anthropic (Claude)", base: "https://api.anthropic.com/v1",
      headers: c => ({ "x-api-key": c.key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" }),
      async models(c) { return (await http(c.base + "/models?limit=100", this.headers(c))).data.map(m => m.id); },
      async ask(c, prompt) {
        const d = await http(c.base + "/messages", this.headers(c), { model: c.model, max_tokens: 16000, messages: [{ role: "user", content: prompt }] });
        if (d.stop_reason === "refusal") throw new Error("the model declined this request");
        return d.content.filter(b => b.type === "text").map(b => b.text).join("");
      },
    },
    openai: { name: "OpenAI (ChatGPT)", base: "https://api.openai.com/v1", ...openaiLike,
      async models(c) { return (await openaiLike.models.call(this, c)).filter(id => /^(gpt|o\d|chatgpt)/.test(id) && !/embed|audio|tts|whisper|image|realtime|transcribe|moderation|search/.test(id)); } },
    gemini: {
      name: "Google (Gemini)", base: "https://generativelanguage.googleapis.com/v1beta",
      headers: c => ({ "x-goog-api-key": c.key }),
      async models(c) { return (await http(c.base + "/models?pageSize=200", this.headers(c))).models.filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace(/^models\//, "")); },
      async ask(c, prompt) {
        const d = await http(c.base + "/models/" + encodeURIComponent(c.model) + ":generateContent", this.headers(c), { contents: [{ role: "user", parts: [{ text: prompt }] }] });
        return d.candidates[0].content.parts.filter(p => !p.thought).map(p => p.text || "").join("");
      },
    },
    custom: { ...openaiLike },
  };
  /* The fixed providers always use their own address, whatever is stored. */
  const full = c => ({ ...c, base: c.provider === "custom" ? String(c.base || "").replace(/\/+$/, "") : (PROVIDERS[c.provider] || {}).base });

  function parseJson(text) {
    const s = String(text || "").replace(/```(?:json)?/gi, "");
    const a = s.indexOf("{"), b = s.lastIndexOf("}");
    if (a < 0 || b < a) throw new Error("no JSON in the answer");
    return JSON.parse(s.slice(a, b + 1));
  }

  /* ---------- small UI ---------- */
  function el(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v !== false && v != null) { if (k.startsWith("on")) n.addEventListener(k.slice(2), v); else n.setAttribute(k, v === true ? "" : v); }
    for (const k of kids.flat()) if (k !== false && k != null) n.append(k);
    return n;
  }
  const dialog = (...kids) => {
    const d = el("dialog", { class: "rn", "data-notr": true, translate: "no" }, ...kids);
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
    return d;
  };
  let toastTimer = 0;
  function toast(text) {
    let t = document.querySelector(".rn-toast");
    if (!t) { t = el("div", { class: "rn-toast", role: "status", "data-notr": true, translate: "no" }); document.body.append(t); }
    t.textContent = text;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.remove(), 7000);
  }

  /* ---------- no-key mode: copy the prompt, paste the answer ---------- */
  let queue = Promise.resolve();
  function askByHand(prompt) {
    const run = () => new Promise((resolve, reject) => {
      const T = L();
      const out = el("textarea", { readonly: true, rows: 6 }); out.value = prompt;
      const back = el("textarea", { rows: 6, "aria-label": T.step2 });
      const note = el("p", { class: "rn-warn", role: "status" });
      let done = false;
      const d = dialog(
        el("p", null, T.step1), out,
        el("button", { type: "button", class: "bt", onclick: e => navigator.clipboard.writeText(prompt).then(() => { e.target.textContent = T.copied; }, () => { out.select(); }) }, T.copy),
        el("p", null, T.step2), back, note,
        el("div", { class: "rn-row" },
          el("button", { type: "button", class: "bt cheio", onclick: () => {
            try { const j = parseJson(back.value); done = true; d.close(); resolve(j); } catch (e) { note.textContent = T.badAnswer; }
          } }, T.use),
          el("button", { type: "button", class: "bt", onclick: () => d.close() }, T.cancel)));
      d.addEventListener("close", () => { if (!done) reject(Object.assign(new Error("cancelled"), { code: "cancelled" })); });
    });
    return (queue = queue.catch(() => {}).then(run));
  }

  /* ---------- the object the page calls: ai.json(prompt) ---------- */
  const cfg = readCfg();
  let ai = null;
  if (cfg.provider === "manual") ai = { manual: true, json: askByHand };
  else if (PROVIDERS[cfg.provider] && cfg.model) ai = {
    manual: false,
    async json(prompt) {
      const c = full(cfg);
      try { return parseJson(await PROVIDERS[c.provider].ask(c, prompt)); }
      catch (e) {
        const limit = e.status === 429 || e.status === 529;
        toast(e.status === 401 || e.status === 403 ? L().badKey : limit ? L().busy : L().failed + e.message);
        throw Object.assign(new Error(e.message), { code: limit ? "rate_limited" : "ai_error" });
      }
    },
  };
  window.claude = { local: true, use: async name => (name === "sample" ? ai : null) };

  /* ---------- backup ---------- */
  const OTHER = ["caderno-conversa", "caderno-aventura", "caderno-aventura-nivel", "caderno-idioma", "caderno-nomes"];
  const parse = s => { try { return JSON.parse(s); } catch (e) { return null; } };
  const obj = x => x && typeof x === "object" && !Array.isArray(x);
  function download() {
    const data = { app: "open-russian-course", version: 1, progress: parse(localStorage.getItem("caderno-russo-v1")) || {}, other: {} };
    for (const k of OTHER) { const v = localStorage.getItem(k); if (v !== null) data.other[k] = v; }
    const a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" })), download: "open-russian-course-backup.json" });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(file) {
    const data = parse(await file.text());
    if (!obj(data) || data.app !== "open-russian-course" || !obj(data.progress)) return toast(L().badFile);
    const mine = parse(localStorage.getItem("caderno-russo-v1")) || {};
    for (const [group, items] of Object.entries(data.progress)) {
      if (!obj(items) || group === "__proto__") continue;
      const into = (mine[group] = mine[group] || {});
      for (const [k, v] of Object.entries(items)) if (obj(v) && k !== "__proto__" && (!into[k] || (into[k].t || 0) < (v.t || 0))) into[k] = v;
    }
    localStorage.setItem("caderno-russo-v1", JSON.stringify(mine));
    for (const k of OTHER) if (obj(data.other) && typeof data.other[k] === "string") localStorage.setItem(k, data.other[k]);
    location.reload();
  }

  /* ---------- settings ---------- */
  function settings() {
    const T = L(), now = readCfg();
    const select = el("select", null, [["", T.off], ["manual", T.manual], ["anthropic", PROVIDERS.anthropic.name], ["openai", PROVIDERS.openai.name], ["gemini", PROVIDERS.gemini.name], ["custom", T.custom]]
      .map(([v, n]) => el("option", { value: v, selected: v === (now.provider || "") }, n)));
    const base = el("input", { type: "url", value: now.base || "", placeholder: "http://localhost:11434/v1" });
    const key = el("input", { type: "password", value: now.key || "", autocomplete: "off" });
    const remember = el("input", { type: "checkbox", checked: !!localStorage.getItem(STORE) });
    const list = el("datalist", { id: "rn-models" });
    const model = el("input", { type: "text", list: "rn-models", value: now.model || "" });
    const note = el("p", { class: "rn-warn", role: "status" });
    const baseRow = el("label", null, T.base, base);
    const apiRows = el("div", null, baseRow, el("label", null, T.key, key), el("p", { class: "rn-warn" }, T.keyWarn),
      el("label", { class: "rn-check" }, remember, T.remember),
      el("button", { type: "button", class: "bt", onclick: load }, T.load),
      el("label", null, T.model, model), list);
    const current = () => full({ provider: select.value, key: key.value.trim(), base: base.value.trim(), model: model.value.trim() });
    async function load() {
      const c = current();
      if (!c.key && c.provider !== "custom") return void (note.textContent = T.needKey);
      note.textContent = "…";
      try {
        const ids = await PROVIDERS[c.provider].models(c);
        list.replaceChildren(...ids.map(id => el("option", { value: id })));
        if (!ids.includes(model.value)) model.value = ids.find(id => /sonnet|flash|mini/i.test(id)) || ids[0] || "";
        note.textContent = ids.length + " " + T.loaded;
      } catch (e) { note.textContent = T.failed + e.message; }
    }
    const show = () => {
      apiRows.hidden = !PROVIDERS[select.value];
      baseRow.hidden = select.value !== "custom";
    };
    select.addEventListener("change", () => { key.value = ""; model.value = ""; list.replaceChildren(); note.textContent = ""; show(); });
    show();
    const file = el("input", { type: "file", accept: "application/json,.json", hidden: true, onchange: e => e.target.files[0] && restore(e.target.files[0]) });
    const d = dialog(
      el("h2", null, T.title), el("p", null, T.intro),
      el("label", null, T.mode, select), apiRows, note,
      el("div", { class: "rn-row" },
        el("button", { type: "button", class: "bt cheio", onclick: () => {
          const c = current();
          if (PROVIDERS[c.provider] && !c.model) return void (note.textContent = T.needModel);
          writeCfg(PROVIDERS[c.provider] ? { provider: c.provider, key: c.key, model: c.model, base: c.provider === "custom" ? c.base : "" } : c.provider ? { provider: c.provider } : {}, remember.checked || c.provider === "manual");
          location.reload();
        } }, T.save),
        el("button", { type: "button", class: "bt", onclick: () => d.close() }, T.close)),
      el("h2", null, T.backup), el("p", null, T.backupHelp),
      el("div", { class: "rn-row" }, el("button", { type: "button", class: "bt", onclick: download }, T.down), el("button", { type: "button", class: "bt", onclick: () => file.click() }, T.up), file));
  }

  document.head.append(el("style", null, `
    dialog.rn{width:min(560px,calc(100vw - 24px));max-height:88vh;overflow:auto;border:1px solid var(--pauta);border-radius:16px;background:var(--folha);color:var(--tinta);padding:20px 22px;box-shadow:0 20px 60px rgba(0,0,0,.35)}
    dialog.rn::backdrop{background:rgba(10,16,34,.55)}
    dialog.rn h2{font-size:20px;margin:6px 0}
    dialog.rn label{display:block;margin:10px 0;font-weight:600}
    dialog.rn input:not([type=checkbox]),dialog.rn select,dialog.rn textarea{display:block;width:100%;margin-top:4px;font:15px/1.5 var(--corpo);padding:9px 12px;border-radius:10px;border:1px solid var(--pauta);background:var(--papel);color:var(--tinta)}
    dialog.rn .rn-check{display:flex;gap:8px;align-items:center;font-weight:400}
    .rn-row{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0}
    .rn-warn{font-size:13px;color:var(--tinta2)}
    .rn-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:16px;z-index:30;max-width:calc(100vw - 24px);background:var(--tinta);color:var(--folha);padding:10px 18px;border-radius:12px;font-size:14px}
  `));
  const button = el("button", { type: "button", class: "bt", id: "rn-open", "data-notr": true, translate: "no", onclick: settings }, "⚙ " + L().open);
  document.querySelector(".idiomas").after(button);
  document.querySelector(".idiomas").addEventListener("click", e => {
    const b = e.target.closest("[data-idioma]");
    if (!b) return;
    setTimeout(() => { button.textContent = "⚙ " + L().open; if (b.dataset.idioma !== "pt" && (!ai || ai.manual)) toast(L().needApi); }, 0);
  });
})();
