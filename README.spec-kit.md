# Spec-kit
该文档基于本人的学习、使用和理解撰写，并非全对，仅供参考。

---


<font style="color:rgb(31, 35, 40);">一款</font>[<font style="color:#117CEE;">开源项目</font>](https://github.com/github/spec-kit)<font style="color:rgb(31, 35, 40);"> ，旨在使用</font>**<font style="color:rgb(31, 35, 40);">规范文档驱动 AI 进行项目开发。</font>**

> tips: 官方文档写的很清楚，推荐去直接看[官方文档](https://github.com/github/spec-kit)，这里重点是示例
>

### 使用
官方途径由两种方式：

1、下载 spec-kit 脚手架，通过脚手架来[创建](https://github.com/github/spec-kit?tab=readme-ov-file#option-1-persistent-installation-recommended)

2、直接使用 spec-kit 已经发布的[版本](https://github.com/github/spec-kit/releases)，直接下载使用即可（推荐）

> tips: spec-kit 的创建需要指定 LLM 和 命令行
>

### 命令
| Command |  Description |
| --- | --- |
| /speckit.constitution | 设置项目的基本准则和开发指南 |
| /speckit.specify | 述说项目需求，越详细越好（不需要写技术） |
| /speckit.plan | 具体技术栈，也可以给些许示例 |
| /speckit.tasks | 开始创建任务清单 |
| /speckit.implement | 执行任务清单 |


> tips: 在执行`/speckit.specify`后，`spec.md`中会有出现`Edge Cases`，查看`Edge Cases`中的问题，并将问题答案，告知LLM后，LLM会根据答案将 `spec.md`文件内容进行进一步的补充。当然你也可以不回答。
>

### 示例
看文档还是太枯燥了，来看示例：

+ [Spec-kit 官方讲解视频](https://www.youtube.com/watch?v=a9eR1xsfvHg&pp=0gcJCckJAYcqIYzv)
+ [博主讲解视频](https://www.youtube.com/watch?v=fy9VRS7y5XA&t=742s)

我呢，也是基于官方文档 + 视频 + 实践理解的，下面是我的实践项目，供参考。

#### Aideo.spec-kit
spec-kit 版本选择 使用的是 [qwen code](https://qwenlm.github.io/qwen-code-docs/zh/) + [spec-kit-template-qwen-ps-v0.0.90.zip](https://github.com/github/spec-kit/releases/download/v0.0.90/spec-kit-template-qwen-ps-v0.0.90.zip)，在下载好的zip包中，会有`.qwen`、`.specify`文件，将两个文件拷贝到项目的文件夹目录中即可。



步骤：

1. 创建 aideo.spec-kit 文件夹
2. 将`.qwen` + `.specify`文件拷入文件夹
3. `git init`初始化项目（非必选，只是spec-kit会基于git来创建分支）
4. 当前目录下，进入 `qwen code`进行对话
5. 按照上述 spec-kit command 命令，一步一步输入内容并等待返回结果即可

> tips: 当文件夹中有`.qwen` + `.specify`文件时，`qwen code`中就会有command命令脚本
>

##### /constitution
```plain
/speckit.constitution Create principles focused on code quality, testing standards, user experience consistency, and performance requirements
```

输入你要设置项目的基本准则和开发指南即可，这里我使用的是spec-kit官方示例描述。等待结果输出，LLM会修改`.specify/memory/constitution.md`文件，根据输入的内容也会修改`.specify/templates`下的`plan.md`、`tasks.md`等（并不一定）



创建完成后，下面来执行`/specify`命令，来描述项目需求

##### /specify
```plain
/speckit.specify 开发一款web应用，帮助用户将文字生成视频。分为三个步骤：

步骤1：用户输入文字并发送给LLM，LLM返回带有场景、行为、动作、拍摄镜头的相机参数信息返回文本
步骤2：复制步骤1中LLM返回的文本，再次发送给生成图片的LLM，生成图片的LLM将其输出图片，每张图片都有下载按钮，如对当前生成的图片都不满意，可重试
步骤3：使用步骤2中生成并下载的图片，发送给生成视频的LLM（区分开始图片和结束图片），生成视频的LLM将输入视频，视频可以下载，如对当前生成的视频都不满意，可重试

三个步骤不需要强关联，可分为三个独立的窗口。顶部需要有Aideo.spec-kit标识。配色采用极简风(黑白配)，页面风格需新颖、特点、意想不到。需适配移动端。
```

输入项目需求，等待LLM结果输出。目录中会出现`specs/1-xx-xx-xx/spec.md`

> tips: spec.md 会出现`Edge Cases`，查看`Edge Cases`中的问题，并将问题答案，告知LLM后，LLM会根据答案将 `spec.md`文件内容进行进一步的补充。当然你也可以不回答。
>
> 
>
> 这时的对话就不需要输入/speckit.xxx，直接告知即可，LLM会理解 并修改文件的。
>



> tips: 如果本地有git仓库，会根据执行脚本命令，去创建分支。会有概率创建失败，如出现创建失败也无妨，/plan阶段 会再次执行创建命令。如果本地没有git仓库即出现失败并跳过该 git 相关命令。
>

##### /plan
```plain
/speckit.plan 
1. 后端接口全部使用Next.js 的API Route，前端调用后端接口。
2. 前端组件尽可能使用 tailwindcss + shadcn组件实现
3. 文字LLM调用openai的sdk，示例代码如下：

```
import OpenAI from "openai";

const openai = new OpenAI(
    {
        // 若没有配置环境变量，请用百炼API Key将下行替换为：apiKey: "sk-xxx",
        apiKey: process.env.DASHSCOPE_API_KEY,
        baseURL: "https://dashscope.aliyuncs.com/compatible-mode/v1"
    }
);

async function main() {
    const completion = await openai.chat.completions.create({
        model: "qwen3-max",  //此处以qwen-plus为例，可按需更换模型名称。模型列表：https://help.aliyun.com/zh/model-studio/getting-started/models
        messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: "你是谁？" }
        ],
    });
    console.log(JSON.stringify(completion))
}

main();

```
返回内容的格式。可选值：  {"type": "text"}：输出文字回复；  {"type": "json_object"}：输出标准格式的JSON字符串。相关文档：结构化输出。  若指定为{"type": "json_object"}，需在提示词中明确指示模型输出JSON，如：“请按照json格式输出”，否则会报错。

4. 图片LLM http请求，示例代码如下：
```
curl -X POST https://dashscope.aliyuncs.com/api/v1/services/aigc/text2image/image-synthesis \
    -H 'X-DashScope-Async: enable' \
    -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
    "model": "wan2.5-t2i-preview",
    "input": {
        "prompt": "一间有着精致窗户的花店，漂亮的木质门，摆放着花朵"
    },
    "parameters": {
        "size": "1024*1024",
        "n": 1
    }
}' 

成功响应：
{
    "output": {
        "task_status": "PENDING",
        "task_id": "0385dc79-5ff8-4d82-bcb6-xxxxxx"
    },
    "request_id": "4909100c-7b5a-9f92-bfe5-xxxxxx"
}

异常响应：
{
    "code":"InvalidApiKey",
    "message":"Invalid API-key provided.",
    "request_id":"fb53c4ec-1c12-4fc4-a580-xxxxxx"
}
```

使用 task_id  查询结果图片
```
curl -X GET https://dashscope.aliyuncs.com/api/v1/tasks/{task_id} \
--header "Authorization: Bearer $DASHSCOPE_API_KEY"

任务查询成功：
{
    "request_id": "f767d108-7d50-908b-a6d9-xxxxxx",
    "output": {
        "task_id": "d492bffd-10b5-4169-b639-xxxxxx",
        "task_status": "SUCCEEDED",
        "submit_time": "2025-01-08 16:03:59.840",
        "scheduled_time": "2025-01-08 16:03:59.863",
        "end_time": "2025-01-08 16:04:10.660",
        "results": [
            {
                "orig_prompt": "一间有着精致窗户的花店，漂亮的木质门，摆放着花朵",
                "actual_prompt": "一间有着精致雕花窗户的花店，漂亮的深色木质门上挂着铜制把手。店内摆放着各式各样的鲜花，包括玫瑰、百合和向日葵，色彩鲜艳，生机勃勃。背景是温馨的室内场景，透过窗户可以看到街道。高清写实摄影，中景构图。",
                "url": "https://dashscope-result-wlcb.oss-cn-wulanchabu.aliyuncs.com/1.png"
            }
        ],
        "task_metrics": {
            "TOTAL": 1,
            "SUCCEEDED": 1,
            "FAILED": 0
        }
    },
    "usage": {
        "image_count": 1
    }
}

任务失败：
{
    "request_id": "e5d70b02-ebd3-98ce-9fe8-759d7d7b107d",
    "output": {
        "task_id": "86ecf553-d340-4e21-af6e-xxxxxx",
        "task_status": "FAILED",
        "code": "InvalidParameter",
        "message": "xxxxxx",
        "task_metrics": {
            "TOTAL": 4,
            "SUCCEEDED": 0,
            "FAILED": 4
        }
    }
}
```


5. 视频LLM 请求，示例代码如下：
```
curl --location 'https://dashscope.aliyuncs.com/api/v1/services/aigc/video-generation/video-synthesis' \
    -H 'X-DashScope-Async: enable' \
    -H "Authorization: Bearer $DASHSCOPE_API_KEY" \
    -H 'Content-Type: application/json' \
    -d '{
    "model": "wan2.2-i2v-plus",
    "input": {
        "prompt": "一只猫在草地上奔跑",
        "img_url": "data:image/png;base64,GDU7MtCZzEbTbmRZ....."
    },
    "parameters": {
        "resolution": "480P",
        "prompt_extend": true
    }
}'


img_url: Base64 编码图像后的字符串, 数据格式：data:{MIME_type};base64,{base64_data}

成功响应：
{
    "output": {
        "task_status": "PENDING",
        "task_id": "0385dc79-5ff8-4d82-bcb6-xxxxxx"
    },
    "request_id": "4909100c-7b5a-9f92-bfe5-xxxxxx"
}

异常响应：
{
    "code":"InvalidApiKey",
    "message":"Invalid API-key provided.",
    "request_id":"fb53c4ec-1c12-4fc4-a580-xxxxxx"
}
```
使用 task_id  查询结果视频

```
curl -X GET https://dashscope.aliyuncs.com/api/v1/tasks/{task_id} \
--header "Authorization: Bearer $DASHSCOPE_API_KEY"

任务查询成功：
{
    "request_id": "2ca1c497-f9e0-449d-9a3f-xxxxxx",
    "output": {
        "task_id": "af6efbc0-4bef-4194-8246-xxxxxx",
        "task_status": "SUCCEEDED",
        "submit_time": "2025-09-25 11:07:28.590",
        "scheduled_time": "2025-09-25 11:07:35.349",
        "end_time": "2025-09-25 11:17:11.650",
        "orig_prompt": "一幅都市奇幻艺术的场景。一个充满动感的涂鸦艺术角色。一个由喷漆所画成的少年，正从一面混凝土墙上活过来。他一边用极快的语速演唱一首英文rap，一边摆着一个经典的、充满活力的说唱歌手姿势。场景设定在夜晚一个充满都市感的铁路桥下。灯光来自一盏孤零零的街灯，营造出电影般的氛围，充满高能量和惊人的细节。视频的音频部分完全由他的rap构成，没有其他对话或杂音。",
        "video_url": "https://dashscope-result-sh.oss-cn-shanghai.aliyuncs.com/xxx.mp4?Expires=xxx",
        "actual_prompt": "一位由喷漆构成的少年从混凝土墙中浮现，开始用极快语速演唱英文rap，嘴唇快速开合，头部轻微晃动，视线直视镜头。他右手竖起大拇指指向墙面，左手叉腰，身体随节奏前后移动。音频为少年连续演唱的英文rap，内容为：'Skyscrapers loom, shadows kiss the pavement. Dreams stack high, but the soul's in the basement. Pocket full of lint, chasing gold like it's sacred. Every breath a gamble, the odds never patient.'"
    },
    "usage": {
        "duration": 10,
        "video_count": 1,
        "SR": 480
    }
}

任务查询失败：
{
    "request_id": "e5d70b02-ebd3-98ce-9fe8-759d7d7b107d",
    "output": {
        "task_id": "86ecf553-d340-4e21-af6e-a0c6a421c010",
        "task_status": "FAILED",
        "code": "InvalidParameter",
        "message": "The size is not match xxxxxx"
    }
}
```
```

该阶段就要输入详细的技术栈部分。等待LLM结果输出。目录中会出现`specs/1-xx-xx-xx/plan.md`

##### /tasks
```plain
/speckit.tasks
```

直接输入命令即可，等待LLM结果输出。目录中会出现`specs/1-xx-xx-xx/tasks.md`

##### /implement
```plain
/speckit.implement
```

到这里，就开始真正写代码了，会自动运行，等待结果即可。



### 尾声
最后呢，我生成出来的项目代码，出现了三个bug:

1. 将部分后端请求接口的代码写到了前端，拿不到环境变量；(将问题发送给LLM，LLM自行解决)
2. 后端少写一个 `await`，导致拿不到参数；(手动修改)
3. 后端方法参数写错了，导致本地运行没问题，打包时会出现问题；(手动修改)

> Q：为什么后面两个问题都是手动修改呢？
>
> A：主要bug1改动文件太多了，就交给LLM来修改；bug2 LLM并未找到真正问题，然而bug2,3又都是局部问题，修改单行即可，下意识的就手动修复了。
>



再说一个有意思的事情，当执行完`/tasks`命令后，你的项目目录中应该只有`.qwen`、`.specify`和`specs`文件，记住这三个文件。



执行`/implement`并启动项目，并使用LLM修复bug1后。



将上面三个文件拷入到新的文件夹中，重新执行`/implement`并启动项目，这时你会发现生成的代码一模一样，神奇的是bug1被天然的修复了，留下了手动修改的bug2,3。

### Q&A
#### 1、多次`/specify`是否可行？
在我理解中应该是可行的，但是实际使用时，将分支`1-xx-xx`合并到主分支后，并且使用`/specify`命令会出现继续使用`1-xx-xx`的md，而不是创建 `2-xx-xx`。即使切换成功并创建`2-xx-xx` 这时会重新写一遍项目，`1-xx-xx`分支中生成的代码并不会使用。比如：

1. 第一次使用`/specify`，生成 dashboard 页面，并创建 `1-xx-xx` 分支
2. `1-xx-xx`合并主分支
3. 第二次使用`/specify`, 让其生成 setting 页面，并与 dashboard 页面相关联，这时只会创建新的 dashboard页面，而不是使用项目中本身存在的。

当然，也可能是我使用不当，未找到正确打开方式，先保持质疑！

#### 2、Trae solo builder、Gemini的区别？
1. [Trae solo builder](https://docs.trae.ai/ide/solo-builder) 思想与spec-kit一致，更加傻瓜式，只需注重项目需求即可；提出项目需求会生成完整需求文档和技术栈架构文档；可指定技术栈
2. [Gemini Vibe code GenAI apps](https://aistudio.google.com/apps) 与 Teae solo builder 一致，更更傻瓜式，提出需求即可，不会生成需求文档和技术架构文档；不可指定技术栈；（可能是我打开方式不对，求保护保护）

#### 3、鼻祖
[Kiro IDE](https://kiro.dev/docs/specs/concepts/)是第一个把 spec 当成“AI 驱动开发核心协议”的工具  

#### 4、都是0~1项目，有没有1~100的方法？
[OpenSpec](https://github.com/Fission-AI/OpenSpec) 就是主推1 ~ 100的开发项目，我目前还未实践。

#### 5、项目花费时间？
编写文档花费`30分钟`，`/constitution`至`/implement`编写代码`1小时`。

排查bug：bug1 LLM可以瞬间解决，bug2 发送问题给LLM后，LLM并未发现问题所在（需要人工 review 代码 - 耗时）

#### 6、题外话？
当你看了`.qwen`和`.specify`文件后，会发现里面其实都是`md`文档，和 直接写`prompt`好像什么区别。



类似于：强制让 LLM 根据 `.specify/templates/plan-template.md`文件内容，在`specs/1-xx-xx`文件夹下创建一个名为`plan.md`的文件。



`.specify/scripts`文件下的脚本命令也只是来使用 `git`、`npm`等命令。



`.qwen`文件只是根据不同LLM来创建支持 `/speckit.xx`命令的，不同LLM，就使用不同的文件夹，如：使用 `claude`LLM，就会创建 `.claude`文件。





