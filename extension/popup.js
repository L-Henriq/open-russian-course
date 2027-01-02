const $ = (id) => document.getElementById(id);
$("ajustes").addEventListener("click", () => chrome.runtime.openOptionsPage());
const folha = new CSSStyleSheet();
folha.replaceSync(LupaCartao.CSS);
// O estilo do cartão entra primeiro, para o popup.css poder ajustar a largura.
document.adoptedStyleSheets = [folha];

let cartao = null;
let treinando = false;

$("busca").addEventListener("submit", (e) => {
  e.preventDefault();
  const t = $("texto").value.trim();
  if (!t) return;
  if (!cartao) cartao = LupaCartao.criar($("resultado"), { salvou: listar });
  cartao.consultar(t);
});

chrome.storage.local.get("auto").then((r) => { $("auto").checked = r.auto !== false; });
$("auto").addEventListener("change", () => chrome.storage.local.set({ auto: $("auto").checked }));

chrome.storage.local.get("escrever").then((r) => { $("escrever").checked = r.escrever === true; });
$("escrever").addEventListener("change", () => chrome.storage.local.set({ escrever: $("escrever").checked }));

async function lerCaderno() {
  const { caderno = [] } = await chrome.storage.local.get("caderno");
  return caderno;
}

function no(nome, classe, texto) {
  const n = document.createElement(nome);
  if (classe) n.className = classe;
  if (texto !== undefined) n.textContent = texto;
  return n;
}

const t = (s) => LupaUI.t(s);

// Troca os textos da janela para a língua escolhida (o original em português fica guardado).
function traduzirTela() {
  for (const n of document.querySelectorAll("[data-t]")) {
    n.dataset.t = n.dataset.t || n.textContent.trim();
    n.textContent = t(n.dataset.t);
  }
  $("texto").placeholder = t("Palavra ou frase");
  $("texto").setAttribute("aria-label", t("Palavra ou frase"));
  $("copiado").textContent = "";
  document.documentElement.lang = LupaUI.lingua;
  for (const b of $("linguas").children) b.setAttribute("aria-pressed", String(b.dataset.ui === LupaUI.lingua));
}
for (const b of $("linguas").children) b.addEventListener("click", () => chrome.storage.local.set({ ui: b.dataset.ui }));
LupaUI.mudou = () => { traduzirTela(); listar(); };

async function listar() {
  const caderno = await lerCaderno();
  $("total").textContent = caderno.length ? "(" + caderno.length + ")" : "";
  const itens = caderno.slice();
  if (treinando) itens.sort(() => Math.random() - 0.5);
  $("lista").replaceChildren(...itens.map((item) => {
    const li = no("li");
    const pt = treinando ? no("button", "pt escondida", t("Mostrar tradução")) : no("span", "pt", item.pt);
    if (treinando) pt.addEventListener("click", () => { pt.textContent = item.pt; });
    const tirar = no("button", "", "×");
    tirar.title = t("Tirar da lista");
    tirar.setAttribute("aria-label", t("Tirar da lista") + ": " + item.ru);
    tirar.addEventListener("click", async () => {
      await chrome.storage.local.set({ caderno: (await lerCaderno()).filter((x) => x.ru !== item.ru) });
      listar();
    });
    const palavra = no("span", "ru", item.ru);
    if (item.uso) palavra.append(no("small", "", item.uso));
    li.append(palavra, pt, tirar);
    return li;
  }));
  if (!caderno.length) $("lista").append(no("li", "vazio", t("Nada salvo ainda. Selecione uma palavra numa página e clique em “Guardar nas palavras vistas”.")));
}

$("treinar").addEventListener("click", () => {
  treinando = !treinando;
  $("treinar").setAttribute("aria-pressed", String(treinando));
  listar();
});

$("copiar").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(LupaRu.paraSite(await lerCaderno()));
    $("copiado").textContent = t("Copiado. Cole em “Palavras que já vi”, no Caderno.");
  } catch {
    $("copiado").textContent = t("Não consegui copiar. Tente de novo.");
  }
});

$("exportar").addEventListener("click", async () => {
  const celula = (v) => '"' + String(v || "").replace(/^([=+\-@])/, "'$1").replace(/"/g, '""') + '"';
  const linhas = [["palavra", "tradução", "nota", "uso"], ...(await lerCaderno()).map((x) => [x.ru, x.pt, x.nota, x.uso])];
  const blob = new Blob(["\ufeff" + linhas.map((l) => l.map(celula).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = no("a");
  a.href = URL.createObjectURL(blob);
  a.download = "palavras-vistas.csv";
  a.click();
});

LupaUI.pronto.then(() => { traduzirTela(); listar(); });

// Janela aberta pelo botão direito: já chega com o texto.
const pedido = new URLSearchParams(location.search).get("q");
if (pedido) {
  $("texto").value = pedido;
  $("busca").dispatchEvent(new Event("submit", { cancelable: true }));
}
