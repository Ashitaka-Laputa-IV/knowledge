# 皇帝没有穿衣服：如何用 200 行代码写出 Claude Code

> **原文标题**：The Emperor Has No Clothes: How to Code Claude Code in 200 Lines of Code
> **原文地址**：https://www.mihaileric.com/The-Emperor-Has-No-Clothes/
> **作者**：Mihail Eric
> **发布时间**：2026-01-08
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Mihail Eric 所有，本译文仅用于学习与研究

![皇帝没有穿衣服](https://www.mihaileric.com/static/emperor_no_clothes-74ca6bae4decd3746d45fec249cad830-36f83.jpeg)

---

今天的 AI 编程助手感觉像魔法。你用有时勉强算连贯的英语描述你想要什么，它们就读文件、改项目、写出能跑的代码。

但问题是：这些工具的核心并不是魔法。它大约就是 200 行直白的 Python。

我们来从零构建一个能用的编码智能体。

## 心智模型

在写任何代码之前，先搞清楚你用编码智能体时实际发生了什么。本质上，它只是一场与一个配备工具箱的强大 LLM 的对话。

1. **你**发一条消息（“新建一个文件，里面放一个 hello world 函数”）

2. **LLM** 判断它需要一个工具，于是返回一个结构化的工具调用（也可能是多个）

3. **你的程序**在本地执行这个工具调用（真的把文件创建出来）

4. **结果**被送回 LLM

5. **LLM** 利用这份上下文继续，或给出回答

整个循环就这些。LLM 从头到尾没有碰过你的文件系统。它只是*请求*某些事情发生，由你的代码让它们发生。

## 你需要的三个工具

我们的编码智能体从根本上需要三种能力：

- **读文件**，好让 LLM 看到你的代码

- **列文件**，好让它能在项目里导航

- **改文件**，好让它能下达创建与修改代码的指令

就这些。像 Claude Code 这样的生产级智能体还有更多能力，包括 `grep`、`bash`、`websearch` 等等，但对我们的目的来说，三个工具足以做出惊人的事情。

## 搭建脚手架

我们从基础导入和一个 API 客户端开始。我在这里用的是 OpenAI，不过这套做法适用于任何 LLM 提供商：

```python
import inspect
import json
import os

import anthropic
from dotenv import load_dotenv
from pathlib import Path
from typing import Any, Dict, List, Tuple

load_dotenv()

claude_client = anthropic.Anthropic(api_key=os.environ["ANTHROPIC_API_KEY"])
```

再加几个终端颜色，让输出好读一些：

```python
YOU_COLOR = "\u001b[94m"
ASSISTANT_COLOR = "\u001b[93m"
RESET_COLOR = "\u001b[0m"
```

以及一个解析文件路径的工具函数（把 `file.py` 变成 `/Users/you/project/file.py`）：

```python
def resolve_abs_path(path_str: str) -> Path:
    """
    file.py -> /Users/you/project/file.py
    """
    path = Path(path_str).expanduser()
    if not path.is_absolute():
        path = (Path.cwd() / path).resolve()
    return path
```

## 实现这些工具

注意，工具函数的 docstring 要写得详细，因为 LLM 会用它来判断对话中该调用哪些工具。后文还会再谈这点。

### 工具 1：读取文件

最简单的工具。接收文件名，返回其内容：

```python
def read_file_tool(filename: str) -> Dict[str, Any]:
    """
    Gets the full content of a file provided by the user.
    :param filename: The name of the file to read.
    :return: The full content of the file.
    """
    full_path = resolve_abs_path(filename)
    print(full_path)
    with open(str(full_path), "r") as f:
        content = f.read()
    return {
        "file_path": str(full_path),
        "content": content
    }
```

我们返回一个字典，因为 LLM 需要结构化的上下文来了解发生了什么。

### 工具 2：列出文件

通过列出目录内容来导航：

```python
def list_files_tool(path: str) -> Dict[str, Any]:
    """
    Lists the files in a directory provided by the user.
    :param path: The path to a directory to list files from.
    :return: A list of files in the directory.
    """
    full_path = resolve_abs_path(path)
    all_files = []
    for item in full_path.iterdir():
        all_files.append({
            "filename": item.name,
            "type": "file" if item.is_file() else "dir"
        })
    return {
        "path": str(full_path),
        "files": all_files
    }
```

### 工具 3：编辑文件

这是最复杂的工具，但依然直白。它处理两种情况：

- 当 `old_str` 为空时，**创建新文件**

- 找到 `old_str` 并替换为 `new_str`，即**替换文本**

```python
def edit_file_tool(path: str, old_str: str, new_str: str) -> Dict[str, Any]:
    """
    Replaces first occurrence of old_str with new_str in file. If old_str is empty,
    create/overwrite file with new_str.
    :param path: The path to the file to edit.
    :param old_str: The string to replace.
    :param new_str: The string to replace with.
    :return: A dictionary with the path to the file and the action taken.
    """
    full_path = resolve_abs_path(path)
    if old_str == "":
        full_path.write_text(new_str, encoding="utf-8")
        return {
            "path": str(full_path),
            "action": "created_file"
        }
    original = full_path.read_text(encoding="utf-8")
    if original.find(old_str) == -1:
        return {
            "path": str(full_path),
            "action": "old_str not found"
        }
    edited = original.replace(old_str, new_str, 1)
    full_path.write_text(edited, encoding="utf-8")
    return {
        "path": str(full_path),
        "action": "edited"
    }
```

这里的约定是：`old_str` 为空表示“创建这个文件”。否则就是查找并替换。真实的 IDE 在找不到字符串时会加上精心设计的兜底行为，但这样已经能用了。

## 工具注册表

我们需要一种按名字查找工具的方式：

```python
TOOL_REGISTRY = {
    "read_file": read_file_tool,
    "list_files": list_files_tool,
    "edit_file": edit_file_tool 
}
```

## 教 LLM 认识我们的工具

LLM 需要知道存在哪些工具、以及怎么调用它们。我们从函数签名和 docstring 动态生成这份说明：

```python
def get_tool_str_representation(tool_name: str) -> str:
    tool = TOOL_REGISTRY[tool_name]
    return f"""
    Name: {tool_name}
    Description: {tool.__doc__}
    Signature: {inspect.signature(tool)}
    """

def get_full_system_prompt():
    tool_str_repr = ""
    for tool_name in TOOL_REGISTRY:
        tool_str_repr += "TOOL\n===" + get_tool_str_representation(tool_name)
        tool_str_repr += f"\n{'='*15}\n"
    return SYSTEM_PROMPT.format(tool_list_repr=tool_str_repr)
```

以及系统提示词本身：

```python
SYSTEM_PROMPT = """
You are a coding assistant whose goal it is to help us solve coding tasks. 
You have access to a series of tools you can execute. Here are the tools you can execute:

{tool_list_repr}

When you want to use a tool, reply with exactly one line in the format: 'tool: TOOL_NAME({{JSON_ARGS}})' and nothing else.
Use compact single-line JSON with double quotes. After receiving a tool_result(...) message, continue the task.
If no tool is needed, respond normally.
"""
```

关键洞见就在这里：我们只是在告诉 LLM“这些是你的工具，这是调用格式”。至于何时、如何用它们，由 LLM 自己判断。

## 解析工具调用

当 LLM 返回响应时，我们要检测它是不是在请求执行工具：

```python
def extract_tool_invocations(text: str) -> List[Tuple[str, Dict[str, Any]]]:
    """
    Return list of (tool_name, args) requested in 'tool: name({...})' lines.
    The parser expects single-line, compact JSON in parentheses.
    """
    invocations = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        if not line.startswith("tool:"):
            continue
        try:
            after = line[len("tool:"):].strip()
            name, rest = after.split("(", 1)
            name = name.strip()
            if not rest.endswith(")"):
                continue
            json_str = rest[:-1].strip()
            args = json.loads(json_str)
            invocations.append((name, args))
        except Exception:
            continue
    return invocations
```

就是简单的文本解析。找以 `tool:` 开头的行，提取函数名和 JSON 参数。

## 调用 LLM

对 API 的一层薄封装：

```python
def execute_llm_call(conversation: List[Dict[str, str]]):
    system_content = ""
    messages = []
    
    for msg in conversation:
        if msg["role"] == "system":
            system_content = msg["content"]
        else:
            messages.append(msg)
    
    response = claude_client.messages.create(
        model="claude-sonnet-4-20250514",
        max_tokens=2000,
        system=system_content,
        messages=messages
    )
    return response.content[0].text
```

## 智能体循环

现在把所有部分拼起来。“魔法”就发生在这里：

```python
def run_coding_agent_loop():
    print(get_full_system_prompt())
    conversation = [{
        "role": "system",
        "content": get_full_system_prompt()
    }]
    while True:
        try:
            user_input = input(f"{YOU_COLOR}You:{RESET_COLOR}:")
        except (KeyboardInterrupt, EOFError):
            break
        conversation.append({
            "role": "user",
            "content": user_input.strip()
        })
        while True:
            assistant_response = execute_llm_call(conversation)
            tool_invocations = extract_tool_invocations(assistant_response)
            if not tool_invocations:
                print(f"{ASSISTANT_COLOR}Assistant:{RESET_COLOR}: {assistant_response}")
                conversation.append({
                    "role": "assistant",
                    "content": assistant_response
                })
                break
            for name, args in tool_invocations:
                tool = TOOL_REGISTRY[name]
                resp = ""
                print(name, args)
                if name == "read_file":
                    resp = tool(args.get("filename", "."))
                elif name == "list_files":
                    resp = tool(args.get("path", "."))
                elif name == "edit_file":
                    resp = tool(args.get("path", "."), 
                                args.get("old_str", ""), 
                                args.get("new_str", ""))
                conversation.append({
                    "role": "user",
                    "content": f"tool_result({json.dumps(resp)})"
                })
```

结构如下：

1. **外层循环**：获取用户输入，加入对话

2. **内层循环**：调用 LLM，检查是否有工具调用

   - 若不需要工具，打印回答并跳出内层循环

   - 若需要工具，执行它们，把结果加入对话，再次循环

内层循环会一直继续，直到 LLM 在不请求任何工具的情况下给出回答。这让智能体能串联多次工具调用（读文件、然后改文件、然后确认修改）。

## 运行它

```python
if __name__ == "__main__":
    run_coding_agent_loop()
```

现在你就能进行这样的对话了：

> **你**：给我新建一个 hello.py 文件，在里面实现 hello world

智能体以 path=“hello.py”、old_str=""、new_str=“print(‘Hello World’)” 调用 *edit\_file*

> **助手**：完成！已创建 hello.py，包含 hello world 的实现。

或者多步交互：

> **你**：编辑 hello.py，加一个两数相乘的函数

智能体调用 *read\_file* 查看当前内容。智能体调用 *edit\_file* 添加函数。

> **助手**：已在 hello.py 中添加 multiply 函数。

## 我们构建的 vs. 生产级工具

整个东西大约 200 行。像 Claude Code 这样的生产级工具还要加上：

- **更好的错误处理**与兜底行为

- **流式响应**，改善使用体验

- **更聪明的上下文管理**（对长文件做摘要等）

- **更多工具**（执行命令、搜索代码库等）

- **审批流程**，用于破坏性操作

但核心循环呢？就是我们这里写的东西。LLM 决定做什么，你的代码执行它，结果流回去。整个架构就这些。

## 自己试试

[完整源码](https://shorturl.at/HmMeI)大约 200 行。换成你偏好的 LLM 提供商，调整系统提示词，再作为练习添加更多工具。你会惊讶于这个简单模式的能力。

*本文是我基于斯坦福课程开设的「现代 AI 软件工程」课程第一模块的一部分。[点这里了解](https://maven.com/the-modern-software-developer/ai-course)。*

---

*译注：原文在脚手架一节写道「我在这里用的是 OpenAI」，但紧接着的代码导入的是 `anthropic` 并初始化 `claude_client`，模型名也是 Claude——此处是原文笔误，译文照录。原文代码中的 docstring 与提示词保持英文，因为它们是提供给 LLM 的输入，翻译会改变程序行为。*
