# 后端教程怎么找：Hacker News 上的帖子清单与筛选路线（2014–2026）

> 调研日期：2026-12-01
> 数据来源：Hacker News Algolia API + Firebase item API
> 样本：33 个主帖，抓取 2,851 条评论；引文为中文翻译或节选
> 分数为 2026-12-01 快照，会漂移

## 先说人话

你现在的水平：会 FastAPI，能写 API，但不知道下一步该跟哪个教程。

这篇不是教程，是一份「教程的教程」：

- HN 上哪些帖子真的在讨论「后端怎么学」；
- 这些帖子里，老手反复推荐了什么、又反复劝退什么；
- 一个教程值不值得跟，怎么判断；
- 你现在这个水平，按什么顺序看最省时间。

**一句话：不要从「最全的路线图」开始，从「一个能跑完的项目 + 一个能查的数据库」开始。**

---

## 30 秒版

- **最值得先读的三个帖子：**[《What are must-know concepts for back end development?》](https://news.ycombinator.com/item?id=18961793)（491 分）、[《Your favourite tutorial for total beginners?》](https://news.ycombinator.com/item?id=20583581)（480 分）、[《books where the reader learns by building projects?》](https://news.ycombinator.com/item?id=22299180)（852 分）。
- **HN 评论区反复出现的入门资源：** CS50、Django Girls、MDN Learn、The Odin Project、Flask Mega-Tutorial、Select Star SQL。
- **一个反共识：** roadmap.sh 被不少老手批评为「词袋」——列了 100 个名词，但不告诉你先学哪个。它是地图，不是课程表。
- **教程最大的问题不是「讲得不好」，是「让你抄代码」。** 跟着视频敲一遍，合上电脑就忘；真正有用的是「不给你答案的练习」。
- **SQL / 数据库比「再学一个框架」更值得先补。** HN 上《What ORMs have taught me: just learn SQL》有 795 分 / 634 条评论。
- **系统设计、Kafka、微服务放到后面。** 没有数据量的时候上这些，就像「用超级油轮去买菜」。
- **给 FastAPI 小白的路线：** 官方教程 → SQL → 一个完整项目 → 读 Django/Flask 教程做对照 → 部署 → 再碰系统设计。

---

## 0. 这份清单怎么用

HN 上关于「学后端」的帖子，大致分三类：

| 类型 | 作用 | 怎么读 |
| --- | --- | --- |
| 清单 / 路线 | 告诉你「有哪些东西」 | 用来定位，不要用来打卡 |
| 具体教程 | 告诉你「怎么做一个东西」 | 跟着做一遍，然后脱离教程重做 |
| 反思 / 避坑 | 告诉你「为什么学了没用」 | 在开始前和卡住时读 |

分数不是推荐顺序。2014–2019 的帖子，技术栈可能过时（Rails、Flask、Django 的版本都变了），但**学习原则**往往比教程本身更耐用。

建议顺序：

1. 先读第 1 章的「问题帖」，知道自己缺什么；
2. 再按第 2 章选一个教程，动手；
3. 卡住时读第 4 章的「避坑帖」，不要继续囤教程。

---

## 1. 先读这 5 个帖子

### 1.1 Ask HN: What are must-know concepts for back end development?

[HN 讨论](https://news.ycombinator.com/item?id=18961793) · 491 分 / 130 评论 · 2019-01

**是什么：** 一个「后端到底要懂什么」的清单帖。不是教程，是地图。

**评论区的高信号：**

- 后端不是一个框架，而是一组零件：负载均衡、Web 服务器、缓存、数据库、搜索、消息/日志、任务队列、定时任务。
- 比零件更重要的是：可靠性、监控、可观测性、错误处理、迁移策略、数据规范化/反规范化、水平/垂直扩展。
- 一条评论把「先学什么」说得很直接：

> 「我真正建议的是学 SQL，特别是学会只用 Postgres 就把事情做得又快又对：各种 join、关系类型、全文搜索、索引、JSONB。」

- 另一条讲「怎么学」：

> 「注意层与层之间的接缝。比如让你的 ORM 把 SQL 打出来，然后拿去数据库里直接跑；如果跑不通，先把 SQL 修好，再让 ORM 生成它。」

**为什么读：** 你会知道自己现在只会 FastAPI，缺的是数据库、缓存、队列、部署、监控这些「零件」，而不是「再学一个框架」。

**注意：** 2019 年的清单，具体工具名变了，但分类仍然成立。不要把它当成「全部都要学完」。

---

### 1.2 Ask HN: Your favourite tutorial for total beginners?

[HN 讨论](https://news.ycombinator.com/item?id=20583581) · 480 分 / 199 评论 · 2019-08

**是什么：** 一个「你最喜欢的零基础教程」帖。评论区推荐了十几个方向。

**被反复提到的：**

- **CS50**：一条评论说它是「世界上最好的零基础到程序员课程」。
- **Django Girls**：OP 推荐，评论区有人附和「同意 OP 里的 Django Girls 教程」。
- **Hartl 的 Rails Tutorial**：被称为「现代全栈开发最好的入门」。
- **Select Star SQL**：面向非技术人的交互式 SQL 教程，用真实数据集做项目。
- **Nand2Tetris**：从逻辑门一路搭到操作系统，适合想补「计算机到底怎么跑」的人。

**为什么读：** 它回答了「第一本教程跟谁」的问题。你不必全跟，但可以从中挑一个「有完整项目」的。

**注意：** 2019 年的推荐，Rails/Django 的具体版本已经变了；CS50 和 SQL 类资源仍然耐用。

---

### 1.3 Ask HN: What are some books where the reader learns by building projects?

[HN 讨论](https://news.ycombinator.com/item?id=22299180) · 852 分 / 178 评论 · 2020-02

**是什么：** 一个「哪些书是带着你做一个完整项目」的帖子。

**被提到的：**

- **Nand2Tetris**：从逻辑门到 CPU、汇编、VM，最后跑一个程序。
- **Flask Web Development**（Miguel Grinberg）：带你做一个 Twitter clone，是 Flask Mega-Tutorial 的书版。
- **Hartl 的 Rails Tutorial**：同样是一个完整项目，带 git、部署、一点点 AJAX。
- **Eloquent JavaScript**：通过 5 个项目学 JS。

**为什么读：** 「学后端」最有效的方式是做一个完整的东西，而不是把语言特性过一遍。

**但评论区有一条很重要的警告：**

> 「我对所有项目式教程最大的抱怨是：很快你就进入『哦，我懂了』的状态，然后开始复制他们给的代码。最后你根本没有动脑，因为不需要自己想。」

这条警告直接引出了第 2.6 节和第 4 章：**项目式学习有效，但必须是你自己写，不是抄。**

---

### 1.4 Teach Yourself Computer Science（+ 它的质疑帖）

[Teach Yourself CS](https://teachyourselfcs.com/) · [HN 讨论](https://news.ycombinator.com/item?id=13862284) · 1,308 分 / 237 评论 · 2017-03
[Ask HN: How Sound Is It?](https://news.ycombinator.com/item?id=22286340) · 360 分 / 76 评论 · 2020-02

**是什么：** 一份「自学 CS 该读什么」的清单：编程、算法与数据结构、计算机系统、数据库、网络、编译器等。

**为什么读：** 它解释了「为什么你写 CRUD 很熟，但一遇到性能、并发、网络问题就懵」——缺的是底层基础，不是框架。

**作者在质疑帖里的原话（大意）：**

> 「这份清单是我认为一个非科班工程师该重点学的 CS 主题。它基于我过去 5 年给 1,000 多名初级/中级工程师（大多是 bootcamp 毕业生）上课的经验。」

**但评论区也很诚实：**

> 「这份清单很好，但它要求你能在没有人可问的情况下自学。我试过，坚持不下来；后来去读了 OMSCS。」

**为什么读：** 它适合「做完一个项目之后，想补基础」的阶段，不适合「第一天学后端」。

**注意：** 它不是后端教程，不会教你写 API。它是「内功」。

---

### 1.5 Developer Roadmaps / roadmap.sh backend

[Developer Roadmaps](https://roadmap.sh/roadmaps) · [HN 讨论](https://news.ycombinator.com/item?id=21591441) · 362 分 / 136 评论 · 2019-11
[Backend roadmap 2023](https://roadmap.sh/backend/) · [HN 讨论](https://news.ycombinator.com/item?id=34300329) · 75 分 / 40 评论 · 2023-01

**是什么：** 一张「后端要学哪些东西」的思维导图。

**为什么读：** 用来定位，知道自己缺哪一块。

**但评论区批评得很狠：**

> 「这些看起来就是一堆词。它列了 14 种语言，但不告诉你该选哪个、为什么选。」

> 「这个列表会吓退任何初学者：学数据库和 grep/sed 并列，学 Kafka、Cassandra 这些你可能永远用不到的东西。」

> 「这不是课程表，是给实习生/初级开发当参考的大纲；你不可能在初级就全部学深。」

**怎么用：** 把它当「地图」，不是「任务清单」。看到不懂的名词，记下来，等你的项目需要时再学；不要从第一个节点开始逐个打卡。

---

## 2. 再按阶段补 7 个帖子

### 2.1 入门 + 结构化：MDN Learn Web Development

[MDN Learn](https://developer.mozilla.org/en-US/docs/Learn) · [HN 讨论](https://news.ycombinator.com/item?id=15902811) · 362 分 / 31 评论 · 2017-12
[MDN Django](https://developer.mozilla.org/en-US/docs/Learn/Server-side/Django) · [HN 讨论](https://news.ycombinator.com/item?id=13611220) · 290 分 / 51 评论 · 2017-02

**是什么：** Mozilla 的免费 Web 开发课程，从 HTML/CSS/JS 到服务端、Django。

**评论区的高信号：**

> 「这比 Django 官方教程好得多。MDN 会先告诉你前置知识和目标，官方文档经常假设你已经知道很多。」

**适合：** 想补 HTTP、浏览器、服务端基础，或者想看看「一个结构化课程长什么样」。

**注意：** 前端部分偏多；你已经会 FastAPI，可以重点看服务端、HTTP、数据库、部署几章。

---

### 2.2 项目式全栈：The Odin Project

[The Odin Project](https://www.theodinproject.com) · [HN 讨论](https://news.ycombinator.com/item?id=14833285) · 150 分 / 64 评论 · 2017-07

**是什么：** 免费、开源的全栈课程，项目驱动，社区活跃。

**评论区的高信号：**

> 「它的价值不在语言选择，而在内容组织：它不试图自己写所有内容，而是把你指向最好的文章、视频、repo；它还强迫你在自己的机器上跑，而不是在浏览器里点下一步。」

**适合：** 想要「有人帮我排好顺序 + 做项目」的人。

**注意：** 它主要走 Ruby/JS 路线，不是 Python。你可以借用它的**项目思路**，但不要把技术栈照搬。

---

### 2.3 Python Web 经典：Flask Mega-Tutorial

[Flask Mega-Tutorial](https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world) · [HN 讨论](https://news.ycombinator.com/item?id=31556522) · 234 分 / 87 评论 · 2022-05

**是什么：** Miguel Grinberg 的 Flask 系列教程，带你做一个完整的微博客应用（microblog）。

**为什么读：** 它是「Python Web 教程」的标杆：从路由、模板、数据库、登录、邮件到部署，一条线走完。

**作者本人在 HN 上出现过：**

> 「很高兴看到大家还在用这个教程。」

**但评论区有一条很现实的劝退：**

> 「这是我学 Flask 的入门，但我希望我没找到它。Flask 的适用场景很窄；如果你的代码复杂度要增长，Flask 是最差的选择。试试 Django。」

**怎么用：** 不是让你转 Flask，而是让你看「一个完整 Python Web 项目」长什么样。你看完会更清楚 FastAPI 缺了哪些层。

---

### 2.4 SQL：后端最值得先补的课

[What ORMs have taught me: just learn SQL](https://wozniak.ca/blog/2014/08/03/1/) · [HN 讨论](https://news.ycombinator.com/item?id=21031187) · 795 分 / 634 评论 · 2019-09

**评论区有一段经典总结：**

> 「初级程序员：ORM 让我不用学 SQL！中级：ORM 真碍事，SQL 也没那么难。高级：我写很多 SQL，但我用 ORM 去掉大部分样板代码。」

**配套的 SQL 教程：**

- [SQL for data scientists in 100 queries](https://2x2xplz.github.io/sql-tutorial-100queries/)（834 分 / 158 评论；原文链接已失效，这是社区镜像）：一页纸讲完 select、join、group、窗口函数、事务、JSON。
- [Select Star SQL](https://selectstarsql.com)：交互式，用真实数据集做题。
- [Mastery with SQL](https://www.masterywithsql.com/)（551 分 / 80 评论）：Postgres 实战练习。
- [SQL Noir](https://www.sqlnoir.com)（463 分 / 85 评论）：用破案游戏练 SQL。

**为什么重要：** 你写 FastAPI 迟早要碰数据库。先懂 SQL，再懂 ORM，你会少很多「为什么这个查询这么慢」的困惑。

---

### 2.5 系统设计（后期）：Systems Design for Advanced Beginners

[Systems Design for Advanced Beginners](https://robertheaton.com/2020/04/06/systems-design-for-advanced-beginners/) · [HN 讨论](https://news.ycombinator.com/item?id=23904000) · 945 分 / 110 评论 · 2020-07
[Ask HN: system design resources](https://news.ycombinator.com/item?id=24762734) · 246 分 / 65 评论 · 2020-10

**是什么：** 用一个虚构的清单网站，讲缓存、队列、数据库、CDN、监控这些概念。

**为什么放到后期：** 没有真实流量的时候，系统设计很容易变成「名词背诵」。

评论区最有用的一句：

> 「如果你没有遇到让你去找大数据方案的问题，就不要去找。没有数据量就上 Kafka/Hadoop，就像用超级油轮去买菜。」

**推荐书：**《Designing Data-Intensive Applications》（DDIA）。多个帖子把它列为「后端最值得读的技术书」。

---

### 2.6 避坑：tutorial hell 与「项目式学习失败」

["Vibe code hell" has replaced "tutorial hell"](https://blog.boot.dev/education/vibe-code-hell/) · [HN 讨论](https://news.ycombinator.com/item?id=45540313) · 283 分 / 161 评论 · 2025-10
[The Practice is not the Performance](http://www.pathsensitive.com/2018/02/the-practice-is-not-performance-why.html) · [HN 讨论](https://news.ycombinator.com/item?id=16451797) · 241 分 / 128 评论 · 2018-02

**tutorial hell 的经典描述：**

> 「学生看 6 小时视频，跟着敲，觉得自己会了；一旦要从零写，就卡住。」

**为什么会这样：**

- 教程给你「正确的下一步」，你不需要自己判断；
- 你复制的是代码，不是思考过程；
- 你没有经历「调试、走错路、再修好」的过程。

**另一篇的标题很挑衅：**《Why project-based learning fails》。评论区并不完全同意，但有一条共识：

> 「项目式学习有效，但前提是项目让你保持动机，并且你真的在解决问题，而不是照着答案抄。」

**怎么用：** 每看完一个教程，关掉它，从零重做一遍；只允许查官方文档，不允许看教程代码。

---

### 2.7 练习与作品：CodeCrafters / Build Your Own X

[CodeCrafters](https://codecrafters.io) · [HN 讨论](https://news.ycombinator.com/item?id=32342334) · 403 分 / 206 评论 · 2022-08
[Build Your Own X](https://news.ycombinator.com/item?id=21430321) · 867 分 / 64 评论 · 2019-11

**是什么：**

- **CodeCrafters**：带你从零写 Redis、Git、Docker、SQLite 这类「复杂软件」。
- **Build Your Own X**：一个「从零实现各种东西」的教程合集（数据库、编译器、操作系统、Web 服务器等）。

**为什么有用：** 它们不是「再做一个 CRUD」，而是逼你理解「一个后端组件内部怎么工作」。

**注意：** 价格/难度都不低；先做完一个普通 Web 项目，再碰这些。

**另一个被反复提到的检验方式：** 把项目放到 GitHub，写清楚 README、怎么跑、解决了什么问题。HN 上有一个「哪个 repo 帮你找到第一份工作」的帖子（116 分 / 114 评论），有人说公开项目带来了高质量的工作机会，也有人说「没人看我的 repo」——所以**作品有用，但不是保证**。

---

## 3. HN 评论区反复推荐的资源

| 资源 | 类型 | 适合阶段 | HN 上的评价 / 注意 |
| --- | --- | --- | --- |
| [CS50](https://cs50.harvard.edu/x/) | 计算机入门课 | 零基础 | 「世界上最好的零基础到程序员课程」 |
| [Django Girls](https://tutorial.djangogirls.org/) | Django 教程 | Python 入门 | 被 OP 和评论区同时推荐 |
| [MDN Learn](https://developer.mozilla.org/en-US/docs/Learn) | Web 基础课程 | 入门 | 「比 Django 官方教程好，会讲前置知识」 |
| [The Odin Project](https://www.theodinproject.com) | 全栈项目课 | 入门 | 「把你指向最好的内容，强迫你在自己机器上跑」 |
| [Flask Mega-Tutorial](https://blog.miguelgrinberg.com/post/the-flask-mega-tutorial-part-i-hello-world) | Python Web 教程 | 入门 | 经典完整项目；但 Flask 不适合复杂系统 |
| [Teach Yourself CS](https://teachyourselfcs.com/) | CS 自学清单 | 做完第一个项目后 | 「很好，但需要有人可问；独自坚持很难」 |
| [roadmap.sh](https://roadmap.sh/backend/) | 路线图 | 定位 | 「词袋」「会吓退初学者」，不要逐项打卡 |
| [Select Star SQL](https://selectstarsql.com) | 交互式 SQL | 入门 | 用真实数据集做题 |
| [SQL 100 queries](https://2x2xplz.github.io/sql-tutorial-100queries/) | SQL 速成 | 入门/中级 | 「覆盖 99% 工程岗位够用的 SQL」 |
| [Mastery with SQL](https://www.masterywithsql.com/) | Postgres 练习 | 入门/中级 | 150+ 道练习，作者自述练习占一半时间 |
| [Nand2Tetris](https://www.nand2tetris.org/) | 从零造计算机 | 基础 | 「从逻辑门一路搭到 OS」 |
| [DDIA](https://dataintensive.net/) | 系统设计书 | 中级 | 多个帖子称为「后端最值得读的技术书」 |
| [CodeCrafters](https://codecrafters.io) | 复杂软件练习 | 中级 | 「可以替代 LeetCode」；价格偏高 |
| [FastAPI 官方文档](https://fastapi.tiangolo.com/tutorial/) | 官方教程 | 你现在 | 不是 HN 推荐，是你已经会的框架的起点；先读完 Tutorial 和 Advanced 两部分 |

---

## 4. 这些帖子吵出来的 7 条共识

**1. 教程不等于学习。**
看视频、跟着敲，最容易制造「我懂了」的幻觉。真正的检验是：关掉教程，从零写一遍。

**2. SQL / 数据库优先于更多框架。**
HN 上关于 ORM 的最高分讨论，结论不是「不要 ORM」，而是「先懂 SQL，再用 ORM 省事」。你写 FastAPI，迟早要面对 N+1、索引、事务。

**3. 项目驱动，但要有「自己要想」的部分。**
做一个完整项目是对的；但项目教程如果每一步都给你代码，你只是在做打字练习。选那种「给目标和测试，不直接给答案」的教程。

**4. 路线图是地图，不是课程表。**
roadmap.sh 可以用来发现自己缺什么，但不能从第一个节点开始逐个学。你会被 100 个名词吓住，然后什么都没做。

**5. 系统设计放到后期。**
没有流量的时候上 Kafka、微服务、分库分表，通常是给自己制造问题。先把一个单体应用跑稳。

**6. 基础决定天花板，但不必先学完再动手。**
Teach Yourself CS 是好东西，但它不适合第一天。边做项目边补基础，缺什么补什么。

**7. 输出是检验。**
写笔记、写 README、提一个开源 PR、把你的项目部署上线。能讲清楚「我做了什么、为什么这么做」，比「我看完了多少教程」有用。

---

## 5. 给 FastAPI 小白的 4 周「教程筛选」路线

这不是 4 周精通后端，是 4 周**找到适合自己的教程并跑完一个闭环**。

| 周 | 看什么 | 做什么 | 产出 |
| --- | --- | --- | --- |
| 1 | FastAPI 官方 Tutorial + MDN 的 HTTP/服务端基础 | 写一个带 CRUD 的 API，不连数据库（先用内存） | 能跑的 API + `/docs` |
| 2 | Select Star SQL 或《SQL 100 queries》 | 学 select/join/group/索引；把第 1 周的 CRUD 接到 Postgres | 带数据库的 CRUD |
| 3 | Flask Mega-Tutorial 或 MDN Django 教程（只看结构，不照搬） | 对照它的目录：路由、模板、登录、迁移、部署；给你的 FastAPI 项目补登录和迁移 | 带登录 + Alembic 迁移的项目 |
| 4 | tutorial hell / 项目式学习失败 + 一个部署教程 | 关掉教程，从零重写一个功能；用 Docker + nginx/Caddy 部署 | 一个能访问的线上服务 + 一篇复盘 |

做完这 4 周，你再看 roadmap.sh 和 Teach Yourself CS，会知道哪些名词跟你的项目有关，哪些可以先跳过。

---

## 6. 怎么判断一个教程值不值得跟

看这 8 个问题：

- [ ] 它最近更新是什么时候？用的版本还能跑吗？
- [ ] 它解释「为什么」，还是只给「点这里、点那里」？
- [ ] 它有练习/挑战吗？答案是不是直接放在下面？
- [ ] 它讲部署、测试、错误处理吗，还是只讲 happy path？
- [ ] 它教你调试吗？出错了怎么定位？
- [ ] 作者还在维护吗？issue/评论区有人回答吗？
- [ ] 它是文字还是视频？文字更容易搜索和回看。
- [ ] 它用的技术栈和你现在的一样吗？不一样的话，你是在学「思路」还是「抄配置」？

如果前三个问题答不上来，先别投入时间。

---

## 7. 不要做的事

- **不要从 roadmap.sh 的第一个节点开始逐个学。** 它是地图，不是课程。
- **不要同时学 Django、Flask、FastAPI。** 先把一个用熟。
- **不要一上来学 Kafka、微服务、DDIA。** 没有数据和流量，这些是负担。
- **不要只看视频不动手。** 看 10 小时不如自己写 1 小时代码 + 调 1 小时 bug。
- **不要收藏了就等于学了。** 收藏夹不是知识库。
- **不要用「我在学」代替「我做过」。** 面试和工作中，能讲清楚一个项目的取舍，比列一堆教程有用。

---

## 附录 A：27 个帖子清单（按分数）

| # | 帖子 | 分 | 评论 | 日期 |
| ---: | --- | ---: | ---: | --- |
| 1 | [Absolute truths I unlearned as junior developer](https://news.ycombinator.com/item?id=20124018) | 1,529 | 511 | 2019-06 |
| 2 | [Teach Yourself Computer Science](https://news.ycombinator.com/item?id=13862284) | 1,308 | 237 | 2017-03 |
| 3 | [Systems Design for Advanced Beginners](https://news.ycombinator.com/item?id=23904000) | 945 | 110 | 2020-07 |
| 4 | [Ask HN: books where the reader learns by building projects?](https://news.ycombinator.com/item?id=22299180) | 852 | 178 | 2020-02 |
| 5 | [SQL for data scientists in 100 queries](https://news.ycombinator.com/item?id=39281178) | 834 | 158 | 2024-02 |
| 6 | [No CS Degree – Interviews with self-taught developers](https://news.ycombinator.com/item?id=20506945) | 692 | 462 | 2019-07 |
| 7 | [Teach Yourself Programming in Ten Years (1998)](https://news.ycombinator.com/item?id=39001755) | 586 | 302 | 2024-01 |
| 8 | [CMU CS Academy](https://news.ycombinator.com/item?id=34814178) | 557 | 139 | 2023-02 |
| 9 | [Ask HN: must-know concepts for back end development?](https://news.ycombinator.com/item?id=18961793) | 491 | 130 | 2019-01 |
| 10 | [Ask HN: Your favourite tutorial for total beginners?](https://news.ycombinator.com/item?id=20583581) | 480 | 199 | 2019-08 |
| 11 | [Ask HN: Books that teach programming by building small projects?](https://news.ycombinator.com/item?id=34412069) | 473 | 203 | 2023-01 |
| 12 | [Everything I know about good API design](https://news.ycombinator.com/item?id=45006801) | 429 | 160 | 2025-08 |
| 13 | [CodeCrafters – Practice writing complex software](https://news.ycombinator.com/item?id=32342334) | 403 | 206 | 2022-08 |
| 14 | [A sequence of online courses to learn web development](https://news.ycombinator.com/item?id=7501516) | 368 | 107 | 2014-03 |
| 15 | [Learn web development (MDN)](https://news.ycombinator.com/item?id=15902811) | 362 | 31 | 2017-12 |
| 16 | [Developer Roadmaps](https://news.ycombinator.com/item?id=21591441) | 362 | 136 | 2019-11 |
| 17 | [Ask HN: How Sound Is “Teach Yourself CS”?](https://news.ycombinator.com/item?id=22286340) | 360 | 76 | 2020-02 |
| 18 | [Learn X by Doing Y](https://news.ycombinator.com/item?id=25754437) | 339 | 51 | 2021-01 |
| 19 | [MDN: Learn web development: Django](https://news.ycombinator.com/item?id=13611220) | 290 | 51 | 2017-02 |
| 20 | ["Vibe code hell" replaced "tutorial hell"](https://news.ycombinator.com/item?id=45540313) | 283 | 161 | 2025-10 |
| 21 | [Ask HN: resources to learn system design?](https://news.ycombinator.com/item?id=24762734) | 246 | 65 | 2020-10 |
| 22 | [Why project-based learning fails](https://news.ycombinator.com/item?id=16451797) | 241 | 128 | 2018-02 |
| 23 | [Flask Mega-Tutorial](https://news.ycombinator.com/item?id=31556522) | 234 | 87 | 2022-05 |
| 24 | [The Odin Project](https://news.ycombinator.com/item?id=14833285) | 150 | 64 | 2017-07 |
| 25 | [Ask HN: system design for back end/data engineering?](https://news.ycombinator.com/item?id=32014658) | 116 | 19 | 2022-07 |
| 26 | [Ask HN: what repo helped land your first job?](https://news.ycombinator.com/item?id=15025578) | 116 | 114 | 2017-08 |
| 27 | [Backend roadmap 2023](https://news.ycombinator.com/item?id=34300329) | 75 | 40 | 2023-01 |

> 说明：第 1 条是「初级开发者应该丢掉哪些绝对真理」，不是教程，但对「学完之后怎么工作」很有用；第 6 条是自学开发者访谈，不是课程，适合用来校准预期。

## 附录 B：补充的 SQL / 项目帖

| 帖子 | 分 | 评论 | 日期 | 为什么加 |
| --- | ---: | ---: | --- | --- |
| [What ORMs have taught me: just learn SQL](https://news.ycombinator.com/item?id=21031187) | 795 | 634 | 2019-09 | 后端最值得读的 SQL 讨论之一 |
| [Mastery with SQL](https://news.ycombinator.com/item?id=20260292) | 551 | 80 | 2019-06 | Postgres 实战练习 |
| [SQL Police Department](https://news.ycombinator.com/item?id=23066776) | 550 | 64 | 2020-05 | 游戏化 SQL |
| [SQL Noir](https://news.ycombinator.com/item?id=43041827) | 463 | 85 | 2025-02 | 破案游戏练 SQL |
| [Ask HN: books that teach by building one project](https://news.ycombinator.com/item?id=13660086) | 813 | 229 | 2017-02 | 项目式教程的另一个高赞帖 |
| [FastAPI launch thread](https://news.ycombinator.com/item?id=25990702) | 508 | 151 | 2021-02 | 作者本人 + 生产使用者的反馈 |

## 附录 C：参考与偏差

### 数据源

- HN Algolia：`https://hn.algolia.com/api/v1/search`、`https://hn.algolia.com/api/v1/items/<id>`
- HN Firebase：`https://hacker-news.firebaseio.com/v0/item/<id>.json`

### 已知偏差

- 分数是 2026-12-01 快照，会漂移。
- 帖子跨度 2014–2026，部分教程的技术栈已过时；本文引用的是「学习原则」，不是「照抄配置」。
- HN 偏英文、偏有经验的开发者；对「零基础」的覆盖不如对「转行者/自学者」的覆盖。
- 评论区推荐带有个人偏好；同一个资源可能有人夸、有人骂。本文尽量保留了两边的声音。
- 没有逐条点开所有外部教程验证内容；引用的是 HN 评论里的评价，不是对教程质量的独立测评。

### 相关文件

- [Python 后端开发：给 FastAPI 小白的 HN 调研笔记](python-backend-hn-2026.md)
- [HN / Lobsters 上的 AI 编程实践](ai-coding-hn-lobsters.md)
- [HN / Lobsters 上的 AI Agent 与 AI 应用开发](agent-ai-dev-hn-lobsters.md)
