# Openspec

## /proposal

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

> 假设生成名称为：`auto-video-page`

## /apply

使用 `proposal` 生成的功能模块名称，即：
```
/openspec-apply auto-video-page
```

## /archive

使用 `proposal` 生成的功能模块名称，即：
```
/openspec-archive auto-video-page
```