# 本地汉字数据

- `hanzi/`：Hanzi Writer Data 2.0.1，共 9,574 个汉字的笔画轮廓与中线，来源 https://github.com/chanind/hanzi-writer-data 。许可为 Arphic Public License，原文在 `hanzi/ARPHICPL.TXT`。
- `dictionary-source.txt`：https://github.com/skishore/makemeahanzi 的 `dictionary.txt`，2026-10-25 获取。原始 JSON Lines 文件完整保留。
- `characters.json`：从该词典提取 pinyin、radical、decomposition、matches 四个字段，以汉字为键转为 JSON 对象，未改动字段内容。由 `build-characters.py` 可重新生成。
- 字典上游声明和 LGPL v3+ 许可分别在 `dictionary-COPYING`、`dictionary-LGPL.txt`；源自 Unihan / CJKlib 的声明一并保留。派生字典同样按 LGPL v3+ 提供。

`characters.js` 将 IDS 描述转换为结构名称，并映射部首笔画索引。自动读音另使用 pinyin-pro，可在界面校正。组词和书写要点可由用户输入，保存在 .ezt 中；本地数据不包含原站私有组词或书写要点词库。

## 教学结构补充（v2.1）

`teaching-data.json` 为 6,813 字的教学部首、结构和默认读音补充，优先于原始 IDS 推导。来源为 cnchar 与 cnchar-radical 3.2.6（MIT）：https://github.com/theajack/cnchar 。官方 npm 源文件及许可保存在 `cnchar/`，由 `build-teaching-data.cjs` 可重建。

“天”的部首/结构，以及“人、日、月”的结构，已按 2026-10-25 原站普通生成的“天地人日月”课课贴实样核对。该实样同时验证“地”的默认读音为 dì。原版截图在交付目录 `Chrome-原站课课贴.jpg`。不同字典的结构和部首口径可能不同，未覆盖的字仍使用原有开源数据并支持手动修改；不保证原站全部字库逐字等同。
