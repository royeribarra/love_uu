// Visor local de los wireframes de Love uu.
// Lee las pantallas .dc.html de ../wireframes y las muestra como una app navegable.
(function () {
  var BASE = "../wireframes/";
  var START = "Registro.dc.html";
  // Las mascotas viven como archivos en la raíz del repositorio.
  var BLOBS = {
    "4f9e07f5d38ee51c7e96eb0a36ef6caa": "../mascota-perro.webp",
    "00d14f0761ab35ab9c1c8f8526e8cd32": "../mascota-gato.webp"
  };
  if (window.LOVEUU && window.LOVEUU.blobs) BLOBS = window.LOVEUU.blobs;
  var HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  var WHOLE = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;

  var cache = {};
  var current = null;
  var comp = null;

  function DCLogic(props) { this.props = props || {}; this.state = null; }
  DCLogic.prototype.setState = function (s) { this.state = Object.assign({}, this.state || {}, s); render(); };
  DCLogic.prototype.forceUpdate = function () { render(); };

  function look(path, scope) {
    path = path.trim();
    if (path === "true") return true;
    if (path === "false") return false;
    if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
    var v = scope;
    var keys = path.split(".");
    for (var i = 0; i < keys.length; i++) {
      if (v == null) return undefined;
      v = v[keys[i]];
    }
    return v;
  }
  function fill(text, scope) {
    return text.replace(HOLE, function (m, p) { var v = look(p, scope); return v == null ? "" : String(v); });
  }
  function holeOf(attr) { return (attr || "").replace(/[{}]/g, ""); }

  function kids(node, scope) {
    var out = [];
    node.childNodes.forEach(function (c) { out = out.concat(proc(c, scope)); });
    return out;
  }

  function proc(node, scope) {
    if (node.nodeType === 3) {
      var t = node.nodeValue;
      return [document.createTextNode(t.indexOf("{{") === -1 ? t : fill(t, scope))];
    }
    if (node.nodeType !== 1) return [];
    var tag = node.tagName.toLowerCase();
    if (tag === "script") return [];
    if (tag === "sc-if") return look(holeOf(node.getAttribute("value")), scope) ? kids(node, scope) : [];
    if (tag === "sc-for") {
      var list = look(holeOf(node.getAttribute("list")), scope) || [];
      var as = node.getAttribute("as") || "item";
      var out = [];
      list.forEach(function (it, i) {
        var s = Object.create(scope);
        s[as] = it;
        s.$index = i;
        out = out.concat(kids(node, s));
      });
      return out;
    }
    var el = document.importNode(node, false);
    Array.prototype.slice.call(node.attributes).forEach(function (a) {
      var v = a.value;
      if (v.indexOf("{{") === -1) return;
      el.removeAttribute(a.name);
      var m = v.match(WHOLE);
      if (!m) { el.setAttribute(a.name, fill(v, scope)); return; }
      var val = look(m[1], scope);
      if (/^on/.test(a.name)) {
        if (typeof val === "function") el.addEventListener(a.name.slice(2), val);
      } else if (a.name === "checked") {
        el.checked = !!val;
        if (val) el.setAttribute("checked", "");
      } else if (a.name === "value") {
        el.value = val == null ? "" : val;
        el.setAttribute("value", val == null ? "" : val);
      } else if (val != null) {
        el.setAttribute(a.name, String(val));
      }
    });
    if (tag === "a") {
      var href = node.getAttribute("href") || "";
      if (/\.dc\.html$/.test(href)) {
        var target = href.split("/").pop();
        el.setAttribute("href", "#" + target.replace(".dc.html", ""));
        el.addEventListener("click", function (e) { e.preventDefault(); go(target, true); });
      } else if (href === "#" || href === "") {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          toast(el.getAttribute("data-toast") || "Esta acción todavía no tiene pantalla");
        });
      }
    }
    if (tag === "button" && !node.hasAttribute("onclick")) {
      el.addEventListener("click", function () {
        var msg = el.getAttribute("data-toast");
        if (msg) toast(msg);
      });
    }
    kids(node, scope).forEach(function (k) { el.appendChild(k); });
    return [el];
  }

  function render() {
    var c = cache[current];
    var vals = (comp.renderVals && comp.renderVals()) || {};
    var screen = document.getElementById("screen");
    screen.innerHTML = "";
    kids(c.body, vals).forEach(function (n) { screen.appendChild(n); });
  }

  function load(name) {
    if (cache[name]) return Promise.resolve(cache[name]);
    var source = window.LOVEUU
      ? (window.LOVEUU.screens[name] ? Promise.resolve(window.LOVEUU.screens[name]) : Promise.reject(new Error("No se encontró " + name)))
      : fetch(BASE + name, { cache: "no-store" }).then(function (r) {
          if (!r.ok) throw new Error("No se encontró " + name);
          return r.text();
        });
    return source.then(function (text) {
      Object.keys(BLOBS).forEach(function (id) { text = text.split("/_blob/" + id).join(BLOBS[id]); });
      var doc = new DOMParser().parseFromString(text, "text/html");
      var xdc = doc.querySelector("x-dc");
      var helmet = xdc.querySelector("helmet");
      var head = helmet ? helmet.innerHTML : "";
      if (helmet) helmet.remove();
      var code = doc.querySelector("script[data-dc-script]");
      var Comp = new Function("DCLogic", (code ? code.textContent : "class Component extends DCLogic { renderVals() { return {}; } }") + "\nreturn Component;")(DCLogic);
      cache[name] = { head: head, body: xdc, Comp: Comp };
      return cache[name];
    });
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.getElementById("lp-toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  function go(name, push) {
    load(name).then(function (c) {
      current = name;
      comp = new c.Comp({});
      document.getElementById("screen-head").innerHTML = c.head;
      render();
      var hash = "#" + name.replace(".dc.html", "");
      if (location.hash !== hash) {
        if (push) history.pushState(null, "", hash);
        else history.replaceState(null, "", hash);
      }
      document.querySelectorAll("#lp-list button").forEach(function (b) {
        b.setAttribute("aria-current", b.dataset.file === name ? "true" : "false");
      });
      document.getElementById("lp-phone").scrollTop = 0;
    }).catch(function (err) {
      document.getElementById("screen").innerHTML = '<p style="padding:24px;font-family:sans-serif;color:#3B2220">' + err.message + "</p>";
    });
  }

  function buildList() {
    var source = window.LOVEUU
      ? Promise.resolve(window.LOVEUU.canvas)
      : fetch(BASE + "canvas.json", { cache: "no-store" }).then(function (r) { return r.json(); });
    return source.then(function (canvas) {
      var items = Object.keys(canvas.boards).map(function (file) {
        return { file: file, title: canvas.boards[file].title || file };
      }).sort(function (a, b) { return parseInt(a.title, 10) - parseInt(b.title, 10); });
      var list = document.getElementById("lp-list");
      items.forEach(function (it) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = it.title;
        b.dataset.file = it.file;
        b.addEventListener("click", function () { go(it.file, true); });
        list.appendChild(b);
      });
    }).catch(function () {});
  }

  function fit() {
    var phone = document.getElementById("lp-phone");
    var wrap = document.getElementById("lp-wrap");
    if (window.innerWidth <= 720) {
      var s = window.innerWidth / 390;
      phone.style.transform = "scale(" + s + ")";
      wrap.style.width = window.innerWidth + "px";
      wrap.style.height = 844 * s + "px";
      return;
    }
    var scale = Math.min(1, (window.innerHeight - 48) / 844, (window.innerWidth - 260 - 40 - 32) / 390);
    phone.style.transform = "scale(" + scale + ")";
    wrap.style.width = 390 * scale + "px";
    wrap.style.height = 844 * scale + "px";
  }

  window.addEventListener("resize", fit);
  function fromHash() {
    var name = location.hash.slice(1) + ".dc.html";
    if (location.hash.length > 1 && name !== current) go(name);
  }
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
  document.getElementById("lp-back").addEventListener("click", function () { history.back(); });
  document.getElementById("lp-restart").addEventListener("click", function () { go(START, true); });
  fit();
  buildList().then(function () {
    go(location.hash.length > 1 ? location.hash.slice(1) + ".dc.html" : START);
  });
})();
