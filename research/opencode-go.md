# OpenCode Go 调研：套餐、Base URL、模型与额度

> 调研日期：2026-12-01 ｜ 对象：OpenCode Go 订阅（Anomaly 的 OpenCode 官方托管模型池）
> 数据快照：模型与价格取自 Go 的公开端点 `https://opencode.ai/inference/go/v1/models`，当日有效

## TL;DR

- **OpenCode Go 是订阅制**，不是按 token 计费：$10/月起，所有付费模型共用一份「美元额度」，但每个模型对应的每月额度不同。
- **Base URL 分两套**：按量付费走 `https://opencode.ai/inference`，Go 订阅走 `https://opencode.ai/inference/go`，后面再接 `/openai/v1`、`/anthropic/v1`、`/google/v1beta` 等路径。
- **在 OpenCode 里不用手写配置**：`/connect` 登录 OpenCode 账号，模型 ID 写成 `opencode-go/<model-id>`。
- **额度规则**：5 小时窗口 = 月度额度的 20%，每周 = 50%（周一 00:00 UTC 重置），月度随付费周期重置；换模型不重置。
- **模型池 35 个**（29 个文本 + 3 个 decision + 3 个 embedding），价格从 $0.07/M 到 $4/M 输入不等；同样的 $10，GLM-5.3 给 $200 额度，Kimi K3 / Grok / GPT / Claude 只给 $15，**选型比省 token 更能决定成本**。
- **两个坑**：DeepSeek 两个模型在工作日 UTC 01–04、06–10 点价格 ×2（约北京时间 09–12、14–18 点）；DeepSeek、LongCat 在中国访问需要在隐私设置里把 Regions 打开 Global。
- **用官方 SDK 直连**：Anthropic SDK 的 `base_url` 写 `https://opencode.ai/inference/go/anthropic`（**不带 `/v1`**），认证用 `auth_token`（Bearer），并加 `x-opencode-session` 头；模型名用 Go 的 ID，不带 `opencode-go/` 前缀。详见 3.1。

---

## 1. 套餐

| 套餐 | 价格 | 额度 | 覆盖范围 |
| --- | --- | --- | --- |
| Go | $10/月（常有首月 $5） | 基准额度 | 订阅者本人 + 工作区 API key |
| Go Plus | $40/月 | 每个模型约为 Go 的 2–4 倍 | 同上，更高上限 |
| Go Teams | $20/人/月，至少 2 人（$40 起） | 每人独立额度，每个模型比 Go 多 $5 | 工作区全部成员 |

几个细节：

- Go / Go Plus **不覆盖**被邀请的其他成员——他们只能用免费模型或工作区余额，也可以中途升级到 Teams，未用完的部分按比例抵扣。
- Teams 的第二个席位免费（即第二个加入的成员不额外收费），之后中途加入的成员按整月 $20 计并拿满月度额度。
- 服务账号不包含在 Teams 里。
- 可以用工作区余额（Credit）支付订阅和续费；续费失败会按 1/3/7 天重试，最后一次仍失败则订阅终止。
- **Extra Usage** 是可选项：额度用完后自动回落到 Console 的按量付费余额，而不是直接拦截请求。Teams 默认开启。

## 2. 额度规则

| 窗口 | 上限 | 重置 |
| --- | --- | --- |
| 5 小时 | 月度额度的 20% | 从当天首次使用额度起算 5 小时 |
| 每周 | 月度额度的 50% | 周一 00:00 UTC |
| 每月 | 套餐额度 | 新的付费周期开始 |

- 所有付费模型**共享同一份额度**，切换模型不会刷新。
- 额度用尽后有两个出口：改用免费模型（Beam Free / Iceman Contributor Free），或开 Extra Usage 用余额继续。
- 每个响应带 `opencode.allowance` 字段，说明本次请求消耗了多少额度。
- 百分比换算是「美元 / 该模型月度额度」：例如某模型月度额度 $15，花了 $1.50 就是用了 10%；另一个模型额度 $60，花 $6 也是 10%。

查询当前用量（用同一个 key）：

```bash
curl https://opencode.ai/inference/go/v1/usage \
  -H "Authorization: Bearer $OPENCODE_API_KEY"
```

