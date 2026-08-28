(function () {
  var KEY = "done-task";
  function pad(n) { return String(n).padStart(2, "0"); }
  window.Done = {
    now: function () {
      var d = new Date();
      return pad(d.getHours()) + ":" + pad(d.getMinutes());
    },
    load: function () {
      try { return JSON.parse(sessionStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
    },
    save: function (data) {
      var cur = Object.assign({
        title: "Починить смеситель",
        when: "Сегодня, 18:00",
        address: "Москва, Патриаршие пруды"
      }, Done.load(), data);
      try { sessionStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
      return cur;
    },
    tabs: function (root) {
      if (!root || root.__doneTabs) return;
      root.__doneTabs = true;
      var buttons = root.querySelectorAll("[data-tab]");
      var scope = root.parentElement || document;
      var panels = scope.querySelectorAll("[data-tab-panel]");
      function show(id) {
        buttons.forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-tab") === id); });
        panels.forEach(function (p) {
          var on = p.getAttribute("data-tab-panel") === id;
          p.classList.toggle("is-on", on);
          p.hidden = !on;
        });
      }
      root.addEventListener("click", function (ev) {
        var btn = ev.target.closest("[data-tab]");
        if (!btn || !root.contains(btn)) return;
        ev.preventDefault();
        show(btn.getAttribute("data-tab"));
      });
      var current = root.querySelector("[data-tab].is-on");
      show(current ? current.getAttribute("data-tab") : buttons[0] && buttons[0].getAttribute("data-tab"));
    }
  };

  function bootNav() {
    if (window.__doneNav) return;
    var views = document.querySelectorAll("[data-view]");
    if (!views.length) {
      var dash = document.getElementById("dash-tabs") || document.querySelector("[role='tablist']");
      if (dash) Done.tabs(dash);
      return;
    }
    window.__doneNav = true;
    function open(id) {
      id = (id || "home").replace(/^#/, "");
      var found = false;
      views.forEach(function (v) {
        var on = v.getAttribute("data-view") === id;
        if (on) found = true;
        v.hidden = !on;
        v.classList.toggle("is-on", on);
      });
      if (!found) return open("home");
      document.querySelectorAll(".nav[data-open]").forEach(function (a) {
        a.classList.toggle("is-on", a.getAttribute("data-open") === id);
      });
      try {
        if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id);
      } catch (e) {}
    }
    document.body.addEventListener("click", function (ev) {
      var a = ev.target.closest("[data-open]");
      if (!a) return;
      ev.preventDefault();
      open(a.getAttribute("data-open"));
      window.scrollTo(0, 0);
    });
    window.addEventListener("hashchange", function () {
      open((location.hash || "#home").replace("#", ""));
    });
    open((location.hash || "#home").replace("#", "") || "home");
    var dash = document.getElementById("dash-tabs");
    if (dash) Done.tabs(dash);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootNav);
  else bootNav();

  var q = new URLSearchParams(location.search).get("q");
  if (q) Done.save({ title: q });
})();
