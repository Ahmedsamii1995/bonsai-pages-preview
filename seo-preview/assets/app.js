(function () {
  var CKEY = 'bonsai-cart', OKEY = 'bonsai-orders', WA = '201110460148';
  var base = '';
  var css = document.querySelector('link[rel=stylesheet]');
  if (css) base = css.getAttribute('href').replace('assets/style.css', '');

  function cart() { try { return JSON.parse(localStorage.getItem(CKEY) || '{}'); } catch (e) { return {}; } }
  function save(c) { localStorage.setItem(CKEY, JSON.stringify(c)); badge(); }
  function totalItems() { var c = cart(), n = 0; for (var k in c) n += c[k]; return n; }
  function badge() { var el = document.getElementById('cartcount'); if (el) el.textContent = totalItems(); }

  function norm(s) {
    return (s || '').toString().toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
      .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
      .replace(/[\u060C,]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  function money(n) { return n.toLocaleString('en-US').replace(/,/g, '\u066C') + ' \u062C.\u0645'; }

  /* ---------- home: search + chips ---------- */
  var q = document.getElementById('q'), grid = document.getElementById('grid');
  if (q && grid) {
    function cardsNow() { return Array.prototype.slice.call(grid.querySelectorAll('.card')); }
    var rc = document.getElementById('resultcount'), empty = document.getElementById('empty');
    var activeCat = '\u0643\u0644 \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A';
    var activeKind = '';
    var urlCat = new URLSearchParams(location.search).get('cat');
    if (urlCat) activeCat = urlCat;
    function apply() {
      var terms = norm(q.value).split(' ').filter(Boolean);
      var shown = 0;
      cardsNow().forEach(function (c) {
        var s = norm(c.getAttribute('data-s'));
        var cat = c.getAttribute('data-cat');
        var okCat = activeCat === '\u0643\u0644 \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A' || cat === activeCat;
        var okKind = !activeKind || c.getAttribute('data-kind') === activeKind;
        var okQ = terms.every(function (t) { return s.indexOf(t) !== -1; });
        var ok = okCat && okQ && okKind;
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      if (rc) rc.textContent = shown ? shown + ' \u0645\u0646\u062A\u062C' : '';
      if (empty) empty.hidden = shown > 0;
    }
    var chips = document.querySelectorAll('.chip');
    chips.forEach(function (ch) {
      if (ch.getAttribute('data-cat') === activeCat) { chips.forEach(function (x) { x.classList.remove('on'); }); ch.classList.add('on'); }
      ch.addEventListener('click', function () {
        chips.forEach(function (x) { x.classList.remove('on'); });
        ch.classList.add('on');
        if (ch.getAttribute('data-kind')) { activeKind = ch.getAttribute('data-kind'); }
        else { activeKind = ''; activeCat = ch.getAttribute('data-cat'); }
        apply();
      });
    });
    q.addEventListener('input', apply);
    window.__applyFilters = apply;
    apply();
  }

  /* ---------- product page: add to cart ---------- */
  window.__bindAdd = function () {
  document.querySelectorAll('[data-add]').forEach(function (b) {
    if (b.__bound) return;
    b.__bound = true;
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-add'), c = cart();
      c[id] = (c[id] || 0) + 1; save(c);
      var old = b.textContent;
      b.textContent = '\u0627\u062A\u0636\u0627\u0641 \u0644\u0644\u0633\u0644\u0629 \u2713';
      b.style.background = '#2f6b4f';
      setTimeout(function () { b.textContent = old; b.style.background = ''; }, 1200);
    });
  });
  };
  window.__bindAdd();

  /* ---------- live catalogue: render the grid from data/products.json ---------- */
  var gridEl = document.getElementById('grid');
  if (gridEl) {
    fetch(base + 'data/products.json').then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.products || !d.products.length) return;
      var BADGE = { natural: ['\u0637\u0628\u064a\u0639\u064a', 'b-nat'], artificial: ['\u0635\u0646\u0627\u0639\u064a', 'b-art'] };
      gridEl.innerHTML = d.products.map(function (p) {
        var b = BADGE[p.k];
        var badge = b ? '<span class="badge ' + b[1] + '">' + b[0] + '</span>' : '';
        var dr = p.dr === 'in' ? '\u0646\u0628\u0627\u062a \u062f\u0627\u062e\u0644\u064a' : (p.dr === 'out' ? '\u0646\u0628\u0627\u062a \u062e\u0627\u0631\u062c\u064a' : '');
        var drb = dr ? '<span class="badge b-dr">' + dr + '</span>' : '';
        var im = p.imp === 'imp' ? '\u0645\u0633\u062a\u0648\u0631\u062f' : (p.imp === 'local' ? '\u0628\u0644\u062f\u064a' : '');
        var imb = im ? '<span class="badge b-imp">' + im + '</span>' : '';
        var href = p.pg ? base + 'p/' + p.id + '.html' : base + 'p/view.html?id=' + encodeURIComponent(p.id);
        var s = norm([p.n, p.c, dr, im].concat(p.t || []).join(' '));
        return '<a class="card" href="' + href + '" data-cat="' + p.c + '" data-kind="' + (p.k || 'na') +
          '" data-s="' + s + '"><div class="thumb">' + badge + drb + imb + '<img src="' + base + p.i + '" alt="' + p.n + '" loading="lazy">' +
          '</div><div class="cbody"><h3>' + p.n + '</h3><div class="price">' + money(p.p) + '</div></div></a>';
      }).join('');
      if (typeof window.__applyFilters === 'function') window.__applyFilters();
    }).catch(function () {});
  }

  /* ---------- cart page ---------- */
  var list = document.getElementById('cartlist');
  if (list) {
    fetch(base + 'data/products.json').then(function (r) { return r.json(); }).then(function (data) {
      var P = {}; data.products.forEach(function (p) { P[p.id] = p; });
      render();

      function render() {
        var c = cart(), html = '', sub = 0, any = false;
        for (var id in c) {
          var p = P[id]; if (!p || !c[id]) continue;
          any = true; sub += p.p * c[id];
          html += '<div class="crow"><img src="' + base + p.i + '" alt=""><div class="info"><h4>' + p.n + '</h4>' +
            '<div class="p">' + money(p.p) + '</div></div><div class="qty">' +
            '<button data-dec="' + id + '" aria-label="less">\u2212</button><span>' + c[id] + '</span>' +
            '<button data-inc="' + id + '" aria-label="more">+</button></div></div>';
        }
        list.innerHTML = html;
        document.getElementById('cartempty').hidden = any;
        var form = document.getElementById('orderform');
        form.hidden = !any;
        var st = document.getElementById('subtotal'), gr = document.getElementById('grand');
        if (st) st.textContent = money(sub);
        if (gr) gr.textContent = money(sub);
        list.querySelectorAll('[data-inc]').forEach(function (b) {
          b.onclick = function () { var c2 = cart(), id = b.getAttribute('data-inc'); c2[id] = (c2[id] || 0) + 1; save(c2); render(); };
        });
        list.querySelectorAll('[data-dec]').forEach(function (b) {
          b.onclick = function () { var c2 = cart(), id = b.getAttribute('data-dec'); c2[id] = (c2[id] || 0) - 1; if (c2[id] <= 0) delete c2[id]; save(c2); render(); };
        });
      }

      function orderText(f) {
        var c = cart(), lines = [], sub = 0;
        for (var id in c) {
          var p = P[id]; if (!p) continue;
          sub += p.p * c[id];
          lines.push('\u2022 ' + c[id] + ' \u00D7 ' + p.n + ' \u2014 ' + money(p.p * c[id]));
        }
        var no = 'BS-' + Date.now().toString().slice(-6);
        var t = '\u0637\u0644\u0628 \u062C\u062F\u064A\u062F \u0645\u0646 \u0645\u0648\u0642\u0639 \u0628\u0648\u0646\u0633\u0627\u064A\n' +
          '\u0631\u0642\u0645 \u0627\u0644\u0637\u0644\u0628: ' + no + '\n\n' + lines.join('\n') + '\n\n' +
          '\u0625\u062C\u0645\u0627\u0644\u064A \u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A: ' + money(sub) + '\n' +
          '\u0627\u0644\u062A\u0648\u0635\u064A\u0644: ' + f.area + ' \u2014 \u0627\u0644\u0631\u0633\u0648\u0645 \u062A\u062A\u0623\u0643\u062F \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628\n' +
          '\u0627\u0644\u062F\u0641\u0639: \u0643\u0627\u0634 \u0639\u0646\u062F \u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645\n\n' +
          '\u0627\u0644\u0627\u0633\u0645: ' + f.name + '\n' +
          '\u0627\u0644\u0645\u0648\u0628\u0627\u064A\u0644: ' + f.phone + '\n' +
          '\u0627\u0644\u0639\u0646\u0648\u0627\u0646: ' + f.addr + '\n' +
          (f.notes ? '\u0645\u0644\u0627\u062D\u0638\u0627\u062A: ' + f.notes + '\n' : '');
        return { text: t, no: no, sub: sub };
      }

      document.getElementById('orderform').addEventListener('submit', function (e) {
        e.preventDefault();
        var fd = new FormData(e.target);
        var f = { name: fd.get('name').trim(), phone: fd.get('phone').trim(), area: fd.get('area'), addr: fd.get('addr').trim(), notes: (fd.get('notes') || '').trim() };
        if (!/^01[0125][0-9]{8}$/.test(f.phone.replace(/\s/g, ''))) {
          alert('\u0627\u0643\u062A\u0628 \u0631\u0642\u0645 \u0645\u0648\u0628\u0627\u064A\u0644 \u0645\u0635\u0631\u064A \u0635\u062D\u064A\u062D (11 \u0631\u0642\u0645 \u064A\u0628\u062F\u0623 \u0628\u0640 01)');
          return;
        }
        var o = orderText(f);
        var orders = JSON.parse(localStorage.getItem(OKEY) || '[]');
        orders.unshift({ no: o.no, at: new Date().toISOString(), total: o.sub, text: o.text });
        localStorage.setItem(OKEY, JSON.stringify(orders.slice(0, 20)));
        window.location.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(o.text);
        renderOrders();
      });

      document.getElementById('copyorder').addEventListener('click', function () {
        var fd = new FormData(document.getElementById('orderform'));
        var f = { name: (fd.get('name') || '').trim() || '\u2014', phone: (fd.get('phone') || '').trim() || '\u2014', area: fd.get('area') || '\u2014', addr: (fd.get('addr') || '').trim() || '\u2014', notes: (fd.get('notes') || '').trim() };
        var o = orderText(f);
        navigator.clipboard.writeText(o.text).then(function () { alert('\u0627\u0644\u0637\u0644\u0628 \u0627\u062A\u0646\u0633\u062E. \u0627\u0628\u0639\u062A\u0647 \u0644\u0644\u0645\u0634\u062A\u0644 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628.'); });
      });

      function renderOrders() {
        var orders = JSON.parse(localStorage.getItem(OKEY) || '[]');
        var sec = document.getElementById('myorders'), box = document.getElementById('orderslist');
        if (!orders.length) { sec.hidden = true; return; }
        sec.hidden = false;
        box.innerHTML = orders.map(function (o) {
          var d = new Date(o.at).toLocaleString('ar-EG');
          return '<div class="ocard"><b>' + o.no + ' \u2014 ' + money(o.total) + '</b><span class="muted">' + d + '</span></div>';
        }).join('');
      }
      renderOrders();
    });
  }

  badge();
})();