```json
{
  "usage": {
    "rolling": { "status": "ok", "percent": 30, "resetsAt": "2026-11-21T15:00:00.000Z" },
    "weekly": { "status": "rate-limited", "percent": 100, "resetsAt": "2026-11-23T00:00:00.000Z" },
    "monthly": { "status": "ok", "percent": 50, "resetsAt": "2026-12-01T00:00:00.000Z" }
  }
}
```

无有效 key 返回 `401`；key 不被 Go 覆盖（例如工作区没有有效订阅）返回 `403` + `EntitlementError`。

## 3. Base URL 与接入

| 用途 | Base URL |
| --- | --- |
| 按量付费（Console） | `https://opencode.ai/inference` |
| **Go 订阅** | `https://opencode.ai/inference/go` |

Go 网关做协议转换：**每个文本模型都能用下面任意一种 API 调用**，不限于它原生支持的协议。

| API | 路径 |
| --- | --- |
| OpenAI Chat Completions | `/openai/v1/chat/completions` |
| OpenAI Responses | `/openai/v1/responses` |
| Anthropic Messages | `/anthropic/v1/messages` |
| Gemini | `/google/v1beta/models/<model>:generateContent` |

示例：

```bash
curl https://opencode.ai/inference/go/openai/v1/chat/completions \
  -H "Authorization: Bearer $OPENCODE_API_KEY" \
  -H "x-opencode-session: ses_your-session" \
  -H "Content-Type: application/json" \
  -d '{"model":"deepseek-v4.1-flash","messages":[{"role":"user","content":"hi"}]}'
```

在 OpenCode 里的接入步骤：

1. 在 [Console](https://opencode.ai/console) 订阅 Go / Go Plus / Go Teams 并填好账单。
2. TUI 里 `/connect`，选 **OpenCode**，用 OpenCode 账号登录。
3. `/models` 选模型；也可以直接在配置里固定：

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "opencode-go/kimi-k3"
}
```

其他信息：

- 环境变量：`OPENCODE_API_KEY`；key 形如 `oc_sk_...`，只在创建时显示一次。
- models.dev 上 provider id 为 `opencode-go`，npm SDK 为 `@ai-sdk/openai-compatible`。
- Go 要求每个请求带稳定的会话头 `x-opencode-session: ses_...`（用于路由和 prompt cache）。`/v1/models`、decision、embedding 不需要这个头。Claude Code、Codex、Hermes、Pi 等有原生会话头，会被识别。
- 免费模型只能在 OpenCode 内部用，其他 harness 即使带 key 也会拿到 `403`。
- 非 OpenCode 客户端被要求：发送典型的 coding agent 流量、用自有 User-Agent（不要用通用 SDK 名）、带稳定 session id。

### 3.1 Anthropic Python SDK（`client.messages.create`）

把官方文档里的示例改到 Go 上，只有四处要动：`base_url`、认证方式、session 头、模型 ID。

```python
import os
import uuid
from anthropic import Anthropic

SESSION_ID = f"ses_{uuid.uuid4().hex}"  # 一个对话一个，整段复用

client = Anthropic(
    base_url="https://opencode.ai/inference/go/anthropic",
    auth_token=os.environ["OPENCODE_API_KEY"],   # -> Authorization: Bearer
    default_headers={"x-opencode-session": SESSION_ID},
)

message = client.messages.create(
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello, Claude"}],
    model="claude-haiku-5-5",
)

for block in message.content:
    if block.type == "text":
        print(block.text)
```

四个改动点逐一说明：

| 改动 | 为什么 |
| --- | --- |
| `base_url="https://opencode.ai/inference/go/anthropic"` | SDK 会自动在末尾拼 `/v1/messages`。**写到 `/anthropic` 就停**，写成 `/anthropic/v1` 会变成 `/v1/v1/messages` 而 404。模型列表里给的 `.../anthropic/v1` 是给 AI SDK 用的（那个 SDK 只拼 `/messages`），不能直接塞给 Python SDK。 |
| `auth_token=` 而不是 `api_key=` | Console 的 key 是 **Bearer token**（`Authorization: Bearer oc_sk_...`）。Python SDK 的 `api_key` 会走 `x-api-key`，`auth_token` 才走 Bearer，等价于 Claude Code 里的 `ANTHROPIC_AUTH_TOKEN`。官方也明确要求用 AUTH_TOKEN 而不是 API_KEY。 |
| `default_headers={"x-opencode-session": ...}` | **Go 强制要求**的会话头，用于路由和 prompt cache。一个对话一个 ID、全程复用；`/v1/models`、decision、embedding 不需要。也可以用单次请求的 `extra_headers=`。 |
| `model="claude-haiku-5-5"` | 用 Go 的模型 ID，**不带 `opencode-go/` 前缀**——那个前缀只写给 OpenCode 的配置文件用。而且 `claude-opus-5-5` 不在 Go 池里（Go 只有 `claude-haiku-5-5`）；要 Opus / Sonnet 得走按量付费的 `https://opencode.ai/inference/anthropic`，不经过 `/go`。 |

