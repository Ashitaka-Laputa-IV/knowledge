# Python 后端开发：给 FastAPI 小白的 HN 调研笔记（2024–2026）

> 调研日期：2026-12-01
> 数据来源：Hacker News Algolia API + Firebase item API
> 样本：71 个主帖、约 7,800 条评论；引文为中文翻译或节选
> 分数为 2026-12-01 快照，会漂移

## 先说人话

你不需要先懂 Django、GIL、Celery、WSGI 才能读这篇。

这篇不是教程，不会教你写代码。它回答的是另一个问题：

> **2024–2026 年，Hacker News 上那些 Python 后端的老手，到底在吵什么？哪些跟你有关？你现在只会 FastAPI，下一步该补什么？**

所以阅读顺序是：

| 你的情况 | 先读 | 可以跳过 |
| --- | --- | --- |
| 只想把现在的 FastAPI 项目跑上线 | 第 1、2、6、7 章 | 第 3、8 章 |
| 在纠结要不要换 Django | 第 2.1、4 章 | 第 5、6 章 |
| 想补后端基础 | 按第 9 章的顺序 | — |
| 想了解 HN 上在吵什么 | 第 3、8 章 | — |

**一句话结论：FastAPI 只帮你做了后端的一层。你缺的不是「再学一个框架」，而是把另外几层各放一个「够用」的方案。**

---

## 30 秒版

- **你会 FastAPI，已经能写出「能跑的 API」。** 但一个能上线的后端，还需要数据库、迁移、后台任务、部署、监控、安全这几层。FastAPI 不负责这些。
- **2024–2026 最大的变化不是「Python 变快了」，而是「工具链终于统一了」。** uv / Ruff / ty 把 pip、virtualenv、black、mypy 的碎片收拢了。对你：新项目直接用 uv，别再纠结 pip 还是 poetry。
- **Django 被夸，不是因为它快，而是因为它把那些零件都装好了。** 同样一个「注册 + 登录 + 后台 + 发邮件」，Django 把大部分零件装好了，FastAPI 要你自己选好几个库。
- **async 不是「高级版」，是「特定场景的工具」。** 新手最容易在 `async def` 里调用阻塞函数，或者在 fire-and-forget 任务里泄漏资源。不确定就用普通 `def`。
- **任务队列不要一上来就 Celery。** 小项目先用现成的 Postgres 队列库，或者用 Hatchet / Arq（轻量任务队列）；等真的需要复杂路由和重试再换。
- **AI 时代最值钱的不是「写更多代码」，是「判断代码什么时候坏」。** 类型、测试、日志、安全，是 AI 替代不了的部分。

---

## 如果你现在就要动手

不用等看完。下面 5 步，每步都能独立做：

1. **把依赖换成 uv**：删掉 `requirements.txt` 的安装流程，改用 `uv init` / `uv add` / `uv run`（半天）。
2. **把数据库换成 Postgres，加 Alembic**：先跑通一次 `alembic revision --autogenerate` 和 `alembic upgrade head`（1–2 天）。
3. **给核心接口加登录和权限**：先用最简单的方式（JWT 或 session），别一上来做 OAuth2 全家桶（2–3 天）。
4. **把发邮件 / 长任务丢到后台**：用 Arq 或 Postgres 队列，先保证“请求不超时”（1–2 天）。
5. **用 Docker + nginx/Caddy 部署一次**：配好 HTTPS、日志、健康检查（2–3 天）。

做完这 5 步，你再读 Django 的 `admin`、`ORM`、`migrations`，会有「原来它帮我做了这些」的感觉。这比先看十篇对比文章有用。

---

## 0. 先建立地图：一个后端到底有哪些零件

把后端想成一家餐厅：

- **反向代理**是门卫：管域名、HTTPS、限流、静态文件；
- **应用服务器**是领班：管理 worker，把客人交给前台；
- **Web 框架**是前台：接单、验单、把请求交给后厨；
- **数据库 + ORM**是仓库和仓库管理员；
- **迁移**是仓库改建的施工记录；
- **任务队列**是后厨：慢活、长活丢进去，不让客人干等；
- **观测**是监控摄像头和账本；
- **部署**是把整套餐厅搬到新店面的过程。

FastAPI 只是「前台」这一层。下面是完整的零件表：

| 零件 | 干什么 | FastAPI 给了吗 | 缺了会怎样 |
| --- | --- | --- | --- |
| 反向代理 | HTTPS、域名、限流、静态文件、Host 校验 | 不给 | 服务直接暴露，攻击面和 TLS 都自己扛 |
| 应用服务器 | 管理进程 / worker，把请求交给框架 | 不给（uvicorn 是服务器） | 本地能跑，生产不会配 worker |
| Web 框架 | 路由、参数校验、依赖注入 | 给 | — |
| 数据库 + ORM | 存数据，把表当对象用 | 不给（自选） | 数据没地方放，或 SQL 散落各处 |
| 迁移 | 给表结构做版本控制 | 不给（通常用 Alembic，SQLAlchemy 的迁移工具） | 上线改表靠手工，迟早出事 |
| 后台任务 | 发邮件、跑长任务、定时任务 | 不给 | 请求超时，用户干等 |
| 观测 | 日志、指标、trace、告警 | 不给 | 出问题只能猜 |
| 部署 | Docker（容器）、CI、配置、回滚 | 不给 | 本地能跑，线上跑不起来 |
| 安全 | 认证、权限、依赖漏洞、CVE | 只给基础示例 | 上线即裸奔 |

