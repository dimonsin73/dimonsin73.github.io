/* ==========================================================================
   rituals.js — сезонное колесо и панель подробностей обряда
   ========================================================================== */
(function () {
  "use strict";

  var rituals = (window.MIF_DATA && window.MIF_DATA.rituals) || {};
  var items = rituals.items || [];
  var labels = rituals.labels || {};
  var panel = document.getElementById("ritual-detail");
  if (!panel) return;

  var esc = (window.MIF && window.MIF.escapeHtml) || String;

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

  function detail(item) {
    var actions = (item.actions || [])
      .map(function (action) {
        return (
          '<div class="ritual-panel__action">' +
          '<span class="ritual-panel__action-icon" aria-hidden="true">◆</span>' +
          '<span class="ritual-panel__action-text">' +
          esc(action) +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    return (
      '<section class="ritual-detail fade-up">' +
      '<div class="ritual-panel">' +
      '<div class="ritual-panel__head">' +
      "<div>" +
      '<p class="ritual-panel__meta">' +
      esc(item.month) +
      " · " +
      esc(item.seasonLabel || "") +
      "</p>" +
      '<h2 class="ritual-panel__title"><span aria-hidden="true">' +
      esc(item.icon) +
      "</span> " +
      esc(item.name) +
      "</h2>" +
      "</div>" +
      '<button type="button" class="ritual-panel__close" aria-label="Закрыць">' +
      '<svg class="icon-close" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' +
      '</button>' +
      "</div>" +
      '<p class="ritual-panel__desc">' +
      esc(item.description) +
      "</p>" +
      divider(labels.actions || "Абрадавыя дзеянні") +
      '<div class="ritual-panel__actions">' +
      actions +
      "</div>" +
      '<div class="ritual-panel__sacred">' +
      '<p class="ritual-panel__sacred-label">' +
      esc(labels.sacred || "Сакральны сімвал") +
      "</p>" +
      '<p class="ritual-panel__sacred-text">' +
      esc(item.sacred) +
      "</p>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function clearActive() {
    document.querySelectorAll(".ritual-wheel__node").forEach(function (node) {
      delete node.dataset.active;
    });
  }

  function open(id, trigger) {
    var item = items.find(function (entry) {
      return entry.id === id;
    });
    if (!item) return;

    clearActive();
    var node = document.querySelector(
      '.ritual-wheel__node[data-ritual="' + id + '"]'
    );
    if (node) node.dataset.active = "true";

    panel.innerHTML = detail(item);

    var close = panel.querySelector(".ritual-panel__close");
    if (close) {
      close.addEventListener("click", function () {
        panel.innerHTML = "";
        clearActive();
        if (trigger && typeof trigger.focus === "function") trigger.focus();
      });
    }

    if (trigger && trigger.hasAttribute("data-wheel-node")) {
      panel.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  document.querySelectorAll("[data-ritual]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      open(trigger.dataset.ritual, trigger);
    });
  });
})();