省掉显式参数的写法（SDK 原生读这几个环境变量）：

```bash
export ANTHROPIC_BASE_URL="https://opencode.ai/inference/go/anthropic"
export ANTHROPIC_AUTH_TOKEN="oc_sk_..."
```

注意 `ANTHROPIC_BASE_URL` 同样不要带 `/v1`。如果环境里同时有 `ANTHROPIC_API_KEY`，SDK 会同时发两种头，可能触发 401，清掉旧的即可。

几点补充：

- 同一个 `base_url` 可以调**任何** Go 文本模型，不限于 Claude 系：`model="glm-5.3"`、`model="deepseek-v4.1-flash"` 都行，网关负责把 Anthropic Messages 翻译成目标模型的协议。
- 流式 `client.messages.stream(...)` 一样可用；最后一条 `message_delta` 里带用量。
- 响应 `usage` 里带 `opencode.allowance`，是这次请求扣掉的额度（美元），可以直接打印出来对账：

```python
print(message.usage)
```

- 自己封装的客户端记得把 User-Agent 换成有辨识度的名字，并保持 `x-opencode-session` 稳定；官方把它当作「不是滥用流量」的信号。
- 免费模型（Beam Free / Iceman Contributor Free）**只在 OpenCode 内部可用**，用这套 SDK 调会直接拿到 `403`。

纯 `curl` 版本（等价，便于排错）：

```bash
curl https://opencode.ai/inference/go/anthropic/v1/messages \
  -H "Authorization: Bearer $OPENCODE_API_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "x-opencode-session: ses_your-session" \
  -H "Content-Type: application/json" \
  -d '{"model":"claude-haiku-5-5","max_tokens":1024,
       "messages":[{"role":"user","content":"Hello, Claude"}]}'
```

### 3.2 OpenAI Python SDK