**这就是为什么「只会 FastAPI」会卡住。** 不是 FastAPI 不好，是它只卖了前台，其他几层要你自己配。

你不需要一次补完所有层。**每次项目卡在哪一层，就补哪一层**；这份文档就是按这个顺序排的。

---

## 1. 你现在会 FastAPI，说明你已经会了什么

### 1.1 FastAPI 已经给你的

- **路由**：`@app.get("/users")` 这种。
- **请求/响应校验**：Pydantic model，类型不对自动 422。
- **自动文档**：`/docs` 的 Swagger UI。
- **依赖注入**：`Depends()`，用来共享数据库连接、当前用户。
- **async 支持**：`async def` 路由。

这五样已经覆盖了「写一个 API」的核心。你不是从零开始。

### 1.2 FastAPI 没给你的

- 项目该怎么分层；
- 数据库怎么连、表怎么建、结构怎么改；
- 登录、权限、后台管理界面；
- 发邮件、跑长任务；
- 怎么部署、怎么监控、怎么回滚；
- 出了 CVE 怎么打补丁。

### 1.3 一个真实项目大概长这样

FastAPI 教程通常把所有东西塞进一个 `main.py`。真实项目更常见的是这样：

```text
app/
  main.py                 # 创建 app，挂路由
  api/
    routes/
      users.py            # HTTP 层：收参数、调 service
  schemas/
    user.py               # Pydantic：请求/响应模型
  models/
    user.py               # SQLAlchemy：数据库表
  services/
    user_service.py       # 业务逻辑
  db/
    session.py            # 连接池、session
  core/
    config.py             # 环境变量、密钥
  tasks/
    email.py              # 后台任务
```

这不是「唯一正确」的结构，但它体现了 FastAPI 项目最重要的一件事：**HTTP 层、业务层、数据层要分开。** 否则你会在一个 800 行的 `main.py` 里改到崩溃。

> HN 上对 FastAPI 最长的吐槽，几乎都来自这一点：教程只教你写路由，不教你项目结构、迁移、任务和权限。第 2.1 节和第 4.1 节会展开。

---

## 2. 最先要做的 5 个决定

这一章是你现在就能用上的。每个决定我都按「人话 → HN 上发生了什么 → 给你的建议」来讲。

### 2.1 继续 FastAPI，还是换 Django？

**人话：** FastAPI 是「轻框架」，只给你前台；Django 是「全家桶」，前台、仓库、后厨、保安、监控都给你配好了。

**怎么选：**

| 你要做的东西 | 更适合 | 原因 |
| --- | --- | --- |
| API、AI 服务、前后端分离、小工具 | FastAPI | 轻、类型友好、OpenAPI 自动生成 |
| 后台、内部系统、B2B、表单、权限、CRUD | Django | admin、auth、ORM、迁移都现成 |
| 想系统学后端全貌 | Django | 它会逼你接触完整分层 |
| 只想尽快上线一个 API | FastAPI | 起步快，代码少 |

**HN 上发生了什么：**

- Django 20 周年帖 578 分，评论区大量「Django 养活了我的职业生涯」。
- 2026 年连续出现三篇「我爱 Django」式文章，核心不是性能，而是「可预测」。
- 一条高赞评论说得很直白：

> 「Django 很无聊，所以它工作得好。你不会每隔几年重写一次后端，而这个成本 techbro 们经常忽略。」

同时，FastAPI 的批评也很具体：教程式文档、SQLModel 的维护、项目结构缺失。第 4 章的对照表能看出来。

**给你的建议：**

- **不要为了「学后端」而立刻换框架。** 先用 FastAPI 做完一个完整项目（带数据库、登录、部署），你才会知道自己缺什么。
- 然后花一周读一个 Django 项目，重点看 `admin`、`ORM`、`migrations` 三样。你会突然理解 FastAPI 为什么「轻」。
- 如果你下一个项目是「内部管理系统」，直接选 Django，不要硬用 FastAPI 造 admin。

### 2.2 数据库：SQLModel、SQLAlchemy，还是 Django ORM？

**人话：**

- **ORM** = 把数据库表当成 Python 类来用，不用手写 SQL。
- **迁移（migration）** = 给表结构做版本控制。加一个字段，就是一次迁移。
- **SQLModel** = FastAPI 作者做的糖，Pydantic + SQLAlchemy 的组合。
- **SQLAlchemy** = 更底层、更灵活的 ORM，学习曲线更陡。
- **Django ORM** = Django 自带的，和框架绑定，开箱即用。

**HN 上发生了什么：**

