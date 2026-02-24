# Openspec

该文档基于本人的学习、使用和理解撰写，并非全对，仅供参考。

---

> tips: 官方文档写的很清楚，推荐去直接看[官方文档](https://github.com/Fission-AI/OpenSpec)，这里重点是示例

## 使用

下载 node.js(>= 20.19.0)，安装全局 CLI

```
npm install -g @fission-ai/openspec@latest
```

## 命令
| Command |  Description |
| --- | --- |
| /openspec-proposal | 创建任务需求，可提供技术栈细节，代码示例（会根据任务需求自动创建`任务名称`） |
| /openspec-apply | 执行`/proposal`环节生成的细分任务  |
| /openspec-archive | 将此次任务归档 |

> `/proposal` 执行后，要检查文档内容是否为你想要的，可手动修改或和LLM对话修改

> `/apply` 执行后，检查代码是否正确，如有bug，可手动修改或和LLM对话修改

> `/archive` 只是归档 `/proposal` 环节生成的文档；归档完成后，可提出新的 `/proposal` 执行。

> `/apply`和`/archive`环节只需使用 `/proposal`生成的`任务名称`即可；

## 示例


### Aideo.spec-kit

继续使用[qwen code](https://qwenlm.github.io/qwen-code-docs/zh/) LLM

上次使用 spec-kit 已经完成 文生文、文生图、图生视频，这次我们添加全自动生成视频。

<br>

步骤：

1. 进入 aideo.spec-kit 文件夹
2. 进入终端，输入 openspec init 命令 初始化
3. 在 openspec 初始化中，选择 qwen code LLM，初始化完成后，openspec会返回一段文字，类似：

    ```
    Populate your project context:
    "Please read openspec/project.md and help me fill it out with details about my project, tech stack, and conventions"
    ```
    复制返回内容，粘贴并发送给 LLM
4. LLM 会读取该项目，并生成`openspec`文件夹和一系列文档；这一步就是在熟悉项目
5. 执行 command 命令，开始 coding

> tips: qwen/command文件夹中，也会多出 openspec 的相关命令

#### /proposal

新增一个自动生成视频的页面，页面中有一个输入框，还有一个是否配音的按钮，输入内容后并点击确认后：
1. 使用 step1的 text-to-scene api，返回文本内容；配音按钮为True: 修改当前system 提示词，增加输入口语部分提示词（增加一个字段）；为false: 保持原样
2. 使用 返回文本内容，调用image-gen api， 获取到图片地址
3. 配音按钮为true: 使用 步骤1的口语提示词内容，text-to-voice api 生成voice，为false: 跳过当前步骤
4. 获取到 图片地址 + voice地址，使用 video-gen api 生成视频，并展示视频；

tips:
当配音为true: video-gen api 保持现状
当配音为false: 使用以下示例
```
curl --location 'https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis' \
    -H 'X-DashScope-Async: enable' \
    -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
    "model": "wan2.5-i2v-preview",
    "input": {
        "prompt": "一幅都市奇幻艺术的场景。一个充满动感的涂鸦艺术角色。一个由喷漆所画成的少年，正从一面混凝土墙上活过来。他一边用极快的语速演唱一首英文rap，一边摆着一个经典的、充满活力的说唱歌手姿势。场景设定在夜晚一个充满都市感的铁路桥下。灯光来自一盏孤零零的街灯，营造出电影般的氛围，充满高能量和惊人的细节。视频的音频部分完全由他的rap构成，没有其他对话或杂音。",
        "img_url": "https://help-static-aliyun-doc.aliyuncs.com/file-manage-files/zh-CN/20250925/wpimhv/rap.png",
        "audio_url": "https://help-static-aliyun-doc.aliyuncs.com/file-manage-files/zh-CN/20250925/ozwpvi/rap.mp3"
    },
    "parameters": {
        "resolution": "480P",
        "prompt_extend": true,
        "duration": 10
    }
}'
```

> tips: 生成的文档并不会一定正确，要检查并修改，没问题后在执行下一个命令

> 假设生成名称为：`auto-video-page`

#### /apply

使用 `/proposal` 生成的功能模块名称，即：
```
/openspec-apply auto-video-page
```

> tips: 生成的代码并不会完全正确，要检查并修改，没问题后在执行`/archive`命令

#### /archive

使用 `/proposal` 生成的功能模块名称，即：
```
/openspec-archive auto-video-page
```

> tips: 归档后，在去创建下一个`/proposal`

## Q&A

### 1、`/proposal` 与 `/apply`生成的文档和代码质量如何？

还是需要检查的！！！

### 2、与原项目目录结构是否保持一致？

我这次尝试，并没有在之前的文件目录创建文件，而是创建新的文件夹来编写代码。但是功能是OK的

### 3、openspec的感受？
本质还是让LLM直接写代码的，只是提供一个将 prompt 封装好的 command 来提供上下文。

拿执行完`/apply`命令后来说，`/apply`帮你把任务执行完成，但是代码还是会出现bug，这时的bug 就只需要直接与LLM 对话来修改，比如：

```
/openspec-apply auto-video-page

----
----
----

执行完成 done !
```

运行项目后，出现 `XXX error`，这时候就是：

```
XXX error, 帮我修复问题
```

反复几次，将BUG 完全修复。就是这样~
