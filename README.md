# SIOC生活指南

上海有机所同学个人维护的非官方网站，分享学习资料和校园生活经验。

## 网站内容

- [第一次来所](index.html#visit) 按园区提供地址复制、到所路线、俯视图、食堂和宿舍实拍入口。
- [双园区 3D 导览](life/campus.html) 可点选楼栋、查看俯视图，并跳转到餐饮、活动、住宿与交通攻略。
- [住宿指南](life/accommodation.html) 收录所内外房型和实拍。
- [餐饮攻略](life/food.html) 可按园区、楼号、路名或菜品搜索，另列缺少近期确认的往届推荐。
- [交通出行](life/transportation.html) 提供到所、跨园区和去蓝湾天地的出行参考。
- [休闲运动](life/entertainment.html) 介绍运动场地和活动报名渠道。
- [文献检索与传递](study/resources.html#library) 提供馆藏查询、数据库和文献传递入口。
- [课程资料](study/courses.html) 支持按教师、课程简称与资源名搜索，筛选条件可以用网址分享。
- [学业清单与模板](study/resources.html) 收录开题、中期、转博与毕业清单，以及课程、组会和计算实验记录模板。勾选项仅保存在访问者浏览器中。
- [猫猫图鉴](life/cats.html) 与 [临港图集](life/lingang.html) 点击缩略图查看原图。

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

## 贡献

如果您发现任何需要更新或补充的信息，欢迎提交Pull Request或提出Issue。

## 如何添加内容

### 课程与学业资料

- 在 `assets/data/courses.json` 中编辑 `compulsory` 或 `elective`。同一门课程的多个文件放进同一个 `resources` 数组。条目使用 `text` 和 `link`，网盘链接另加 `"isExternal": true`。没有公开资料时留空数组，勿填 `#`。简称可填在课程的 `aliases` 数组中。
- Git LFS 保存的大文件在 Pages 上可能只返回百余字节的指针。当前物理有机化学（A）使用 GitHub 的原始媒体链接。更换文件后请核对实际下载大小和文件类型。
- 空白 Markdown 模板放在 `study/templates/`，在 `study/resources.html` 中增加带 `download` 的链接。保留仓库根目录 `.nojekyll`，让 GitHub Pages 按原文件提供下载。
- 首页搜索时读取课程、餐饮、宿舍 JSON 和园区模型数据。首页与课程页共用 `assets/js/course-index.js` 中的课程关键词与格式。新增学业主题时，在 `assets/js/index.js` 中补上关键词和锚点。清单勾选状态按复选框的 ID 保存，改文字时尽量保留原 ID。
- 只提交可公开分享的内容。优先链接研究生部的表格和当期通知。请勿提交未获授权的课件、试题、软件、填好的表格、实验数据、私人路径或联系方式。

### 图片

缩略图随仓库发布，无需线上构建。更新临港、猫猫、餐饮或宿舍的 JPG 后，在装有 Node.js 和 sharp 的环境中运行 `node tools/thumbnails.cjs`，将对应的 WebP 与原图一起提交。只更新宿舍照片可运行 `node tools/thumbnails.cjs --dorms`，它仅处理 `assets/data/accommodation.json` 中列出的照片。请先检查原图是否含定位、证件、人脸或其他不适合公开的信息。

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
- `places` 保存地点说明和参考链接，`sources` 保存园区资料来源。临港参考现场导览牌，枫林参考所方照片、中科院会议手册、卫星图及 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) 的街区数据。枫林模型的局部横轴沿零陵路指向枫林路，俯视时按约 22° 的夹角校正北向。补全楼位和用途时请一并更新依据，避免将规划状态写成已开放。
- `campus-model.js` 生成几何模型，`campus-renderer.js` 实现 WebGL 和无 WebGL 时的绘制，`campus.js` 处理交互和分享链接。无需安装 3D 库或构建工具。首页按楼号和地点名称自动生成索引。遇到两个园区共用的楼号会提示选择园区。使用 `title` 的地点只按名称索引，避免把内部编号当作楼号。
- 启动本地 HTTP 服务后可打开 `life/campus.html?campus=lingang&place=2` 和 `life/campus.html?campus=fenglin&place=7` 检查楼栋高亮、标注、俯视和关联链接。
- 枫林的 `context` 是不参与点选的灰色楼体。已知用途但无法定位的地点只加入 `places` 并设置 `unlocated: true`，核实后再补楼体。用 `life/campus.html?campus=fenglin&view=plan` 可分享正北朝上的俯视图。两园区均可用“复制链接”分享园区、选中楼栋和俯视模式。

### 评论区

首页和生活栏目共用 `assets/js/common.js` 中的 Giscus 配置，接近评论区时才加载。原有讨论按网页路径匹配，调整文件名时请确认历史评论仍能访问。