- SQLModel 在教程里很甜，但评论区有人指出：它不支持 polymorphic models（多态模型，比如一个基类对应多张表），社区 PR 几个月没人 review（这是评论者的说法，不是官方结论）。
- 《Keep Pydantic out of your Domain Layer》引发 121 条评论：一派说 API 模型和数据库模型必须分开，另一派说「你在用 Python，别为了洁癖复制一切」。
- Django ORM 被夸得最多的是 migrations 和 admin；被骂得最多的是 N+1 查询。

**给你的建议：**

| 你的情况 | 建议 |
| --- | --- |
| 只做小项目 / 快速原型 | SQLModel + SQLite 或 Postgres，够用 |
| 想认真学通用后端 | SQLAlchemy 2.x + Alembic，痛但通用 |
| 选 Django | 直接用 Django ORM，不要混搭 |
| 任何情况 | 不要把「ORM 模型 = API schema = 领域模型」三合一 |

最后一条是 HN 上反复出现的坑：三合一在第一次 schema 演进时就会裂开。至少把「请求/响应模型」和「数据库模型」分开。

### 2.3 同步还是 async？

**人话：** async 不是「更快的 Python」，是「等网络/数据库的时候，去处理别的请求」。

**一条铁律：**

> **`async def` 里面不要调用阻塞函数。**

阻塞函数包括：`requests.get()`、`time.sleep()`、同步数据库驱动、同步文件读写、大量 CPU 计算。它们会把整个 event loop（事件循环，async 的调度器）卡住，所有请求一起变慢。

**FastAPI 的一个反直觉之处：**

- 你用 `def` 写路由，FastAPI 会把它丢到线程池，反而安全；
- 你用 `async def` 写路由，FastAPI 认为你会自己保证不阻塞，于是直接放在 event loop 里跑。

所以新手最常见的错误不是「没写 async」，而是「写了 async，但里面全是阻塞调用」。

**HN 上发生了什么：**

- 一条真实事故：FastAPI 服务每次出站 HTTP 请求都泄漏文件描述符，因为没有关闭 socket；fd 耗尽后服务还能接请求，但拒绝传输数据。作者花了一周才定位。
- 另一条：`asyncio` 的 fire-and-forget 任务如果不用 `create_task` 并保存引用，可能在运行前被 GC 掉。
- 还有「四种颜色」的吐槽：Python 里同步函数、async 函数、只能在 async 里调的同步函数、不能在 async 里调的同步函数，混在一起很折磨。

**给你的建议：**

```python
# 安全：普通 def，FastAPI 放线程池
@app.get("/users")
def list_users():
    return db.query(User).all()

# 危险：async 路由里调用阻塞库
@app.get("/bad")
async def bad():
    return requests.get("https://example.com").json()

# 正确：async + async client
@app.get("/good")
async def good():
    async with httpx.AsyncClient() as client:
        r = await client.get("https://example.com")
        return r.json()
```

- 不确定时，先用 `def`。
- 确定要并发等外部 API 时，再用 `async def` + `httpx.AsyncClient`。
- 数据库也要用 async 驱动（如 `asyncpg`），否则 `async def` 里照样阻塞。
- CPU 密集（图片、加密、压缩）不要放 async，丢到后台任务或多进程。

### 2.4 任务队列：Celery 还是 Postgres？

**人话：** 任务队列 = 把慢活丢到后台，让 HTTP 请求先返回。比如发邮件、生成报表、调用慢 API。

**Celery 的问题：**

- 功能全，但你要同时运维 broker（消息中间件，如 Redis / RabbitMQ）和 worker；
- 可观测性差，出了问题不容易查；
- 对新手来说，概念太多：broker、backend、worker、beat、task、chain、chord。

HN 上的原话：

> 「Celery 最大的问题是可观测性太差。即使上了 Flower，生产环境出问题时还是不够。」

**替代方案：**

- **Postgres 队列**：用你已有的数据库做队列，事务性入队。代表：Oban（从 Elixir 移植）、Hatchet（Postgres 支撑）、Arq（Redis 支撑）、pgmq。
- **Django 6 Tasks**：Django 6 内置了 task 接口，但**不带 worker**，生产要自己接。
- **云服务**：SQS、Cloud Tasks 等托管队列，看你的部署环境。

**为什么「Postgres 做队列」流行：**

> 「Oban 允许你在创建用户的同一个数据库事务里插入发确认邮件的任务。如果一件事失败，全部回滚。这是关键功能。」

也就是说：**用户创建成功，邮件任务才入队；用户创建失败，邮件任务也不存在。** 用 Redis 做队列很难做到这一点，通常要额外写补偿逻辑。

**给你的建议：**

- 小项目先不要上 Celery。用现成的 Postgres 队列库（Hatchet / Oban / pgmq），或者 Arq（Redis）。
- 任务要**幂等**：同一个任务跑两次，结果不能出错。
- 任务入队尽量和业务事务绑定。
- 等你有复杂的定时、重试、优先级、限流需求，再考虑 Celery 或 Temporal（工作流引擎）。

### 2.5 工具链：pip 还是 uv？

**人话：** uv 是一个用 Rust 写的工具，把「装 Python、建虚拟环境、装依赖、锁版本、跑脚本」合到一个命令里。

**HN 上发生了什么：**

