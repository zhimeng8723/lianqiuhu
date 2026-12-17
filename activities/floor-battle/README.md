# D7 终端展厅 · 地板大逃杀

D 区的园区入口已移除，游戏文件保留。

游戏移植自 `GK2026-games/games/floor-battle`，采用三层纸城屋顶、可碎地砖、弹跳砖和爆裂砖。桌面用 WASD 或方向键移动，空格跳跃。触屏横屏游玩，左下摇杆移动，右下按钮跳跃。单人挑战有三位 AI 对手，可以离线开赛。

联机大厅列出 `lianqiu-floor-battle-v2` 的公开待开房间。2–4 名真人参赛，空位留空。房主确认所有成员在线和准备后锁房开赛，负责地砖、淘汰和结算。成员的准备选择随递增版本发给房主，由房主确认。普通玩家离房即淘汰，短暂掉线有 8 秒恢复时间。房主离开后结束本局，由新房主在大厅重新开赛。凭证和 SDK 从园区共用入口加载。

## 随包资源

- 游戏页面、规则、渲染与 WebP 美术来自 `GK2026-games/games/floor-battle/src/`。联机传输基于同仓库 `games/thunder-wing/multiplayer/` 的房间和帧同步适配。
- `vendor/` 包含原作依赖的 Three.js 0.179.1 浏览器模块、`RoundedBoxGeometry` 和 MIT 许可证。几何扩展的导入路径改为本地相对路径。[Three.js 0.179.1](https://github.com/mrdoob/three.js/tree/r179)
- GOBE SDK 沿用园区的 14.0.1.300 随包文件。[SDK 来源记录](../../multiplayer/vendor/README.md)

从园区根目录运行 `node --test activities/floor-battle/tests/*.test.js` 验证模拟和多人协议。测试中的 GOBE 客户端是替身。实际部署从同一目录提供园区与游戏文件，并沿用园区游客凭证服务的 CORS 和 CSP 配置。
