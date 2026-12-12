/* App store chip — same markup as Zensical partials/source.html + facts.
   Fills empty .md-header__source; inserts .md-nav__source in the drawer.
   Does not patch theme templates. */
(function () {
  var APP = {
    url: "https://apps.apple.com/app/production-data/id6788936506",
    name: "Production Data",
    price: "USD $5.99",
  }

  /* fontawesome/brands/apple (Zensical icon pack) */
  var APPLE_ICON =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">' +
    '<path fill="currentColor" d="M319.1 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7-55.8.9-115.1 44.5-115.1 133.2 0 26.2 4.8 53.3 14.4 81.2 12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9m-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3"/>' +
    "</svg>";

  function buildSource() {
    var a = document.createElement("a");
    a.href = APP.url;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.title = "Go to App Store";
    a.className = "md-source";

    var icon = document.createElement("div");
    icon.className = "md-source__icon md-icon";
    icon.innerHTML = APPLE_ICON;

    var repo = document.createElement("div");
    repo.className = "md-source__repository md-source__repository--active";
    repo.appendChild(document.createTextNode(" " + APP.name + " "));

    if (APP.price) {
      var facts = document.createElement("ul");
      facts.className = "md-source__facts";
      var fact = document.createElement("li");
      fact.className = "md-source__fact md-source__fact--version";
      fact.textContent = APP.price;
      facts.appendChild(fact);
      repo.appendChild(facts);
    }

    a.appendChild(icon);
    a.appendChild(repo);
    return a;
  }

  function mount() {
    if (document.querySelector(".md-header__source .md-source[data-app-chip]")) return;

    var source = buildSource();
    source.setAttribute("data-app-chip", "");

    var headerSource = document.querySelector(".md-header__source");
    if (headerSource && !headerSource.querySelector(".md-source")) {
      headerSource.appendChild(source.cloneNode(true));
    }

    var nav = document.querySelector(".md-nav--primary");
    if (nav && !nav.querySelector(".md-nav__source")) {
      var title = nav.querySelector(":scope > .md-nav__title");
      var drawer = document.createElement("div");
      drawer.className = "md-nav__source";
      drawer.appendChild(source.cloneNode(true));
      if (title) {
        title.insertAdjacentElement("afterend", drawer);
      } else {
        nav.insertBefore(drawer, nav.firstChild);
      }
    }
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(mount);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})();