- 《uv is the best thing to happen to the Python ecosystem in a decade》拿到 **2,214 分 / 1,324 条评论**，是这批材料里最高分。
- 反方也很具体：它想做的事情太多、和 Docker（容器工具）配合不好、`UV_*` 环境变量增加理解成本、对「项目制」的假设太强。

**给你的建议：**

```bash
uv init myapp          # 建项目
uv add fastapi uvicorn # 加依赖
uv run uvicorn app.main:app --reload
uv sync --frozen       # CI 里按锁文件安装
```

- 新项目直接用 uv，不要纠结 pip / poetry / conda。
- 保留 `requirements.txt` 的出口，以防 CI 或客户环境不支持 uv。
- 锁文件 + 固定 Python 版本，是「可复现」的最低要求。
- 供应链安全：在 `pyproject.toml` 里加 `[tool.uv] exclude-newer = "7 days"`，避免装到刚发布的恶意包。

---

## 3. 2024–2026 的几件大事（跟你有什么关系）

这一章把 HN 上的大新闻翻译成「你要不要行动」。

### 3.1 Python 变快了吗？变快了一点，但别等 JIT

**事实：**

- Python 3.14 单线程比 3.13 快约 27%（纯 Python 基准）。
- free-threading（去掉 GIL 的版本）在 4 线程 CPU 密集场景下约 3.1 倍，但单线程反而慢约 9%。
- 3.15 的 JIT 刚做到 5–12% 提升，随后 PEP 836 撤回，预计 3.16 移除。
- 3.14 / 3.15 的增量 GC 因为生产内存压力被回滚。

**术语小抄：**

| 术语 | 一句话解释 | 你为什么要管 |
| --- | --- | --- |
| GIL | 全局解释器锁，让 Python 同一时刻只有一个线程跑字节码 | 它限制了多线程 CPU 并行 |
| free-threading | 去掉 GIL 的 Python 版本 | CPU 密集多线程能变快，但单线程会慢 |
| JIT | 运行时把热点代码编译成机器码 | 目前收益有限，别为它改架构 |
| GC | 垃圾回收，自动释放不用的内存 | 小版本升级也可能改变内存行为 |

**对你的建议：**

- 新项目直接上 3.14 / 3.15，单线程收益是免费的。
- 不要为了「以后 JIT 会快」而做架构决策。热点就下沉到 C/Rust 扩展，或者换语言。
- 只有 CPU 密集 + 多线程才用 free-threading；普通 CRUD 服务用它只会变慢。
- 升级前测内存，不只测 QPS。

### 3.2 工具链被 uv 统一了，但也被 OpenAI 买走了

**事实：**

- uv 已经是 Python 打包的事实标准，单月下载超过 1.26 亿次。
- Astral 还做了 PYX（私有包仓库）、Ruff（lint/format）、ty（类型检查）。
- 2026 年 3 月，OpenAI 收购 Astral，团队并入 Codex；PYX 在两家公司的公告里都没有出现。

**为什么跟你有关系：**

你选 uv，不只是选一个包管理器，也是选一条供应链。工具开源、许可宽松，最坏情况可以 fork；但维护者的激励、发布节奏、和 AI 公司的路线绑定，不是 fork 能完全解决的。

**给你的建议：**

- 用 uv，但保留 pip / requirements.txt 的迁移路径。
- 不要把「只有 Astral 工具链支持」的流程写死。
- 关注 pyx 的后续；如果它消失，说明商业托管层可能不是长期选项。

### 3.3 Django 6 与「AI 写代码」的争论

**Django 6 的三个后端功能：**

1. **CSP 内置**：不用再装 `django-csp`，直接配 `SECURE_CSP`。
2. **模板 partials**：一个模板文件里定义可复用片段。
3. **Background Tasks**：内置 task 接口，但**不带 worker**，生产要自己接。

**AI 争论：**

2026 年 3 月，Django 指导委员会成员 Tim Schilling 写了《Give Django your time and money, not your tokens》（442 分 / 171 评论）。核心段落：

> 「如果你不理解 ticket、不理解解决方案、不理解 PR 上的反馈，那么你用 LLM 就是在伤害 Django。」

> 「LLM 是你的门面。它帮你投射出理解、思考和成长，但它移除了作为人的透明和脆弱。」

**为什么跟你有关系：**

AI 可以帮你写代码，但**它不能替你理解**。Django 这种要维护 20 年的项目，最怕的不是「AI 写的代码有 bug」，而是「提交代码的人不知道自己在提交什么」。

**给你的建议：**

- 让 AI 写，但每一段你都要能解释。
- 不要让 AI 碰你不懂的迁移、权限、支付、加密。
- 用类型、测试、日志给 AI 设护栏；这些也是你以后排查问题的工具。

### 3.4 反方：Python 会被 Go / Rust 取代吗？

HN 上永远有人在说「Python 太慢，重写吧」。但真实故事通常更有意思：

