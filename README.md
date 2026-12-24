# SIOC生活指南

上海有机所同学个人维护的非官方网站，分享学习资料和校园生活经验。

## 网站内容

- [第一次来所](index.html#visit) 按园区提供地址复制、到所路线、3D 导览、食堂和宿舍实拍入口。
- [双园区 3D 导览](life/campus.html) 点击楼体或深绿标注即可对照室内实拍与 3D 模型，关闭后回到原来的园区视角。
- [住宿指南](life/accommodation.html) 提供房型、费用和 3D 看房。7 处住宿共 14 个场景，可旋转、俯视、隐藏上铺，或对照 21 张照片查看同一角度。
- [餐饮攻略](life/food.html) 可按园区、楼号、路名或菜品搜索，另列缺少近期确认的往届推荐。
- [交通出行](life/transportation.html) 提供到所、跨园区和去蓝湾天地的出行参考。
- [休闲运动](life/entertainment.html) 介绍运动场地和活动报名渠道。
- [文献检索与传递](study/resources.html#library) 提供馆藏查询、数据库和文献传递入口。
- [课程资料](study/courses.html) 支持按教师、课程简称与资源名搜索，筛选条件可以用网址分享。
- [学业清单与模板](study/resources.html) 收录开题、中期、转博与毕业清单，以及课程、组会和计算实验记录模板。勾选项仅保存在访问者浏览器中。
- [枫林生活指南](life/fenglin.html) 按进门方向标出常用楼栋，区分图书馆开放时间和文献服务时间。
- [临港生活专区](life/lingang.html) 提供自习、食宿、运动、门禁取件、上网和 45 张园区实拍。楼层按同学反馈标注月份，开放和入住以最新通知为准。
- [猫猫图鉴](life/cats.html) 点卡片看档案，左右滑动切换。仅点原图链接才下载大图。

## 如何访问

网站已部署在GitHub Pages上，您可以通过以下链接访问：
[SIOC生活指南](https://jiaodu1307.github.io/sioc-life/)

## 本地开发

1. 克隆仓库：
```bash
git clone https://github.com/jiaodu1307/sioc-life.git
```

2. 使用任意HTTP服务器运行网站，例如使用Python：
```bash
python -m http.server
```

3. 在浏览器中访问 `http://localhost:8000`。

提交前在仓库根目录运行 `node tools/check-site.cjs`。它检查站内链接、锚点、模块、图片和课程附件，无需安装依赖。稀疏检出时，未下载的附件只能核对 Git 记录。校验不覆盖外部站点或文件内容。

首页搜索支持同名楼号、常用问句和园区名称。改动后运行 `node tools/check-search.mjs`。每学期核对 [研究生部通知](https://sioc.cas.cn/yjsb/tg/jxjw/) 和课表原件。首页 `#term-notice` 只在 `data-until` 指定的北京时间之前显示，过期后同时从搜索移除。换通知时一并更新标题、网址、时间和搜索词。

## 贡献

如果您发现任何需要更新或补充的信息，欢迎提交Pull Request或提出Issue。

## 如何添加内容

### 课程与学业资料

- 在 `assets/data/courses.json` 中编辑 `compulsory` 或 `elective`。同一门课程的多个文件放进同一个 `resources` 数组。条目使用 `text` 和 `link`，网盘链接另加 `"isExternal": true`。没有公开资料时留空数组，勿填 `#`。简称可填在课程的 `aliases` 数组中。
- Git LFS 保存的大文件在 Pages 上可能只返回百余字节的指针。当前物理有机化学（A）使用 GitHub 的原始媒体链接。更换文件后请核对实际下载大小和文件类型。
- 空白 Markdown 模板放在 `study/templates/`，在 `study/resources.html` 中增加带 `download` 的链接。保留仓库根目录 `.nojekyll`，让 GitHub Pages 按原文件提供下载。
- 首页搜索时读取课程、餐饮、宿舍 JSON 和园区模型数据。索引完整且仅有一条匹配时回车直达，匹配多项时可用方向键选择。首页与课程页共用 `assets/js/course-index.js` 中的课程关键词与格式。新增学业主题时，在 `assets/js/index.js` 中补上关键词和锚点。清单勾选状态按复选框的 ID 保存，改文字时尽量保留原 ID。
- 只提交可公开分享的内容。优先链接研究生部的表格和当期通知。请勿提交未获授权的课件、试题、软件、填好的表格、实验数据、私人路径或联系方式。

### 宿舍模型与实拍

[临港 3 号楼](life/accommodation.html?room=outside-g) 默认打开整间卧室。加 `&view=inside` 可沿过道移动。第 5–7 张照片共用这个模型，床、桌、柜分别对应三个机位。朝向和间距根据阳台门及窗帘位置估算。第 1–4 张仍单列为样板间，未推定其与卧室的连接关系。园区和宿舍通过 `campus-data.js` 的 `places[].room` 关联。

[四号楼示例](life/accommodation.html?room=inside-b&photo=1&view=photo) 中，`room` 取自住宿 JSON 的 `id`，`photo` 从 1 开始，对应相册顺序。`view` 可用 `photo` 或 `plan`，省略时打开立体视图。模型脚本只在看房时加载，优先用 WebGL，不支持时用 Canvas 2D 软件渲染。站点镜像和单文件园区导览也支持点楼看室内。

模型依据已有照片估算比例，不能用于测量。同一处住宿有多种房型时按照片分别建模，不推断未拍到的床位、房间连接关系或楼栋分配。更新图片时同步检查 `assets/js/room-layouts.js`、`room-lingang.js`、`room-shuangfeng.js` 的机位和 `room-photos.js` 的照片标题，文件中的照片序号从 0 开始。用 Node.js 24在根目录运行 `node tools/check-rooms.mjs`，检查每张实拍的机位、缩略图和各视角渲染结果。

### 图片

缩略图随仓库发布，无需线上构建。更新临港、猫猫、餐饮或宿舍的 JPG 后，在装有 Node.js 和 sharp 的环境中运行 `node tools/thumbnails.cjs`，将对应的 WebP 与原图一起提交。只更新图鉴卡片可运行 `node tools/thumbnails.cjs --cat-cards`。只更新宿舍照片可运行 `node tools/thumbnails.cjs --dorms`，它仅处理 `assets/data/accommodation.json` 中列出的照片。请先检查原图是否含定位、证件、人脸或其他不适合公开的信息。

### 猫猫图鉴 (cats.html)
编辑 `assets/data/cats.json` 添加新猫猫条目。格式如下：

```json
{
  "name": "猫猫名字",
  "image": "../assets/images/cats/主页/猫猫照片.jpg",
  "details": {
    "别称": "猫猫别称",
    "性别": "性别",
    "年龄": "年龄",
    "毛色": "毛色",
    "特征": "特征描述",
    "性格": "性格描述",
    "绝育": "是否绝育",
    "关系": "与其他猫的关系",
    "状态": "流浪/领养"
  }
}
```

### 临港生活专区

为方便弱网查看，`life/lingang.html` 直接列出楼层和餐次。更新临港信息时，同步修改 `assets/data/accommodation.json` 中的 `allocation` 和 `life/food.html` 中的开餐告示，并运行 `node tools/check-site.cjs` 核对。修改模型后运行 `node tools/pocket.cjs` 更新离线导览。

### 餐饮攻略

每个地点在 `assets/data/food.json` 中占一项。下面是临港食堂的精简示例。

```json
{
  "campus": "lingang",
  "category": "所内",
  "name": "2 号楼食堂",
  "tags": ["食堂"],
  "address": "奉贤区平峰路90号 · 2号楼",
  "shortReview": "首年计划先启用一楼，开放情况以当日通知为准。",
  "place": 2,
  "source": "所方公告（2026 年 7 月）",
  "sourceUrl": "https://sioc.cas.cn/news/tzgg/202607/t20260702_8237169.html"
}
```

- `campus` 使用 `fenglin` 或 `lingang`，`category` 使用“所内”或“所外”。
- 园区内可用 `place` 关联模型中的建筑编号。周边店铺用 `mapQuery` 指定包含城市、店名和分店的地图搜索词，或用 `mapUrl` 提供地图链接。
- 尽量同时填入 `source` 和 `sourceUrl`。只有往届记录、缺少近期营业依据的店铺加上 `"historical": true`。旧价格填在 `pastPrice` 中。
- 图片可选，单张用 `image`，多张用 `images` 数组。请使用相对于 `life/food.html` 的路径。
- 更改后用首页搜店名，检查园区筛选与分享链接，并更新餐饮页的整理日期。

### 园区模型

- `assets/js/campus-data.js` 保存两套园区数据。每栋楼的 `blocks` 参数依次为编号、平面横纵坐标、宽、深、示意层数和外观样式。同一编号可以有多个楼体。编号只在本园区内有效，未确认楼号的建筑可通过 `title` 指定显示名。
- `places` 保存地点说明和参考链接。楼标在小屏重叠时，可用 `roof: [x, y, z]` 指定楼顶的落点。`sources` 保存园区资料来源。临港参考现场导览牌，枫林参考所方照片、中科院会议手册、卫星图及 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 的街区数据。枫林模型的局部横轴沿零陵路指向枫林路，俯视时按约 22° 的夹角校正北向。补全楼位和用途时请一并更新依据，避免将规划状态写成已开放。
- `campus-model.js` 生成几何模型，`campus-fenglin.js` 和 `campus-lingang.js` 分别绘制两园区可辨认的外墙和门牌，`fenglin-landmarks.js` 绘制所牌和建所 70 周年草坪装置，`campus-renderer.js` 实现 WebGL 和无 WebGL 时的绘制，`campus.js` 处理交互和分享链接。无需安装 3D 库或构建工具。首页按楼号和地点名称自动生成索引。遇到两个园区共用的楼号会提示选择园区。使用 `title` 的地点只按名称索引，避免把内部编号当作楼号。
- 园区默认标注主要地点。点带方块的绿色楼标或对应楼体，可对照实拍和模型。也可通过“找楼栋或地点”选择。旋转、缩放、俯视、标注和分享在“地图工具”中。进入楼内后，辅助操作收在“更多工具”里。
- `places[].indoor` 关联实拍列表、指南及按需加载的模型组。临港 1 号楼的阶梯教室 02 和北侧休息区见 `room-study.js`。2 号楼的乒乓球馆、羽毛球馆、镜面活动室和台球馆见 `room-activities.js`、`room-badminton.js` 与 `room-billiards.js`。新增地点请追加到列表末尾，保留旧链接顺序。临港 3 号楼、枫林 6 号楼和所公寓沿用住宿数据。枫林 4 号楼的实拍与模型也由住宿数据提供。西侧长楼的轮廓可见，楼号未获现场确认。`candidate` 指定默认中性名称。选中该楼先显示推测依据，明确点击室内入口才打开房间。
- 例如 [临港 2 号楼舞蹈房](life/campus.html?campus=lingang&place=2&interior=3) 中，`interior` 从 1 开始，指该楼选项在页面中的顺序。省略此参数时只定位楼栋。在线版按需加载模型，`room-stage.js` 负责两处看房页面共用的拖动、缩放、视角和漫游操作。
- 启动本地 HTTP 服务后可打开 `life/campus.html?campus=lingang&place=2` 和 `life/campus.html?campus=fenglin&place=7` 检查楼栋高亮、标注、俯视和关联链接。
- 枫林的 `context` 是不参与点选的灰色楼体。已知用途但无法定位的地点只加入 `places` 并设置 `unlocated: true`，核实后再补楼体。已有候选但未证实的楼位请保留 `candidate` 提示，不提供确定的到楼路线。所公寓、4 号楼与 6 号楼分别见[研究生部通知](https://sioc.cas.cn/yjsb/tg/xsbg/202112/t20211213_6297683.html)。[球场西侧长楼轮廓](https://www.openstreetmap.org/way/372649208)没有楼号，北邻[枫林路 300 号的 4 号楼](https://sthj.sh.gov.cn/cmsres/34/348ded62ab3d4bedb129b6060f37471e/005407980934a22c31554fd1fd72646f.pdf#page=20)属于其他单位。用 `life/campus.html?campus=fenglin&view=plan` 可分享正北朝上的俯视图。两园区均可用“复制链接”分享园区、选中楼栋、俯视或近景模式。

### 评论区

首页和生活栏目共用 `assets/js/common.js` 中的 Giscus 配置，点击“加载评论”后才请求第三方脚本，若无法连接可直接打开 GitHub 讨论。原有讨论按网页路径匹配，调整文件名时请确认历史评论仍能访问。

### 低流量访问与离线导览

- [单文件导览](life/pocket.html) 内置两个园区的模型、楼内模型、对应实拍预览和到所换乘路线。下载后可在支持 JavaScript 的浏览器打开。高清原图、其他攻略和站外链接仍需联网。修改模型、交通页或共用样式后运行 `node tools/pocket.cjs` 更新，提交前用 `node tools/pocket.cjs --check` 检查同步状态。
- `places` 中的室外地标使用 `title`、`point: [x, y, z]` 和独立编号。90 对应各园区入口，枫林的 91 和 92 对应草坪与篮球场，临港的 92 对应 4 号楼旁的室外球场。临港默认显示秋季场地，选择 22–25 号楼时才恢复 3 月导览牌上的规划楼体。用 `life/campus.html?campus=fenglin&place=2&focus=1` 测试近景旋转和分享。标注和相对尺寸只用于辨认。
- 在支持 Service Worker 的安全上下文中，`sw.js` 为本站访问过的页面、脚本、样式、列表和缩略图保存副本。通常先展示缓存，再后台检查更新。刷新页面可请求新版本。浏览器可能清理缓存，出发前建议单独下载离线导览。课程附件、原图、查询字符串和第三方资源不写入此缓存。改动不兼容时更新脚本中的缓存版本。
- 可用 `node tools/mirror.cjs --check` 检查镜像资源，再执行 `node tools/mirror.cjs ../sioc-life-mirror` 输出到仓库外的新目录。把目录内的文件上传到支持 UTF-8 路径、WebP 和原生 ES 模块的静态主机，入口为 `index.html`。镜像保留实拍和预览图，课程附件从原站或原有外部链接下载，讨论直接跳转 GitHub。为避免跨站路径冲突，镜像不注册原站缓存或加载嵌入式讨论。脚本不上传文件，也不配置域名。
