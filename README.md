# 三体宇宙

[进入网站](https://allanzhang.github.io/threebody-guide/) · [按卷阅读](https://allanzhang.github.io/threebody-guide/reader/) · [从质子到生态球](https://allanzhang.github.io/threebody-guide/cosmos/?route=12&event=sophon-thread&follow=1) · [交互剧场](https://allanzhang.github.io/threebody-guide/scenes/)

刘慈欣《地球往事》三部曲的非官方中文读者站。跟着原作的讲述顺序阅读，也可以按事件、文明和尺度重新组织故事。全站含剧透，防剧透模式限于按卷阅读页。

![三轮恒星下的远方世界](public/universe/trisolaris.webp)

## 从哪里开始

| 入口 | 阅读和操作 |
| --- | --- |
| [按卷阅读](https://allanzhang.github.io/threebody-guide/reader/) | 三卷 95 段原创导读，每段含梗概、细节、解读、问题和资料入口。可按段解锁，支持本地续读。 |
| [三日之下](https://allanzhang.github.io/threebody-guide/trisolaris/) | 沿三体游戏、通信和文明遗迹走过 15 个时刻。切换处境想象与原著依据，查看同一场景的两个机位。 |
| [宇宙星图](https://allanzhang.github.io/threebody-guide/cosmos/) | 在全知和五种局部视角间切换。八纪元全程、14 条主题航线、最多 36 站的自编航线。切换事件顺序、公元纪年、信号光程和船内时间。 |
| [时间深处](https://allanzhang.github.io/threebody-guide/epochs/) | 比较六组时钟，沿第一舰队的六次测距回看地球历史，追踪五种观察者的 38 次重要转折。 |
| [史诗场景](https://allanzhang.github.io/threebody-guide/scenes/?scene=fleet) | 25 幕可旋转、拖动、全屏、连播的实时场景。144 个分镜，85 个有对应镜头的事件可以双向定位。 |
| [纪元时间线](https://allanzhang.github.io/threebody-guide/timeline/) | 八个纪元、220 个事件、50 个关键事件。故事推进、平行事件和跨卷呼应分别标注。 |
| [关系图谱](https://allanzhang.github.io/threebody-guide/graph/) | 从人物、场景、分段或概念查看相邻内容。全图 740 个节点、4,570 对去重关系，支持检索、平移、缩放和全屏。 |
| [宇宙档案](https://allanzhang.github.io/threebody-guide/archives/) | 13 组文明及群体、10 个组织、44 个地点和 21 艘舰船或舰队。另有 69 个人物条目、187 个概念和 45 篇专题。 |
| [实验室](https://allanzhang.github.io/threebody-guide/lab/) | 对照信号往返、日光编码、两地十分钟、两舰表决、七道童话谜题、黑域与四维截面。 |
| [文明网络](https://allanzhang.github.io/threebody-guide/network/) | 调节 3 至 12 个文明的通信选择与技术变化，比较 120 年的推演记录。只用于比较模型假设。 |
| [星际航行](https://allanzhang.github.io/threebody-guide/voyage/) | 七个目的地、七档速度，比较地球时间、船上时间和最快回信时间。 |
| [尺度换算](https://allanzhang.github.io/threebody-guide/voyage/scale/) | 从质子到可观测宇宙共 20 个长度参照，可选取任意两个比较倍率。 |
| [三体模拟器](https://allanzhang.github.io/threebody-guide/simulation/) | 比较三组初值的运动轨迹，可拖动天体、调节偏移和分享采样时刻。 |

按 `/`、`⌘ K` 或 `Ctrl K` 打开全站搜索。收藏、阅读进度、航线、片段与探索记录仅存于当前浏览器。[探索记录](https://allanzhang.github.io/threebody-guide/log/)可以清除足迹，保留收藏和阅读进度。环境声默认关闭，由浏览器在点击后合成，随观察者变化。

## 内容编排

| 卷 | 目录依据 | 导读 | 事件 |
| --- | --- | ---: | ---: |
| 《三体》 | 从汪淼的调查开始，35 章和尾声 | 36 | 61 |
| 《黑暗森林》 | 序章和上、中、下三部，按人物与纪年细分 | 25 | 66 |
| 《死神永生》 | 六部的时间、地点段落，纪年表和回忆录作为叙事框架 | 34 | 93 |

参考[三卷合订本目录](https://www.dedao.cn/ebook/detail?id=qPKdG1m9B8MaveyJdxRzNnKYlqgVZ3kQBml0o5pL7E4m1r26kQjXDAPObGkYgJ4p)和[第三卷分部目录](https://www.yuntaigo.com/book.action?recordid=bmtvbG9saGM5Nzg3MjI5MTY3NjE1)，结合公开可检索的文本梳理关键情节。第二卷的 25 段由本站划分。版本间的分段、用词与页码可能不同。本站提供原创导读及读者解读，不提供原著全文。

剧情中的证据、人物的推断与本站的假设分开处理。星图以叙事节点组织平行线，观察者只看到本端已经取得的信息。故事方位和摄影机的运动经过编排。距离换算以标尺为准，时间对照只采用有依据的端点。

## 本地运行

使用 Node.js 22 和 npm。部署沿用 Astro 5 静态构建。

```bash
npm ci
npm run dev
```

默认开发地址为 [http://127.0.0.1:4321/](http://127.0.0.1:4321/)。`npm ci` 在 Git 工作区运行时也会安装仓库已有的提交前校验钩子。

```bash
npm run validate
npm test
npm run check
```

`npm run check` 顺次执行内容校验、校验器自检、单元测试、静态构建及站内地址巡检。单独运行 `npm run check:dist` 会检查现有的 `dist/`，应与构建时使用相同的环境变量。

## 部署和验收

仓库现有的 [GitHub Pages 工作流](.github/workflows/deploy.yml) 在推送至 `main` 后运行。以下命令按线上路径在本地构建和预览。

```bash
export SITE_URL=https://allanzhang.github.io
export BASE_PATH=/threebody-guide
npm run check
npm run preview -- --host 127.0.0.1 --port 4322
```

需要测试浏览器交互时，在另一终端从项目根目录运行。Playwright CLI 和 Chrome 为这一步的本机工具。四份脚本都只对本地预览地址运行。用独立会话执行，避免浏览历史影响初始状态。

```bash
playwright-cli -s=threebody-qa open http://127.0.0.1:4322/threebody-guide/ --browser=chrome
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-smoke.js
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-world.js
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-cinema.js
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-audit.js
playwright-cli -s=threebody-qa close
```

- `browser-smoke` 检查阅读、收藏、检索、图谱、实验、航行和小屏导航。
- `browser-world` 逐段检查导读，遍历事件、观察者、三体文明史与时间对照，验证信息隔离和链接落点。
- `browser-cinema` 检查分镜、重演、回读、双机位和全屏。在关闭 WebGL 的独立会话中还可验证轻量投影。
- `browser-audit` 遍历站点地图。所有页面均检查窄屏和桌面，主要页面增加平板和宽屏检查。站外资料不在自动巡检范围内。

## 内容与实现

- 内容数据在 [content](content/) 中，书、纪元、事件、概念、人物之间使用稳定的 ID。专题按 ID 引用其他内容。编辑条目时需同时维护双向关系。
- 交互图谱、搜索和站点地图按内容生成。所有内部地址由 `pageUrl`、`imageUrl` 处理部署前缀。
- [引力计算](src/lib/gravity.mjs) 使用平面等质量牛顿引力与速度 Verlet 积分。显示轨迹使用模型单位，遇到过近距离会停在最后一对完整采样点。
- [航行计算](src/lib/voyage.mjs) 使用直线匀速近似。天体位置与镜头动画为艺术示意，忽略加减速、引力、宇宙膨胀和天体相对运动。
- [宇宙尺度](src/lib/scale.mjs) 给出每个参照的量纲、取值和来源。图形为独立构图的程序模型，实际倍率以对数标尺与表格为准。
- 启用减少动态效果时，自动镜头和轨道演示保持静止，读者可主动操作。没有 WebGL 2 的浏览器使用航行静帧和二维点云投影。
- 静态场景与人物图集在 [public/universe](public/universe/)，首屏预览为运行所需的小图。地球轮廓来自 Natural Earth 的公开地理数据，[数据许可](public/universe/land-license.txt) 随站发布。
- [实时场景](src/lib/cinema/)使用 Three.js 与 GLSL 生成几何、镜头、光照和材质。渲染器按需加载。[Three.js 许可](public/three-license.txt)随站发布。
- 场景与人物插图使用图像生成工具制作，保留运行时使用的 WebP。星系丝状结构、地下树城、木星掩体、月下童话与古城遗迹各自构图，人物画像统一使用暗色背景和侧向光。插图及镜头均为读者的视觉想象。