- **重写不一定回本。** 2026 年 1 月，一个团队花两个月把 Python API gateway 重写成 Go，吞吐提升 10 倍，但业务没有任何感知。HN 最高赞评论是：「两个月重构一个本来能用的东西？这是一个非常昂贵的项目，产出了零业务价值。」另一条更技术：「如果只是从 WSGI 换到 ASGI，可能就能拿到 5 倍，而且不用换团队技能。」
- **Python 能扛大系统。** 2026 年 8 月，EVE Online 把 240 万行 Python 2 代码迁到 Python 3，分多个阶段完成。这说明「Python 只能写小脚本」是错的。
- **benchmark 要看场景。** Miguel 的微基准里，PyPy 比 CPython 快 5–18 倍，Rust 快 36–70 倍；但那是纯 CPU 循环，不是 Web 后端。真实后端大部分时间在等数据库、等网络、等序列化。

**对你的建议：**

- 不要因为「听说 Go 快」就换语言。先测量你的瓶颈：是数据库、N+1、外部 API，还是 Python 本身？
- 大多数后端问题，换个框架/语言解决不了；把 SQL、缓存、连接池、队列修好，收益更大。
- 真正需要换语言的场景通常是：CPU 密集、低延迟、高并发连接，而且你已经把架构优化到极限。

---

## 4. Django 为什么总被夸（不是劝你换）

这一章不是劝你换 Django，而是让你知道 FastAPI 缺了什么。

### 4.1 一个具体的对比

同样是「用户注册 + 登录 + 后台管理 + 发欢迎邮件」：

| 步骤 | Django | FastAPI |
| --- | --- | --- |
| 建项目 | `startproject` / `startapp` | 自己建目录结构 |
| 用户表 | 自带 `User` | 自己写 model + migration |
| 迁移 | `makemigrations` / `migrate` | 自己装 Alembic（SQLAlchemy 的迁移工具），写 migration |
| 登录 | 自带 auth views / session | 自己写 OAuth2 / JWT（登录令牌方案）/ session |
| 权限 | 自带 groups / permissions | 自己设计 |
| 后台 | `admin.site.register(User)` | 装 sqladmin（给 SQLAlchemy 加后台界面），或自己写 |
| 发邮件 | `send_mail` | 选 SMTP 库（发邮件协议）+ 任务队列 |
| 表单校验 | Django Forms | Pydantic（只覆盖 API，不覆盖 HTML 表单） |

这就是 Django 的「全家桶」：**它不一定是每一块最好的，但它是「不用选每一块」。**

### 4.2 HN 上的评价

- 20 周年帖 578 分，评论区大量真实职业故事。
- 《What I love about Django》134 分，最高赞是「Django 很无聊，所以它工作得好」。
- 一条评论说：「我们公司估值 5 亿美元，后端就是一个 Django monolith（单体应用）。报表、推荐、文件摄取、LLM agent 打标签，全都活在 Django app 里。」

### 4.3 批评也真实

- **ORM 的 N+1**：这是最高频的抱怨。「Django ORM 很难避免意外的 N+1，你只能靠单测和 django-debug-toolbar 去抓。」
- **DRF 的复杂度**：给 Django 加 API，DRF（Django REST Framework，Django 的 API 库）会为了基本功能引入不少复杂度。
- **模板表达力弱**：不支持括号布尔表达式、基本算术、变量赋值、capture 块（把一段模板输出存成变量）。
- **async 定位模糊**：「Async Django 是给谁的？喜欢同步的人用 Django，喜欢异步的人用 Starlette。」

### 4.4 给你的建议

- 如果你做「内部管理系统 / 后台 / B2B / 表单多」：Django 会让你少造 5 个轮子。
- 如果你做「API / AI 服务 / 前后端分离」：FastAPI 更轻，但你要自己补第 0 章那张表。
- 不要因为「Django 老」就排除它；它的「无聊」在生产环境是优点。
- 也不要因为「FastAPI 新」就硬用它做后台；你会花很多时间造 admin。

---

## 5. async 到底怎么用（新手最容易踩的坑）

### 5.1 三条规则

1. **`async def` 里不要有阻塞调用。**
2. **不要 fire-and-forget（发出去就不管）。** 要保存 task 引用，处理异常。
3. **CPU 密集不要用 async。** 用多进程、后台任务或原生扩展。

### 5.2 真实事故

**文件描述符泄漏：**

> 「我维护的一个 FastAPI 服务，任何出站 HTTP 请求都会泄漏文件描述符，因为没有关闭 socket。fd 耗尽后，服务还能接受新请求，但拒绝传输任何数据。我花了一整周才定位到。」

**fire-and-forget 被 GC：**

> 「调用一个 async 函数并不会调度它（默认情况下）。从其他语言过来的人根本猜不到 fire-and-forget 要 `create_task`，还要自己保存 task 集合，否则 task 可能在运行前被 GC；然后还要清理已完成的 task。」

这两条都不是「async 的错」，而是 **async 把资源生命周期的错误推迟到高负载时才暴露**。同步代码里一个 `with` 块能覆盖的场景，在 async 里可能变成「任务被取消，清理没跑」。

### 5.3 什么时候不该用 async

- **CRUD / 管理后台 / 企业应用**：同步 Django + gunicorn（WSGI）更简单。
- **团队里大多数人没写过 event loop**：先别把 async 作为默认架构。
- **你只是「听说 async 更快」**：对你现在的项目，它大概率不会更快。

