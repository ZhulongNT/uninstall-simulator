/* state.js —— 全局状态机（锁定文件，NPC 不要改） */
(function () {
  const MAX_TRUST = 5;
  const state = {
    trust: MAX_TRUST,
    pollution: 0,
    popups: 0,
    level: 1,
    flags: Object.create(null),
    over: false,
  };

  function emit() { window.dispatchEvent(new CustomEvent('game:change', { detail: state })); }

  const Game = {
    MAX_TRUST,
    state,
    reset() {
      state.trust = MAX_TRUST; state.pollution = 0; state.popups = 0;
      state.flags = Object.create(null); state.over = false; emit();
    },
    addTrust(n) {
      state.trust = Math.max(0, Math.min(MAX_TRUST, state.trust + n));
      emit();
      if (state.trust <= 0) Game.fail('客户挂断了电话：你根本不懂我的电脑。');
    },
    addPollution(n) { state.pollution = Math.min(100, state.pollution + n); emit(); },
    upPopups() { state.popups += 1; emit(); },
    downPopups() { state.popups = Math.max(0, state.popups - 1); emit(); },
    set(k, v) { state.flags[k] = v; emit(); },
    get(k) { return state.flags[k]; },
    win(text) {
      if (state.over) return; state.over = true;
      window.dispatchEvent(new CustomEvent('game:win', { detail: { text } }));
    },
    fail(text) {
      if (state.over) return; state.over = true;
      window.dispatchEvent(new CustomEvent('game:fail', { detail: { text } }));
    },
  };

  window.Game = Game;
})();
