/* ==========================================================================
   spells.js — аккордеоны замов
   ========================================================================== */
(function () {
  "use strict";

  var list = document.getElementById("spells-list");
  if (!list) return;

  var cards = Array.prototype.slice.call(list.querySelectorAll(".accordion"));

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
