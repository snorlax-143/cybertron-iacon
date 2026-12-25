# 微缩世界 · 高清互动版

解压后双击 [index.html](index.html)，在开启硬件加速、支持 WebGL 2 的浏览器中打开。**单独复制这个 HTML 也能运行全部八景、查看模型、下载 GLB 和提示词。** 不需要安装程序、网络或本地服务器。[models](models/) 中有 **349 份 GLB**，包括 8 个整景、7 个剧情时刻或船体分层、154 个单体、13 个额外形态和 167 份对应的动作文件。动作直接存成 glTF 关键帧，包内没有影片或音轨。

只看《机器人总动员》时，双击 [WALL-E.html](WALL-E.html)。选「导览 46″」看一章，或直接打开 [旧靴中的新芽](WALL-E.html#earth/still/4)、[雨中撑伞](WALL-E.html#earth/still/10)、[三层展开](WALL-E.html#axiom/layer/2)。更多用法和 27 份模型的对应关系见 [双章说明](双章说明.md)。

## 先试这三个视角

首页默认**斜俯视**。可以先选模式，再点击场景或按数字 1–8。进入场景后仍能随时切换。左上角返回合集。

| 模式 | 按键 | 操作 |
| --- | --- | --- |
| 斜俯视 | **O** | 左键拖动环视，右键拖动平移，滚轮或双指缩放，双击物体平滑靠近。赛车开场保持俯角随车群平移，按 4 看全赛道。 |
| 随机跟随 | **F** | 再按 F 换人，同一轮随机抽取不重复。也可在名单里点名。拖动环绕，滚轮拉近，双击复位跟随角度与距离。 |
| 无人机 | **V** | 从眼前的机位接管。W / S 前后飞，A / D 横移，E 上升，Q 下降，按住 Shift 加速。拖动或方向键转向，双击对准目标。 |

触屏飞行时，左侧移动、右侧升降，另一指拖动画面转向。**空格**暂停世界，仍可换人、转动和飞行。无人机允许穿过几何体，便于查看内部结构，按 **O** 随时回到外部。

## 八个独立场景

每个独立网页也能直接离线打开。首页卡片里的「整景 GLB」提供选好的姿态和相机，场景内按 **B** 则捕获眼前这一刻。

| 独立网页 | 跟随对象 | X 触发 | 整景 GLB |
| --- | --- | --- | --- |
| [01 铁堡 5000](build/01-Iacon-5000.html) | 12 名车手 | 涡轮冲刺 | [赛道与车群](models/01-Iacon-5000.glb) |
| [02 宇宙大帝](build/02-Unicron.html) | 机械行星与两架巡航机 | 变身 | [星环展开](models/02-Unicron.glb) |
| [03 峡谷交锋](build/03-Dinobots.html) | 五只机器恐龙与大力神 | 齐攻 | [裂谷战场](models/03-Dinobots.glb) |
| [04 牧归](build/04-Highland.html) | 牧羊人、边境牧羊犬与 29 只羊 | 归拢 | [山坡牧场](models/04-Highland.glb) |
| [05 零点雨巷](build/05-Neon.html) | 跑车、机械锦鲤、摊主、食客和行人共 25 个 | 列车进站 | [南港街区](models/05-Neon.glb) |
| [06 赛博坦 · 铁堡](build/06-Cybertron.html) | 68 名机器人市民 | 点亮铁堡 | [机械城区](models/06-Cybertron.glb) |
| [07 荒废地球](build/07-WALL-E.html) | 瓦力、伊娃、哈尔 | 扫描幼苗 | [递出幼苗](models/07-WALL-E.glb) |
| [08 真理号](build/08-Axiom.html) | 瓦力、伊娃、M-O、玛丽、麦克雷船长、AUTO | 靠港 | [接驳剖面](models/08-Axiom.glb) |

想直接从角色开始，可打开 [追随牧羊犬](index.html#flock/follow/2)、[随机跟随铁堡市民](index.html#citadel/follow)、[飞越南港](index.html#rain/drone) 或 [查看车形](index.html#models/rally/1/1)。直达链接在浏览器打开时生效。

## 直接查看动作

在首页打开「模型库」，选择场景与角色，点「动作」。第一次打开时会在本机计算。可旋转、缩放、查看线框，拖动时间轴暂停在任意时刻，或选 0.25× 到 1.5× 播放。按「动作 GLB」可下载刚才播放的文件。已导出的版本都在 [动作目录](models/motion/)。

| 动作 | 网页模型库 | 带动作的 GLB |
| --- | --- | --- |
| 奥利安从车形起身、疾跑再收合 | [查看](index.html#models/rally/1/0/motion) | [奥利安](models/motion/01-Iacon-5000/01-奥利安-动作.glb) |
| 行星展开、巨人挥臂 | [展开](index.html#models/orbit/1/1/motion) · [挥臂](index.html#models/orbit/1/0/motion) | [行星](models/motion/02-Unicron/01-宇宙大帝-行星-动作.glb) · [巨人](models/motion/02-Unicron/01-宇宙大帝-动作.glb) |
| 大力神蓄力、击地、收拳 | [查看](index.html#models/rift/1/0/motion) | [大力神](models/motion/03-Dinobots/01-大力神-动作.glb) |
| 牧羊人吹哨指路，牧羊犬转向 | [牧羊人](index.html#models/flock/1/0/motion) · [牧羊犬](index.html#models/flock/2/0/motion) | [牧羊人](models/motion/04-Highland/01-牧羊人-动作.glb) · [牧羊犬](models/motion/04-Highland/02-边境牧羊犬-动作.glb) |
| 全息锦鲤游动、摆尾 | [查看](index.html#models/rain/2/0/motion) | [锦鲤](models/motion/05-Neon/02-全息锦鲤-动作.glb) |
| 铁堡旅行者行走与转身 | [查看](index.html#models/citadel/1/0/motion) | [旅行者](models/motion/06-Cybertron/01-旅行者%20·%20澄01-动作.glb) |
| 瓦力压块、伊娃接过幼苗 | [瓦力](index.html#models/earth/1/0/motion) · [伊娃](index.html#models/earth/2/0/motion) | [瓦力](models/motion/07-WALL-E/01-瓦力-动作.glb) · [伊娃](models/motion/07-WALL-E/02-伊娃-动作.glb) |
| 乘客玛丽举杯、招手 | [查看](index.html#models/axiom/4/0/motion) | [玛丽](models/motion/08-Axiom/04-乘客玛丽-动作.glb) |

每份动作取自网页模拟的一段。为方便原地观察，部分角色移除了沿路径的整体位移。使用原生 glTF 的平移、四元数旋转、缩放与变形目标，保留弯曲的围巾、尾巴和鱼鳍。行星展开每秒采样 15 次，其余每秒 30 次，播放器在相邻关键帧之间插值。部分动作首尾是不同姿态，默认播放一遍。外部软件需支持 glTF 动画与变形目标，且可能需要手动启动播放。

### 在 Blender 里检查动作

在新的空白场景中通过「文件 → 导入 → glTF 2.0」选择一份带「动作」的 GLB，拖动时间轴查看。导入前将帧率设为 30 fps，行星展开可查看第 0 到 428 帧。若播放提前回到起点，把时间轴结束帧调到动作末尾。需要切换机位时，在大纲中选择一并导入的相机。模型靠父子节点和形态键驱动，编辑时可在大纲展开「动作根节点」。

## 保存一个姿势

- 从首页进入**模型库**，在场景和角色下拉框中选目标。车手可切换人形与车形，宇宙大帝可切换巨人与行星。点「跟随」可回到场景观察这个角色。
- **J** 单独导出跟随对象。想保留变形途中、奔跑腾空或挥手瞬间，可先按空格，再按 J。**M** 在合集网页里把当前跟随对象定格到模型库。返回后恢复原有时间、镜头和播放状态。
- 点选模型部件，拖动 X、Y、Z 或输入角度。双击聚焦，右键平移，滚轮缩放。可切换材质、素模、线框，或拖开分解视图。Ctrl+Z 撤销，Ctrl+Y 重做。分解只影响显示，下载时自动合拢。
- 调姿和原始动作分别保留。编辑只改变下载的姿态副本。普通模型库的编辑在本次页面会话内保留。**定格编辑请在返回前下载**，普通编辑请在刷新前下载。手动关节旋转没有机械限位，角度过大时部件可能相交。

[单体目录](models/actors/) 含 154 个角色，[另一形态](models/forms/) 含 12 辆车和 1 颗行星。八个整景合计 7,543,330 个三角面。最大的牧场整景约 90 MB，建议在桌面浏览器导出或直接使用现有文件。

**整景、特定时刻、独立甲板、单体、另一形态以及 B / J 导出的是单帧模型**，带局部转轴、索引网格、法线、UV、内嵌 PBR 色板贴图和相机。所有文件采用节点分组，没有蒙皮。带时间轨道的文件单独放在动作目录。粒子、雨雾、水面倒影、昼夜和后期效果在网页中实时运行。外部查看器的光源和色调映射会影响显示。

静态单体以底面中心为原点，+Y 向上，+Z 朝前。节点的 `extras.worldsJoint` 标记可调局部枢轴。`scenes[0].extras` 中的 `subject`、`seconds` 和 `observation` 记录来源。`sourcePlacement` 存放旋转四元数 `[x,y,z,w]` 和位移，先旋转后平移可恢复到对应时间的原场景。车手按排分时采样，确保每个归档形态都已完整展开或收合。

动作文件的 `scenes[0].extras` 另含采样起始秒 `seconds`、时长 `duration`、每秒采样数 `rate`、归中偏移 `anchorOffset` 和轨迹 `carrier`。要把采样点放回原场景，从模型位置减去归中偏移，按该采样的 `carrier` 后四个值组成的四元数旋转，再加前三个值组成的位移。只有一条轨迹记录时，所有采样共用它。

## 其他操作

| 操作 | 按键 |
| --- | --- |
| 场景预设观察点、实时导览、重置 | 1–4、T、R |
| 导览逐帧、切换段落 | 逗号与句号、左右方括号 |
| 赛博坦和荒废地球的昼夜、赛博坦的脉冲 | N、单击城区 |
| 真理号完整船体、剖面、展开与三个单层 | Z 或点按视图名称 |
| 切换分辨率、高斯泼溅、反射追踪 | U、G、L |
| 保存无界面 PNG、隐藏界面、帮助 | P、H、? |

独立网页支持在地址末尾加 `#follow`、`#follow=2`、`#drone`、`#view=1`、`#still=1` 至 `#still=12`、`#tour` 或 `#t=38` 后打开。两章新增场景支持到 `#still=14`，真理号可直接用 `#layer=0` 至 `#layer=5`。按 T 可以随时退出实时导览。

## 源码和复现

运行时仅使用原生 JavaScript、WebGL 2 和 GLSL ES 3.00。高斯泼溅使用程序生成的三维椭球。简单光追结合屏幕深度和场景代理几何做一次反射。每秒固定模拟 60 步，每帧最多追赶四步。速度下降时自动减少采样和远处粒子。按 U 可选择 720p、1080p 或 4K，设备上限较低时会限制分辨率。

使用 Python 3.10+ 和 Node.js 20+，在项目根目录按顺序运行下列命令即可重建。普通构建不需要第三方库。

```sh
python src/build.py
node src/export.cjs
node src/export.cjs --views
node src/export.cjs --actors
node src/export.cjs --motion
python src/studio.py
python checks/package.py --check
```

做开发验证时，在 `checks` 目录执行 `npm ci` 安装锁定的测试依赖，使用本机 Google Chrome。在项目根目录执行 `node checks/verify.cjs all`，也可选 `motion`、`files`、`animation`、`controls`、`view`、`camera` 或 `speed` 单组验证。测试临时文件写到 `qa`。`motion` 检查模拟与步态，`animation` 检查导出动作与模型库播放。完整动作检查会重算并下载比对全部 167 个文件，耗时较长。

如需用本机 Blender 抽检，可在项目根目录执行以下命令。将 `sample` 换成 `all` 可检查全部 349 份 GLB。该测试只在独立的后台进程中导入模型并移动时间轴，不保存工程文件。

```sh
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python checks/blender.py -- sample
```

更换首页图时先构建场景，安装 `checks/requirements.txt` 中的 Pillow，运行 `node checks/stills.cjs --covers` 和 `python src/studio.py --refresh`。图像取自实际网页，仅用于首页卡片。

`python checks/package.py` 检查生成文件后，在上一级目录生成 `Worlds-HD.zip` 和 `WALL-E-HD.zip`，两包各附 `SHA256SUMS.txt`。`python checks/package.py --verify` 和 `python checks/package.py --verify-pair` 分别将两个压缩包逐文件与当前目录比对，也可在选项后指定压缩包路径。

[创作提示词](PROMPTS.md) · [验收与使用边界](验收记录.md)
