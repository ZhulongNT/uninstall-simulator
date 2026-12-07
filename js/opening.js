/* opening.js —— 开场来电 + 桌面氛围（新增，独立于锁定文件）
   game-ui-ux 落实点：
   · 打开即聚焦一个控件（接听），Esc 可退出，焦点不丢
   · 层级用"栈"而不是布尔：来电层在最上，接受后 pop
   · 时钟只在 tick 时更新，其余 UI 走事件
*/
(function () {
  var VISITS = 'us.visits.v1';
  var CLIENTS = [
    {
      id: 'chen', name: '陈阿姨', img: 'assets/art/portrait_chen.png',
      meta: '城关镇 · 3 号院 · 63 岁 · 第 1 次找上门',
      line: '小师傅，我这电脑一开机就唱歌，还老弹窗。我孙子说是我点了什么<em>"全家桶"</em>……你能看看不？',
      hint: '她说"你忙你的，我不急"，但她已经打了三次电话了。'
    },
    {
      id: 'wang', name: '王哥', img: 'assets/art/portrait_wang.png',
      meta: '步行街 · 王记网吧 · 20 台机 · 老客户',
      line: '兄弟，我这网吧又中招了，客人都说开机先看广告。晚上八点前能搞定不？<em>搞定了有你的好处</em>。',
      hint: '网吧的机器和客户一样，都不太讲道理。'
    }
  ];

  function visits() {
    var v = parseInt(localStorage.getItem(VISITS), 10);
    return isNaN(v) ? 0 : v;
  }

  function showCall() {
    var n = visits();
    var c = CLIENTS[n % CLIENTS.length];
    var layer = document.createElement('div');
    layer.className = 'call-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', '远程协助来电');
    layer.innerHTML =
      '<div class="call-card">' +
        '<div class="call-card__top">' +
          '<img class="call-card__portrait" src="' + c.img + '" alt="' + c.name + '">' +
          '<div class="call-card__who">' +
            '<div class="call-card__kicker">远程协助 · 来电</div>' +
            '<div class="call-card__name">' + c.name + '</div>' +
            '<div class="call-card__meta">' + c.meta + '</div>' +
          '</div>' +
        '</div>' +
        '<p class="call-card__line">' + c.line + '</p>' +
        '<p class="call-card__hint">' + c.hint + '</p>' +
        '<div class="call-card__foot">' +
          '<button class="call-btn" data-act="later" type="button">稍后再说</button>' +
          '<button class="call-btn call-btn--primary" data-act="accept" type="button">接听</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(layer);

    var accept = layer.querySelector('[data-act="accept"]');
    accept.focus();

    function close() {
      layer.remove();
      document.removeEventListener('keydown', onKey);
      localStorage.setItem(VISITS, String(n + 1));
    }
    function onKey(e) {
      if (e.key === 'Escape') { close(); }
      else if (e.key === 'Enter') { e.preventDefault(); close(); window.UI && UI.toast('已接通 · 远程协助中', 2000); }
    }
    document.addEventListener('keydown', onKey);
    layer.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var act = b.getAttribute('data-act');
      close();
      if (act === 'accept' && window.UI) UI.toast('已接通 · 远程协助中', 2000);
    });
  }

  /* ---------- 桌面氛围：假页游广告，点一下只给一句敷衍 ---------- */
  function clutter() {
    var desk = document.getElementById('desktop');
    if (!desk) return;
    var box = document.createElement('div');
    box.className = 'desk-clutter';
    box.innerHTML =
      '<div class="clutter" data-ad="1"><b>37G 垃圾待清理！</b><span>一键提速 300%（限时）</span></div>' +
      '<div class="clutter" data-ad="2"><b>本地单身交友</b><span>同城 · 3.2 万人已加入</span></div>' +
      '<div class="clutter" data-ad="3"><b>免费领 648 元宝</b><span>充值返利 · 点此领取</span></div>';
    desk.appendChild(box);
    box.addEventListener('click', function (e) {
      var ad = e.target.closest('[data-ad]');
      if (!ad) return;
      ad.remove();
      if (window.Game) Game.upPopups(); else if (window.UI) UI.toast('弹窗 +1');
      window.UI && UI.toast('页面已停止访问：您刚才点的不是关闭按钮', 2400);
    });
  }

  function clock() {
    var el = document.getElementById('clock');
    if (!el) return;
    function tick() {
      var d = new Date();
      el.textContent = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    tick();
    setInterval(tick, 30000);
  }

  document.addEventListener('DOMContentLoaded', function () {
    clutter();
    clock();
    /* 只在"新的一单"开始时来电；同一次刷新内不重复打扰 */
    if (!sessionStorage.getItem('us.called')) {
      sessionStorage.setItem('us.called', '1');
      setTimeout(showCall, 450);
    }
  });
})();
