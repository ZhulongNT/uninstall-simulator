/* install-level.js —— 第 2 关：安装任务
 * 任务链：打开浏览器 → 搜索「简洁看图」 → 选下载源（官网/三方站） → 安装 → 再把它卸掉
 * 核心 trade-off：
 *   官网      慢（22s，可切海外镜像 8s）      但干净
 *   三方普通  更慢（32s，免费限速）            干净，但页面全是假按钮
 *   三方高速  最快（3s，下到 512KB 下载器）    代价在安装向导里（4 个默认勾选）
 */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const N = '\r\n';

  const M = {
    app: '简洁看图',
    official: { size: '244MB', speed: 200, sec: 22 },
    mirror: { speed: 560, sec: 8 },
    plain: { sec: 32 },
    fast: { sec: 3 },
  };

  let winEl = null;
  let page = 'search';

  /* ---------------- 浏览器外壳 ---------------- */
  function ensureWindow() {
    if (winEl) { winEl.hidden = false; return winEl; }
    winEl = document.createElement('section');
    winEl.className = 'bw';
    winEl.innerHTML =
      '<div class="bw__bar">' +
        '<span class="bw__dots"><i class="bw__dot"></i><i class="bw__dot"></i><i class="bw__dot"></i></span>' +
        '<span class="bw__nav"><button data-nav="back" title="后退">‹</button><button data-nav="home" title="主页">⌂</button></span>' +
        '<div class="bw__url"><span class="lock">🔒</span><span id="bw-url">www.sou.cn</span></div>' +
        '<button class="bw__close" data-nav="close" title="关闭">×</button>' +
      '</div>' +
      '<div class="bw__view" id="bw-view"></div>';
    $('#desktop').appendChild(winEl);
    winEl.addEventListener('click', (e) => {
      const b = e.target.closest('[data-nav]');
      if (!b) return;
      const a = b.getAttribute('data-nav');
      if (a === 'close') winEl.hidden = true;
      if (a === 'home') renderSearch();
      if (a === 'back') page === 'search' ? renderSearch() : renderSearch();
    });
    return winEl;
  }

  function setUrl(u) { const e = $('#bw-url'); if (e) e.textContent = u; }

  /* ---------------- 页面 1：搜索页 ---------------- */
  function renderSearch() {
    page = 'search';
    ensureWindow();
    setUrl('www.sou.cn/s?wd=' + encodeURIComponent(M.app + ' 下载'));
    $('#bw-view').innerHTML =
      '<div class="sp">' +
        '<div class="sp__top">' +
          '<div class="sp__logo">搜<i>一下</i></div>' +
          '<div class="sp__search"><input value="' + M.app + ' 下载" readonly><button>搜一下</button></div>' +
        '</div>' +
        '<div class="sp__stat">找到相关结果约 3,120,000 个</div>' +

        '<div class="sr sr--ad" data-go="tp">' +
          '<div class="sr__title">万能看图王官方下载_2026新版_一键安装<em>免费</em></div>' +
          '<div class="sr__url">www.kan-tu-2026.cn</div>' +
          '<div class="sr__text">3 分钟前有人下载 · 看图软件,支持 200+ 格式,打开即用,无广告…</div>' +
          '<div class="sr__ad">马鞍山超聪网络科技　2026-10　广告</div>' +
        '</div>' +

        '<div class="sr" data-go="tp">' +
          '<div class="sr__title">' + M.app + '下载_2026最新版_兔兔下载站</div>' +
          '<div class="sr__url">www.tutu20.com/soft/jiankan.html</div>' +
          '<div class="sr__text">' + M.app + '最新版下载 版本：5.2.1 类型：图片浏览 大小：244MB 更新：2026-10-14</div>' +
          '<div class="sr__dl">' +
            '<span class="sr__dl-icon">🖼</span>' +
            '<div><div class="sr__dl-spec">版本 <b>5.2.1</b> · 大小 <b>244MB</b> · win7+ · 简体中文</div>' +
              '<div class="sr__dl-btns"><span class="mini-btn mini-btn--safe">安全下载</span>' +
              '<span class="mini-btn mini-btn--plain">普通下载</span>' +
              '<span style="font-size:10px;color:#b0b7c3">使用安全软件为您下载</span></div></div>' +
          '</div>' +
        '</div>' +

        '<div class="sr" data-go="official">' +
          '<div class="sr__title">' + M.app + ' - 官方网站<span class="sr__tag">官方</span></div>' +
          '<div class="sr__url">www.jiankan.com</div>' +
          '<div class="sr__text">' + M.app + '，轻量看图工具。官方网站提供 Windows / macOS 版本下载。</div>' +
        '</div>' +

        '<div class="sr sr--ad" data-go="tp">' +
          '<div class="sr__title">万能看图王下载-极速安装-2026新版下载</div>' +
          '<div class="sr__url">www.kuai-zhuang.cn</div>' +
          '<div class="sr__text">支持 200 余种图片格式,批量处理,一键美化,立即下载体验</div>' +
          '<div class="sr__ad">无锡星之凝科技咨询　2026-10　广告</div>' +
        '</div>' +
      '</div>';

    $('#bw-view').querySelectorAll('.sr').forEach((r) => {
      r.addEventListener('click', () => {
        const to = r.getAttribute('data-go');
        if (to === 'tp') renderThirdParty(); else renderOfficial();
      });
    });
  }

  /* ---------------- 页面 2：三方下载站 ---------------- */
  function renderThirdParty() {
    page = 'tp';
    setUrl('www.tutu20.com/soft/jiankan.html');
    $('#bw-view').innerHTML =
      '<div class="dls">' +
        '<div class="dls__head"><div class="dls__logo">🐰 兔兔<span>下载站</span></div>' +
          '<div class="dls__kw">海量软件 · 极速下载 · 已通过安全检查</div></div>' +
        '<div class="dls__body">' +
          '<div class="dls__main">' +
            '<div class="dls__h1">' + M.app + ' 5.2.1 官方版</div>' +
            '<table class="dls__spec">' +
              '<tr><td>版本</td><td>5.2.1</td><td>大小</td><td>244MB</td></tr>' +
              '<tr><td>类型</td><td>图片浏览</td><td>更新</td><td>2026-10-14</td></tr>' +
              '<tr><td>环境</td><td>Win7/10/11</td><td>语言</td><td>简体中文</td></tr>' +
            '</table>' +
            '<div class="dls__btns">' +
              '<button class="big-dl" data-dl="fast">高速下载</button>' +
              '<div><div class="dl-note">使用安全软件为您下载</div>' +
                '<div style="margin-top:6px"><span class="dl-alt" data-dl="plain">普通下载</span>' +
                '<span class="dl-alt dl-alt--muted">　本地下载（限速）</span></div></div>' +
            '</div>' +
            '<p class="wiz__tip">提示：高速下载将获得「兔兔高速下载器」，安装包体积 512KB</p>' +
          '</div>' +
          '<div class="dls__side">' +
            '<div class="ad-box"><h4>本类热门</h4><p>· 万能看图王 5.2.1<br>· 630浏览器 9.3.1<br>· 速压压缩 5.5<br>· 海燕壁纸 2.0</p></div>' +
            '<div class="ad-box"><h4>今日推荐</h4><p>装机必备 12 款<br><span class="fake-link">一键安装 ›</span></p></div>' +
            '<div class="ad-box"><h4>下载说明</h4><p>本站资源均来自网络，如侵犯您的权益请联系删除。</p></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const view = $('#bw-view');
    view.querySelector('[data-dl="fast"]').addEventListener('click', () => startDownload('fast'));
    view.querySelector('[data-dl="plain"]').addEventListener('click', () => startDownload('plain'));
  }

  /* ---------------- 页面 3：官网 ---------------- */
  function renderOfficial() {
    page = 'official';
    setUrl('www.jiankan.com/download');
    $('#bw-view').innerHTML =
      '<div class="ofc">' +
        '<div class="ofc__logo">简看</div>' +
        '<div class="ofc__h1">简洁看图<span class="ofc__badge">官方</span></div>' +
        '<div class="ofc__sub">轻量 · 无广告 · 支持 200+ 图片格式</div>' +
        '<button class="ofc__btn" data-dl="official">下载 Windows 版（244MB）</button>' +
        '<div class="ofc__mirror" data-dl="mirror">下载太慢？切换到海外镜像</div>' +
        '<div class="ofc__meta">版本 5.2.1 · 更新于 2026-10-14 · SHA256 已校验</div>' +
        '<div class="ofc__changelog"><b>更新日志</b><br>· 修复了部分 RAW 格式打开失败的问题<br>· 优化大图预览加载速度<br>· 移除捆绑组件（v5.0 起）</div>' +
      '</div>';

    const view = $('#bw-view');
    view.querySelector('[data-dl="official"]').addEventListener('click', () => startDownload('official'));
    view.querySelector('[data-dl="mirror"]').addEventListener('click', () => {
      UI.toast('已切换到海外镜像：带宽一般，但排队的人少');
      startDownload('mirror');
    });
  }

  /* ---------------- 下载进度 ---------------- */
  function startDownload(kind) {
    const conf = kind === 'fast' ? { name: 'tutu_downloader_512KB.exe', size: 0.5, sec: M.fast.sec, unit: 'KB' }
      : kind === 'plain' ? { name: 'jiankan_3.1.0.exe', size: 244, sec: M.plain.sec, unit: 'MB' }
      : kind === 'mirror' ? { name: 'jiankan_3.1.0_oversea.exe', size: 244, sec: M.mirror.sec, unit: 'MB' }
      : { name: 'jiankan_3.1.0.exe', size: 244, sec: M.official.sec, unit: 'MB' };

    const speedTxt = conf.unit === 'KB'
      ? (conf.size / conf.sec).toFixed(0) + ' KB/s'
      : (conf.size * 1024 / conf.sec).toFixed(0) + ' KB/s';

    const p = UI.openDialog({
      title: '正在下载',
      closable: false,
      html:
        '<div class="dlprog">' +
          '<div class="dlprog__name">' + conf.name + '</div>' +
          '<div class="progress" style="margin:10px 0"><i id="dl-bar" style="width:0%"></i></div>' +
          '<div class="dlprog__meta"><span id="dl-left">' + conf.size + ' ' + conf.unit + ' · ' + speedTxt + '</span>' +
          '<span id="dl-eta">剩余 ' + conf.sec + ' 秒</span></div>' +
          (conf.unit === 'KB' ? '<p class="wiz__tip" style="color:#d92d20">这是下载器，不是安装包</p>' : '') +
        '</div>',
      buttons: [{ id: 'hide', label: '最小化到后台', kind: 'ghost' }],
      autoClose: { ms: conf.sec * 1000, id: 'done' },
    });

    const t0 = Date.now();
    const iv = setInterval(() => {
      const bar = $('#dl-bar');
      if (!bar || !bar.isConnected) { clearInterval(iv); return; }
      const k = Math.min(1, (Date.now() - t0) / (conf.sec * 1000));
      bar.style.width = (k * 100).toFixed(1) + '%';
      const eta = $('#dl-eta');
      if (eta) eta.textContent = k >= 1 ? '下载完成' : '剩余 ' + Math.ceil(conf.sec * (1 - k)) + ' 秒';
    }, 120);

    p.then(() => {
      clearInterval(iv);
      window.Game.set('dl_kind', kind);
      if (conf.unit === 'KB') runInstaller('downloader');
      else if (kind === 'plain') window.UnzipLevel.drop();   /* 三方普通下载给的是压缩包 */
      else runInstaller('clean');
    });
  }

  /* ---------------- 安装向导 ---------------- */
  function runInstaller(mode) {
    const isDl = mode === 'downloader';
    const pending = UI.openDialog({
      title: isDl ? '兔兔高速下载器' : '简洁看图 安装程序',
      closable: false,
      html:
        '<div class="wiz">' +
          '<div class="wiz__step">第 1 步 / 共 2 步　许可协议</div>' +
          '<div style="height:86px;overflow:auto;border:1px solid #eef0f3;border-radius:4px;padding:8px;font-size:11px;color:#667085;line-height:1.7">' +
            '欢迎使用本软件。安装前请阅读本协议全部条款。本软件可能会在安装过程中推荐其他产品，' +
            '您可以在安装界面中取消勾选。安装即表示您同意《用户许可协议》与《隐私政策》。' +
          '</div>' +
          '<label style="display:flex;gap:6px;align-items:center;margin-top:10px;font-size:12px;color:#344054">' +
            '<input type="checkbox" id="wiz-agree"> 我已阅读并同意上述协议</label>' +
          (isDl ? '<p class="wiz__tip">安装位置：C:\\Users\\Public\\AppData\\Local\\Temp\\tutu_dl\\</p>' : '') +
        '</div>',
      buttons: [
        { id: 'decline', label: '取消', kind: 'ghost' },
        { id: 'accept', label: '同意并安装', kind: 'primary' },
      ],
    });

    /* 勾选状态必须在弹窗被移除前读取：openDialog 一 resolve 就把 DOM 删了 */
    let agreed = false;
    const box = document.querySelector('#wiz-agree');
    if (box) box.addEventListener('change', () => { agreed = box.checked; });

    pending.then((r) => {
      if (r !== 'accept') { UI.toast('已取消安装'); return; }
      if (!agreed) { UI.toast('请先勾选同意协议'); runInstaller(mode); return; }
      isDl ? bundleStep() : cleanStep();
    });
  }

  function cleanStep() {
    UI.openDialog({
      title: '简洁看图 安装程序',
      closable: false,
      html:
        '<div class="wiz">' +
          '<div class="wiz__step">第 2 步 / 共 2 步　安装选项</div>' +
          '<div class="wiz__path"><input value="C:\\Program Files\\JianKan" readonly><button class="mini-btn mini-btn--plain">浏览…</button></div>' +
          '<label style="display:flex;gap:6px;align-items:center;font-size:12px"><input type="checkbox" checked> 创建桌面快捷方式</label>' +
          '<p class="wiz__tip">官方安装包不含任何附加组件。</p>' +
        '</div>',
      buttons: [{ id: 'go', label: '安装', kind: 'primary' }],
    }).then(() => afterInstall('clean'));
  }

  function bundleStep() {
    const items = [
      ['630浏览器加强版', '1.2GB', true],
      ['海燕壁纸', '68MB', true],
      ['速压压缩', '34MB', true],
      ['将「兔兔导航」设为浏览器主页', '—', true],
    ];
    const bundleDlg = UI.openDialog({
      title: '兔兔高速下载器',
      closable: false,
      html:
        '<div class="wiz">' +
          '<div class="wiz__step">第 2 步 / 共 2 步　正在安装</div>' +
          '<div class="progress" style="margin:0 0 10px"><i style="width:100%"></i></div>' +
          '<div class="wiz__bundle"><div class="wiz__bundle-h"><span>推荐安装（取消勾选可跳过）</span><span style="font-size:10px;color:#d92d20">默认已选</span></div>' +
            items.map((it, i) => '<label><input type="checkbox" data-b="' + i + '" ' + (it[2] ? 'checked' : '') + '>' +
              '<span>' + it[0] + '</span><span style="color:#b0b7c3;font-size:10px">' + it[1] + '</span></label>').join('') +
          '</div>' +
          '<p class="wiz__tip">安装完成后将自动打开「兔兔导航」。</p>' +
        '</div>',
      buttons: [{ id: 'go', label: '完成安装', kind: 'primary' }],
    });
    /* 弹窗 resolve 后 DOM 立刻被移除，勾选数必须在关闭前记录 */
    let picked = 0;
    const boxes = [...document.querySelectorAll('.wiz__bundle input[type=checkbox]')];
    const recount = () => { picked = boxes.filter(c => c.checked).length; };
    recount();
    boxes.forEach(c => c.addEventListener('change', recount));
    bundleDlg.then(() => afterInstall('bundle', picked));
  }

  /* ---------------- 安装之后 ---------------- */
  function afterInstall(mode, picked) {
    window.Game.set('level2', true);
    window.Game.set('installed5432', true);
    const taskEl = $('.hud__task');
    if (taskEl) taskEl.textContent = '任务：把刚装上的「简洁看图」卸干净';

    if (mode === 'bundle') {
      const n = picked == null ? 4 : picked;
      window.Game.set('bundle_picked', n);
      window.Game.addPollution(10 + n * 3);
      if (n > 0) window.Game.addTrust(-1);
      if (n >= 2) { window.Game.upPopups(); window.Game.upPopups(); }
      addGhostIcons(n);
      UI.toast(n ? '安装完成，桌面上多了 ' + n + ' 个东西' : '安装完成（你全取消了）');
    } else {
      UI.toast('安装完成，桌面多了简洁看图');
    }
    addMainIcon();
    bindUninstall();
    renderSearch();
    if (winEl) winEl.hidden = true;
  }

  function addMainIcon() {
    const box = $('.desk-icons');
    if (!box || box.querySelector('[data-app="jiankan"]')) return;
    const b = document.createElement('button');
    b.className = 'desk-icon';
    b.dataset.app = 'jiankan';
    b.innerHTML = '<span class="desk-icon__img">🖼</span>简洁看图';
    b.addEventListener('click', () => uninstall5432());
    box.appendChild(b);
  }

  function addGhostIcons(n) {
    const box = $('.desk-icons');
    const names = [['630浏览器加强版', '🌐'], ['海燕壁纸', '🏞'], ['速压压缩', '🗜'], ['兔兔导航', '🧭']];
    for (let i = 0; i < Math.min(n, names.length); i++) {
      const b = document.createElement('button');
      b.className = 'desk-icon desk-icon--ghost';
      b.innerHTML = '<span class="desk-icon__img">' + names[i][1] + '</span>' + names[i][0];
      b.addEventListener('click', () => UI.toast('打不开：它只想让你看见它'));
      box.appendChild(b);
    }
  }

  function bindUninstall() {
    const rows = [...document.querySelectorAll('.app-row')];
    const row = rows.find(r => r.textContent.includes(M.app));
    if (!row) return;
    const act = row.querySelector('.app-row__actions');
    if (!act || act.querySelector('[data-un5432]')) return;
    act.innerHTML = '<button class="btn btn--tiny" data-un5432="1">卸载</button>';
    act.querySelector('[data-un5432]').addEventListener('click', uninstall5432);
  }

  /* ---------------- 卸载（关卡收尾） ---------------- */
  async function uninstall5432() {
    const a = await UI.openDialog({
      title: '卸载 简洁看图',
      html:
        '<p>真的要卸载我吗？我会想你的 🥺</p>' +
        '<p style="font-size:12px;color:#888">卸载后将失去：图片预览、批量重命名、格式转换</p>',
      buttons: [
        { id: 'stay', label: '再想想', kind: 'primary' },
        { id: 'leave', label: '继续卸载', kind: 'tiny' },
      ],
    });
    if (a === 'stay') { window.Game.addTrust(-1); UI.toast('客户：你到底是不是来修电脑的？'); return; }

    let reason = '请选择';
    const pd = UI.openDialog({
      title: '卸载原因（必选）',
      html: '<p>请选择卸载原因：</p><select class="input" id="r2">' +
        '<option>请选择</option><option>不是我装的</option><option>占用空间太大</option><option>其他</option></select>',
      buttons: [{ id: 'cancel', label: '取消', kind: 'ghost' }, { id: 'next', label: '继续卸载', kind: 'tiny' }],
    });
    const sel = $('#r2'); if (sel) sel.addEventListener('change', () => { reason = sel.value; });
    const b = await pd;
    if (b === 'cancel') return;
    if (reason === '请选择') { UI.toast('请选择原因后才能继续'); return; }

    const prog = UI.openDialog({
      title: '正在卸载',
      closable: false,
      html: '<p>正在移除 简洁看图…</p><div class="progress"><i id="p2-bar" style="width:0%"></i></div>' +
            '<p id="p2-tip" style="font-size:11px;color:#999">剩余 1 个文件</p>',
      buttons: [{ id: 'force', label: '强制结束（会留残留）', kind: 'ghost' }],
      autoClose: { ms: 8000, id: 'auto' },
    });
    const t0 = Date.now();
    const iv = setInterval(() => {
      const bar = $('#p2-bar');
      if (!bar || !bar.isConnected) { clearInterval(iv); return; }
      const k = Math.min(1, (Date.now() - t0) / 8000);
      bar.style.width = (k * 100).toFixed(1) + '%';
      const tip = $('#p2-tip');
      if (tip) tip.textContent = k >= 0.995 ? '就快好了…' : '剩余 1 个文件 · 约 ' + Math.ceil(8 * (1 - k)) + ' 秒';
    }, 120);
    const c = await prog;
    clearInterval(iv);
    if (c === 'force') window.Game.addPollution(20);

    if (window.Game.state.popups > 0) {
      window.Game.fail('卸完了，但桌面上还挂着 ' + window.Game.state.popups + ' 个弹窗。阿姨说：你这技术，跟我儿子差不多。');
      return;
    }
    const poll = window.Game.state.pollution;
    window.Game.win(poll <= 15
      ? '干净利落。这一单，阿姨逢人就夸。'
      : '软件是卸掉了，可系统污染 ' + poll + '%：桌面上还躺着你装进来的东西。');
  }

  /* ---------------- 入口 ---------------- */
  function bind() {
    const icon = document.querySelector('[data-open="browser"]');
    if (icon) icon.addEventListener('click', () => { renderSearch(); });
    window.addEventListener('game:change', () => { /* 预留 */ });
  }

  document.addEventListener('DOMContentLoaded', bind);
  window.InstallLevel = { open: renderSearch, uninstall: uninstall5432, install: runInstaller };
})();
