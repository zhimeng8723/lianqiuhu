# 练秋湖小镇开发规范

## 项目概览与代码组织

- **真实入口与加载顺序**：从 `index.html` 确认脚本与样式入口。园区核心脚本通过 `<script defer>` 按依赖顺序加载，修改时必须保留加载顺序：
  - 渲染与画质：`assets/renderer.js`、`assets/district-light.js`、`assets/spatial-lod.js`、`assets/render-settings.js`、`assets/lake-shaders.js`、`assets/lake-post.js`、`assets/webgpu.js`、`assets/webgl.js`
  - 园区几何与坐标：`assets/urban-quarter.js`、`assets/plan.js`、`assets/architecture.js`、`assets/plaza-station.js`、`assets/station-halls.js`、`assets/fountain-court.js`、`assets/island.js`、`assets/campus.js`（坐标、地面高度、水域与站点查询统一沿用 `Campus`）
  - 漫游、方向与音频：`assets/orientation.js`、`assets/music.js`、`assets/tour.js`
  - 性能调试：`assets/render-debug.js`、`assets/render-benchmark.js`（URL 附带 `?debug=1` 启用）
- **模块与路径规范**：
  - 根包声明 `"type": "module"`。新增浏览器 ES 模块使用 `.js` 和显式相对路径；Node 工具与 CommonJS 测试使用 `.cjs`。
  - 所有静态资源与动态 `import()` 使用相对路径，确保兼容静态托管的子目录部署。静态发布目录包含 `index.html`、`assets/`、`activities/`、`game-assistant/` 和 `multiplayer/`。
- **职责分离与编码风格**：
  - 单一模块负责一类行为；函数名表达动作，变量名标明含义，时间（如 `Ms`）、角度（如 `Rad`/`Deg`）等易混淆数值标明单位。修改既有文件时沿用局部风格，控制格式化差异。
  - 将判分、计时、物理和规则计算与 DOM、渲染及网络收发分离，共用规则放在调用方可复用的模块中。帧循环内禁止重复绑定事件、创建材质或重建场景。

## 目录与现有子系统

| 路径 | 职责 |
| --- | --- |
| `assets/` | 园区三维场景、WebGPU/WebGL 2 渲染器、漫游控制、虚拟世界切换、音频与界面 |
| `activities/` | 各地标玩法模块，按英文短横线 ID 分目录存放（当前包含 `train-snake`、`monster-rise`、`lake-royale`、`cf-trial`、`kart-race`、`yugong` 及共用 `table-frame.js` 的 `gomoku-table`、`spider-table` 等） |
| `game-assistant/` | 各地标玩法共用的悬浮助手（`mountGameAssistant`）及攻略面板 |
| `multiplayer/` | 游客凭证配置（`config.js`、`backend-session.js`）、华为 GOBE 客户端（`gobe-client.js`、`service.js`）、园区同步（`park.js`）及随包 SDK（`vendor/GOBE.js`） |
| `tests/` | 基于 Node.js 内置 `node:test` 的回归测试（另有部分玩法内嵌 `*.test.cjs`） |
| `tools/` | 本地静态开发服务器（`dev-server.cjs`）、园区轻量资源烘焙与自动化检查脚本 |
| `Skills/huawei-playloop-multiplayer/` | 华为 GOBE 联机接入、消息限额与验收规范 |

## 新增或修改地标小游戏

1. **目录与宿主登记**：为玩法分配稳定的英文短横线 ID（如 `cf-trial`、`kart-race`），在 `activities/<id>/` 内放置入口、规则、样式及专用资源。由 `assets/tour.js` 统一登记活动 ID、所属地标、可达触发点、半径、关卡参数及按需 `import()` 加载函数；多个点位可复用同一玩法。
2. **入口与虚拟世界边界**：步行到触发范围时展示入口，由玩家主动触发（支持按钮与桌面快捷键如 `F`/`E`，小火车站台须同时保留「乘车游览」与试炼入口）。明确玩法是否仅在虚拟世界（戴镜状态）开放，交接输入前保存返回点、朝向、漫游状态及当前视距/画质设置。
3. **统一生命周期**：入口遵循 `start({ host, level, signal, finish })` 约定。宿主按需提供场景、输入、音频或联机能力；玩法通过 `finish({ status, score })` 上报结算或退出（主动退出可省略分数），并响应 `AbortSignal` 停止。需要悬浮攻略或快捷返回的地标玩法接入 `game-assistant/index.js` 的 `mountGameAssistant`。
4. **单路径恢复与资源释放**：加载中取消、加载失败、正常结算与主动退出必须走同一条恢复路径。宿主作废过期加载并保证只消费一次结果；玩法负责解绑事件、定时器与动画，释放自建渲染/音频资源，退出 Pointer Lock。恢复相机、焦点、摇杆、视距与音频后，玩家可继续漫游并反复再次进入。
5. **共用场景资源维护**：`monster-rise` 与 `lake-royale` 共用烘焙后的轻量园区模型与高度图。若调整了园区地形、建筑或树木布局，需运行 `node tools/bake-monster-campus.cjs` 更新 `activities/monster-rise/assets/campus.{json,bin.gz}`。直接复用主场景渲染器的玩法（如 `cf-trial`）应沿用进入前的画质与视距设置。

