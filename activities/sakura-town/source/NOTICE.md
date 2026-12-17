# 来源与许可

练秋湖 D 区版新绘了朱漆牌楼、八角宫灯、云纹挂锦、花窗与铺石纹样。灯会与虚拟园区共用这些模型和材质。下文记录沿用的原作素材和许可。

场景建筑、商店、树木及赛璐璐渲染模块改编自 Sakura Crossing，Copyright (c) 2026 Kenton Wang，采用MIT许可。点灯版本进一步改编其神社的鸟居、拜殿、手水舍、石灯笼、绘马架和御神签造型，并借鉴商店街、河道和祭典场地的布景。原许可保留于 `licenses/sakura-crossing.txt`，发行构建包含 `public/licenses/sakura-crossing.txt`。未使用其独立授权音轨。

小星球的分区布局及球面切向运动、方向平行运输的数学实现参考用户指定的 Yarn Planet（毛线星球，Copyright (c) 2026 Maker Jackie，MIT）。本版另参考其区域复苏机制：未恢复区域呈纸面线稿，点灯后沿球面扩散色彩，并以柔和边缘过渡回原有画面。相关许可保留于 `licenses/yarn-planet.txt` 与发行构建的 `public/licenses/yarn-planet.txt`。本版本使用自己的日式场景、点灯规则、现有VRM及材质，不包含参考项目的剧情、角色或音乐。

009、005、003的原始VRM与动作数据复制自用户指定的 `after-5cm`。模型的用户提供来源、嵌入的VRoid Hub许可元数据及已知限制见 `public/models/unfallen/README.md`；该记录不等于独立核验原始来源。Mixamo走跑动作从Three.js官方r180 Xbot示例提取，只用于游戏动画，不作为通用动作资产库重新授权；详情见 `public/animations/README.md`。

本项目新增的点灯规则、球面地图拼装、触控、界面与合成声音不包含原项目剧情或商业配乐。背景音乐《春夜散步》（`public/audio/sakura-lanterns.wav`）为本游戏原创作曲及程序合成，无第三方音乐、录音、采样或人声；生成脚本为`scripts/generate-music.mjs`，来源及使用说明随音轨保留于`public/audio/README.md`。

Three.js、three-vrm和Vite各自许可保留于 `public/licenses/`。构建包保留模型、动画与许可说明，发布时应一并分发。
