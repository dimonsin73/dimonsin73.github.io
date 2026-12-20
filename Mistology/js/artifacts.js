/* ==========================================================================
   artifacts.js — интерактивный орнамент и аккордеоны строёв
   ========================================================================== */
(function () {
  "use strict";

  var artifacts = (window.MIF_DATA && window.MIF_DATA.artifacts) || {};
  var symbols = (artifacts.ornament && artifacts.ornament.symbols) || [];
  var esc = (window.MIF && window.MIF.escapeHtml) || String;

  /* --- Орнамент: наведение / фокус на символ ---------------------------- */
  var panel = document.getElementById("ornament-panel");
  var nodes = document.querySelectorAll(".ornament__node");

  if (panel && nodes.length) {
    var show = function (node) {
      var symbol = symbols.find(function (entry) {
        return entry.id === node.dataset.symbol;
      });
      if (!symbol) return;

      nodes.forEach(function (other) {
        if (other === node) {
          other.dataset.active = "true";
        } else {
          delete other.dataset.active;
        }
      });

      panel.innerHTML =
        '<div class="ornament-panel__content fade-up">' +
        '<div class="ornament-panel__symbol" aria-hidden="true">' +
        esc(symbol.symbol) +
        "</div>" +
        '<h3 class="ornament-panel__title">' +
        esc(symbol.name) +
        "</h3>" +
        '<p class="ornament-panel__meaning">' +
        esc(symbol.meaning) +
        "</p>" +
        "</div>";
    };

    nodes.forEach(function (node) {
      node.addEventListener("mouseenter", function () {
        show(node);
      });
      node.addEventListener("focus", function () {
        show(node);
      });
      node.addEventListener("click", function () {
        show(node);
      });
    });
  }

  /* --- Строи: раскрывающиеся карточки ----------------------------------- */
  var costumes = document.getElementById("costume-list");
  if (!costumes) return;

  var cards = Array.prototype.slice.call(costumes.querySelectorAll(".accordion"));

  function setOpen(card, open) {
    var body = card.querySelector(".accordion__body");
    var trigger = card.querySelector(".accordion__trigger");
    card.dataset.open = String(open);
    if (body) body.dataset.open = String(open);
    if (trigger) trigger.setAttribute("aria-expanded", String(open));
  }

  cards.forEach(function (card) {
    var trigger = card.querySelector(".accordion__trigger");
    if (!trigger) return;

    trigger.addEventListener("click", function () {
      var willOpen = card.dataset.open !== "true";
      cards.forEach(function (other) {
        if (other !== card) setOpen(other, false);
      });
      setOpen(card, willOpen);
    });
  });
})();
