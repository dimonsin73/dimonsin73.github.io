/* ==========================================================================
   home.js — угли над пламенем в hero
   ========================================================================== */
(function () {
  "use strict";

  var box = document.getElementById("hero-embers");
  if (!box) return;

  var count = 22;

  for (var i = 0; i < count; i += 1) {
    var ember = document.createElement("div");
    var size = 2 + Math.random() * 3.2;
    var duration = 7 + Math.random() * 6;
    var drift = (Math.random() - 0.5) * 90;

    ember.className = "home-hero__ember";
    ember.style.left = 24 + Math.random() * 28 + "%";
    ember.style.width = size.toFixed(2) + "px";
    ember.style.height = size.toFixed(2) + "px";
    ember.style.setProperty("--ember-duration", duration.toFixed(2) + "s");
    ember.style.setProperty("--ember-delay", (-Math.random() * 12).toFixed(2) + "s");
    ember.style.setProperty("--ember-opacity", (0.5 + Math.random() * 0.5).toFixed(2));
    ember.style.setProperty("--ember-drift", drift.toFixed(0) + "px");

    box.appendChild(ember);
  }
})();
