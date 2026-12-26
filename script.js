(function () {
  var cfg = window.LUMIERE_CONFIG || {};
  var numero = String(cfg.whatsapp || "").replace(/\D/g, "");
  var links = document.querySelectorAll(".js-wa");
  links.forEach(function (a) {
    var msg = a.getAttribute("data-msg") || "";
    var base = numero ? "https://wa.me/" + numero : "https://wa.me/";
    a.setAttribute("href", base + "?text=" + encodeURIComponent(msg));
  });

  // No modelo sem número, avisa quem está demonstrando a página.
  if (!numero) {
    var toast = document.getElementById("toast");
    var timer;
    links.forEach(function (a) {
      a.addEventListener("click", function () {
        if (!toast) return;
        toast.textContent = "Demonstração: o WhatsApp abre com esta mensagem já preenchida. Na página da clínica, o botão vai direto para o número dela.";
        toast.hidden = false;
        clearTimeout(timer);
        timer = setTimeout(function () { toast.hidden = true; }, 6000);
      });
    });
  }

  // FAQ: abre um item por vez.
  var items = document.querySelectorAll(".faq-item");
  items.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (!d.open) return;
      items.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  // Sombra sutil no cabeçalho ao rolar.
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
})();
