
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

  if (!category || FEED_URL.indexOf("https://") !== 0) return;

  // Zoek de bestaande fotogalerij op basis van de eerste foto.
  var gallery = document.querySelector(".photo-gallery");

  if (!firstPhoto || !firstPhoto.parentNode) return;

  var gallery = firstPhoto.parentNode;

  window.pindafloReceiveApproved = function (items) {

    // Verwijder eerder toegevoegde goedgekeurde foto's.
    var oldPhotos = gallery.querySelectorAll(".pindaflo-approved");

    oldPhotos.forEach(function (photo) {
      photo.remove();
    });

    var matching = (items || []).filter(function (item) {
      return item.category === category;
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

      // Voeg de foto toe aan dezelfde galerij als de bestaande foto's.
      gallery.appendChild(container);
    });
  };

  var script = document.createElement("script");

  script.src = FEED_URL +
    (FEED_URL.indexOf("?") === -1 ? "?" : "&") +
    "callback=pindafloReceiveApproved";

  script.onerror = function () {
    console.error("Goedgekeurde foto's konden niet worden geladen.");
  };

  document.head.appendChild(script);

})();
