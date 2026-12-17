# 第十三响 · The Thirteenth Chime

在仓库根目录运行 `npm run dev`，在终端给出的地址后加上 `activities/thirteenth-chime/`。独立页面可继续读取同一浏览器、同一来源下的已有存档。

## 第一次留影

用 WASD、方向键或左下摇杆往左上走。踩到蓝色踏板时按空格或点「留影」。下一轮往右走，等分身踩住踏板，靠近亮起的钟按 E 或点「交互」。

- 每轮移动或操作后开始计时。提前留影会让分身停在最后的位置。分身会重演上弦动作，可以在另一个踏板上结束同一轮。
- 蓝色虚线标出未升起的桥。转盘上弦后会带着人转动。遇到红色摆锤，等它扫过再走。
- Z 撤销最后一段留影。R 从头重试本关。Esc 暂停。触屏点右上角暂停可重试，灯泡提供两层提示。
- 通关后自由挑战会列出每关的最少轮回和最快成绩，两项独立更新。计时只累计实际操作中的模拟时间，等待起步、倒流和暂停均不计时。撤销保留已用时间和轮回次数。
- 本地存储键为 `playloop.thirteenth-chime.v1`。禁用存储时仍可在本次游玩内继续。声音跟随 PlayloopAudio 开关。单人玩法无需外网或联机服务。

## 运行与验证

三维模型、材质、云层、动画与配乐在本地实时生成。渲染使用仓库已有的 [Three.js r149](../monster-rise/assets/three.module.js)（[上游](https://github.com/mrdoob/three.js/tree/r149)，MIT），复用水镇生存赛的分辨率调节器。部署时应保留仓库静态资源目录结构。

- Node.js 22 下运行 `node --test activities/thirteenth-chime/*.test.cjs`，覆盖 12 关路线、回放、计时、音频、进度与释放。全仓运行 `node --test`。
- 配好 Playwright 后在根目录运行 `node tools/check-thirteenth-chime.cjs`。默认调用本地 Chrome，也可指定 `CHROME_PATH`。脚本在隔离的浏览器上下文中加载静态文件，先用键盘通过第一关，再以录制的操作路线逐步运行全部关卡和结局。截图在 `artifacts/chime/`。自动路线只由测试加载。
