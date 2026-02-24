# Spec kit

## /constiitution

Create principles focused on code quality, testing standards, user experience consistency, and performance requirements.


## /specify

开发一款web应用，帮助用户将文字生成视频。分为三个步骤：

步骤1：用户输入文字并发送给LLM，LLM返回带有场景、行为、动作、拍摄镜头的相机参数信息返回文本
步骤2：复制步骤1中LLM返回的文本，再次发送给生成图片的LLM，生成图片的LLM将其输出图片，每张图片都有下载按钮，如对当前生成的图片都不满意，可重试
步骤3：使用步骤2中生成并下载的图片，发送给生成视频的LLM（区分开始图片和结束图片），生成视频的LLM将输入视频，视频可以下载，如对当前生成的视频都不满意，可重试

三个步骤不需要强关联，可分为三个独立的窗口。顶部需要有Aideo.spec-kit标识。配色采用极简风(黑白配)，页面风格需新颖、特点、意想不到。需适配移动端。

<!-- 增加示例图
步骤2：复制步骤1中LLM返回的文本，再次发送给生成图片的LLM（可添加示例图片），生成图片的LLM将其输出图片，每张图片都有下载按钮，如对当前生成的图片都不满意，可重试
 -->

<!-- 增加文生语音
步骤3：复制步骤1中LLM返回的文本，再次发送给生成音频的LLM，生成音频的LLM将其输出音频，可下载，可重试
  -->

<!-- 增加配音
步骤4：使用步骤2中生成并下载的图片，发送给生成视频的LLM（区分开始图片和结束图片，可添加音频文件），生成视频的LLM将输入视频，视频可以下载，如对当前生成的视频都不满意，可重试
 -->

## /plan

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