同一个 key，换 base URL 和 scheme：

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://opencode.ai/inference/go/openai/v1",
    api_key=os.environ["OPENCODE_API_KEY"],
    default_headers={"x-opencode-session": SESSION_ID},
)
```

`/openai/v1` 要带上（OpenAI SDK 只拼 `/chat/completions`）。Go 的多数模型原生说 Chat Completions，这一路最省事；DeepSeek 系还支持 `reasoning_effort`（`low` / `high` / `max`），推理内容放在 `reasoning_content` 字段。

## 4. 模型与定价

价格单位：**美元 / 100万 tokens**。Go、Go Plus、Teams 三档单价相同，区别只在月度额度（下表单位为美元）。

### 4.1 文本模型（29 个，按 Go 月度额度降序）

| 模型 ID | 输入 | 缓存读 | 输出 | 上下文 | Go | Plus | Teams |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| glm-5.3 | 1.40 | 0.26 | 4.40 | 1M | 200 | 400 | 205 |
| deepseek-v4.1-flash | 0.15 | 0.003 | 0.60 | 1M | 100 | 200 | 105 |
| hy4-flash | 0.07 | 0.003 | 0.281 | 1M | 100 | 200 | 105 |
| hy4 | 0.834 | 0.042 | 2.501 | 1M | 60 | 240 | 65 |
| hy3 | 0.14 | 0.035 | 0.58 | 256K | 60 | 240 | 65 |
| longcat-2.5 | 0.30 | 0.006 | 1.20 | 1M | 60 | 240 | 65 |
| glm-5.3-flash | 0.15 | 0.03 | 0.50 | 1M | 60 | 180 | 65 |
| qwen3.7-plus | 0.40 | 0.04 | 1.60 | 1M | 60 | 180 | 65 |
| minimax-m3 | 0.30 | 0.06 | 1.20 | 1M | 60 | 180 | 65 |
| kimi-k3.1-pro | 2.00 | 0.20 | 10.00 | 1M | 60 | 120 | 65 |
| mimo-v2.6-flash | 0.14 | 0.0028 | 0.28 | 1M | 60 | 120 | 65 |
| muse-spark-1.3-contributor | 0.10 | 0.002 | 0.20 | 1M | 60 | 120 | 65 |
| muse-spark-1.2-contributor | 0.10 | 0.002 | 0.20 | 1M | 60 | 120 | 65 |
| hy4-preview | 0.834 | 0.042 | 2.501 | 1M | 30 | 120 | 35 |
| qwen3.8-flash | 0.15 | 0.016 | 0.47 | 1M | 30 | 90 | 35 |
| gemini-4-argon | 4.00 | 0.20 | 20.00 | 1M | 30 | 120 | 35 |
| minimax-m3.1-flash | 0.15 | 0.015 | 0.60 | 1M | 20 | 80 | 25 |
| deepseek-v4-pro | 0.66 | 0.022 | 1.98 | 1M | 15 | 60 | 20 |
| qwen4-max | 1.50 | 0.075 | 4.50 | 1M | 15 | 60 | 20 |
| qwen3.8-max | 2.00 | 0.25 | 6.00 | 1M | 15 | 60 | 20 |
| kimi-k3 | 3.00 | 0.30 | 15.00 | 1M | 15 | 60 | 20 |
| mimo-v2.6-pro | 0.435 | 0.003625 | 0.87 | 1M | 15 | 60 | 20 |
| step-5 | 1.00 | 0.10 | 2.70 | 1M | 15 | 60 | 20 |
| grok-4.7 | 2.00 | 0.50 | 6.00 | 500K | 15 | 60 | 20 |
| gpt-5.6-luna | 0.20 | 0.02 | 1.20 | 1.05M | 15 | 60 | 20 |
| gpt-6-luna | 0.10 | 0.01 | 0.50 | 1.05M | 15 | 60 | 20 |
| claude-haiku-5-5 | 0.10 | 0.01 | 0.50 | 1M | 15 | 60 | 20 |
| beam-free | 0 | 0 | 0 | 1M | 免费 | — | — |
| iceman-contributor-free | 0 | 0 | 0 | 256K | 免费 | — | — |

### 4.2 Decision 模型（System One）

回答关于某个 `state` 的定点问题，不生成自由文本。端点：`https://opencode.ai/inference/go/systemone/v1/systemone`。

| 模型 ID | 输入 | 输出 | 上下文 | Go | Plus | Teams |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| jev-1.14 | 0.042 | 免费 | 64K | 10 | 40 | 15 |
| gemini-decision-1 | 0.10 | 免费 | 262K | 10 | 40 | 15 |
| gpt-6-luna-decision（≤272K） | 0.10 | 免费 | 1.05M | 10 | 40 | 15 |
| gpt-6-luna-decision（>272K） | 0.20 | 免费 | 1.05M | 10 | 40 | 15 |

注意：decision 和 embedding 模型**没有 Go 折扣**，月度额度等于你付的钱（Go $10 / Plus $40 / Teams $15）。

### 4.3 Embedding 模型

端点：`https://opencode.ai/inference/go/openai/v1/embeddings`。

| 模型 ID | 输入 | 上下文 | Go | Plus | Teams |
| --- | ---: | ---: | ---: | ---: | ---: |
| text-embedding-3-small | 0.02 | 8K | 10 | 40 | 15 |
| qwen3-embedding-8b | 0.01 | 32K | 10 | 40 | 15 |
| gemini-embedding-2 | 0.20 | 8K | 10 | 40 | 15 |

## 5. 几个容易踩的点

