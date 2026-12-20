/* ==========================================================================
   filters.js — фильтры пантеона, бестиария и замов
   ========================================================================== */
(function () {
  "use strict";

  function setActive(button, active) {
    button.setAttribute("aria-pressed", String(active));
  }

  document.querySelectorAll("[data-filter-group]").forEach(function (button) {
    setActive(button, button.dataset.filter === "all");

    button.addEventListener("click", function () {
      var group = button.dataset.filterGroup;
      var value = button.dataset.filter;
      var scope = document.querySelector('[data-filter-target="' + group + '"]');

      document
        .querySelectorAll('[data-filter-group="' + group + '"]')
        .forEach(function (sibling) {
          setActive(sibling, sibling === button);
        });

      if (!scope) return;

      scope.querySelectorAll("[data-filter-item]").forEach(function (item) {
        item.hidden = value !== "all" && item.dataset.filterItem !== value;
      });
    });
  });
})();