一条 HN 评论说得很直白：

> 「同步 Django 有很多值得称道的地方。如果你部署得合理（workers、缓存反向代理），它在压力下也很容易运维。」

---

## 6. 数据库与任务队列（FastAPI 项目最容易散架的地方）

### 6.1 ORM：先理解 N+1

**N+1 是什么：** 你查了 100 个用户，然后对每个用户再查一次他的文章。这就是 1 次查询 + 100 次查询 = 101 次。

```python
# 坏：每个用户一次查询
users = session.query(User).all()
for user in users:
    print(len(user.posts))   # 每个 user 触发一次 SQL

# 好：一次把关联数据查出来（SQLAlchemy）
from sqlalchemy.orm import selectinload
users = session.query(User).options(selectinload(User.posts)).all()
```

Django 里对应的是 `select_related` / `prefetch_related`。不管用哪个 ORM，**N+1 都是最常见的性能问题**，而且测试里不一定暴露。

### 6.2 Pydantic 放在边界

Pydantic 很好用，但它是「进程边界」的工具：HTTP 请求、消息、配置。

- API 输入/输出用 Pydantic；
- 领域内部用 dataclass 或普通类；
- 不要把 Pydantic model 一路传进业务层和数据库层。

原因：Pydantic 的 breaking change（破坏性变更，比如 `.dict` 改成 `.model_dump`）会穿透整个代码库；而且 ORM 模型和 API 模型的生命周期不一样。

### 6.3 任务队列：事务性入队 + 幂等

最小要求：

1. **事务性入队**：业务数据写入成功，任务才入队；业务回滚，任务也不存在。
2. **幂等**：同一个任务跑两次，结果不能重复扣款、重复发邮件。
3. **可观测**：任务失败能看到原因，能重放。

### 6.4 一个够用的最小栈

**继续 FastAPI：**

```text
FastAPI + SQLAlchemy 2.x + Alembic + Postgres
        + Arq / Hatchet（任务）
        + uv + Ruff + pytest
        + Docker + nginx/Caddy
```

**换 Django：**

```text
Django + DRF 或 Django Ninja + Postgres
       + Django 6 Tasks / Celery
       + uv + Ruff + pytest
       + Docker + nginx/Caddy
```

不要一上来微服务。HN 上关于《Architecture Patterns with Python》的评论区，最常见的警告就是「模式很好，但别全上；小项目会被 Repository / Unit of Work（仓库 / 工作单元模式）压垮」。

---

## 7. 上线前必须知道的

你不需要成为运维专家，但下面 8 件事至少要有人负责。

### 7.1 反向代理

不要把 uvicorn 直接暴露在公网。前面放 nginx 或 Caddy（反向代理服务器），负责：

- HTTPS / 证书；
- 域名和 Host 校验；
- 限流；
- 静态文件；
- 请求头规范化。

2026 年 5 月的 Starlette CVE（BadHost）就是例子：攻击者用特制的 `Host` 头，让 `request.url.path` 返回错误路径，从而绕过基于路径的认证。公告称影响 vLLM、LiteLLM、MCP gateway 等大量 AI 推理 / 代理服务。

### 7.2 进程与 worker

- 开发用 `uvicorn --reload`；
- 生产用 `gunicorn`（常用的 Python 进程管理器）+ `uvicorn worker`，或者直接 `uvicorn --workers N`；
- worker 数量不是越多越好，CPU 核数、内存、数据库连接池都要算。

### 7.3 配置与密钥

- 全部走环境变量，不要写进代码；
- `.env` 只用于本地；
- 密钥轮换要有流程。

### 7.4 日志、指标、告警

最少要有：

- 请求日志（带 request id）；
- 错误率；
- p95 / p99 延迟；
- 数据库连接池使用率；
- 队列积压。

### 7.5 依赖安全

2026 年 3 月，Telnyx 的 Python SDK 在 PyPI（Python 包仓库）上被投毒。评论区的可操作建议：

- 延迟 7 天升级：`[tool.uv] exclude-newer = "7 days"`；
- 关键依赖做哈希校验；
- 发布包强制 2FA（双因素认证）；
- 关注 CVE，能快速打补丁。

### 7.6 数据库迁移

- 迁移要能前进，也要能回滚；
- 大表改结构要分步，不要一次锁表；
- 上线前在预发环境跑一遍。

### 7.7 回滚

至少三层能回滚：

1. Python 版本；
2. 依赖锁文件；
3. 数据库迁移 / feature flag。

### 7.8 上线检查表

- [ ] 反向代理做 TLS、Host、限流。
- [ ] 固定 Python 小版本和依赖锁文件。
- [ ] 生产升级前跑内存基线。
- [ ] 任务入队与业务事务绑定，任务幂等。
- [ ] 有 request id、错误率、p99、队列积压监控。
- [ ] 依赖延迟 7 天升级，关键包哈希校验。
- [ ] 数据库迁移有回滚方案。
- [ ] 有 Python / 依赖 / 数据三层回滚开关。

---

## 8. AI 时代，你该学什么

### 8.1 「如果 AI 写代码，为什么还用 Python？」

