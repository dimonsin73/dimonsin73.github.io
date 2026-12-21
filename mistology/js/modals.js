/* ==========================================================================
   modals.js — модальные окна пантеона и бестиария
   ========================================================================== */
(function () {
  "use strict";

  var data = window.MIF_DATA || {};
  var esc = (window.MIF && window.MIF.escapeHtml) || String;

  function imageVariant(src, tier) {
    return /\.webp$/i.test(src)
      ? src.replace(/\.webp$/i, "-" + tier + ".webp")
      : src;
  }

  function responsiveImage(src, alt, imageClass) {
    return (
      '<picture class="modal__picture">' +
      '<source media="(min-width: 1024px)" srcset="' +
      esc(imageVariant(src, "lg")) +
      '">' +
      '<source media="(min-width: 640px)" srcset="' +
      esc(imageVariant(src, "md")) +
      '">' +
      '<img class="' +
      esc(imageClass) +
      '" src="' +
      esc(imageVariant(src, "sm")) +
      '" alt="' +
      esc(alt) +
      '">' +
      "</picture>"
    );
  }

  var pantheon = data.pantheon || {};
  var godItems = pantheon.items ? pantheon.items.slice() : [];
  if (!godItems.length) {
    (pantheon.groups || []).forEach(function (group) {
      godItems = godItems.concat(group.items || []);
    });
  }
  var beastItems = (data.bestiary && data.bestiary.items) || [];

  var godLabels = (data.pantheon && data.pantheon.modallabels) || {};
  var beastLabels = (data.bestiary && data.bestiary.modallabels) || {};
  var dangerColors = {
    emerald: "oklch(0.765 0.177 163.223)",
    amber: "oklch(0.828 0.189 84.429)",
    red: "oklch(0.704 0.191 22.216)"
  };

  var activeOverlay = null;
  var lastFocus = null;

  function divider(label) {
    return (
      '<div class="divider">' +
      '<div class="divider__line"></div>' +
      '<span class="divider__label">' +
      esc(label) +
      "</span>" +
      '<div class="divider__line divider__line--right"></div>' +
      "</div>"
    );
  }

  function fact(label, value, extraClass) {
    return (
      '<div class="modal__fact ' +
      (extraClass || "") +
      '">' +
      '<p class="modal__fact-label">' +
      esc(label) +
      "</p>" +
      '<p class="modal__fact-value">' +
      esc(value) +
      "</p>" +
      "</div>"
    );
  }

  function godModal(god) {
    var glow = god.glowColor || "var(--primary)";
    var attributes = (god.attributes || [])
      .map(function (attribute) {
        return (
          '<div class="modal__attribute">' +
          '<span class="modal__bullet" style="color:' +
          esc(glow) +
          '" aria-hidden="true">◆</span>' +
          esc(attribute) +
          "</div>"
        );
      })
      .join("");

    return (
      '<div class="modal-overlay" data-modal-overlay>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal__media">' +
      responsiveImage(god.image, god.name, "modal__image") +
      '<div class="modal__media-fade"></div>' +

      '<button type="button" class="modal__close" aria-label="Закрыць">' +
      '<svg class="icon-close" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
      '</button>' +
      '<div class="modal__caption">' +
      '<p class="modal__domain" style="color:' +
      esc(glow) +
      '">' +
      esc(god.domain) +
      "</p>" +
      '<h2 id="modal-title" class="modal__title">' +
      esc(god.name) +
      "</h2>" +
      "</div>" +
      "</div>" +
      '<div class="modal__body">' +
      '<p class="modal__desc">' +
      esc(god.description) +
      "</p>" +
      divider(godLabels.attributes || "Атрыбуты") +
      '<div class="modal__attributes">' +
      attributes +
      "</div>" +
      '<div class="modal__facts">' +
      fact(godLabels.symbol || "Сімвал", god.symbol) +
      fact(godLabels.animal || "Свяшчэнныя жывёлы", god.animal) +
      fact(godLabels.plant || "Свяшчэнныя расліны", god.sacredPlant, "modal__fact--wide") +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function beastModal(beast) {
    var color = beast.dangerColor || "amber";
    var traits = (beast.traits || [])
      .map(function (trait) {
        return (
          '<div class="modal__trait">' +
          '<span class="modal__trait-bullet" style="color:' +
          esc(dangerColors[color] || "var(--primary)") +
          '" aria-hidden="true">◆</span>' +
          esc(trait) +
          "</div>"
        );
      })
      .join("");

    return (
      '<div class="modal-overlay" data-modal-overlay>' +
      '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<div class="modal__media">' +
      responsiveImage(beast.image, beast.name, "modal__image") +
      '<div class="modal__media-fade modal__media-fade--beast"></div>' +
      '<button type="button" class="modal__close" aria-label="Закрыць">' +
      '<svg class="icon-close" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
      '</button>' +
      '<div class="modal__caption modal__caption--left">' +
      '<div class="modal__badges">' +
      '<span class="modal__danger modal__danger--' +
      esc(color) +
      '">' +
      esc(beast.danger) +
      "</span>" +
      '<span class="modal__habitat-badge">' +
      esc(beast.habitatLabel) +
      "</span>" +
      "</div>" +
      '<h2 id="modal-title" class="modal__title">' +
      esc(beast.name) +
      "</h2>" +
      "</div>" +
      "</div>" +
      '<div class="modal__body">' +
      '<div class="modal__appearance">' +
      '<p class="modal__appearance-label">' +
      esc(beastLabels.appearance || "Знешні выгляд") +
      "</p>" +
      '<p class="modal__appearance-text">' +
      esc(beast.appearance) +
      "</p>" +
      "</div>" +
      '<p class="modal__desc">' +
      esc(beast.description) +
      "</p>" +
      divider(beastLabels.traits || "Рысы") +
      '<div class="modal__traits">' +
      traits +
      "</div>" +
      divider(beastLabels.avert || "Як абараніцца") +
      '<div class="modal__avert">' +
      '<p class="modal__avert-text">' +
      esc(beast.howToAvert) +
      "</p>" +
      "</div>" +
      '<div class="modal__habitat">' +
      '<span aria-hidden="true">📍</span>' +
      '<span class="modal__habitat-value">' +
      esc(beast.habitat) +
      "</span>" +
      "</div>" +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function closeModal() {
    if (!activeOverlay) return;
    activeOverlay.remove();
    activeOverlay = null;
    document.body.removeAttribute("data-modal-open");
    document.removeEventListener("keydown", onKeydown);
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
    lastFocus = null;
  }

  function onKeydown(event) {
    if (!activeOverlay) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeModal();
      return;
    }

    if (event.key !== "Tab") return;

    var focusable = activeOverlay.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openModal(kind, id, trigger) {
    var item =
      kind === "god"
        ? godItems.find(function (god) {
            return god.id === id;
          })
        : beastItems.find(function (beast) {
            return beast.id === id;
          });

    if (!item) return;

    closeModal();
    lastFocus = trigger || document.activeElement;

    var wrapper = document.createElement("div");
    wrapper.innerHTML = kind === "god" ? godModal(item) : beastModal(item);
    activeOverlay = wrapper.firstElementChild;
    document.body.appendChild(activeOverlay);
    document.body.setAttribute("data-modal-open", "true");

    activeOverlay.addEventListener("click", function (event) {
      if (
        event.target === activeOverlay ||
        event.target.closest(".modal__close")
      ) {
        closeModal();
      }
    });

    document.addEventListener("keydown", onKeydown);

    var closeButton = activeOverlay.querySelector(".modal__close");
    if (closeButton) closeButton.focus();
  }

  document.addEventListener("click", function (event) {
    var card = event.target.closest("[data-modal]");
    if (!card) return;
    openModal(card.dataset.modal, card.dataset.id, card);
  });
})();
