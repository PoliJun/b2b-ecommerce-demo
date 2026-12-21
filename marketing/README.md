# Yard Desk 中文营销材料

给外贸公司老板和出口经理。材料只打五条痛点：夜间询盘、空询盘、怕 AI 乱报价、聊天不是记录、独立站只是宣传册。

打开站点上的 `/for-exporters/kit` 可以看短片、图片和画册。

## 文件

- `video/yard-desk-night-reply.mp4`：约 55 秒中文短片
- `images/`：横版海报、痛点卡片、方形图、竖版图、画册封面
- `brochure/yard-desk-brochure.pdf`：9 页画册
- `brochure/index.html`：可打印的画册网页

Northyard 是买家演示，不是真实出口商。广告回流是下一步，材料里没有把它写成已上线功能。

## 重做

```bash
python3 marketing/build_images.py
# 如需重配旁白：
# edge-tts --voice zh-CN-YunyangNeural --rate=-8% --file marketing/video/voiceover.txt --write-media marketing/video/voiceover.mp3
python3 marketing/build_video.py
google-chrome --headless --disable-gpu --no-sandbox --no-pdf-header-footer \
  --print-to-pdf=marketing/brochure/yard-desk-brochure.pdf \
  file:///workspace/marketing/brochure/index.html
```
