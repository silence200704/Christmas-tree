# Christmas-tree · ZYX 星河圣诞夜

一棵伴着《铃儿响叮当》升起的粉色粒子圣诞树。星光从礼盒飞出，沿着五线谱点亮音符。间奏时，树会化成旋转的雪花。

## 直接打开

[下载单文件 index.html](https://github.com/silence200704/Christmas-tree/raw/refs/heads/main/index.html)，保存后用浏览器打开。音乐、字体、背景和动画都在这个文件里，可以离线运行。

电脑上可双击文件。手机支持竖屏和横屏，如果聊天应用只显示预览，请先保存到本机，再选择支持 HTML 和 JavaScript 的浏览器。浏览器若拦截自动播放，点右上角的「轻触开启音乐」即可。

## 互动

| 操作 | 效果 |
| --- | --- |
| 轻点礼盒 | 提前开盒 |
| 成树后轻点画面 | 控制粒子升降，再点可反向 |
| 拖动、长按后移动 | 分别控制旋转和星尘牵引 |
| 双指或滚轮 | 缩放 |
| 点树顶的星、双击 ZYX | 分别触发烟花和隐藏祝福 |
| 左下角、右下角 | 切换水晶球和雪量，或重播和暂停 |

## 修改和构建

源码在 `site/`，入口为 `site/src/main.js`。根目录的 `index.html` 是构建产物。仅在修改源码时需要 Node.js 和 npm。

```sh
npm ci
npm run build
npm test
```

测试会检查粒子升降、暂停、星尖衔接、乐谱位置，并核对单文件是否与源码和资源一致。

## 来源与致谢

- 粒子分层参考 [Singula-zero/stardust-christmas](https://github.com/Singula-zero/stardust-christmas)。
- 音乐为 A-M Classical 的《Jingle Bells》，取自 [iondrimba/threejs-audio-visualizer-tree](https://github.com/iondrimba/threejs-audio-visualizer-tree)。
- 三维渲染使用 [Three.js](https://github.com/mrdoob/three.js)。第三方代码及相关声明见 [site/vendor](site/vendor/)。
- 手写字使用 [Great Vibes](https://github.com/google/fonts/tree/main/ofl/greatvibes)，乐谱使用 [Bravura](https://github.com/steinbergmedia/bravura)。字体和授权文件见 [site/assets](site/assets/)。
