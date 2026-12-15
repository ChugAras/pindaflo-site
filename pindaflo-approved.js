
(function () {
  "use strict";

  var FEED_URL = "https://script.google.com/macros/s/AKfycbw2PaU8BPugHkUpHlUurjikYrSNYQ6FQJHogt72j3RatulVxhHcERSlO7-RESNk4roOjA/exec";

  var pageToCategory = {
    "hond.html": "Honden",
    "kat.html": "Katten",
    "kip.html": "Kippen",
    "schild.html": "Schildpadden",
    "vis.html": "Vissen",
    "vogel.html": "Vogels"
  };

  var file = window.location.pathname.split("/").pop().toLowerCase();
  var category = pageToCategory[file];

  var gallery = document.querySelector(".photo-gallery");

  if (!category || !gallery || FEED_URL.indexOf("https://") !== 0) {
    console.error("Fotogalerij of categorie niet gevonden.");
    return;
  }

  window.pindafloReceiveApproved = function (items) {

    gallery.querySelectorAll(".pindaflo-approved").forEach(function (photo) {
      photo.remove();
    });

    var matching = (items || []).filter(function (item) {
      return String(item.category || "").trim() === category;
    });

    matching.forEach(function (item) {

      var container = document.createElement("div");
      container.className = "container pindaflo-approved";
      container.style.display = "inline-block";

      var img = document.createElement("img");
      img.src = item.imageUrl;
      img.alt = item.name || "";
      img.width = 400;
      img.height = 533;
      img.border = "0";
      img.loading = "lazy";

      var name = document.createElement("div");
      name.className = "top-left";
      name.textContent = item.name || "";

      container.appendChild(img);
      container.appendChild(name);

      gallery.appendChild(container);
    });

    console.log("Goedgekeurde foto's geladen:", matching.length);
  };

  var script = document.createElement("script");

  script.src = FEED_URL + "?callback=pindafloReceiveApproved";

  script.onerror = function () {
    console.error("Goedgekeurde foto's konden niet worden geladen.");
  };

  document.head.appendChild(script);

})();
