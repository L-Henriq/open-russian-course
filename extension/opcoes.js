const $ = (id) => document.getElementById(id);
const MOTORES = {
  gemini: { nome: "Gemini (Google AI)", nota: "Grátis. Entende gíria e segue suas correções. No plano grátis o Google usa os textos para melhorar os produtos dele.", link: "https://aistudio.google.com/apikey" },
  deepl: { nome: "DeepL", nota: "Muito bom em russo. Conta nova: 1 milhão de letras no total, depois é pago.", link: "https://www.deepl.com/pro-api" },
  azure: { nome: "Microsoft Translator", nota: "2 milhões de letras grátis por mês. O cadastro pede cartão de crédito.", link: "https://azure.microsoft.com/free/" },
};
const no = (nome, atributos = {}, ...filhos) => {
  const n = document.createElement(nome);
  for (const [k, v] of Object.entries(atributos)) { if (k === "onclick") n.addEventListener("click", v); else if (v !== undefined) n.setAttribute(k, v); }
  n.append(...filhos);
  return n;
};
const ler = async () => {
  const r = await chrome.storage.local.get(["chaves", "ordem", "azureRegiao", "motorNaEscrita", "motorErro"]);
  const ordem = (r.ordem || Object.keys(MOTORES)).filter((m) => MOTORES[m]);
  for (const m of Object.keys(MOTORES)) if (!ordem.includes(m)) ordem.push(m);
  return { ...r, chaves: r.chaves || {}, ordem };
};

async function desenhar() {
  const a = await ler();
  $("escrita").checked = a.motorNaEscrita !== false;
  $("erro").textContent = a.motorErro ? `Última falha: ${a.motorErro.motor} (${a.motorErro.erro}), em ${new Date(a.motorErro.q).toLocaleString("pt-BR")}.` : "";
  $("motores").replaceChildren(...a.ordem.map((m, i) => {
    const info = MOTORES[m], estado = no("div", { class: "estado" }, a.chaves[m] ? "Chave guardada." : "Sem chave.");
    const campo = no("input", { type: "password", autocomplete: "off", placeholder: a.chaves[m] ? "Cole outra chave para trocar" : "Cole a chave aqui", "aria-label": "Chave " + info.nome });
    const regiao = m === "azure" ? no("input", { type: "text", placeholder: "Região do recurso, ex.: brazilsouth", value: a.azureRegiao || "", "aria-label": "Região" }) : null;
    const salvar = async () => {
      const b = await ler(), chave = campo.value.trim();
      if (chave) b.chaves[m] = chave;
      await chrome.storage.local.set({ chaves: b.chaves, ...(regiao && { azureRegiao: regiao.value.trim() }) });
      campo.value = "";
      desenhar();
    };
    const testar = async () => {
      estado.textContent = "Testando…";
      const r = await chrome.runtime.sendMessage({ tipo: "testar", motor: m });
      estado.textContent = r && r.ok ? "Funcionou: " + r.dados : "Não funcionou: " + ((r && r.erro) || "sem resposta") + ". Confira a chave.";
    };
    const subir = async () => { const o = (await ler()).ordem; [o[i - 1], o[i]] = [o[i], o[i - 1]]; await chrome.storage.local.set({ ordem: o }); desenhar(); };
    const apagar = async () => { const b = await ler(); delete b.chaves[m]; await chrome.storage.local.set({ chaves: b.chaves }); desenhar(); };
    return no("div", { class: "cartao" },
      no("div", { class: "linha" }, no("h3", {}, `${i + 1}. ${info.nome}`), ...(i ? [no("button", { type: "button", title: "Subir na ordem", "aria-label": "Subir " + info.nome, onclick: subir }, "↑")] : [])),
      no("p", {}, info.nota + " ", no("a", { href: info.link, target: "_blank", rel: "noreferrer" }, "Criar chave")),
      no("div", { class: "linha" }, campo, ...(regiao ? [regiao] : []), no("button", { type: "button", class: "principal", onclick: salvar }, "Salvar"), no("button", { type: "button", onclick: testar }, "Testar"), ...(a.chaves[m] ? [no("button", { type: "button", onclick: apagar }, "Apagar chave")] : [])),
      estado);
  }));
  const mem = Object.values(await LupaMemoria.tudo()).sort((x, y) => y.q - x.q);
  $("total").textContent = mem.length ? `(${mem.length})` : "";
  $("memoria").replaceChildren(...mem.slice(0, 300).map((e) => no("li", {}, no("span", {}, e.o), no("span", { class: "ru", lang: "ru" }, e.ru),
    no("small", {}, e.como === "corrigida" ? "sua correção" : e.como === "auto" ? "salva sozinha" : "você guardou"),
    no("button", { type: "button", "aria-label": "Esquecer " + e.o, onclick: async () => { await LupaMemoria.esquecer(e.o); desenhar(); } }, "×"))));
}

$("escrita").addEventListener("change", () => chrome.storage.local.set({ motorNaEscrita: $("escrita").checked }));
$("baixar").addEventListener("click", async () => {
  const blob = new Blob([JSON.stringify(await LupaMemoria.tudo(), null, 1)], { type: "application/json" });
  const a = no("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lupa-memoria.json";
  a.click();
});
$("trazer").addEventListener("click", () => $("arquivo").click());
$("arquivo").addEventListener("change", async () => {
  try {
    const novo = JSON.parse(await $("arquivo").files[0].text());
    const atual = await LupaMemoria.tudo();
    let n = 0;
    for (const e of Object.values(novo)) {
      if (!e || typeof e.o !== "string" || typeof e.ru !== "string") continue;
      const k = LupaMemoria.chave(e.o);
      const como = ["corrigida", "auto"].includes(e.como) ? e.como : "lembrada", velha = atual[k];
      // A automática nunca passa por cima da que a pessoa marcou.
      if (!velha || (como !== "auto" && velha.como === "auto") || (velha.q < e.q && (como !== "auto" || velha.como === "auto"))) { atual[k] = { o: e.o, ru: e.ru, de: e.de || "", como, q: Number(e.q) || Date.now() }; n++; }
    }
    LupaMemoria.aparar(atual);
    await chrome.storage.local.set({ memoria: atual });
    $("memestado").textContent = n + " traduções trazidas.";
    desenhar();
  } catch { $("memestado").textContent = "Não consegui ler esse arquivo."; }
  $("arquivo").value = "";
});
desenhar();
