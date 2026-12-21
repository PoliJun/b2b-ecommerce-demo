# Yard Desk 中文营销材料

给外贸公司老板和出口经理。材料只打五条痛点：夜间询盘、空询盘、怕 AI 乱报价、聊天不是记录、独立站只是宣传册。

打开站点上的 `/for-exporters/kit` 可以看广告片、图片和画册。

## 文件

- `video/yard-desk-meta-15s-9x16.mp4`：15 秒 Meta Stories / Reels 主片
- `video/yard-desk-meta-30s-9x16.mp4`：30 秒 Reels
- `video/yard-desk-meta-15s-4x5.mp4` 与 `video/yard-desk-meta-30s-4x5.mp4`：Feed 用 4:5
- `video/ad-script.md`：分镜和旁白
- `images/`：横版海报、痛点卡片、方形图、竖版图、画册封面
- `brochure/yard-desk-brochure.pdf`：9 页画册
- `brochure/index.html`：可打印的画册网页

广告片使用原创音乐、中文配音和烧进画面的字幕。文字放在 Meta 安全区内。Northyard 是买家演示，不是真实出口商。广告回流是下一步，材料里没有把它写成已上线功能。

## 重做

```bash
python3 marketing/build_images.py
python3 marketing/build_ad.py
google-chrome --headless --disable-gpu --no-sandbox --no-pdf-header-footer \
  --print-to-pdf=marketing/brochure/yard-desk-brochure.pdf \
  file:///workspace/marketing/brochure/index.html
```
