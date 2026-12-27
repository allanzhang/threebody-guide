# 三体宇宙

[进入网站](https://allanzhang.github.io/threebody-guide/) · [星际航行](https://allanzhang.github.io/threebody-guide/voyage/) · [宇宙尺度](https://allanzhang.github.io/threebody-guide/voyage/scale/) · [三体模拟器](https://allanzhang.github.io/threebody-guide/simulation/)

基于刘慈欣《三体》《黑暗森林》《死神永生》的非官方中文读者图鉴。全站包含剧透。情节按三部曲整理，解读代表本站的一种读法，科学资料与小说设定在正文中分别说明。

![巨行星下的三轮恒星与观测者](public/universe/trisolaris.webp)

## 阅读与探索

| 入口 | 可以做什么 |
| --- | --- |
| 首页 | 通过左右箭头或触屏横滑巡游五个场景，点场景名读对应词条。下方是三卷导读和纪元预览 |
| [宇宙星图](https://allanzhang.github.io/threebody-guide/cosmos/) | 选择五个观察视角、全程或四条主题路线，切换银河、恒星际、太阳系和地球四种尺度。图上距离、航迹和时长经过压缩，不能作实测数据使用 |
| 按卷阅读 | 三卷 95 个原创导读段落，分别对应第一卷 35 章与尾声、第二卷序章与三部的 25 个阅读段、第三卷 34 个时间地点段落。按段解锁只在阅读页生效，离开时会提示 |
| 宇宙档案 | 8 组文明与群体、10 个地点、7 艘舰船或舰队，链接星图与事件 |
| 史诗场景 | 6 个程序绘制的交互场景，拖动旋转、切换观察角度、拖动进度 |
| 宇宙实验室 | 信号往返、黑暗森林博弈、黑域、四维球切片。博弈权重是思想实验的假设 |
| 星际航行 | 选择七个目的地与七档速度，对照地球、船上经过的时间和最快回信时间。按住画面拖动可改变视角 |
| 宇宙尺度 | 从质子到可观测宇宙切换 14 个三维模型。拖动对数标尺，或在尺度表任意选择两段长度做等比例换算 |
| 三体模拟器 | 观察八字、等边三角和双星加远星三种初值，拖动天体，调节偏移，对比两组轨迹。可从[第十个模型时间单位](https://allanzhang.github.io/threebody-guide/simulation/?sample=10)接着看 |
| 纪元时间线 | 八段叙事共 105 个事件，可筛出 35 个关键事件。外链到事件时自动展开正文 |
| 人物档案与宇宙百科 | 30 位人物和 132 个概念，支持分类、名称与别名筛选。62 个概念列出科学资料链接 |
| 关系图谱 | 从一个焦点查看邻居，或切换主线和全景。全量图有 303 个节点、1,625 条去重关联，支持检索、平移、缩放和全屏 |
| 深度解读 | 18 篇专题可按卷筛选，文末链接人物、概念、时间线和导读。预测问题专题与模拟器使用同一份数值计算 |

按 `/`、`⌘ K` 或 `Ctrl K` 打开搜索，用方向键选择结果，回车打开，Esc 关闭。收藏写入当前浏览器的本地存储，清除站点数据后会丢失。环境音默认关闭，由浏览器在点击后合成。网站没有登录服务和云端收藏。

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

需要测试浏览器交互时，在另一终端从项目根目录运行。Playwright CLI 和 Chrome 为这一步的本机工具。两份脚本均限定本机地址，使用独立会话，不操作日常浏览器的收藏。

```bash
playwright-cli -s=threebody-qa open http://127.0.0.1:4322/threebody-guide/ --browser=chrome
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-smoke.js
playwright-cli -s=threebody-qa run-code --filename=scripts/browser-audit.js
playwright-cli -s=threebody-qa close
```

第一份脚本检查阅读、收藏、检索、图谱、实验、航行和小屏导航。第二份从本地站点地图提取路径，在 320 到 1920 像素的多个视口检查标题、资源、横向溢出及主要控件重叠。站外资料链接不在自动巡检范围内。

## 内容与实现

- 内容数据在 [content](content/) 中，书、纪元、事件、概念、人物之间使用稳定的 ID。专题按 ID 引用其他内容。编辑条目时需同时维护双向关系。
- 交互图谱、搜索和站点地图按内容生成。所有内部地址由 `pageUrl`、`imageUrl` 处理部署前缀。
- [引力计算](src/lib/gravity.mjs) 使用平面等质量牛顿引力与速度 Verlet 积分。显示轨迹使用模型单位，遇到过近距离会停在最后一对完整采样点。
- [航行计算](src/lib/voyage.mjs) 使用直线匀速近似。天体位置与镜头动画为艺术示意，忽略加减速、引力、宇宙膨胀和天体相对运动。
- [宇宙尺度](src/lib/scale.mjs) 给出每个参照的量纲、取值和来源。图形为独立构图的程序模型，实际倍率以对数标尺与表格为准。
- 启用减少动态效果时，自动镜头和轨道演示保持静止，读者可主动操作。没有 WebGL 2 的浏览器使用航行静帧和二维点云投影。
- 静态场景与人物图集在 [public/universe](public/universe/)，首屏预览为运行所需的小图。地球轮廓来自 Natural Earth 的公开地理数据，[数据许可](public/universe/land-license.txt) 随站发布。
