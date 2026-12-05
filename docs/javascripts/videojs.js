/* Stock Video.js for docs demos — load only when a .docs-videojs player is present. */
(function () {
  var VIDEO_JS_CSS = "https://vjs.zencdn.net/8.23.4/video-js.css";
  var VIDEO_JS_JS = "https://vjs.zencdn.net/8.23.4/video.min.js";
  var loadPromise = null;
  var detailsWired = false;

  function ensureAssets() {
    if (window.videojs) {
      return Promise.resolve();
    }
    if (loadPromise) {
      return loadPromise;
    }

    loadPromise = new Promise(function (resolve, reject) {
      if (!document.querySelector('link[data-docs-videojs="css"]')) {
        var link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = VIDEO_JS_CSS;
        link.setAttribute("data-docs-videojs", "css");
        document.head.appendChild(link);
      }

      var script = document.createElement("script");
      script.src = VIDEO_JS_JS;
      script.async = true;
      script.setAttribute("data-docs-videojs", "js");
      script.onload = function () {
        resolve();
      };
      script.onerror = function () {
        loadPromise = null;
        reject(new Error("Failed to load Video.js"));
      };
      document.head.appendChild(script);
    });

    return loadPromise;
  }

  function showPreviewFrame(player) {
    try {
      player.pause();
      // Browsers often paint black at t=0 until a tiny seek forces a decoded frame.
      if (player.currentTime() < 0.05) {
        player.currentTime(0.05);
      }
    } catch (e) {
      /* ignore */
    }
  }

  function stripTitles(root) {
    // Material/Zensical content.tooltips otherwise hijack Video.js title= attributes.
    root.querySelectorAll("[title]").forEach(function (node) {
      node.removeAttribute("title");
    });
  }

  function disposeOrphans() {
    if (!window.videojs) {
      return;
    }
    Object.keys(window.videojs.getPlayers()).forEach(function (id) {
      var player = window.videojs.getPlayers()[id];
      if (!player) {
        return;
      }
      var el = player.el();
      if (!el || !document.body.contains(el)) {
        player.dispose();
      }
    });
  }

  function wireDetailsResize() {
    if (detailsWired) {
      return;
    }
    detailsWired = true;
    document.addEventListener("toggle", function (event) {
      var details = event.target;
      if (!details || details.tagName !== "DETAILS" || !details.open) {
        return;
      }
      details.querySelectorAll(".video-js").forEach(function (el) {
        if (el.player) {
          el.player.trigger("resize");
        }
      });
    }, true);
  }

  function initPlayers() {
    var nodes = document.querySelectorAll("video.docs-videojs");
    if (!nodes.length) {
      disposeOrphans();
      return;
    }

    wireDetailsResize();

    ensureAssets()
      .then(function () {
        disposeOrphans();

        nodes.forEach(function (el) {
          if (el.player || el.classList.contains("vjs-tech")) {
            return;
          }

          el.classList.add("video-js", "vjs-big-play-centered", "vjs-fluid");

          var player = videojs(el, {
            controls: true,
            autoplay: false,
            preload: "auto",
            fluid: true,
            playbackRates: [0.75, 1, 1.25, 1.5, 2],
            controlBar: {
              volumePanel: {
                inline: false
              }
            }
          });

          player.ready(function () {
            stripTitles(player.el());
            player.one("loadedmetadata", function () {
              showPreviewFrame(player);
            });
            player.one("loadeddata", function () {
              showPreviewFrame(player);
            });
            if (player.readyState() >= 2) {
              showPreviewFrame(player);
            }
          });
        });
      })
      .catch(function () {
        /* leave native <video> fallback */
      });
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(initPlayers);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initPlayers);
  } else {
    initPlayers();
  }
})();
