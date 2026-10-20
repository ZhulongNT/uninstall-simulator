# Uninstall Simulator

B 站 Toy（静态前端）解谜游戏原型：扮演远程电脑技术专家，帮客户卸掉流氓软件。

## 运行
直接用浏览器打开 `index.html`（无需构建）。或：
```bash
python -m http.server 8080
```

## 结构
```
index.html              骨架（锁定）
styles/tokens.css       设计变量（锁定）
styles/layout.css       布局（锁定）
styles/components.css   皮肤（NPC 修改）
js/state.js             状态机（锁定）
js/ui.js                弹窗/Toast（锁定）
js/levels.js            关卡流程（可扩展）
docs/UI_SPEC.md         UI 验收标准
```

## 玩法（Level 1）
- 桌面右下的广告弹窗：点 × 会再生一个（假关闭），只有"以后再说"能真关。
- 630 安全卫士 → 软件卸载列表 → 找到那个 9px 的"卸载"。
- 挽留弹窗：大按钮是"再想想"，小字才是"继续卸载"。
- 目标：关掉所有弹窗 + 完成卸载。
