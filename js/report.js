/* report.js —— 结局：一张纸质"计算机素养体检报告"（新增）
   为什么不做成弹窗：这是整局唯一的"交付物"，要能被截图发到群里，
   所以做成一张可截图、带评级、带印章的卡片，而不是又一个对话框。
*/
(function () {
  var RULES = {
    uninstall: '看不懂的勾都取消',
    download: '装东西找官网，别在下载站找"高速下载"',
    unzip: '压缩包右键解压到文件夹，别双击就往 Temp 里跑',
  };

  function val(k, d) {
    var s = window.Game && Game.state.flags;
    return (s && s[k] !== undefined) ? s[k] : d;
  }

  function stars(n) {
    n = Math.max(0, Math.min(5, n));
    var s = '';
    for (var i = 0; i < 5; i++) s += '<i class="' + (i < n ? 'on' : '') + '">★</i>';
    return '<span class="rep-stars">' + s + '</span>';
  }

  function items() {
    var force = val('forceUninstall', false);
    var dl = val('dl_kind', 'official');
    var uz = val('unzip', null);
    var bp = val('bundle_picked', null);
    var pop = (window.Game && Game.state.popups) || 0;
    var pol = (window.Game && Game.state.pollution) || 0;

    var s1 = force ? 1 : 5;
    var s2 = dl === 'official' || dl === 'mirror' ? 5 : dl === 'plain' ? 3 : 1;
    var s3 = uz === 'right' ? 5 : uz === 'double' ? 1 : 3;
    var s4 = bp === null ? 5 : bp === 0 ? 5 : bp <= 2 ? 3 : 1;
    var s5 = pop === 0 ? 5 : Math.max(0, 5 - pop * 2);
    var s6 = pol <= 15 ? 5 : pol <= 40 ? 3 : 1;

    return [
      ['卸载耐心', s1, '进度条 99% 时，你等它自己走完了吗'],
      ['下载来源', s2, '官网 / 三方普通 / 三方"高速"'],
      ['解压姿势', s3, '双击压缩包，还是右键解压到文件夹'],
      ['安装勾选', s4, '那几个"推荐安装"你取消了几个'],
      ['弹窗处理', s5, '假关闭按钮骗到你没有'],
      ['收尾干净', s6, '桌面上还留着东西吗'],
    ];
  }

  function show() {
    if (document.querySelector('.report-layer')) return;
    /* 结算卡（客服评价风）与体检报告是同一件事，别叠两层 */
    document.querySelectorAll('.end-layer').forEach(function (n) { n.remove(); });
    var list = items();
    var total = list.reduce(function (a, b) { return a + b[1]; }, 0);
    var avg = total / list.length;
    var grade = avg >= 4.5 ? ['优秀', '这一单，阿姨逢人就夸。'] :
                avg >= 3.2 ? ['合格', '软件是卸掉了，就是过程有点险。'] :
                             ['待提高', '客户没说，但她把鼠标推远了一点。'];

    var CH = { take: ['收下华子', 0], refuse: ['婉拒，先把机器弄好', 1], honest: ['收下但说实话', 2] };
    var ck = window.Game && Game.__lastChoice;
    var choiceHtml = (ck && CH[ck])
      ? '<p class="rep-choice">人情账：王哥塞来的那包烟 —— ' + CH[ck][0] +
        (CH[ck][1] ? '（口碑 +' + CH[ck][1] + '）' : '（口碑 ±0）') + '</p>'
      : '';
    var el = document.createElement('div');
    el.className = 'report-layer';
    el.innerHTML =
      '<div class="report" role="dialog" aria-label="计算机素养体检报告">' +
        '<div class="rep-head">' +
          '<div class="rep-title">计算机素养体检报告</div>' +
          '<div class="rep-sub">城关镇 · 上门维修第 № 0147 号　被检人：陈桂芬　63 岁</div>' +
        '</div>' +
        '<div class="rep-grade"><b>' + grade[0] + '</b><span>' + grade[1] + '</span>' +
          '<em>综合 ' + avg.toFixed(1) + ' / 5</em></div>' +
        '<ul class="rep-list">' +
          list.map(function (it) {
            return '<li><span class="rep-name">' + it[0] + '</span>' + stars(it[1]) +
              '<span class="rep-note">' + it[2] + '</span></li>';
          }).join('') +
        '</ul>' +
        '<div class="rep-rules"><b>记住这三句就够了</b>' +
          '<p>① ' + RULES.uninstall + '</p>' +
          '<p>② ' + RULES.download + '</p>' +
          '<p>③ ' + RULES.unzip + '</p></div>' +
        choiceHtml +
        '<div class="rep-foot">' +
          '<span class="rep-seal">已检</span>' +
          '<span class="rep-sign">检修人：________________　（签字）</span>' +
        '</div>' +
        '<div class="rep-actions">' +
          '<button class="btn" data-a="again">再来一单</button>' +
          '<button class="btn btn--primary" data-a="close">收下报告</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a]');
      if (!b) return;
      if (b.dataset.a === 'close') el.remove();
      if (b.dataset.a === 'again') location.reload();
    });
    if (window.Game) Game.set('report_shown', true);
  }

  function patch() {
    if (!window.Game || Game.__repPatched) return;
    Game.__repPatched = true;
    var win = Game.win;
    Game.win = function (msg) {
      var r = win.apply(this, arguments);
      setTimeout(show, 800);
      return r;
    };
  }

  document.addEventListener('DOMContentLoaded', function () {
    patch(); window.addEventListener('load', patch);
  });
  window.ReportCard = { show: show };
})();
