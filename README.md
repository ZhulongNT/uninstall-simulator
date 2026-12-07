# Uninstall Simulator · 卸载模拟器

> 你是一名县城的"电脑上门维修师傅"。客户的问题从来不是电脑坏了，而是**她不知道自己在点什么**。

一个纯静态、无构建的浏览器解谜游戏：帮 63 岁的陈阿姨卸掉"630 安全卫士全家桶"，再给她装一个真正干净的看图软件——同时决定要不要收下网吧王哥塞来的那包烟。

**在线玩：** https://zhulongnt.github.io/uninstall-simulator/

## 它想说什么

这不是"修电脑模拟器"。修东西本身不产生认知，**每一个弹窗都是一次素养体检**：

| 关卡 | 表面任务 | 真正的课 |
|---|---|---|
| 关 1 | 卸载 630 安全卫士 | "关闭"按钮会骗你；进度条 99% 时最危险；卸载列表里那些勾是什么 |
| 关 2 | 安装一个干净的看图软件 | 官网 vs 下载站；"高速下载"给的是下载器；**压缩包要右键解压，不是双击** |
| 结局 | 王哥的微信 | 技术之外的那部分：这单人情，你打算怎么算 |

## 玩法要点

- **HUD 只有两个数**：口碑（0–5，跨单持久化到 localStorage）、系统污染（0–100%）
- **弹窗会自己长出来**：广告弹窗不是装饰，点错一次污染 +8，"关闭"按钮可能是个陷阱
- **装软件的 4 个默认勾选**是真的会装上去，装完桌面会多出图标，你得再卸一遍
- **结局是一张纸质体检报告**：六项星级按你的实际操作算，不是随机数
- 支持键盘：`Enter` 接听来电、`Esc` 关闭

## 技术

- 零依赖、零构建：`index.html` + 原生 JS + CSS，直接双击就能玩
- 三层皮肤：`tokens/layout/components`（基础）→ `hud-v2`（安全区/缩放/口碑五格）→ `skin-630`（2010 国产卫士拟物）
- 美术：手绘场景 + 像素图标混合（GPT-Image 生成，图标 nearest 降采样到 32px 保证像素不糊）

## 目录

```
index.html              入口
js/state.js             状态机（口碑/污染/弹窗/flags）
js/ui.js                弹窗 / Toast / HUD 渲染
js/levels.js            关 1：卸载 630 卫士
js/install-level.js     关 2：下载站 → 安装向导 → 再卸掉
js/level2-unzip.js      关 2 支线：双击 zip vs 右键解压
js/koubei.js            口碑跨单系统
js/opening.js           开场来电 + 桌面氛围
js/human-choice.js      结局：王哥的微信
js/report.js            结局：纸质体检报告
js/skin-630.js          给窗口注入复选框/促销条/操作条
styles/                 tokens → layout → components → hud-v2 → skin-630 → report
assets/art/             手绘插画 + 像素图标
docs/                   DESIGN / STORY / UI_SPEC / 研究笔记 / 截图
```

## 本地运行

```bash
python -m http.server 8080
# 打开 http://localhost:8080
```

## License

MIT
