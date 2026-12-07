/* level2-unzip.js —— 关 2 的"解压姿势"必修课（新增，不改锁定文件）
   教学点：下载站给的往往不是 .exe 而是 .zip；双击 zip 只是让 Windows 把它
   解压到 Temp 目录并顺手运行里面的 exe，你既不知道文件去哪了，也看不见
   安装包里还塞了什么。正确姿势：右键 → 解压到指定文件夹 → 再运行 setup。
*/
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ICON = 'assets/art/icon_zip_32.png';

  function toast(t) { if (window.UI) UI.toast(t); }

  function drop() {
    var box = $('.desk-icons');
    if (!box || box.querySelector('[data-app="zip"]')) return;
    var b = document.createElement('button');
    b.className = 'desk-icon';
    b.dataset.app = 'zip';
    b.innerHTML = '<span class="desk-icon__img"><img src="' + ICON + '" alt=""></span>jiankan_5.2.1.zip';
    box.appendChild(b);
    b.addEventListener('dblclick', function (e) { e.preventDefault(); openWrong(); });
    b.addEventListener('contextmenu', function (e) { e.preventDefault(); menu(e, b); });
    toast('下载完成：jiankan_5.2.1.zip（244MB）在桌面上');
    if (window.Game) window.Game.set('zip_on_desk', true);
  }

  /* ---------- 经典 Windows 右键菜单 ---------- */
  function menu(e, anchor) {
    closeMenu();
    var m = document.createElement('div');
    m.className = 'ctx-menu';
    m.innerHTML =
      '<div class="ctx-item" data-a="open">打开(O)</div>' +
      '<div class="ctx-sep"></div>' +
      '<div class="ctx-item" data-a="here">解压到当前文件夹</div>' +
      '<div class="ctx-item ctx-item--bold" data-a="dir">解压到 "jiankan_5.2.1\\"</div>' +
      '<div class="ctx-sep"></div>' +
      '<div class="ctx-item ctx-item--muted">属性(R)</div>';
    document.body.appendChild(m);
    var r = anchor.getBoundingClientRect();
    m.style.left = Math.min(r.right + 2, innerWidth - m.offsetWidth - 8) + 'px';
    m.style.top = Math.min(r.top, innerHeight - m.offsetHeight - 8) + 'px';
    m.addEventListener('click', function (ev) {
      var it = ev.target.closest('.ctx-item');
      if (!it) return;
      var a = it.getAttribute('data-a');
      closeMenu();
      if (a === 'open') openWrong();
      else if (a === 'here') unzip('here');
      else if (a === 'dir') unzip('dir');
      else toast('属性：还是别看了，看了更生气');
    });
    setTimeout(function () { document.addEventListener('click', closeMenu, { once: true }); }, 0);
  }
  function closeMenu() { var m = $('.ctx-menu'); if (m) m.remove(); }

  /* ---------- 错路：双击 → 临时目录 ---------- */
  function openWrong() {
    var d = UI.openDialog({
      title: 'jiankan_5.2.1.zip  -  Windows 压缩文件夹',
      accent: 'brand',
      html:
        '<p style="margin:0 0 6px">位置：<b>C:\\Users\\陈桂芬\\AppData\\Local\\Temp\\Temp1_jiankan_5.2.1.zip</b></p>' +
        '<div class="zip-list">' +
          '<div class="zip-row"><img src="assets/art/icon_tu_32.png"><span>setup.exe</span><em>244 MB</em></div>' +
          '<div class="zip-row"><img src="assets/art/icon_mgr_32.png"><span>使用说明.txt</span><em>1 KB</em></div>' +
        '</div>' +
        '<p class="wiz__tip" style="color:#b42318">注意：这是临时目录。你双击运行的话，文件会跟着"临时文件清理"一起消失——包括卸载信息。</p>',
      buttons: [
        { id: 'close', label: '关掉', kind: 'ghost' },
        { id: 'run', label: '双击 setup.exe', kind: 'primary' },
      ],
    });
    d.then(function (r) {
      if (r !== 'run') return;
      if (window.Game) window.Game.set('unzip', 'double');
      toast('从临时目录直接运行了安装程序…');
      window.InstallLevel.install('bundle');
    });
  }

  /* ---------- 正路：右键解压到文件夹 ---------- */
  function unzip(where) {
    var d = UI.openDialog({
      title: '解压中',
      closable: false,
      html: '<p>正在解压 jiankan_5.2.1.zip…</p><div class="progress"><i id="uz-bar" style="width:0%"></i></div>',
      buttons: [],
      autoClose: { ms: 1200, id: 'done' },
    });
    var t0 = Date.now();
    var iv = setInterval(function () {
      var bar = $('#uz-bar');
      if (!bar || !bar.isConnected) { clearInterval(iv); return; }
      bar.style.width = Math.min(100, (Date.now() - t0) / 12).toFixed(0) + '%';
    }, 80);
    d.then(function () {
      clearInterval(iv);
      if (window.Game) window.Game.set('unzip', 'right');
      var path = where === 'dir' ? '桌面\\jiankan_5.2.1\\' : '桌面\\';
      folder(path);
    });
  }

  function folder(path) {
    UI.openDialog({
      title: 'jiankan_5.2.1',
      accent: 'brand',
      html:
        '<p style="margin:0 0 6px">位置：<b>' + path + '</b>（真实目录，不是 Temp）</p>' +
        '<div class="zip-list">' +
          '<div class="zip-row" data-id="run"><img src="assets/art/icon_tu_32.png"><span>setup.exe</span><em>244 MB</em></div>' +
          '<div class="zip-row"><img src="assets/art/icon_mgr_32.png"><span>使用说明.txt</span><em>1 KB</em></div>' +
        '</div>' +
        '<p class="wiz__tip">双击 setup.exe 安装。装完这个文件夹别删——卸载要用它。</p>',
      buttons: [{ id: 'later', label: '稍后', kind: 'ghost' }],
    }).then(function (r) { if (r === 'run') window.InstallLevel.install('clean'); });
  }

  window.UnzipLevel = { drop: drop };
})();
