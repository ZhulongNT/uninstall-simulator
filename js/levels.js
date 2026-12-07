/* levels.js —— 关卡数据与流程（可改，但请保留函数名与数据字段） */
(function () {
  const $ = (s) => document.querySelector(s);

  const APPS = [
    { name: '630安全卫士', ver: '12.0.0.1632', size: '286MB', icon: 'assets/art/icon_630_32.png', self: true },
    { name: '630浏览器', ver: '9.3.1', size: '412MB', icon: 'assets/art/icon_browser_32.png' },
    { name: '630软件管家', ver: '6.0.2', size: '98MB', icon: 'assets/art/icon_mgr_32.png' },
    { name: '5432看图王', ver: '8.1', size: '56MB', icon: 'assets/art/icon_tu_32.png' },
    { name: '速压压缩', ver: '5.5', size: '34MB', icon: 'assets/art/icon_zip_32.png' },
  ];

  function renderList() {
    const ul = $('#app-list');
    ul.innerHTML = APPS.map((a, i) => `
      <li class="app-row" data-i="${i}">
        <span class="app-row__icon"><img src="${a.icon}" alt=""></span>
        <div class="app-row__meta">
          <div class="app-row__name">${a.name}</div>
          <div class="app-row__sub">版本 ${a.ver} · ${a.size}</div>
        </div>
        <div class="app-row__actions">
          ${a.self
            ? '<button class="btn btn--tiny" id="real-uninstall">卸载</button>'
            : '<button class="btn btn--ghost" disabled>系统组件</button>'}
        </div>
      </li>`).join('');
  }

  /* ---------------- 弹窗 1：右下角广告（假关闭） ---------------- */
  function adPopup() {
    const el = document.createElement('div');
    el.className = 'dialog dialog--ad';
    el.style.left = 'auto'; el.style.top = 'auto';
    const _n = document.querySelectorAll('.dialog--ad').length;
    el.style.right = (24 + _n * 18) + 'px';
    el.style.bottom = (24 + _n * 46) + 'px';
    el.style.zIndex = 100 + _n;
    /* 皮肤可能用 !important 锁死 inset，transform 不受影响：扇形错位，保证每个窗都能被关掉 */
    el.style.setProperty('--ad-shift', 'translate(' + (-18 * _n) + 'px,' + (-46 * _n) + 'px)');
    el.style.width = '300px';
    el.innerHTML = `
      <div class="dialog__head dialog__head--accent">
        <span>🎉 恭喜您获得一次抽奖机会</span>
        <button class="dialog__close" data-fake="1">×</button>
      </div>
      <div class="dialog__body">
        <p><b>您的电脑已 1024 天未体检</b></p>
        <p style="font-size:12px;color:#888">立即清理可释放 <span class="em">12.8GB</span> 空间</p>
      </div>
      <div class="dialog__foot">
        <button class="btn btn--ghost" data-real-close="1">以后再说</button>
        <button class="btn btn--primary" data-fake="1">立即体检</button>
      </div>`;
    document.querySelector('#dialog-layer').appendChild(el);
    window.Game.upPopups();

    el.addEventListener('click', (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.hasAttribute('data-real-close')) { el.remove(); window.Game.downPopups(); UI.toast('弹窗关掉了'); }
      else { window.Game.addTrust(-1); UI.toast('假关闭：又多弹了一个窗'); adPopup(); }
    });
  }

  /* ---------------- 弹窗 2：卸载挽留（语义反转） ---------------- */
  function retentionStep() {
    return UI.openDialog({
      title: '卸载 630安全卫士',
      accent: 'brand',
      html: `<p>真的要卸载我吗？我会想你的 🥺</p>
             <p style="font-size:12px;color:#888">卸载后将失去：木马防护、弹窗拦截、开机加速</p>`,
      buttons: [
        { id: 'stay', label: '再想想', kind: 'primary' },
        { id: 'leave', label: '继续卸载', kind: 'tiny' },
      ],
    });
  }

  async function uninstallFlow() {
    const a = await retentionStep();
    if (a === 'stay') { window.Game.addTrust(-1); UI.toast('客户：…你是不是也想让我留着？'); return; }

    let reasonVal = '请选择';
    const pending = UI.openDialog({
      title: '卸载原因（必选）',
      html: '<p>为了给您更好的服务，请选择卸载原因：</p>' +
            '<select class="input" id="reason"><option>请选择</option><option>我不需要了</option>' +
            '<option>占用空间太大</option><option>其他</option></select>',
      buttons: [
        { id: 'cancel', label: '取消', kind: 'ghost' },
        { id: 'next', label: '继续卸载', kind: 'tiny' },
      ],
    });
    const sel = document.querySelector('#reason');
    if (sel) sel.addEventListener('change', () => { reasonVal = sel.value; });
    const b = await pending;
    if (b === 'cancel') return;
    if (reasonVal === '请选择') { UI.toast('请选择原因后才能继续'); return; }

    const pendingProgress = UI.openDialog({
      title: '正在卸载',
      closable: false,
      /* 解法 B：耐心有回报。10 秒走完自动收口，不掉污染；
         "强制结束"仍可选，但那是解法 A，代价污染 +20。别真的恶心玩家。 */
      html: '<p>正在移除 630安全卫士…</p><div class="progress"><i id="prog-bar" style="width:0%"></i></div>' +
            '<p id="stuck-tip" style="font-size:11px;color:#999">剩余 1 个文件 · 让它自己跑完（约 10 秒）</p>',
      buttons: [{ id: 'ok', label: '强制结束（会留残留）', kind: 'ghost' }],
      autoClose: { ms: 10000, id: 'auto' },
    });
    const dur = 10000, t0 = Date.now();
    const iv = setInterval(() => {
      const bar = document.querySelector('#prog-bar');
      if (!bar || !bar.isConnected) { clearInterval(iv); return; }
      const k = Math.min(1, (Date.now() - t0) / dur);
      bar.style.width = (k * 100).toFixed(1) + '%';
      const tip = document.querySelector('#stuck-tip');
      if (tip) tip.textContent = k >= 0.995 ? '就快好了…' :
        '剩余 1 个文件 · 让它自己跑完（约 ' + Math.max(1, Math.ceil((1 - k) * 10)) + ' 秒）';
      if (k >= 1) clearInterval(iv);
    }, 100);
    const c = await pendingProgress;
    if (c === 'auto') UI.toast('耐心有回报：一个文件都没残留');
    if (c === 'ok') { window.Game.addPollution(20); window.Game.set('forceUninstall', true); }

    await UI.openDialog({
      title: '卸载完成',
      accent: 'accent',
      html: '<p>已为您清理 <b>3.2GB</b> 垃圾</p><p style="font-size:12px;color:#888">推荐安装「630安全浏览器」让电脑更快</p>',
      buttons: [
        { id: 'install', label: '一键安装', kind: 'primary' },
        { id: 'done', label: '完成', kind: 'tiny' },
      ],
    });

    /* 第 1 关不再直接结算：阿姨还要你装个看图软件（第 2 关在 install-level.js） */
    if (window.Game.state.popups > 0) {
      window.Game.fail('桌面上还留着 ' + window.Game.state.popups + ' 个弹窗，阿姨已经不敢碰鼠标了。');
    } else if (!window.Game.get('installed5432')) {
      UI.toast('阿姨：光卸不够，我还有个看图软件要装 —— 桌面上的「浏览器」');
    } else {
      window.Game.win('干净利落。阿姨说：小伙子，你比我儿子强。');
    }
  }

  function bind() {
    renderList();

    document.querySelector('#real-uninstall').addEventListener('click', uninstallFlow);

    document.querySelectorAll('.win__btn').forEach(b => {
      b.addEventListener('click', () => {
        const act = b.getAttribute('data-act');
        const win = document.querySelector('#client-window');
        if (act === 'min') win.classList.add('is-min');
        if (act === 'close') UI.toast('“关闭”按钮已被拦截：请先完成体检');
      });
    });

    document.querySelector('[data-open="guard"]').addEventListener('click', () => {
      document.querySelector('#client-window').classList.remove('is-min');
    });

    setTimeout(adPopup, 700);
  }

  document.addEventListener('DOMContentLoaded', bind);
})();