1. **DeepSeek 峰时翻倍**：`deepseek-v4.1-flash` 和 `deepseek-v4-pro` 在周一至周五 UTC 01:00–04:00、06:00–10:00 两个时段价格 ×2（约北京时间 09:00–12:00、14:00–18:00，正好覆盖国内工作时段）。这是唯一带 `multipliers` 的两个模型。
2. **额度不等于「付多少得多少」**：模型池靠批量折扣和自建 GPU 容量放大额度。$10 的 Go 上，GLM-5.3 有 $200 额度（20 倍），DeepSeek V4.1 Flash / Hy4 Flash 有 $100，而 Kimi K3、Grok 4.7、GPT-6 Luna、Claude Haiku、Qwen3.8 Max 等只有 $15（1.5 倍）。官方解释是：新模型或公开定价已经很低的模型谈不到折扣。
3. **区域限制**：工作区默认只允许欧洲和美国，且默认拦截「会用你的数据训练」的付费端点。需要额外动作的模型：
   - DeepSeek V4.1 Flash / V4 Pro、LongCat 2.5 → 把 Regions 设为 **Global**（LongCat 托管在中国）。
   - Muse Spark 1.3 / 1.2 Contributor → 打开「允许训练数据的付费端点」。
   - Beam Free 在中国（含港澳）、俄罗斯、伊朗等地区不可用。
4. **数据留存差异大**：Grok 4.7 / GPT-6 Luna / GPT-5.6 Luna / Claude Haiku 5.5 是 30 天，Gemini 4 Argon 55 天；GLM、Kimi、Qwen、MiniMax、LongCat、DeepSeek 系都是 0 天（ZDR）。DeepSeek 的 ZDR 协议按月续签，当前有效期到 **2026-12-31**。Muse Spark Contributor 和 Iceman Contributor Free 明确不是 ZDR（前者用训练换低价，后者免费换取改进权）。
5. **促销价有时效**：Gemini 4 Argon 的 5 折优惠到 2026-11-30 结束，之后上表的 $4 / $20 就是真实价格。
6. **官方说「模型列表会变」**：Console 的 Go 页面是唯一权威来源，本文数字请连同快照日期一起引用。

## 6. 选型建议（个人判断，非官方）

- **日常主力**：`deepseek-v4.1-flash`、`glm-5.3`、`hy4-flash` —— 额度最高（$100–$200），单价低，适合长时间 agent 循环。
- **重活/难题**：`deepseek-v4-pro`、`kimi-k3.1-pro`、`qwen3.8-max` —— 额度只有 $15–$60，按任务切换而不是全程挂机。
- **想省钱先看「额度倍率」再看单价**：同样跑 $10 的量，选 GLM-5.3 相当于用 20 倍折扣，选 Claude Haiku 只有 1.5 倍。
- **Go Plus 不是所有模型的等比例放大**：Hy3 / LongCat / Hy4 从 $60 涨到 $240（4 倍），而 Kimi K3.1 Pro、GLM-5.3-Flash 只翻倍。重度用这几个模型时 Plus 更划算。
- **别用 Go 跑 embedding / decision**：这些没有折扣，直接按量付费或用自己的 embedding 服务更划算。

## 7. 本仓库环境里的现状

- `~/.config/opencode/opencode.json` 只有 `$schema` 一行，没显式声明 provider；Go 靠内置 provider + `/connect` 登录识别。
- 当前会话的 provider ID 是 `opencode-go`，模型 `deepseek-v4.1-flash`（DeepSeek V4.1 Flash 1017），走 `https://opencode.ai/inference/go/openai/v1` 的 OpenAI 兼容协议。
- 该模型规格：上下文 1M、输出上限 384K、支持图片输入（jpeg/png/gif/webp）、工具调用、结构化输出、`reasoning_content` 推理字段、reasoning effort 可选 `low/high/max`、知识截止 2025-05。

---

## 参考

- OpenCode Go 文档：<https://opencode.ai/docs/go>
- Harness 接入与 Base URL：<https://opencode.ai/docs/console/harnesses>
- 模型列表端点（本文价格来源）：<https://opencode.ai/inference/go/v1/models>
- Console Go 页面（价格 / 限额权威表，需登录）：<https://opencode.ai/console/go>
- models.dev provider 元数据：<https://models.dev/api.json>（`opencode-go`）
- 上述链接均访问于 2026-12-01

> 资料性质：价格、额度、上下文等来自官方 API 返回的机器可读数据（一手）；套餐规则、区域与隐私条款来自官方文档（厂商自述）；第 6 节为个人判断。额度与模型列表会随官方调整变化，引用时请注明快照日期。
