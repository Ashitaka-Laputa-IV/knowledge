# Pu.sh —— 零包依赖，不到 50KB

> **原文标题**：Pu.sh — zero package dependencies, under 50KB
> **原文地址**：https://pu.dev/
> **作者**：Nahim Nasser
> **发布时间**：2026-04
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Nahim Nasser 所有，本译文仅用于学习与研究

> **译者说明**
>
> 原页面是一张极简落地页（标题、一句标语、安装命令、一行统计、几个链接），没有正文、功能说明或架构描述。译文已覆盖其全部文字内容；未作扩写。页面顶部的演示是一段 asciinema 终端录像（`demo.cast`），不是静态图片，故未下载为配图。项目的实现说明在 GitHub 的 docs 中，见文末链接。

---

零包依赖。不到 50KB。

读音就按你以为的那样。

> 一台小到能装进口袋的 slop 加农炮。

```
$ curl -sL pu.dev/pu.sh -o pu.sh && chmod +x pu.sh
$ ./pu.sh
```

没有 npm · 没有 pip · 没有 docker · 没有 node · 只有 **sh**、**curl**、**awk**，和一个 API key

[github](https://github.com/NahimNasser/pu) · [compaction](https://pu.dev/compaction.html) · [docs](https://github.com/NahimNasser/pu/blob/main/docs/how-pu-works.md) · [mit license](https://github.com/NahimNasser/pu/blob/main/LICENSE)

---

*译注：「slop cannon」指批量生成 AI 垃圾内容（slop）的工具，此处是作者的自嘲式说法，故保留 slop 不译。页面原文的下划线装饰与等宽字体排版未在译文中复现。*
