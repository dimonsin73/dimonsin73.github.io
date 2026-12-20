/* ==========================================================================
   app.js — общее поведение: шапка, мобильное меню, появление блоков
   ========================================================================== */
(function () {
  "use strict";

  /* --- Шапка: прозрачная сверху, стеклянная после прокрутки ------------- */
  var header = document.getElementById("site-header");
  if (header) {
    var onScroll = function () {
      header.dataset.scrolled = String(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* --- Мобильное меню --------------------------------------------------- */
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("mobile-nav");
  var menuOpen = false;

  if (toggle && nav) {
    var setMenu = function (open) {
      menuOpen = open;
      if (header) header.dataset.menuOpen = String(open);
      nav.dataset.open = String(open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Закрыць меню" : "Адкрыць меню");
    };

    toggle.addEventListener("click", function () {
      setMenu(!menuOpen);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menuOpen) {
        setMenu(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 920) setMenu(false);
    });
  }

  /* --- Появление блоков при прокрутке ----------------------------------- */
  var revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealItems.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* --- Клавиатура для элементов с role="button" ------------------------- */
  document.addEventListener("keydown", function (event) {
    var target = event.target;
    if (
      (event.key === "Enter" || event.key === " ") &&
      target &&
      target.matches &&
      target.matches('[role="button"][tabindex]')
    ) {
      event.preventDefault();
      target.click();
    }
  });

  /* --- Небольшой помощник для остальных модулей ------------------------- */
  window.MIF = window.MIF || {};
  window.MIF.escapeHtml = function (value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[ch];
    });
  };
})();
