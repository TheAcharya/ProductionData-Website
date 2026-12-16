/* The Acharya Technology — apps switcher.
   Additive FAB only — does not patch Zensical theme internals.
   Same list on every site; icons load from each site's absolute logo URL. */
(function () {
  var ROOT_ID = "the-acharya-app-switcher";
  var LABEL = "The Acharya Technology";
  /* fontawesome/brands/bluesky — inlined SVG (Material/Zensical icon pack). */
  var BLUESKY_ICON =
    '<svg class="the-acharya-app-switcher__brand-icon" viewBox="0 0 512 512" aria-hidden="true" focusable="false">' +
    '<path fill="currentColor" d="M111.8 62.2C170.2 105.9 233 194.7 256 242.4c23-47.6 85.8-136.4 144.2-180.2c42.1-31.6 110.3-56 110.3 21.8c0 15.5-8.9 130.5-14.1 149.2C478.2 298 412 314.6 353.1 304.5c102.9 17.5 129.1 75.5 72.5 133.5c-107.4 110.2-154.3-27.6-166.3-62.9l0 0c-1.7-4.9-2.6-7.8-3.3-7.8s-1.6 3-3.3 7.8l0 0c-12 35.3-59 173.1-166.3 62.9c-56.5-58-30.4-116 72.5-133.5C100 314.6 33.8 298 15.7 233.1C10.4 214.4 1.5 99.4 1.5 83.9c0-77.8 68.2-53.4 110.3-21.8z"/>' +
    "</svg>";
  var BRANDS = [
    {
      name: "Vigneswaran Rajkumar",
      url: "https://bsky.app/profile/vigneswaranrajkumar.com",
    },
    {
      name: "The Acharya",
      url: "https://bsky.app/profile/theacharya.co",
    },
  ];

  /* Keep this list identical across all five websites.
     Blurbs follow the App Store subtitle limit: max 30 characters
     (spaces and punctuation count). */
  var BLURB_MAX = 30;
  var SITES = [
    {
      id: "marker-data",
      name: "Marker Data",
      blurb: "Marker Extraction for FCP",
      url: "https://markerdata.theacharya.co",
      icon: "https://markerdata.theacharya.co/static/logo.png",
      enabled: true,
    },
    {
      id: "production-data",
      name: "Production Data",
      blurb: "Excel Reports from FCP",
      url: "https://productiondata.theacharya.co",
      icon: "https://productiondata.theacharya.co/static/logo.png",
      enabled: true,
    },
    {
      id: "shot-data",
      name: "Shot Data",
      blurb: "FCP to Notion Shot Database",
      url: "https://shotdata.theacharya.co",
      icon: "https://shotdata.theacharya.co/static/logo.png",
      enabled: true,
    },
    {
      id: "dream-sequence",
      name: "Dream Sequence",
      blurb: "Sequence Library for FCP",
      url: "https://dreamsequence.theacharya.co",
      icon: "https://dreamsequence.theacharya.co/static/logo.png",
      enabled: false,
    },
    {
      id: "reentry-pro",
      name: "ReEntry Pro",
      blurb: "Advanced Batch Renamer for FCP",
      url: "https://reentrypro.theacharya.co",
      icon: "https://reentrypro.theacharya.co/static/logo.png",
      enabled: false,
    },
  ];

  function clipBlurb(text) {
    var value = String(text || "");
    if (value.length <= BLURB_MAX) {
      return value;
    }
    return value.slice(0, BLURB_MAX - 1).replace(/\s+$/, "") + "…";
  }

  function detectCurrent() {
    if (window.__ACHARYA_SITE__) {
      return window.__ACHARYA_SITE__;
    }
    var host = (location.hostname || "").toLowerCase();
    if (host.indexOf("shotdata") !== -1) return "shot-data";
    if (host.indexOf("productiondata") !== -1) return "production-data";
    if (host.indexOf("markerdata") !== -1) return "marker-data";
    if (host.indexOf("reentrypro") !== -1) return "reentry-pro";
    if (host.indexOf("dreamsequence") !== -1) return "dream-sequence";
    return "production-data";
  }

  function build() {
    var existing = document.getElementById(ROOT_ID);
    if (existing) {
      return existing;
    }

    var current = detectCurrent();
    var root = document.createElement("div");
    root.id = ROOT_ID;
    root.className = "the-acharya-app-switcher";
    root.setAttribute("data-open", "false");

    var panel = document.createElement("div");
    panel.className = "the-acharya-app-switcher__panel";
    panel.id = ROOT_ID + "-panel";
    panel.setAttribute("role", "menu");
    panel.setAttribute("aria-label", LABEL);
    panel.hidden = true;

    var brands = document.createElement("div");
    brands.className = "the-acharya-app-switcher__brands";

    BRANDS.forEach(function (item) {
      var brand = document.createElement("a");
      brand.className = "the-acharya-app-switcher__brand";
      brand.href = item.url;
      brand.target = "_blank";
      brand.rel = "noopener noreferrer";
      brand.innerHTML = BLUESKY_ICON;
      var label = document.createElement("span");
      label.className = "the-acharya-app-switcher__brand-label";
      label.textContent = item.name;
      brand.appendChild(label);
      brands.appendChild(brand);
    });

    var divider = document.createElement("div");
    divider.className = "the-acharya-app-switcher__divider";
    divider.setAttribute("role", "separator");
    divider.setAttribute("aria-hidden", "true");

    var list = document.createElement("ul");
    list.className = "the-acharya-app-switcher__list";

    SITES.filter(function (site) {
      return site.enabled !== false;
    }).forEach(function (site) {
      var isCurrent = site.id === current;
      var li = document.createElement("li");
      li.className = "the-acharya-app-switcher__item";

      var a = document.createElement("a");
      a.className = "the-acharya-app-switcher__link";
      a.href = site.url;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.setAttribute("role", "menuitem");
      if (isCurrent) {
        a.setAttribute("aria-current", "page");
        a.classList.add("the-acharya-app-switcher__link--current");
      }

      var img = document.createElement("img");
      img.className = "the-acharya-app-switcher__icon";
      img.src = site.icon;
      img.alt = "";
      img.width = 32;
      img.height = 32;
      img.decoding = "async";
      img.referrerPolicy = "no-referrer";

      var text = document.createElement("span");
      text.className = "the-acharya-app-switcher__text";

      var name = document.createElement("span");
      name.className = "the-acharya-app-switcher__name";
      name.textContent = site.name;

      var blurb = document.createElement("span");
      blurb.className = "the-acharya-app-switcher__blurb";
      blurb.textContent = clipBlurb(site.blurb);

      text.appendChild(name);
      text.appendChild(blurb);
      a.appendChild(img);
      a.appendChild(text);
      li.appendChild(a);
      list.appendChild(li);
    });

    panel.appendChild(brands);
    panel.appendChild(divider);
    panel.appendChild(list);

    var button = document.createElement("button");
    button.type = "button";
    button.className = "the-acharya-app-switcher__fab";
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", ROOT_ID + "-panel");
    button.setAttribute("aria-label", "Open " + LABEL);
    button.title = LABEL;
    button.innerHTML =
      '<svg class="the-acharya-app-switcher__fab-icon" viewBox="0 0 24 24" aria-hidden="true">' +
      '<path fill="currentColor" d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/>' +
      "</svg>";

    root.appendChild(panel);
    root.appendChild(button);
    document.body.appendChild(root);

    function setOpen(open) {
      root.setAttribute("data-open", open ? "true" : "false");
      button.setAttribute("aria-expanded", open ? "true" : "false");
      panel.hidden = !open;
      button.setAttribute(
        "aria-label",
        (open ? "Close " : "Open ") + LABEL
      );
    }

    button.addEventListener("click", function (event) {
      event.stopPropagation();
      setOpen(root.getAttribute("data-open") !== "true");
    });

    document.addEventListener("click", function (event) {
      if (!root.contains(event.target)) {
        setOpen(false);
      }
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    });

    return root;
  }

  function init() {
    build();
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(init);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