2026 年 5 月，《If AI writes your code, why use Python?》拿到 **919 分 / 980 条评论**，是这批材料里 2026 年最高分的 Python 帖。评论区的答案不是语法，而是：

- **可读性**：Python 接近可执行伪代码，你更容易 review。
- **训练数据**：Python 在训练数据里最多，AI 写得最顺。
- **生态**：模型、SDK、评测、数据工具都在 Python 里。

反方最强的一条是「静态类型更适合 AI」：类型是给 AI 编码代理（agent）的护栏。这个观点在 2026 年越来越有市场。

### 8.2 AI 让「会写」贬值，「会判断」升值

- 代码产量上升，review、测试、架构判断、安全、运维变得更稀缺。
- Django 维护者的「不要用 token 代替理解」，说的就是这件事。
- 类型检查器和测试，是 AI 时代最便宜的两个「反馈回路」。

### 8.3 你现在该练的三件事

1. **读代码和调试**：能看懂报错、栈、SQL、日志。
2. **类型和测试**：至少给核心路径写测试；Pydantic / type hints 用起来。
3. **部署和安全**：知道自己的服务怎么上线、怎么打补丁、怎么回滚。

> 个人判断：这三件事比「再学一个框架」更能决定你两年后的水平。

---

## 9. 给 FastAPI 小白的 90 天路线

不要同时学三个框架。先把一个项目跑通。

| 周 | 学什么 | 产出 |
| --- | --- | --- |
| 1–2 | 项目结构、uv、Ruff、pytest | 一个分层清晰的 CRUD |
| 3–4 | SQLAlchemy 2.x、Alembic、Postgres | 带迁移的 CRUD，能抓 N+1 |
| 5–6 | 认证、权限、配置、错误处理 | 登录 + 权限 + 统一错误格式 |
| 7–8 | 后台任务、幂等、重试 | 发邮件 / 长任务不阻塞请求 |
| 9–10 | Docker（容器）、nginx/Caddy（反向代理）、日志、指标 | 能部署到一台服务器 |
| 11–12 | 读一个 Django 项目，或给开源项目提 PR | 一篇「Django vs FastAPI」对比笔记 |

每阶段的产出都应该是「能跑的东西 + 一篇笔记」，不是「看完的教程」。

---

## 10. 术语表

| 术语 | 一句话解释 | 你为什么会在意 |
| --- | --- | --- |
| Postgres | 一种关系型数据库 | 生产最常用；任务队列也能用它 |
| Redis | 内存数据库，常用作缓存 / 队列 | Celery、Arq 常拿它当 broker |
| Docker | 把应用和依赖打包成镜像 | 保证本地和线上环境一致 |
| nginx / Caddy | 反向代理服务器 | HTTPS、Host 校验、静态文件 |
| Celery | 老牌 Python 任务队列 | 功能全，但运维重 |
| WSGI | 同步 Python Web 服务器和框架之间的接口 | Django 同步部署常见 |
| ASGI | 异步版本的接口 | FastAPI / Starlette / Django async 用 |
| 反向代理 | 放在应用前面的门卫 | HTTPS、Host 校验、限流 |
| worker | 真正处理请求或任务的进程 | 决定并发和内存 |
| ORM | 把表当对象用 | 少写 SQL，但可能 N+1 |
| 迁移 | 表结构的版本控制 | 上线改表不靠手工 |
| N+1 | 1 次查询 + N 次关联查询 | 最常见的性能问题 |
| 任务队列 | 把慢活丢到后台 | 请求不超时 |
| 幂等 | 同一个操作跑多次，结果一样 | 重试 / 重复消费不闯祸 |
| 锁文件 | 记录每个依赖的精确版本 | 保证环境可复现 |
| 类型检查器 | 在运行前检查类型 | 给 AI 和人都提供反馈 |
| CSP | 浏览器内容安全策略 | 防 XSS（跨站脚本） |
| CVE | 公开的安全漏洞编号 | 决定你要不要紧急升级 |
| GIL | 全局解释器锁 | 限制多线程 CPU 并行 |
| free-threading | 去掉 GIL 的 Python | CPU 密集多线程才用 |
| JIT | 运行时编译热点代码 | 目前收益有限 |

---

## 附录 A：HN 样本清单（前 20）

