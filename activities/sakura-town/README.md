# 樱花灯会 · D 区

在园区戴上眼镜，沿 D 区花街走到标有「樱花灯会」的牌楼，按 F 或点「进入樱花灯会」。游戏沿用《樱花灯会》的角色选择、操控、点灯规则、庭院机关、探索手记和结尾。点位使用 `source/src/district-layout.js`，渲染和行走高度共用随园区发布的 D 区建筑及烘焙地形。

压缩后的 VRM、动作和音乐位于 [media/](media/) 目录。素材来源见 [原项目说明](source/NOTICE.md) 和 [随包许可](media/licenses/)。D 区版在当前浏览器单独存档。

更新静态运行包时，安装 `source/package.json` 中的依赖并在 `source/` 运行 `npm run build`。也可以在仓库根目录运行 `node activities/sakura-town/source/build.cjs <已安装对应依赖的樱花灯会源码目录>`。游戏从园区的 `index.html` 启动，构建产物位于 `runtime/`。

虚拟 D 区和灯会共用新中式赛璐璐画风。朱漆牌楼、宫灯和树下花境在 `source/src/world/festival-props.js` 中建模。瓦顶和花架露台由 `source/src/world/festival-roofs.js` 沿各楼翼的实际檐口生成。更改楼翼后运行 `node tools/bake-monster-campus.cjs`，同步灯会读取的屋顶轮廓。窗棂、瓦垄、花瓣和水面纹理来自 `source/src/festival-style.js`。新游戏以纸白墨线开场，角色和交互提示保留颜色。每点亮一盏灯，附近的街景便从灯下向外恢复原色。继续游戏会恢复已点亮区域的颜色。

两处场景的樱花树由 `source/src/world/cherry-tree.js` 生成。园区把花蕊、嫩叶和树皮纹放在近景层，远处保留树形和花团。修改模型或渲染参数后，在可使用 Chrome 和 `playwright-core` 的环境中运行 `node activities/sakura-town/source/bake-park-art.cjs`，也可传入与构建命令相同的依赖目录。生成的 `runtime/assets/park-art.js` 供园区的 WebGPU 和 WebGL 2 共用。随后重新构建灯会运行包，使两处场景同步更新。
