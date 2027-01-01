// Liga a extensão à área "Palavras que já vi" do Caderno de russo.
// Suas palavras só saem quando você clica em "Trazer da Lupa" dentro do Caderno.
(function () {
  if (window.__lupaPonte) return;
  window.__lupaPonte = true;
  document.addEventListener("click", async (e) => {
    if (!e.isTrusted || document.title !== "Caderno de russo") return;
    if (!(e.target.closest && e.target.closest("#lupa-trazer"))) return;
    const campo = document.getElementById("lupa-colar");
    if (!campo) return;
    const { caderno = [] } = await chrome.storage.local.get("caderno");
    campo.value = globalThis.LupaRu.paraSite(caderno);
    campo.dispatchEvent(new Event("input", { bubbles: true }));
  }, true);
})();
