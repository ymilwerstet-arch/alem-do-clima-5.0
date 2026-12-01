/* Além do Clima — comportamentos básicos do site.
   O site continua funcionando sem este arquivo (melhoria progressiva). */
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  // ---- Menu do celular ----
  var botao = document.querySelector("[data-menu-botao]");
  var menu = document.getElementById("menu-movel");
  if (botao && menu) {
    var fechar = function () {
      menu.setAttribute("data-aberto", "false");
      botao.setAttribute("aria-expanded", "false");
    };
    botao.addEventListener("click", function () {
      var aberto = menu.getAttribute("data-aberto") === "true";
      menu.setAttribute("data-aberto", aberto ? "false" : "true");
      botao.setAttribute("aria-expanded", aberto ? "false" : "true");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.getAttribute("data-aberto") === "true") {
        fechar();
        botao.focus();
      }
    });
    window.matchMedia("(min-width: 1024px)").addEventListener("change", fechar);
  }

  // ---- Animação de entrada discreta ao rolar a página ----
  var itens = document.querySelectorAll(".revelar");
  if (itens.length) {
    if (!("IntersectionObserver" in window)) {
      itens.forEach(function (el) { el.classList.add("visivel"); });
    } else {
      var obs = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
        });
      }, { threshold: 0.12 });
      itens.forEach(function (el) { obs.observe(el); });
    }
  }
})();
