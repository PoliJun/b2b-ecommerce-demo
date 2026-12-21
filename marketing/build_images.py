#!/usr/bin/env python3
"""Typeset Chinese marketing stills from source photographs."""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source"
OUT = ROOT / "images"
PUBLIC = ROOT.parent / "public" / "marketing" / "images"

FONT = "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc"
INK = (244, 239, 228)
MUTED = (201, 192, 174)
ACCENT = (212, 120, 42)
DARK = (16, 20, 15)
PAPER = (247, 241, 230)
PAPER_INK = (28, 25, 20)


def font(size: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT, size=size, index=0)


def cover_crop(im: Image.Image, size: tuple[int, int]) -> Image.Image:
    tw, th = size
    scale = max(tw / im.width, th / im.height)
    nw, nh = int(im.width * scale), int(im.height * scale)
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = (nw - tw) // 2
    top = (nh - th) // 2
    return im.crop((left, top, left + tw, top + th))


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    for paragraph in text.split("\n"):
        current = ""
        for char in paragraph:
            trial = current + char
            if draw.textlength(trial, font=face) <= width:
                current = trial
            else:
                if current:
                    lines.append(current)
                current = char
        lines.append(current)
    return lines


def gradient_bottom(im: Image.Image, start: float = 0.42, strength: int = 220) -> Image.Image:
    overlay = Image.new("RGBA", im.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    h = im.height
    y0 = int(h * start)
    for y in range(y0, h):
        t = (y - y0) / max(1, h - y0)
        alpha = int(strength * (t**1.15))
        draw.line([(0, y), (im.width, y)], fill=(12, 14, 11, alpha))
    return Image.alpha_composite(im.convert("RGBA"), overlay)


def draw_kicker(draw: ImageDraw.ImageDraw, text: str, xy: tuple[int, int], size: int = 28) -> None:
    draw.text(xy, text, font=font(size), fill=ACCENT)


def save(im: Image.Image, name: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    rgb = im.convert("RGB")
    rgb.save(OUT / name, quality=90, optimize=True)
    rgb.save(PUBLIC / name, quality=90, optimize=True)


def poster_landscape(photo: str, kicker: str, title: str, body: str, name: str) -> None:
    canvas = cover_crop(Image.open(SOURCE / photo).convert("RGB"), (1920, 1080))
    canvas = ImageEnhance.Brightness(canvas).enhance(0.92)
    canvas = gradient_bottom(canvas, 0.38, 235)
    draw = ImageDraw.Draw(canvas)
    draw_kicker(draw, kicker, (96, 620), 30)
    title_face = font(64)
    y = 668
    for line in wrap(draw, title, title_face, 1680):
        draw.text((96, y), line, font=title_face, fill=INK)
        y += 78
    body_face = font(32)
    y += 8
    for line in wrap(draw, body, body_face, 1600):
        draw.text((96, y), line, font=body_face, fill=MUTED)
        y += 44
    draw.text((96, 1000), "Yard Desk  ·  给外贸公司老板和出口经理", font=font(24), fill=MUTED)
    save(canvas, name)


def poster_square() -> None:
    canvas = cover_crop(Image.open(SOURCE / "square-night-inquiry.jpg").convert("RGB"), (1080, 1080))
    canvas = gradient_bottom(canvas, 0.46, 230)
    draw = ImageDraw.Draw(canvas)
    draw_kicker(draw, "夜间询盘", (64, 700), 28)
    title_face = font(52)
    y = 748
    for line in wrap(draw, "买家凌晨两点来信。下一家已经回了。", title_face, 950):
        draw.text((64, y), line, font=title_face, fill=INK)
        y += 66
    draw.text((64, 1000), "Yard Desk", font=font(26), fill=MUTED)
    save(canvas, "square-night-inquiry.jpg")


def poster_vertical() -> None:
    canvas = cover_crop(Image.open(SOURCE / "vertical-night-office.jpg").convert("RGB"), (1080, 1920))
    canvas = gradient_bottom(canvas, 0.52, 235)
    draw = ImageDraw.Draw(canvas)
    draw_kicker(draw, "Yard Desk", (72, 1280), 30)
    title_face = font(58)
    y = 1336
    for line in wrap(draw, "办公室关门以后，目录还在回答。", title_face, 930):
        draw.text((72, y), line, font=title_face, fill=INK)
        y += 74
    body_face = font(32)
    y += 12
    for line in wrap(draw, "价格留给具名的人。", body_face, 930):
        draw.text((72, y), line, font=body_face, fill=MUTED)
        y += 44
    save(canvas, "vertical-night-reply.jpg")


def brochure_cover() -> None:
    canvas = cover_crop(Image.open(SOURCE / "brochure-cover.jpg").convert("RGB"), (1240, 1754))
    canvas = gradient_bottom(canvas, 0.48, 230)
    # Top bar
    overlay = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    d.rectangle((0, 0, 1240, 220), fill=(12, 14, 11, 150))
    canvas = Image.alpha_composite(canvas.convert("RGBA"), overlay)
    draw = ImageDraw.Draw(canvas)
    draw.text((72, 64), "YARD DESK", font=font(28), fill=ACCENT)
    draw.text((72, 112), "外贸出口目录与询价台", font=font(36), fill=INK)
    title_face = font(68)
    y = 1180
    for line in wrap(draw, "买家凌晨两点来信。\n下一家已经回了。", title_face, 1080):
        draw.text((72, y), line, font=title_face, fill=INK)
        y += 86
    draw.text((72, 1600), "给工厂和外贸公司的老板、出口经理", font=font(28), fill=MUTED)
    save(canvas, "brochure-cover.jpg")


def pain_card(photo: str, index: str, title: str, body: str, name: str) -> None:
    canvas = Image.new("RGB", (1200, 1180), DARK)
    photo_im = cover_crop(Image.open(SOURCE / photo).convert("RGB"), (1200, 760))
    canvas.paste(photo_im, (0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 760, 1200, 1180), fill=DARK)
    draw_kicker(draw, f"痛点 {index}", (64, 800), 28)
    title_face = font(48)
    y = 852
    for line in wrap(draw, title, title_face, 1070):
        draw.text((64, y), line, font=title_face, fill=INK)
        y += 62
    body_face = font(30)
    y += 16
    for line in wrap(draw, body, body_face, 1070):
        draw.text((64, y), line, font=body_face, fill=MUTED)
        y += 42
    save(canvas, name)


def main() -> None:
    poster_landscape(
        "night-office.jpg",
        "夜间询盘",
        "买家凌晨两点来信。下一家已经回了。",
        "办公室关门以后，目录还在回答。价格留给具名的人。",
        "poster-night-inquiry.jpg",
    )
    poster_landscape(
        "morning-manager.jpg",
        "空询盘",
        "来信只有 best price。早上还要重新问一遍。",
        "第一回复要点名型号、工况，并收齐目的港和数量。",
        "poster-vague-price.jpg",
    )
    poster_landscape(
        "named-quote.jpg",
        "价格面议",
        "AI 不报价。书面报价仍由具名的人发出。",
        "配置、贸易术语和目的地不同，价格就不能写在页面上。",
        "poster-no-ai-price.jpg",
    )
    poster_landscape(
        "chat-chaos.jpg",
        "记录",
        "WhatsApp 能谈话。它不是目录，也不是记录。",
        "人睡着了、人走了，询价事实还要留在自己的台上。",
        "poster-chat-record.jpg",
    )
    poster_landscape(
        "weak-brochure-site.jpg",
        "独立站",
        "宣传册留不住认真的买家。",
        "规格要能在手机上读。询价表要问工况、目的港和数量。",
        "poster-weak-site.jpg",
    )
    poster_landscape(
        "buyer-phone-yard.jpg",
        "买家现场",
        "买家在院子里比三家供应商。页面要经得起白天看。",
        "打开演示，问哪台小型挖掘机适合 3 米深的沟。",
        "poster-buyer-yard.jpg",
    )
    poster_square()
    poster_vertical()
    brochure_cover()
    pain_card(
        "night-office.jpg",
        "01",
        "夜里没人回，买家写下一家。",
        "海外买家按自己的白天写信。出口办公室已经下班。",
        "card-night-inquiry.jpg",
    )
    pain_card(
        "morning-manager.jpg",
        "02",
        "询盘只有最低价，没有工况。",
        "没有型号、目的港和数量，早上只能把同一句话再问一遍。",
        "card-vague-price.jpg",
    )
    pain_card(
        "named-quote.jpg",
        "03",
        "怕 AI 随口报一个站不住的价。",
        "配置机械没有公开标价。价格必须留给具名的人。",
        "card-no-ai-price.jpg",
    )
    pain_card(
        "chat-chaos.jpg",
        "04",
        "聊天记录带不走目录，也带不走责任。",
        "WhatsApp 和邮件能谈话。人走了，询价事实还要在。",
        "card-chat-record.jpg",
    )
    pain_card(
        "weak-brochure-site.jpg",
        "05",
        "独立站如果只是宣传册，询价仍是空的。",
        "规格读不了，表单只有姓名和留言，买家只能问最低价。",
        "card-weak-site.jpg",
    )
    print(f"wrote stills to {OUT} and {PUBLIC}")


if __name__ == "__main__":
    main()
