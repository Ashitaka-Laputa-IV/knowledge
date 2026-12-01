# 用 Claude 3.5 Sonnet 刷新 SWE-bench Verified 的成绩上限

> **原文标题**：Raising the bar on SWE-bench Verified with Claude 3.5 Sonnet
> **原文地址**：https://www.anthropic.com/research/swe-bench-sonnet
> **作者**：Erik Schluntz（Engineering）
> **发布时间**：2025-01-06
> **译文日期**：2026-12-01
> **版权**：原文及配图版权归 Anthropic 所有，本译文仅用于学习与研究

---

我们最新的模型——升级版 [Claude 3.5 Sonnet](https://www.anthropic.com/news/3-5-models-and-computer-use)——在软件工程评测 SWE-bench Verified 上取得了 49% 的成绩，超过了此前最先进模型的 45%。本文介绍我们围绕该模型搭建的「智能体（agent）」，希望能帮助开发者从 Claude 3.5 Sonnet 中榨出尽可能好的表现。

[SWE-bench](https://www.swebench.com/) 是一个 AI 评测基准（benchmark），用来考察模型完成真实世界软件工程任务的能力。具体来说，它测试模型能否解决流行开源 Python 仓库中的 GitHub issue。对基准中的每个任务，AI 模型会拿到一个配置好的 Python 环境，以及该仓库在 issue 被解决之前那一刻的 checkout（本地工作副本）。模型需要理解、修改并测试代码，然后提交它提出的解决方案。

每个解决方案都会用关闭原始 GitHub issue 的那个 PR 里真实的单元测试来评分。这检验的是：AI 模型能否实现与当初提交该 PR 的人类作者相同的功能。

SWE-bench 评测的并不只是孤立的 AI 模型，而是一整套「智能体」系统。这里的「智能体」指的是 AI 模型加上围绕它的软件脚手架（scaffolding）的组合。这套脚手架负责生成送入模型的提示、解析模型输出以采取行动，以及管理交互循环——把模型上一次行动的结果纳入下一次提示。即使用同一个底层 AI 模型，不同脚手架下智能体在 SWE-bench 上的表现也可能差别很大。

衡量大语言模型编程能力的基准还有很多，但 SWE-bench 之所以流行起来，有几个原因：

1. 它用的是真实项目中的真实工程任务，而不是竞赛题或面试题；

2. 它还没有饱和——仍有很大的提升空间。目前还没有模型在 SWE-bench Verified 上突破 50% 的完成率（不过截至本文写作时，升级版 Claude 3.5 Sonnet 已达到 49%）；

3. 它衡量的是完整的「智能体」，而不是孤立的模型。开源开发者和创业公司已经成功通过优化脚手架，在同一个模型上大幅提升了表现。

需要注意的是，原始 SWE-bench 数据集中有些任务如果缺少 GitHub issue 之外的额外上下文（例如要返回的具体错误信息）就无法解决。[SWE-bench-Verified](https://openai.com/index/introducing-swe-bench-verified/) 是 SWE-bench 的一个 500 题子集，经过人工审核以确保题目可解，因此能最清晰地衡量编程智能体的表现。本文提到的基准就是它。

## 达到最先进水平

### 工具调用智能体

我们为升级版 Claude 3.5 Sonnet 设计智能体脚手架时的理念是：把尽可能多的控制权交给语言模型本身，让脚手架保持最小。这个智能体有一个提示（prompt）、一个用于执行 bash 命令的 Bash Tool，以及一个用于查看和编辑文件与目录的 Edit Tool。我们会持续采样，直到模型自己决定完成，或者超出 20 万 token 的上下文长度。这套脚手架让模型自行判断如何推进问题，而不是被硬编码进某个特定模式或工作流。

提示中给出了一个建议性的方法，但对这个任务来说并不过长或过于详细。模型可以自由决定如何在步骤之间移动，而不必遵循严格、离散的转移。如果你对 token 不敏感，明确鼓励模型输出较长的回答会有帮助。

下面的代码就是我们智能体脚手架中的提示：

~~~plaintext
<uploaded_files>
{location}
</uploaded_files>
I've uploaded a python code repository in the directory {location} (not in /tmp/inputs). Consider the following PR description:

<pr_description>
{pr_description}
</pr_description>

Can you help me implement the necessary changes to the repository so that the requirements specified in the <pr_description> are met?
I've already taken care of all changes to any of the test files described in the <pr_description>. This means you DON'T have to modify the testing logic or any of the tests in any way!

Your task is to make the minimal changes to non-tests files in the {location} directory to ensure the <pr_description> is satisfied.

Follow these steps to resolve the issue:
1. As a first step, it might be a good idea to explore the repo to familiarize yourself with its structure.
2. Create a script to reproduce the error and execute it with `python <filename.py>` using the BashTool, to confirm the error
3. Edit the sourcecode of the repo to resolve the issue
4. Rerun your reproduce script and confirm that the error is fixed!
5. Think about edgecases and make sure your fix handles them as well

Your thinking should be thorough and so it's fine if it's very long.
~~~

模型的第一个工具执行 Bash 命令。schema 很简单，只接收要在环境中运行的命令。不过，工具的描述承载了更多分量——其中包含给模型的更详细指令，涵盖输入转义、无网络访问，以及如何让命令在后台运行。

下面我们展示 Bash Tool 的规格：

~~~plaintext
{
   "name": "bash",
   "description": "Run commands in a bash shell\n
* When invoking this tool, the contents of the \"command\" parameter does NOT need to be XML-escaped.\n
* You don't have access to the internet via this tool.\n
* You do have access to a mirror of common linux and python packages via apt and pip.\n
* State is persistent across command calls and discussions with the user.\n
* To inspect a particular line range of a file, e.g. lines 10-25, try 'sed -n 10,25p /path/to/the/file'.\n
* Please avoid commands that may produce a very large amount of output.\n
* Please run long lived commands in the background, e.g. 'sleep 10 &' or start a server in the background.",
   "input_schema": {
       "type": "object",
       "properties": {
           "command": {
               "type": "string",
               "description": "The bash command to run."
           }
       },
       "required": ["command"]
   }
}
~~~

模型的第二个工具（Edit Tool）要复杂得多，包含了模型查看、创建和编辑文件所需的一切。同样，我们的工具描述里包含了关于如何使用该工具的详细信息。

我们在各类智能体任务中，为这些工具的描述和规格投入了大量精力。我们会测试它们，找出模型可能误解规格的地方，或使用工具时可能的坑，然后修改描述以预先规避这些问题。我们相信，为模型设计工具界面应当获得多得多的关注，就像为人类设计工具界面时投入大量关注一样。

下面的代码展示了我们 Edit Tool 的描述：

~~~plaintext
{
   "name": "str_replace_editor",
   "description": "Custom editing tool for viewing, creating and editing files\n
* State is persistent across command calls and discussions with the user\n
* If `path` is a file, `view` displays the result of applying `cat -n`. If `path` is a directory, `view` lists non-hidden files and directories up to 2 levels deep\n
* The `create` command cannot be used if the specified `path` already exists as a file\n
* If a `command` generates a long output, it will be truncated and marked with `<response clipped>` \n
* The `undo_edit` command will revert the last edit made to the file at `path`\n
\n
Notes for using the `str_replace` command:\n
* The `old_str` parameter should match EXACTLY one or more consecutive lines from the original file. Be mindful of whitespaces!\n
* If the `old_str` parameter is not unique in the file, the replacement will not be performed. Make sure to include enough context in `old_str` to make it unique\n
* The `new_str` parameter should contain the edited lines that should replace the `old_str`",
...
~~~

我们提升表现的一种方式是给工具「防错」。例如，智能体离开根目录后，模型有时会搞错相对路径。为了防住这一点，我们干脆让工具始终要求绝对路径。

我们试验了多种指定「编辑已有文件」的策略，其中可靠性最高的是字符串替换：模型在给定文件中指定 `old_str`，用 `new_str` 替换。只有当 `old_str` 恰好匹配一处时才会执行替换。如果匹配多于或少于一处，模型会看到相应的错误信息以便重试。

Edit Tool 的规格如下：

~~~plaintext
...
   "input_schema": {
       "type": "object",
       "properties": {
           "command": {
               "type": "string",
               "enum": ["view", "create", "str_replace", "insert", "undo_edit"],
               "description": "The commands to run. Allowed options are: `view`, `create`, `str_replace`, `insert`, `undo_edit`."
           },
           "file_text": {
               "description": "Required parameter of `create` command, with the content of the file to be created.",
               "type": "string"
           },
           "insert_line": {
               "description": "Required parameter of `insert` command. The `new_str` will be inserted AFTER the line `insert_line` of `path`.",
               "type": "integer"
           },
           "new_str": {
               "description": "Required parameter of `str_replace` command containing the new string. Required parameter of `insert` command containing the string to insert.",
               "type": "string"
           },
           "old_str": {
               "description": "Required parameter of `str_replace` command containing the string in `path` to replace.",
               "type": "string"
           },
           "path": {
               "description": "Absolute path to file or directory, e.g. `/repo/file.py` or `/repo`.",
               "type": "string"
           },
           "view_range": {
               "description": "Optional parameter of `view` command when `path` points to a file. If none is given, the full file is shown. If provided, the file will be shown in the indicated line number range, e.g. [11, 12] will show lines 11 and 12. Indexing at 1 to start. Setting `[start_line, -1]` shows all lines from `start_line` to the end of the file.",
               "items": {
                   "type": "integer"
               },
               "type": "array"
           }
       },
       "required": ["command", "path"]
   }
}
~~~

## 结果

总体而言，升级版 Claude 3.5 Sonnet 在推理、编程和数学能力上都优于我们此前的模型，也优于[此前的最先进模型](https://solverai.com/)。它还展现出更强的智能体能力：工具和脚手架帮助这些提升后的能力得到最好的发挥。

| 模型 | **Claude 3.5 Sonnet（新版）** | 此前的最先进水平 | Claude 3.5 Sonnet（旧版） | Claude 3 Opus |
| --- | --- | --- | --- | --- |
| SWE-bench Verified 得分 | 49% | 45% | 33% | 22% |

我们部分模型在 SWE-bench Verified 上的得分，均使用这套智能体脚手架。

## 智能体行为示例

为了运行基准测试，我们以 [SWE-Agent](https://swe-agent.com/) 框架作为智能体代码的基础。在下面的日志中，我们把智能体的文本输出、工具调用和工具响应分别渲染为 THOUGHT、ACTION 和 OBSERVATION，尽管我们并没有把模型约束在固定的顺序上。

下面的代码块将走一遍 Sonnet 3.5 解决一道 SWE-bench 题目的典型过程。

在第一个代码块中，你可以看到给模型的初始提示的一部分，其中 `{pr_description}` 填入了某道 SWE-bench 任务的真实值。重要的是，这个任务包含了复现问题的步骤，这为模型提供了宝贵的调查起点。

~~~plaintext
<uploaded_files>
/repo
</uploaded_files>
I've uploaded a python code repository in the directory /repo (not in /tmp/inputs). Consider the following PR description:

<pr_description>
linear_model.RidgeClassifierCV's Parameter store_cv_values issue
#### Description
Parameter store_cv_values error on sklearn.linear_model.RidgeClassifierCV

#### Steps/Code to Reproduce
import numpy as np
from sklearn import linear_model as lm

#test database
n = 100
x = np.random.randn(n, 30)
y = np.random.normal(size = n)

rr = lm.RidgeClassifierCV(alphas = np.arange(0.1, 1000, 0.1), normalize = True, 
                                         store_cv_values = True).fit(x, y)

#### Expected Results
Expected to get the usual ridge regression model output, keeping the cross validation predictions as attribute.

#### Actual Results
TypeError: __init__() got an unexpected keyword argument 'store_cv_values'

lm.RidgeClassifierCV actually has no parameter store_cv_values, even though some attributes depends on it.
~~~

模型作出回应，先使用 Edit Tool 查看仓库结构。你可以在 THOUGHT 和 ACTION 下看到模型的文本输出和工具调用参数，在 OBSERVATION 下看到工具输出的一部分：

~~~plaintext
THOUGHT:
I'll help you implement the changes to satisfy the PR description. Let's follow the steps you outlined.

1. First, let's explore the repo structure:
ACTION (str_replace_editor):
command:
view

path:
/repo

OBSERVATION:
Here's the files and directories up to 2 levels deep in /repo, excluding hidden items:
/repo
/repo/PULL_REQUEST_TEMPLATE.md
/repo/ISSUE_TEMPLATE.md
/repo/sklearn
/repo/sklearn/decomposition
/repo/sklearn/kernel_ridge.py
/repo/sklearn/model_selection
/repo/sklearn/covariance
/repo/sklearn/cluster
/repo/sklearn/base.py
/repo/sklearn/dummy.py
/repo/sklearn/naive_bayes.py
...
~~~

现在模型对仓库结构有了更好的了解，它使用 Edit Tool 创建一个新脚本，用来复现问题并测试自己的修复：

~~~plaintext
THOUGHT:
Based on the repository structure, we'll need to modify the Ridge Classifier in the `sklearn/linear_model` directory.

Let's create a script to reproduce the error:
ACTION (str_replace_editor):
command:
create

path:
/repo/reproduce_error.py

file_text:
import numpy as np
from sklearn import linear_model as lm

#test database
n = 100
x = np.random.randn(n, 30)
y = np.random.normal(size = n)

rr = lm.RidgeClassifierCV(alphas=np.arange(0.1, 1000, 0.1), normalize=True, 
                         store_cv_values=True).fit(x, y)

OBSERVATION:
File created successfully at: /repo/reproduce_error.py
~~~

随后模型使用 Bash Tool 执行自己写的脚本，成功复现了任务中的问题：

~~~plaintext
THOUGHT:
Let's verify that we can reproduce the error:
ACTION (bash):
command:
python3 /repo/reproduce_error.py

OBSERVATION:
Traceback (most recent call last):
  File "/repo/reproduce_error.py", line 10, in <module>
    store_cv_values=True).fit(x, y)
TypeError: __init__() got an unexpected keyword argument 'store_cv_values'
~~~

接下来，模型使用 Edit Tool 修改仓库中的源代码，并重新运行脚本，验证改动是否解决了问题：

~~~plaintext
THOUGHT:
The error is reproducible. Looking at the code, I can see that the issue is that while the `RidgeClassifierCV` class inherits from `_BaseRidgeCV`, it fails to pass the `store_cv_values` parameter from its constructor through to the base class constructor.

Let's fix this:
ACTION (str_replace_editor):
command:
str_replace

path:
/repo/sklearn/linear_model/ridge.py

old_str:
    def __init__(self, alphas=(0.1, 1.0, 10.0), fit_intercept=True,
                 normalize=False, scoring=None, cv=None, class_weight=None):
        super(RidgeClassifierCV, self).__init__(
            alphas=alphas, fit_intercept=fit_intercept, normalize=normalize,
            scoring=scoring, cv=cv)
        self.class_weight = class_weight

new_str:
    def __init__(self, alphas=(0.1, 1.0, 10.0), fit_intercept=True,
                 normalize=False, scoring=None, cv=None, class_weight=None,
                 store_cv_values=False):
        super(RidgeClassifierCV, self).__init__(
            alphas=alphas, fit_intercept=fit_intercept, normalize=normalize,
            scoring=scoring, cv=cv, store_cv_values=store_cv_values)
        self.class_weight = class_weight
~~~

在这个例子里，模型工作了 12 步之后才决定提交。随后该任务的测试成功运行，验证了模型的解决方案解决了问题。有些任务在模型提交解决方案之前花了 100 多轮；另一些任务中，模型一直尝试到上下文耗尽。

对比升级版 Claude 3.5 Sonnet 与更早模型的尝试记录可以发现，新版 3.5 Sonnet 自我纠正的频率更高。它还表现出尝试多种不同解决方案的能力，而不是卡在同一个错误里反复打转。

## 挑战

SWE-bench Verified 是一个强大的评测，但运行起来也比简单、单轮的评测复杂得多。以下是我们在使用它时遇到的一些挑战——其他 AI 开发者可能也会遇到。

1. **耗时长、token 成本高。** 上面的例子是一个 12 步就成功完成的案例。但许多成功的运行需要模型花数百轮才解决，token 超过 10 万。升级版 Claude 3.5 Sonnet 很有韧性：只要给足时间，它往往能找到解决问题的路径，但这可能很昂贵；

2. **评分。** 在检查失败任务时，我们发现有些情况是模型行为正确，但环境搭建出了问题，或者安装补丁被重复应用。解决这些系统性问题对于准确了解 AI 智能体的表现至关重要。

3. **隐藏测试。** 由于模型看不到用来评分的测试，它常常「以为」自己成功了，而任务实际上失败了。其中一些失败是因为模型在错误的抽象层次上解决了问题（打补丁而不是做更深入的改造）。另一些失败则显得不太公平：它们解决了问题，但与原始任务的单元测试不匹配。

4. **多模态。** 尽管升级版 Claude 3.5 Sonnet 拥有出色的视觉和多模态能力，我们并没有实现让它查看保存到文件系统或以 URL 引用的文件的方式。这使得某些任务（尤其是来自 Matplotlib 的任务）的调试格外困难，也容易导致模型幻觉。这里显然有开发者可以改进的现成机会——而且 SWE-bench 已经推出了一个[聚焦多模态任务的新评测](https://www.swebench.com/multimodal.html)。我们期待不久的将来看到开发者用 Claude 在这个评测上取得更高的分数。

升级版 Claude 3.5 Sonnet 用一个简单的提示和两个通用工具，在 SWE-bench Verified 上取得了 49% 的成绩，超过了此前的最先进水平（45%）。我们相信，使用新版 Claude 3.5 Sonnet 的开发者会很快找到比我们这里初步展示的更好、更新的方式来提升 SWE-bench 得分。

## 作者与致谢

### 致谢

Erik Schluntz 优化了 SWE-bench 智能体并撰写了这篇博文。Simon Biggs、Dawn Drain 和 Eric Christiansen 协助实现了基准测试。Shauna Kravec、Dawn Drain、Felipe Rosso、Nova DasSarma、Ven Chandrasekaran 以及许多其他人为训练 Claude 3.5 Sonnet 成为出色的智能体编程模型做出了贡献。

---

*译注：文中所有代码块、JSON schema、提示词与工具描述均按原文保留英文，未作翻译。*
