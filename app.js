/* PWHub — PWA qui regroupe les tubes en streaming par catégories.
   Pas d'API publique sur ces sites : chaque catégorie ouvre l'URL de recherche
   du site choisi, et le lecteur intégré utilise l'iframe d'embed du site. */
(function () {
  "use strict";

  var SITES = {
    pornhub: {
      name: "Pornhub", host: "pornhub.com",
      search: function (q) { return "https://www.pornhub.com/video/search?search=" + q; },
      embed: function (url) {
        var m = /pornhub\.com\/view_video\.php\?viewkey=([a-z0-9]+)/i.exec(url);
        return m ? "https://www.pornhub.com/embed/" + m[1] : null;
      }
    },
    xvideos: {
      name: "XVideos", host: "xvideos.com",
      search: function (q) { return "https://www.xvideos.com/?k=" + q; },
      embed: function (url) {
        var m = /xvideos\.com\/(?:video)?(\d+)/i.exec(url);
        return m ? "https://www.xvideos.com/embedframe/" + m[1] : null;
      }
    },
    xnxx: {
      name: "XNXX", host: "xnxx.com",
      search: function (q) { return "https://www.xnxx.com/search/" + q; },
      embed: function (url) {
        var m = /xnxx\.com\/(?:video|video-)([a-z0-9-]+)/i.exec(url);
        return m ? "https://www.xnxx.com/embedframe/" + m[1] : null;
      }
    },
    youporn: {
      name: "YouPorn", host: "youporn.com",
      search: function (q) { return "https://www.youporn.com/search/?query=" + q; },
      embed: function (url) {
        var m = /youporn\.com\/watch\/(\d+)/i.exec(url);
        return m ? "https://www.youporn.com/embed/" + m[1] + "/" : null;
      }
    },
    redtube: {
      name: "RedTube", host: "redtube.com",
      search: function (q) { return "https://www.redtube.com/?search=" + q; },
      embed: function (url) {
        var m = /redtube\.com\/(\d+)/i.exec(url);
        return m ? "https://www.redtube.com/" + m[1] + "?embed=true" : null;
      }
    }
  };
  var SITE_KEYS = Object.keys(SITES);

  var CATS = [
    { name: "Amateur",    q: "amateur",    ico: "📱" },
    { name: "Asiatique",  q: "asian",      ico: "🌏" },
    { name: "Gros seins", q: "big+tits",   ico: "🍈" },
    { name: "Ronde",      q: "bbw",        ico: "💫" },
    { name: "MILF",       q: "milf",       ico: "💋" },
    { name: "Anal",       q: "anal",       ico: "🍑" },
    { name: "Lesbiennes", q: "lesbian",    ico: "💞" },
    { name: "Gros cul",   q: "big+ass",    ico: "🍑" },
    { name: "Latina",     q: "latina",     ico: "🌶️" },
    { name: "Ébène",      q: "ebony",      ico: "🖤" },
    { name: "Blonde",     q: "blonde",     ico: "💛" },
    { name: "BDSM",       q: "bdsm",       ico: "⛓️" },
    { name: "POV",        q: "pov",        ico: "👁️" },
    { name: "French",     q: "french",     ico: "🇫🇷" },
    { name: "Massage",    q: "massage",    ico: "💆" },
    { name: "Vintage",    q: "vintage",    ico: "📼" }
  ];

  /* ---- état local (localStorage, avec repli mémoire) ---- */
  var mem = {};
  function load(k, d) {
    try { var v = localStorage.getItem("pwhub:" + k); return v ? JSON.parse(v) : d; }
    catch (e) { return k in mem ? mem[k] : d; }
  }
  function save(k, v) {
    mem[k] = v;
    try { localStorage.setItem("pwhub:" + k, JSON.stringify(v)); } catch (e) {}
  }

  var site = load("site", "all");
  var recent = load("recent", []);
  var favs = load("favs", []);
  var hist = load("hist", []);

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function targets() { return site === "all" ? SITE_KEYS : [site]; }

  function openSearch(query) {
    var q = encodeURIComponent(String(query).trim());
    if (!q) return;
    recent = [query, ...recent.filter(function (x) { return x !== query; })].slice(0, 8);
    save("recent", recent);
    renderRecent();
    targets().forEach(function (k, i) {
      setTimeout(function () { window.open(SITES[k].search(q), "_blank", "noopener"); }, i * 120);
    });
  }

  /* ---- rendu ---- */
  function renderTabs() {
    var html = ['<button type="button" class="tab' + (site === "all" ? " on" : "") + '" data-site="all">Tous</button>'];
    SITE_KEYS.forEach(function (k) {
      html.push('<button type="button" class="tab' + (site === k ? " on" : "") + '" data-site="' + k + '">' + esc(SITES[k].name) + "</button>");
    });
    $("siteTabs").innerHTML = html.join("");
  }

  function renderCats() {
    $("cats").innerHTML = CATS.map(function (c) {
      return '<button type="button" class="cat" data-q="' + esc(c.q) + '">' +
        '<span class="ico">' + c.ico + '</span><span class="name">' + esc(c.name) + '</span>' +
        '<span class="sub">' + esc(site === "all" ? "5 sites" : SITES[site].name) + "</span></button>";
    }).join("");
  }

  function renderRecent() {
    $("recentSearches").innerHTML = recent.length
      ? recent.map(function (r) { return '<button type="button" class="chip" data-q="' + esc(r) + '">' + esc(r) + "</button>"; }).join("")
      : '<span class="empty">Aucune recherche pour l\'instant.</span>';
  }

  function itemRow(t, icon, sub, action) {
    return '<div class="item"><span class="ico">' + icon + '</span><div class="t"><div>' + esc(t) + "</div>" +
      '<div class="s">' + esc(sub) + "</div></div>" + action + "</div>";
  }

  function renderFavs() {
    $("favList").innerHTML = favs.length
      ? favs.map(function (f) {
          return itemRow(f.title, "★", SITES[f.site].name, '<a class="link" href="' + esc(f.url) + '" target="_blank" rel="noopener noreferrer">↗</a>');
        }).join("")
      : '<span class="empty">Aucun favori. Ajoute-les depuis le lecteur.</span>';
    $("histList").innerHTML = hist.length
      ? hist.map(function (h) {
          return itemRow(h.title, "🕘", SITES[h.site].name, '<a class="link" href="' + esc(h.url) + '" target="_blank" rel="noopener noreferrer">↗</a>');
        }).join("")
      : '<span class="empty">Rien dans l\'historique.</span>';
  }

  /* ---- lecteur ---- */
  var current = null;

  function siteOf(url) {
    var hit = null;
    SITE_KEYS.forEach(function (k) {
      if (!hit && url.indexOf(SITES[k].host) !== -1) hit = k;
    });
    return hit;
  }

  function guessEmbed(url) {
    var k = siteOf(url);
    return k ? SITES[k].embed(url) : null;
  }

  function openPlayer(title, url, siteKey) {
    current = { title: title, url: url, site: siteKey };
    $("ptitle").textContent = title;
    $("psite").textContent = SITES[siteKey].name;
    $("popen").href = url;
    $("favBtn").textContent = isFav(url) ? "★" : "☆";
    $("pframe").src = guessEmbed(url) || url;
    $("player").hidden = false;
    hist = [current, ...hist.filter(function (h) { return h.url !== url; })].slice(0, 30);
    save("hist", hist);
    renderFavs();
  }

  function playUrl(raw) {
    var url = String(raw).trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) url = "https://" + url;
    var k = siteOf(url);
    if (!k) { $("urlInput").reportValidity(); return; }
    openPlayer(SITES[k].name + " — vidéo", url, k);
    $("urlInput").value = "";
  }

  function isFav(url) { return favs.some(function (f) { return f.url === url; }); }

  function toggleFav() {
    if (!current) return;
    if (isFav(current.url)) favs = favs.filter(function (f) { return f.url !== current.url; });
    else favs = [current, ...favs].slice(0, 60);
    save("favs", favs);
    $("favBtn").textContent = isFav(current.url) ? "★" : "☆";
    renderFavs();
  }

  function closePlayer() {
    $("player").hidden = true;
    $("pframe").src = "about:blank";
    current = null;
  }

  /* ---- events ---- */
  function switchView(tab) {
    var isSearch = tab === "search";
    $("searchView").hidden = !isSearch;
    $("favView").hidden = isSearch;
    document.querySelectorAll(".tabbtn").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-tab") === tab);
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderTabs();
    renderCats();
    renderRecent();
    renderFavs();

    $("searchForm").addEventListener("submit", function (e) {
      e.preventDefault();
      openSearch($("q").value);
      $("q").blur();
    });

    $("urlForm").addEventListener("submit", function (e) {
      e.preventDefault();
      playUrl($("urlInput").value);
    });

    $("siteTabs").addEventListener("click", function (e) {
      var b = e.target.closest("[data-site]");
      if (!b) return;
      site = b.getAttribute("data-site");
      save("site", site);
      renderTabs(); renderCats();
    });

    $("cats").addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]");
      if (b) openSearch(b.getAttribute("data-q"));
    });
    $("recentSearches").addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]");
      if (b) openSearch(b.getAttribute("data-q"));
    });
    document.addEventListener("click", function (e) {
      var b = e.target.closest(".surprise");
      if (b) openSearch(CATS[Math.floor(Math.random() * CATS.length)].q);
    });

    document.querySelectorAll(".tabbtn").forEach(function (b) {
      b.addEventListener("click", function () { switchView(b.getAttribute("data-tab")); });
    });

    $("closePlayer").addEventListener("click", closePlayer);
    $("favBtn").addEventListener("click", toggleFav);

    /* installation (Chromium : beforeinstallprompt ; iOS : Partager → écran d'accueil) */
    var deferred = null;
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault(); deferred = e; $("installBtn").hidden = false;
    });
    $("installBtn").addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred = null; $("installBtn").hidden = true;
    });

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").catch(function () {});
      });
    }
  });
})();