## 联机玩法约定

修改联机协议、凭证或服务端接入前，必须先阅读 [华为 GOBE 联机规范](Skills/huawei-playloop-multiplayer/SKILL.md)。

- 园区主房间使用 `lianqiu-legacy-tour-v2`，所有联机入口统一通过 `multiplayer/config.js` 获取游客凭证；单人模式必须可脱离联机服务独立运行。
- 多人玩法按需求选择独立 GOBE 活动房间（如 `cf-trial`、`lake-royale`）或复用主园区房间的定向通道（如 `kart-race`），并在代码与文档中明确写清：**人数上限与 AI 补位策略、权威方、个人选择（带递增版本号幂等确认）、掉线及房主离开处理**。
- 严格遵守 SDK 生命周期、连接/房间代次隔离与消息限额（`sendToClient` 单条不超过 512 字符与 512 UTF-8 字节；`sendFrame` 遵循随包 SDK 分片上限），确保重复消息与延迟回调不会破坏单调状态或重复结算。

## 输入与声音

- **触控与屏幕方向**：使用 `matchMedia('(pointer:coarse)').matches` 判断主指针是否适合触控（注意触屏电脑也可能匹配）；使用 `innerWidth < innerHeight` 判断竖屏，其余为横屏，桌面与移动端逻辑一致。
- **双端输入隔离**：所有入口、玩法操作与退出均须同时支持键鼠与触屏。切换模式、打开弹窗/助手或窗口失焦时，立即清除按住的按键、摇杆和拖动状态，确保只有当前激活模式消费输入。
- **统一音频开关**：有声玩法接入 `window.PlayloopAudio`。初始化优先读取有效的 URL 参数 `playloopSound=1|0`，其次读取 `playloop_sound` Cookie；`getEnabled()` 反映当前状态，`setEnabled(enabled)` 同步作用于实际声轨并写回 `Path=/; SameSite=Lax` Cookie。首次发声必须由用户手势触发。平台对该 API 的支持为可选，上传、源码校验和 Remix 资格独立于它。

## 构建、验证与提交

- **本地运行**：在仓库根目录运行 `npm run dev`（`node tools/dev-server.cjs`，默认 `http://127.0.0.1:4173/`，仅供可信局域网测试）。
- **自动化测试**：使用 Node.js 22 在根目录运行 `node --test` 或 `npm test`（仅依赖 Node 内置模块，无需安装 npm 依赖）。为修复的 bug 或新增回归场景补充对应测试。
- **专项产物与检查**：
  - `game-assistant/runtime/` 为随游戏发布的悬浮助手构建产物。
  - 安装 Playwright 的环境可按需运行 `node tools/check-landmark-assistants.cjs` 进行端到端验证。
- **手工与联机验收**：修改交互时，通过 `index.html` 实测单人漫游、虚拟世界切换、玩法进入/退出/再次进入，以及涉及的桌面与触屏路径。涉及联机时按联机规范以双端独立页面验证，交付说明须明确区分**自动化替身、真实 GOBE 服务与真机实测**结果。
- **Git 提交与忽略规则**：
  - 提交前审查 `git diff`，只暂存本次任务相关文件并创建简洁清晰的本地提交；无改动不提交，推送（`git push`）须由用户明确提出。
  - `references/`（实景资料与出处）、`场景校核.md`（本地场景校核笔记）、`.render-check/`、`artifacts/`、`*.log`、`.env*` 与 `.idea/` 均由 `.gitignore` 忽略，不得误提交。
  - 随游戏发布的第三方 SDK 与运行时（如 `multiplayer/vendor/GOBE.js`、Three.js、React）必须保留版本、来源与许可证记录。
