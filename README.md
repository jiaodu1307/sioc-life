# SIOC生活指南

上海有机所同学个人维护的非官方网站，分享学习资料和校园生活经验。

## 网站内容

- 住宿指南：所内外各类宿舍的详细信息
- 餐饮攻略：周边餐饮推荐
- 交通出行：交通指南
- 娱乐休闲：周边娱乐场所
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

3. 在浏览器中访问 `http://localhost:8000`

## 贡献

如果您发现任何需要更新或补充的信息，欢迎提交Pull Request或提出Issue。

## 如何添加内容

### 课程与学业资料

- 在 `assets/data/courses.json` 中编辑 `compulsory` 或 `elective`。同一门课程的多个文件放进同一个 `resources` 数组。条目使用 `text` 和 `link`，网盘链接另加 `"isExternal": true`。没有公开资料时留空数组，勿填 `#`。简称可填在课程的 `aliases` 数组中。
- Git LFS 保存的大文件在 Pages 上可能只返回百余字节的指针。当前物理有机化学（A）使用 GitHub 的原始媒体链接。更换文件后请核对实际下载大小和文件类型。
- 空白 Markdown 模板放在 `study/templates/`，在 `study/resources.html` 中增加带 `download` 的链接。保留仓库根目录 `.nojekyll`，让 GitHub Pages 按原文件提供下载。
- 首页从课程和宿舍 JSON 自动读取条目。新增学业主题时，在 `assets/js/index.js` 中补上关键词和锚点。清单勾选状态按复选框的 ID 保存，改文字时尽量保留原 ID。
- 只提交可公开分享的内容。优先链接研究生部的表格和当期通知。请勿提交未获授权的课件、试题、软件、填好的表格、实验数据、私人路径或联系方式。

### 图片

缩略图随仓库发布，无需线上构建。更新临港、猫猫或餐饮的 JPG 后，在装有 Node.js 和 sharp 的环境中运行 `node tools/thumbnails.cjs`，将对应的 WebP 与原图一起提交。请先检查原图是否含定位、证件、人脸或其他不适合公开的信息。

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

### 饮食攻略 (food.html)
编辑 `assets/data/food.json` 添加新餐饮条目。格式如下：

```json
{
  "name": "餐饮名称",
  "category": "所内", 
  "tags": ["标签1", "标签2"],
  "price": "价格范围",
  "distance": "距离描述",
  "image": "../assets/images/food/餐饮照片.jpg",
  "shortReview": "简短评价",
  "mapUrl": "地图链接（可选）"
}
```
注：
- `category` 可选值："所内" 或 "所外"
- 没有实拍时省略图片字段，页面会只显示文字。
- 如果是多张图片，可以使用 `"images": ["path1.jpg", "path2.jpg"]` 替代 `"image"` 字段。
