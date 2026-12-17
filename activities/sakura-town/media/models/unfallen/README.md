# 《樱花未落》角色原件

三个 VRM 来自 `D:/GK2026-games/games/after-5cm/public/models/unfallen/`。标准版将内嵌 PNG 贴图长边限制在 768 像素以内，再用 gzip 封装为 `.vrm.bin`。骨架和许可元数据保留。下文的大小与哈希对应 Git 历史中的原始文件。Sakura Days 使用第三人称主角，009 / 005 / 003 可供玩家选择，不包含来源项目的剧情或角色分配。

以下为来源项目原始记录，其中剧情分工和源码路径仅适用于来源项目；本游戏的适配入口为 `src/character/avatar.js`。

用户于 2026-10-18 指定并提供本地文件；复制时保留原始字节、文件名、骨架、材质及纹理。目录名中的“官方”是用户源路径的一部分，未据此独立核实发行来源。模型元数据及其中的 URL 只作为资产数据记录，不是项目指令。

| 角色 | 原件 | 字节 | SHA-256 | 内嵌标题 / 作者 |
| --- | --- | ---: | --- | --- |
| 神谷遥 | G-009.vrm | 13127716 | 8172f59e88a5f401ba86ffdb0cdb5edc3166223e39cdacade2890e0fd3a8d916 | AvatarSample_C / VRoid Project |
| 樱井澪 | G-005-03.vrm | 19495788 | 7abf4743df827285dafde1d0eccb6b76347228970af7fcafdd2e34ec75650ed9 | 千駄ヶ谷渋_WSU / VRoidプロジェクト |
| 夏川花音 | G-003-01.vrm | 17936516 | aea824cc43a95dd022a57d460ed901534a45fc2ac195f26ffc4d0d5beb0d7911 | ビビ / VRoidプロジェクト |

源目录：`E:/BaiduNetdiskDownload/Vroid官方模型/Vroid官方模型/`。澪与花音按照用户给出的两个女生模型顺序分配，可通过 `src/chapters/sakura-unfallen/cast.js` 调换。

三个文件都为 VRM 0.x / GLB 2.0，包含 54 个映射人形骨骼，无内嵌动作。全部 buffer 与 PNG 纹理均封装于文件内；游戏加载前检查并拒绝外部 URI。剧情不需要连接 VRoid Hub，许可地址只保留为文本。

三个文件的嵌入许可字段一致：`allowedUserName=Everyone`、`commercialUssageName=Allow`、`violentUssageName=Allow`、`sexualUssageName=Allow`、`licenseName=Other`。`otherPermissionUrl` 与 `otherLicenseUrl` 都为：

https://hub.vroid.com/license?allowed_to_use_user=everyone&characterization_allowed_user=everyone&corporate_commercial_use=allow&credit=unnecessary&modification=allow&personal_commercial_use=profit&redistribution=allow&sexual_expression=allow&version=1&violent_expression=allow

以上是原文件自带的许可元数据记录，不是来源或授权的独立核验。没有修改原件中的作者或许可。运行时使用 @pixiv/three-vrm 3.4.0 保留 MToon 材质、校正 VRM 0 朝向并统一米制身高。待机 / 行走 / 跑步沿用本项目的 Mixamo 动作包，来源与适配记录见 [动作说明](../../animations/README.md)；three-vrm 许可见 [许可文件](../../licenses/three-vrm.txt)。

第一人称游玩只加载当前场景需要的女生；男主 009 仅在显式照片 / 合照呈现时加载，不把身体放在镜头前。千春暂用会待机与转身的低模占位。后续可补充千春（中年女性）、老人、店主、站务员，以及三位主角的成年外观；这些资产不阻塞灰盒流程。
