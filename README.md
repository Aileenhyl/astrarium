# 西玄天象仪 · Astrarium

[打开西玄天象仪](https://aileenhyl.github.io/astrarium/)

中文单页观星与自我探索工具。支持桌面浏览器和手机，无需注册。

## 使用入口

- [今日天象](https://aileenhyl.github.io/astrarium/) 可查看月相、行星位置及日运。日运基准时间为北京时间每日正午。
- [塔罗](https://aileenhyl.github.io/astrarium/#tarot) 有 78 张牌、正逆位、6 种牌阵、综合解读与手记。
- [个人星盘](https://aileenhyl.github.io/astrarium/#chart) 支持等宫制、双人合盘、月相与水逆日历。个人星盘、合盘和生命灵数的出生日期都可直接输入八位数字、粘贴日期，或单独选择年、月、日。未知出生时间时按当地正午估算，隐藏时刻敏感的角点和宫位。
- [水晶图鉴](https://aileenhyl.github.io/astrarium/#stones) 收录 20 类共 230 款晶石与手链材质，支持中文、英文、别名搜索，按分类、元素和收藏筛选。可匹配本命守护石，[设计手链](https://aileenhyl.github.io/astrarium/#bracelet) 并导出 PNG。
- [占星骰子](https://aileenhyl.github.io/astrarium/#dice)、[生命灵数](https://aileenhyl.github.io/astrarium/#numbers)、[每日命运卡](https://aileenhyl.github.io/astrarium/#poster) 与[知识库](https://aileenhyl.github.io/astrarium/#learn) 在「探索」内切换。

图鉴按品种、颜色、纹样及商名分列，计数包含玉石、有机宝石、人工和处理材质。商名可能重叠。圆珠颜色和纹理由程序绘制，仅供搭配参考。手链与图鉴共享搜索和分类。出生资料和原有 9 款晶石的收藏、手链编号保持兼容。

## 数据与模型

出生资料、手记、收藏、手链设计、骰面记录保存在当前浏览器。合盘对方资料只保留在页面内存中，刷新即清除。更换设备、浏览器、网站域名或清除本地数据后，原有记录无法自动恢复。

综合解牌使用内置文本分类模型识别问题主题，并按照牌阵、牌位、元素和正逆位规则组织解读。可选的生成式扩展只在用户点击加载后，通过 jsDelivr 和 Hugging Face 获取 Transformers.js 和 Qwen2.5-0.5B-Instruct 的量化模型，首次约 550 MB，使用本机 CPU 推理。此应用不需要 API 密钥。设备内存、网络和浏览器支持会影响扩展的可用性。

天象使用本地近似星历，数据与算法出处见 sky.js，适用范围为 1900 至 2050 年。星座、塔罗、灵数和水晶的解读均供娱乐与自我反思。字体授权见 [font-license.txt](font-license.txt)。

## 运行

GitHub Pages 从 main 分支根目录发布。项目为纯静态页面，无需构建。本地开发可用 `python3 -m http.server 8080`，然后打开本机 8080 端口。
