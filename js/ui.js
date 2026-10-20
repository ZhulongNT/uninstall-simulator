/* ui.js —— HUD / 弹窗 / Toast 渲染层（锁定文件，NPC 不要改）
   皮肤全部走 class，样式在 components.css */
(function () {
  const $ = (s, r) => (r || document).querySelector(s);
  const layer = () => $('#dialog-layer');

  function updateHUD() {
    const s = window.Game.state;
    const trust = $('[data-meter="trust"]');
    const poll = $('[data-meter="pollution"]');
    const pops = $('[data-meter="popups"]');
    if (!trust) return;
    trust.querySelector('b').textContent = s.trust;
    trust.querySelector('i').style.width = (s.trust / window.Game.MAX_TRUST * 100) + '%';
    poll.querySelector('b').textContent = s.pollution;
    poll.querySelector('i').style.width = s.pollution + '%';
    pops.querySelector('b').textContent = s.popups;
  }

  /**
   * 打开弹窗
   * @param {{title?:string, accent?:'brand'|'accent'|'danger', html?:string, text?:string,
   *          buttons:Array<{id:string,label:string,kind?:string,action?:Function}>,
   *          closable?:boolean}} opts
   * @returns {Promise<string>} 被点击按钮的 id
   */
  function openDialog(opts) {
    return new Promise((resolve) => {
      const el = document.createElement('div');
      el.className = 'dialog';
      const accent = opts.accent || 'brand';
      el.innerHTML =
        '<div class="dialog__head dialog__head--' + accent + '">' +
          '<span>' + (opts.title || '提示') + '</span>' +
          (opts.closable ? '<button class="dialog__close" data-id="__close">×</button>' : '') +
        '</div>' +
        '<div class="dialog__body">' + (opts.html || ('<p>' + (opts.text || '') + '</p>')) + '</div>' +
        '<div class="dialog__foot">' +
          opts.buttons.map(b =>
            '<button class="btn ' + (b.kind ? 'btn--' + b.kind : '') + '" data-id="' + b.id + '">' + b.label + '</button>'
          ).join('') +
        '</div>';

      layer().appendChild(el);

      function pick(id) {
        const b = opts.buttons.find(x => x.id === id);
        el.remove();
        if (b && typeof b.action === 'function') b.action();
        resolve(id);
      }
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-id]');
        if (!t) return;
        const id = t.getAttribute('data-id');
        if (id === '__close') { el.remove(); resolve('__close'); return; }
        pick(id);
      });
      /* 关卡可要求"到点自动收口"（耐心等待型解法） */
      if (opts.autoClose && opts.autoClose.ms) {
        setTimeout(() => { if (el.isConnected) pick(opts.autoClose.id || '__auto'); }, opts.autoClose.ms);
      }
      updateHUD();
    });
  }

  function toast(msg, ms) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    $('#toast-layer').appendChild(t);
    setTimeout(() => t.remove(), ms || 2200);
  }

  /* ---------- 结算卡：客服评分风 ---------- */
  function showEnd(kind, text) {
    if ($('.end-layer')) return;
    const s = window.Game.state;
    const layerEl = document.createElement('div');
    layerEl.className = 'end-layer';
    layerEl.innerHTML =
      '<div class="end-card ' + (kind === 'win' ? 'is-win' : 'is-fail') + '" role="dialog" aria-modal="true">' +
        '<div class="end-card__bar">远程支持 · 服务评价</div>' +
        '<div class="end-card__body">' +
          '<h2>' + (kind === 'win' ? '这次搞定了' : '这次没搞定') + '</h2>' +
          '<p class="end-card__text">' + text + '</p>' +
          '<ul class="end-card__stats">' +
            '<li><span>客户信任</span><b>' + s.trust + ' / ' + window.Game.MAX_TRUST + '</b></li>' +
            '<li><span>系统污染</span><b>' + s.pollution + '%</b></li>' +
            '<li><span>残留弹窗</span><b>' + s.popups + ' 个</b></li>' +
          '</ul>' +
          '<div class="end-card__stars">' + (kind === 'win' ? '★★★★★' : '★★☆☆☆') + '</div>' +
          '<p class="end-card__hint">' + (kind === 'win'
              ? '阿姨已把锦旗拍照发到了家族群。'
              : '阿姨：算了，我还是找楼下修电脑的小王吧。') + '</p>' +
        '</div>' +
        '<div class="end-card__foot"><button class="end-card__btn" type="button">再来一单</button></div>' +
      '</div>';
    document.body.appendChild(layerEl);
    layerEl.querySelector('.end-card__btn').addEventListener('click', () => location.reload());
  }
  window.addEventListener('game:win', (e) => showEnd('win', e.detail.text));
  window.addEventListener('game:fail', (e) => showEnd('fail', e.detail.text));

  window.UI = { openDialog, toast, updateHUD };
  window.addEventListener('game:change', updateHUD);
  document.addEventListener('DOMContentLoaded', updateHUD);
})();
