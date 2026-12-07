/* koubei.js —— 口碑跨单系统（新增，不改 state.js/ui.js 锁定文件）
   · 口碑 0-5，跨"单"累积（localStorage），挂断 −1，完成 +1
   · HUD 用五格显示，改数值时格子闪一下（事件驱动，不轮询）
   · 结算卡自动更正口径：客户信任 → 口碑，并附"这一单学会的规则"
   · 人情抉择：Game.koubeiChoice({title, options:[{label, delta, note}]})
*/
(function () {
  var KEY = 'us.koubei.v1';
  var MAX = 5;
  var RULES = {
    1: '看不懂的勾都取消',
    2: '装东西找官网，别在下载站找"高速下载"',
    3: '卸载要等它自己走完，别中途关',
  };

  function load() {
    var v = parseInt(localStorage.getItem(KEY), 10);
    if (isNaN(v)) { v = 2; localStorage.setItem(KEY, '2'); }
    return Math.max(0, Math.min(MAX, v));
  }
  function save(v) { localStorage.setItem(KEY, String(v)); }

  var value = load();
  var lastRendered = -1;

  function meter() { return document.querySelector('[data-meter="trust"]'); }

  function ensurePips() {
    var m = meter(); if (!m) return null;
    var p = m.querySelector('.pips');
    if (!p) {
      p = document.createElement('div');
      p.className = 'pips';
      p.setAttribute('role', 'img');
      p.setAttribute('aria-label', '口碑');
      for (var i = 0; i < MAX; i++) p.appendChild(document.createElement('i'));
      var d = document.createElement('span');
      d.className = 'pips__delta';
      p.appendChild(d);
      m.appendChild(p);
      m.querySelector('label').textContent = '口碑';
    }
    return p;
  }

  function render(delta) {
    var p = ensurePips(); if (!p) return;
    var cells = p.querySelectorAll('i');
    for (var i = 0; i < cells.length; i++) {
      var on = i < value;
      if (on && !cells[i].classList.contains('on')) {
        cells[i].classList.add('on');
        cells[i].classList.add('pop');
        setTimeout((function (c) { return function () { c.classList.remove('pop'); }; })(cells[i]), 400);
      }
      if (!on) cells[i].classList.remove('on');
    }
    p.setAttribute('aria-label', '口碑 ' + value + ' / ' + MAX);
    var d = p.querySelector('.pips__delta');
    if (d && delta) {
      d.textContent = (delta > 0 ? '+' : '') + delta;
      d.className = 'pips__delta is-show' + (delta < 0 ? ' is-down' : '');
      clearTimeout(d._t);
      d._t = setTimeout(function () { d.className = 'pips__delta'; }, 2200);
    }
    lastRendered = value;
  }

  function add(n) {
    var before = value;
    value = Math.max(0, Math.min(MAX, value + n));
    if (value !== before) { save(value); render(value - before); }
    else render(0);
    return value;
  }

  /* ---------- 融进 Game：只加方法，不覆盖原逻辑 ---------- */
  function patch(Game) {
    if (!Game || Game.__koubeiPatched) return;
    Game.__koubeiPatched = true;
    Game.koubei = function () { return value; };
    Game.addKoubei = add;
    Game.MAX_KOUBEI = MAX;

    var win0 = Game.win, fail0 = Game.fail;
    Game.win = function (text) {
      if (Game.state.over) return;
      Game.__lastDelta = add(1) > 0 ? +1 : 0;
      win0.call(Game, text);
    };
    Game.fail = function (text) {
      if (Game.state.over) return;
      add(-1);
      Game.__lastDelta = -1;
      fail0.call(Game, text);
    };

    /* 人情抉择：a) 立刻改口碑 b) 记 flag 供后续单使用 */
    Game.koubeiChoice = function (opt) {
      var opts = opt.options.map(function (o, i) {
        return { id: 'o' + i, label: o.label, kind: o.kind };
      });
      return window.UI.openDialog({
        title: opt.title || '结算',
        text: opt.text || '',
        accent: 'brand',
        buttons: opts
      }).then(function (id) {
        var i = parseInt(id.slice(1), 10);
        var o = opt.options[i];
        if (!o) return null;
        if (o.delta) add(o.delta);
        if (o.flag) Game.set(o.flag, true);
        if (o.note) window.UI.toast(o.note, 2600);
        return o;
      });
    };
  }

  /* ---------- 结算卡口径更正（ui.js 里写的是"客户信任"） ---------- */
  function patchEndCard() {
    var card = document.querySelector('.end-card');
    if (!card || card.__patched) return;
    card.__patched = true;
    var stats = card.querySelector('.end-card__stats');
    if (stats) {
      var lis = stats.querySelectorAll('li');
      for (var i = 0; i < lis.length; i++) {
        var lab = lis[i].querySelector('span');
        if (lab && /信任/.test(lab.textContent)) {
          lab.textContent = '口碑';
          lis[i].querySelector('b').textContent = value + ' / ' + MAX;
        }
      }
    }
    var body = card.querySelector('.end-card__body');
    if (!body) return;
    var lv = (window.Game && window.Game.state.level) || 1;
    var d = window.Game && window.Game.__lastDelta;
    var kb = document.createElement('div');
    kb.className = 'end-card__koubei';
    kb.innerHTML = '<span>口碑</span><b>' + value + ' / ' + MAX + '</b>' +
      (d ? '<span style="color:' + (d > 0 ? '#2f7a45' : '#b23b3b') + '">' + (d > 0 ? '+1' : '−1') + '</span>' : '');
    body.insertBefore(kb, card.querySelector('.end-card__stars'));

    var rule = RULES[lv];
    if (rule) {
      var r = document.createElement('p');
      r.className = 'end-card__rule';
      r.innerHTML = '<span>这一单学会的规则</span>' + rule;
      body.appendChild(r);
    }
  }

  new MutationObserver(function () { if (document.querySelector('.end-card')) patchEndCard(); })
    .observe(document.documentElement, { childList: true, subtree: true });

  window.addEventListener('game:change', function () { if (value !== lastRendered) render(0); });
  document.addEventListener('DOMContentLoaded', function () {
    patch(window.Game);
    render(0);
  });
  /* state.js 可能晚于本文件加载时兜底 */
  if (window.Game) patch(window.Game);
})();
