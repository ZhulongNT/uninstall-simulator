/* human-choice.js —— 结局前的人情抉择（新增）
   STORY v0.3：王哥（网吧）塞一包华子抵维修费，三选一。
   为什么要拦在 Game.win 前面：这局真正的"结算"不是分数，是你怎么收钱。
   实现：包一层 Game.win（在 report.js 之后加载，所以晚于它的包装），
   先演微信对话，玩家选完再把 win 交回内层 → 体检报告才出现。
*/
(function () {
  var OPTS = [
    { id: 'take', label: '收下：谢谢王哥', delta: 0, note: '王哥：够意思。以后有活儿还找你。' },
    { id: 'refuse', label: '婉拒：先把机器弄好再说', delta: 1, note: '王哥：……行，你实在。' },
    {
      id: 'honest', label: '收下，但说清楚：我不抽烟，这包您留着', delta: 2,
      need: 3, note: '王哥：（沉默三秒）你这人，怪。下次请你吃面。'
    }
  ];

  var LINES = [
    { who: 'wang', t: '小师傅，刚看你在群里说陈姨那台修好了？' },
    { who: 'wang', t: '我那网吧还有台收银机，也是开机就唱歌，弹窗一个接一个。' },
    { who: 'wang', t: '明早九点前能弄不？我请你包夜。' },
    { who: 'wang', t: '对了，这包华子你先拿着，别嫌少。' }
  ];

  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html) n.innerHTML = html;
    return n;
  }

  function bubble(who, text) {
    var row = el('div', 'wx-row wx-row--' + (who === 'me' ? 'me' : 'them'));
    if (who !== 'me') row.appendChild(el('div', 'wx-avatar', '王'));
    row.appendChild(el('div', 'wx-bubble', text));
    return row;
  }

  function show() {
    return new Promise(function (resolve) {
      var layer = el('div', 'wx-layer');
      var card = el('div', 'wx-card');
      card.innerHTML =
        '<div class="wx-head"><span class="wx-back">‹</span><b>王哥</b><em>城关镇 · 网吧</em></div>' +
        '<div class="wx-body"></div>' +
        '<div class="wx-foot"></div>' +
        '<div class="wx-inputbar"><span class="wx-inp">回复 王哥</span><span class="wx-plus">+</span></div>';
      layer.appendChild(card);
      document.body.appendChild(layer);
      var body = card.querySelector('.wx-body');
      var foot = card.querySelector('.wx-foot');

      var i = 0;
      (function next() {
        if (i >= LINES.length) { renderOptions(); return; }
        var L = LINES[i++];
        body.appendChild(bubble(L.who, L.t));
        body.scrollTop = body.scrollHeight;
        setTimeout(next, 620);
      })();

      function renderOptions() {
        var kb = (window.Game && Game.koubei) ? Game.koubei() : 2;
        OPTS.forEach(function (o) {
          var locked = o.need && kb < o.need;
          var b = el('button', 'wx-opt' + (locked ? ' is-locked' : ''),
            o.label + (locked ? '<i>口碑 ' + o.need + ' 解锁</i>' : ''));
          b.type = 'button';
          b.addEventListener('click', function () {
            if (locked) { if (window.UI) UI.toast('她还没那么信你'); return; }
            foot.innerHTML = '';
            body.appendChild(bubble('me', o.label));
            body.scrollTop = body.scrollHeight;
            setTimeout(function () {
              body.appendChild(bubble('wang', o.note.replace(/^王哥：/, '')));
              body.scrollTop = body.scrollHeight;
              if (window.Game) {
                if (o.delta) Game.addKoubei(o.delta);
                Game.__lastChoice = o.id;
                Game.set('choice_' + o.id, true);
              }
            }, 420);
            setTimeout(function () {
              layer.classList.add('is-out');
              setTimeout(function () { layer.remove(); resolve(o); }, 320);
            }, 1500);
          });
          foot.appendChild(b);
        });
        body.scrollTop = body.scrollHeight;
      }
    });
  }

  function patch() {
    if (!window.Game || Game.__choicePatched) return;
    Game.__choicePatched = true;
    var inner = Game.win;
    Game.win = function (msg) {
      if (Game.__choiceShown) return inner.apply(this, arguments);
      Game.__choiceShown = true;
      var self = this, args = arguments;
      show().then(function () { inner.apply(self, args); });
      return undefined;
    };
  }

  document.addEventListener('DOMContentLoaded', function () { patch(); window.addEventListener('load', patch); });
  window.HumanChoice = { show: show };
})();
