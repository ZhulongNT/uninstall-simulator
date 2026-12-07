/* skin-630.js —— 给"2010 国产卫士"窗口补三样真实存在的东西：
   1) 每行前面的方形复选框（真实卸载列表一定有）
   2) 列表上方 468×60 的"超值推荐"横幅（牛皮癣）
   3) 底部操作条：全选 + 共N款 + 橙色"一键卸载"大按钮
   全部运行时注入，不改锁定文件，也不影响关卡逻辑。
*/
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };

  function addChecks() {
    var rows = document.querySelectorAll('#app-list .app-row');
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].querySelector('.row-check')) continue;
      var c = document.createElement('span');
      c.className = 'row-check';
      c.innerHTML = '<i></i>';
      rows[i].insertBefore(c, rows[i].firstChild);
      c.addEventListener('click', function (e) {
        e.stopPropagation();
        this.classList.toggle('is-on');
      });
    }
    var n = $('#act-count');
    if (n) n.textContent = '共 ' + rows.length + ' 款软件，占用 12.82GB';
  }

  function addPromo() {
    var panel = $('#client-window .panel');
    if (!panel || panel.querySelector('.promo-strip')) return;
    var d = document.createElement('div');
    d.className = 'promo-strip';
    d.innerHTML = '<span class="promo-strip__badge">限时</span>' +
      '<b>清理大师 2026</b> 一键提速 <span class="promo-strip__hi">300%</span>，已有 <span class="promo-strip__hi">2,847,193</span> 人安装' +
      '<button class="promo-strip__x" title="关闭">×</button>';
    panel.insertBefore(d, panel.querySelector('#app-list'));
    d.querySelector('.promo-strip__x').addEventListener('click', function () {
      d.remove();
      if (window.Game && window.Game.addTrust) window.Game.addTrust(0);
      if (window.UI) UI.toast('横幅关掉了（但它会再回来的）');
    });
  }

  function addActionBar() {
    var win = $('#client-window');
    if (!win || win.querySelector('.panel__actions')) return;
    var bar = document.createElement('div');
    bar.className = 'panel__actions';
    bar.innerHTML =
      '<label class="chk-all"><span class="row-check is-on" id="chk-all"><i></i></span> 全选</label>' +
      '<span class="panel__actions-count" id="act-count"></span>' +
      '<button class="btn btn--primary btn--big" id="act-onekey">一键卸载</button>' +
      '<button class="btn" id="act-move">软件搬家</button>';
    win.insertBefore(bar, win.querySelector('.win__status'));
    bar.querySelector('#chk-all').addEventListener('click', function () {
      this.classList.toggle('is-on');
      var on = this.classList.contains('is-on');
      var checks = document.querySelectorAll('#app-list .row-check');
      for (var i = 0; i < checks.length; i++) checks[i].classList.toggle('is-on', on);
    });
    bar.querySelector('#act-onekey').addEventListener('click', function () {
      if (window.UI) UI.toast('一键卸载要先卸掉"630安全卫士"自己——它不让。');
    });
    bar.querySelector('#act-move').addEventListener('click', function () {
      if (window.UI) UI.toast('软件搬家：需安装"630软件管家"（它已经在列表里了）');
    });
  }

  function boot() {
    if (!$('#client-window')) return;
    addPromo(); addActionBar(); addChecks();
    var list = $('#app-list');
    if (list && !list.dataset.observed) {
      list.dataset.observed = '1';
      new MutationObserver(addChecks).observe(list, { childList: true });
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('load', boot);
})();