| # | 帖子 | 分 | 评论 | 日期 |
| ---: | --- | ---: | ---: | --- |
| 1 | [Uv is the best thing to happen to the Python ecosystem in a decade](https://news.ycombinator.com/item?id=45751400) | 2,214 | 1,324 | 2025-10-29 |
| 2 | [If AI writes your code, why use Python?](https://news.ycombinator.com/item?id=48100433) | 919 | 980 | 2026-05-11 |
| 3 | [Ty: A fast Python type checker and language server](https://news.ycombinator.com/item?id=43918484) | 916 | 287 | 2025-05-07 |
| 4 | [FastHTML – Modern web applications in pure Python](https://news.ycombinator.com/item?id=41104305) | 867 | 210 | 2024-07-29 |
| 5 | [PYX: The next step in Python packaging](https://news.ycombinator.com/item?id=44892209) | 755 | 464 | 2025-08-13 |
| 6 | [uv: An extremely fast Python package and project manager](https://news.ycombinator.com/item?id=44357411) | 753 | 336 | 2025-06-23 |
| 7 | [Python 3.14 is here. How fast is it?](https://news.ycombinator.com/item?id=45524702) | 746 | 557 | 2025-10-09 |
| 8 | [Uv: Python packaging in Rust](https://news.ycombinator.com/item?id=39387641) | 647 | 210 | 2024-02-15 |
| 9 | [Performance of the Python 3.14 tail-call interpreter](https://news.ycombinator.com/item?id=43317592) | 607 | 173 | 2025-03-10 |
| 10 | [Python's experimental JIT to be removed](https://news.ycombinator.com/item?id=50257419) | 580 | 341 | 2026-10-27 |
| 11 | [Happy 20th Birthday, Django](https://news.ycombinator.com/item?id=44552500) | 578 | 185 | 2025-07-13 |
| 12 | [Show HN: Hatchet – Open-source distributed task queue](https://news.ycombinator.com/item?id=39643136) | 578 | 189 | 2024-03-08 |
| 13 | [Architecture Patterns with Python](https://news.ycombinator.com/item?id=43501989) | 488 | 140 | 2025-03-28 |
| 14 | [Python 3.15's JIT is now back on track](https://news.ycombinator.com/item?id=47416486) | 483 | 310 | 2026-03-17 |
| 15 | [I'm switching to Python and actually liking it](https://news.ycombinator.com/item?id=44579717) | 469 | 695 | 2025-07-16 |
| 16 | [Give Django your time and money, not your tokens](https://news.ycombinator.com/item?id=47400089) | 442 | 171 | 2026-03-16 |
| 17 | [Python numbers every programmer should know](https://news.ycombinator.com/item?id=46454470) | 429 | 186 | 2026-01-01 |
| 18 | [Anthropic invests $1.5M in the Python Software Foundation](https://news.ycombinator.com/item?id=46601902) | 411 | 176 | 2026-01-13 |
| 19 | [Go away Python](https://news.ycombinator.com/item?id=46431028) | 408 | 400 | 2025-12-30 |
| 20 | [EVE Online moves to Python 3](https://news.ycombinator.com/item?id=49433328) | 406 | 227 | 2026-08-25 |

## 附录 B：参考与复现

### 数据源

- HN Algolia：`https://hn.algolia.com/api/v1/search`、`https://hn.algolia.com/api/v1/items/<id>`
- HN Firebase：`https://hacker-news.firebaseio.com/v0/item/<id>.json`
- 抓取脚本：`C:\Users\Ashit\AppData\Local\Temp\opencode\hn_py_collect.py`（本地临时文件，未入库）

### 查询示例

```text
https://hn.algolia.com/api/v1/search?query=Python%20backend&tags=story&numericFilters=created_at_i%3E1704067200,points%3E50&hitsPerPage=50
https://hn.algolia.com/api/v1/search_by_date?query=Django&tags=story&numericFilters=created_at_i%3E1767225600
https://hn.algolia.com/api/v1/items/45751400
```

### 一手材料

- [Python 3.14 release notes](https://docs.python.org/3.14/whatsnew/3.14.html) / [3.15](https://docs.python.org/3.15/whatsnew/3.15.html)
- [Django 6.0 release notes](https://docs.djangoproject.com/en/6.0/releases/6.0/)
- [Django 6.0 Tasks 文档](https://docs.djangoproject.com/en/6.0/topics/tasks/)
- [PEP 779 – free-threaded Python 支持标准](https://peps.python.org/pep-0779/)
- [PEP 836 – JIT Go Brrr（已撤回）](https://peps.python.org/pep-0836/)
- [uv 文档](https://docs.astral.sh/uv/) / [Ruff](https://docs.astral.sh/ruff/) / [ty](https://github.com/astral-sh/ty)
- [Starlette CVE-2026-48710 公告](https://badhost.org/)
- [Telnyx PyPI 供应链通告](https://telnyx.com/resources/telnyx-python-sdk-supply-chain-security-notice-march-2026)
- [Cloudflare Python Workers GA](https://blog.cloudflare.com/python-workers-ga/)

### 已知偏差

- 分数是快照，会漂移；「2,214 分」只代表当时的相对位次。
- 关键词检索偏向标题含 Python/Django/FastAPI 的帖子，可能漏掉标题不含关键词但内容相关的讨论。
- 2026 年的公司事件、版本号、CVE 编号未逐条二次核实；引用前建议回原文。
- 评论引用是节选与翻译，可能损失语气；原文链接在样本表里。
- 本文的「判断」部分是个人归纳，不是 HN 共识。

### 相关文件

- [HN / Lobsters 上的 AI Agent 与 AI 应用开发](agent-ai-dev-hn-lobsters.md)
- [HN / Lobsters 上的 AI 编程实践](ai-coding-hn-lobsters.md)
- [2026 AI Agent 框架全景](ai-agent-frameworks-2026.md)
- [AI 应用开发 / Agent 开发岗位与求职市场](ai-app-agent-job-market-2026.md)
