#!/usr/bin/env python3
"""Build Meta-ready Yard Desk ads: 9:16 and 4:5, with original music, VO, and captions."""

from __future__ import annotations

import math
import shutil
import subprocess
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "source" / "ad"
VIDEO = ROOT / "video"
AD = VIDEO / "ad"
PUBLIC = ROOT.parent / "public" / "marketing" / "video"
FONT = ROOT / "fonts" / "NotoSansSC-Bold.subset.otf"
FALLBACK = "/usr/share/fonts/truetype/wqy/wqy-microhei.ttc"
VOICE = "zh-CN-YunxiNeural"
SR = 48000

CUTS = {
    "15s": {
        "rate": "+28%",
        "limit": 15.7,
        "beats": [
            {
                "image": "phone-2am.jpg",
                "bias": (0.0, 0.62),
                "bias45": (0.08, 0.92),
                "zoom": 1.28,
                "card": "notify",
                "kicker": "凌晨两点",
                "line": "两点。买家来信。",
                "vo": "两点。买家来信。",
            },
            {
                "image": "empty-office.jpg",
                "bias": (0.55, 0.42),
                "card": "missed",
                "kicker": "办公室已关",
                "line": "没人回。下一家回了。",
                "vo": "没人回。下一家回了。",
            },
            {
                "image": "morning-inbox.jpg",
                "bias": (0.55, 0.28),
                "bias45": (0.55, 0.22),
                "card": None,
                "kicker": "早上打开",
                "line": "早上，只有 best price。",
                "vo": "早上，只有 best price。",
            },
            {
                "image": "blank-inquiry.jpg",
                "bias": (0.42, 0.55),
                "card": "empty",
                "kicker": "询盘是空的",
                "line": "没有型号。没有目的港。",
                "vo": "没有型号。没有目的港。",
            },
            {
                "image": "buyer-night.jpg",
                "bias": (0.55, 0.40),
                "card": "reply",
                "kicker": "夜里先答",
                "line": "夜里先答。不报价。",
                "vo": "夜里先答。不报价。",
            },
            {
                "image": "yard-dusk.jpg",
                "bias": (0.50, 0.55),
                "card": "end",
                "kicker": "YARD DESK",
                "line": "价格留给你。",
                "vo": "Yard Desk。价格留给你。",
            },
        ],
    },
    "30s": {
        "rate": "+14%",
        "limit": 30.2,
        "beats": [
            {
                "image": "phone-2am.jpg",
                "bias": (0.0, 0.62),
                "bias45": (0.08, 0.92),
                "zoom": 1.28,
                "card": "notify",
                "kicker": "凌晨两点",
                "line": "凌晨两点。买家来信。",
                "vo": "凌晨两点。买家来信。",
            },
            {
                "image": "empty-office.jpg",
                "bias": (0.55, 0.42),
                "card": None,
                "kicker": "出口办公室",
                "line": "办公室已经关了。",
                "vo": "办公室已经关了。",
            },
            {
                "image": "empty-office.jpg",
                "bias": (0.62, 0.48),
                "card": "missed",
                "kicker": "没人回",
                "line": "没人回。买家写下一家。",
                "vo": "没人回。买家写下一家。",
            },
            {
                "image": "morning-inbox.jpg",
                "bias": (0.55, 0.28),
                "bias45": (0.55, 0.22),
                "card": None,
                "kicker": "早上打开",
                "line": "早上只有一句 best price。",
                "vo": "早上只有一句 best price。",
            },
            {
                "image": "blank-inquiry.jpg",
                "bias": (0.42, 0.55),
                "card": "empty",
                "kicker": "询盘是空的",
                "line": "没有型号。没有目的港。",
                "vo": "没有型号。没有目的港。",
            },
            {
                "image": "laptop-yard.jpg",
                "bias": (0.55, 0.62),
                "card": "noprice",
                "kicker": "价格面议",
                "line": "你怕乱报价？它不报价。",
                "vo": "你怕乱报价？它不报价。",
            },
            {
                "image": "chat-desk.jpg",
                "bias": (0.50, 0.48),
                "card": "chat",
                "kicker": "聊天不是记录",
                "line": "聊天留不住记录。",
                "vo": "WhatsApp 能谈话。记录留不住。",
            },
            {
                "image": "laptop-yard.jpg",
                "bias": (0.48, 0.58),
                "card": "brochure",
                "kicker": "独立站",
                "line": "宣传册留不住认真的买家。",
                "vo": "宣传册留不住认真的买家。",
            },
            {
                "image": "buyer-night.jpg",
                "bias": (0.55, 0.40),
                "card": "reply",
                "kicker": "夜里",
                "line": "夜里，目录先回答。",
                "vo": "夜里，目录先回答。",
            },
            {
                "image": "yard-dusk.jpg",
                "bias": (0.50, 0.55),
                "card": "end",
                "kicker": "YARD DESK",
                "line": "价格留给具名的人。",
                "vo": "价格留给具名的人。Yard Desk。",
            },
        ],
    },
}

FORMATS = {
    "9x16": (1080, 1920),
    "4x5": (1080, 1350),
}


def run(cmd: list[str]) -> None:
    subprocess.run(cmd, check=True)


def duration(path: Path) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        text=True,
    )
    return float(out.strip())


def font(size: int) -> ImageFont.FreeTypeFont:
    path = FONT if FONT.exists() else Path(FALLBACK)
    return ImageFont.truetype(str(path), size=size)


def cover_crop(im: Image.Image, size: tuple[int, int], bias: tuple[float, float], zoom: float = 1.08) -> Image.Image:
    tw, th = size
    scale = max(tw / im.width, th / im.height) * zoom
    nw, nh = int(im.width * scale) + 1, int(im.height * scale) + 1
    im = im.resize((nw, nh), Image.Resampling.LANCZOS)
    left = int((nw - tw) * bias[0])
    top = int((nh - th) * bias[1])
    left = max(0, min(left, nw - tw))
    top = max(0, min(top, nh - th))
    return im.crop((left, top, left + tw, top + th))


def wrap(draw: ImageDraw.ImageDraw, text: str, face: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines: list[str] = []
    current = ""
    for char in text:
        trial = current + char
        if draw.textlength(trial, font=face) <= width:
            current = trial
        else:
            if current:
                lines.append(current)
            current = char
    if current:
        lines.append(current)
    return lines


def rounded(draw: ImageDraw.ImageDraw, box: tuple[int, int, int, int], fill, radius: int = 28) -> None:
    draw.rounded_rectangle(box, radius=radius, fill=fill)


def draw_card(canvas: Image.Image, kind: str | None, size: tuple[int, int]) -> None:
    if not kind:
        return
    w, h = size
    tall = h / w > 1.6
    draw = ImageDraw.Draw(canvas)
    side = int(w * 0.08)
    card_w = w - side * 2
    top = int(h * (0.24 if tall else 0.22))
    title = font(28 if tall else 24)
    body = font(40 if tall else 34)
    small = font(26 if tall else 22)

    def panel(height: int, fill=(16, 18, 16, 230)) -> tuple[int, int, int, int]:
        box = (side, top, side + card_w, top + height)
        shadow = Image.new("RGBA", size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(shadow)
        sd.rounded_rectangle((box[0] + 6, box[1] + 8, box[2] + 6, box[3] + 8), radius=28, fill=(0, 0, 0, 90))
        canvas.alpha_composite(shadow)
        rounded(draw, box, fill)
        return box

    if kind == "notify":
        box = panel(168 if tall else 148, (18, 22, 18, 235))
        draw.text((box[0] + 28, box[1] + 22), "02:14", font=title, fill=(212, 120, 42, 255))
        draw.text((box[0] + 28, box[1] + 68), "新询盘", font=body, fill=(244, 239, 228, 255))
        draw.text((box[0] + 28, box[1] + 118), "买家来信", font=small, fill=(201, 192, 174, 255))
    elif kind == "missed":
        box = panel(150 if tall else 132, (28, 16, 14, 235))
        draw.text((box[0] + 28, box[1] + 24), "未回复", font=title, fill=(232, 120, 72, 255))
        draw.text((box[0] + 28, box[1] + 72), "询盘还停在夜里", font=body, fill=(244, 239, 228, 255))
    elif kind == "email":
        box = panel(188 if tall else 164, (247, 241, 230, 240))
        draw.text((box[0] + 28, box[1] + 22), "收件箱  ·  1 封新邮件", font=title, fill=(90, 78, 62, 255))
        draw.text((box[0] + 28, box[1] + 68), "best price?", font=font(56 if tall else 46), fill=(28, 25, 20, 255))
        draw.text((box[0] + 28, box[1] + 136), "没有型号，没有目的港", font=small, fill=(120, 78, 42, 255))
    elif kind == "empty":
        box = panel(250 if tall else 220, (247, 241, 230, 242))
        draw.text((box[0] + 28, box[1] + 20), "询盘内容", font=title, fill=(90, 78, 62, 255))
        rows = [("型号", "—"), ("目的港", "—"), ("工况", "—")]
        y = box[1] + 68
        for label, value in rows:
            draw.text((box[0] + 28, y), label, font=small, fill=(90, 78, 62, 255))
            draw.text((box[0] + 220, y), value, font=body, fill=(28, 25, 20, 255))
            y += 54 if tall else 46
    elif kind == "reply":
        box = panel(250 if tall else 220, (16, 20, 16, 238))
        draw.text((box[0] + 28, box[1] + 20), "目录回复", font=title, fill=(212, 120, 42, 255))
        draw.text((box[0] + 28, box[1] + 64), "NY-E35", font=font(52 if tall else 44), fill=(244, 239, 228, 255))
        draw.text((box[0] + 28, box[1] + 128), "挖深 3,100 mm", font=body, fill=(244, 239, 228, 255))
        draw.text((box[0] + 28, box[1] + 184), "价格面议", font=body, fill=(125, 186, 106, 255))
    elif kind == "noprice":
        box = panel(220 if tall else 196, (16, 20, 16, 238))
        draw.text((box[0] + 28, box[1] + 20), "目录回复", font=title, fill=(212, 120, 42, 255))
        draw.text((box[0] + 28, box[1] + 68), "价格面议。", font=font(48 if tall else 40), fill=(244, 239, 228, 255))
        draw.text((box[0] + 28, box[1] + 136), "请留下目的港和工况。", font=body, fill=(201, 192, 174, 255))
    elif kind == "chat":
        box = panel(230 if tall else 200, (22, 24, 22, 236))
        draw.text((box[0] + 28, box[1] + 18), "聊天记录", font=title, fill=(201, 192, 174, 255))
        rounded(draw, (box[0] + 28, box[1] + 64, box[0] + 420, box[1] + 118), (46, 92, 62, 255), 18)
        draw.text((box[0] + 48, box[1] + 74), "best price?", font=small, fill=(244, 239, 228, 255))
        rounded(draw, (box[0] + 180, box[1] + 136, box[2] - 28, box[1] + 190), (58, 58, 54, 255), 18)
        draw.text((box[0] + 204, box[1] + 146), "明天再对一下", font=small, fill=(244, 239, 228, 255))
    elif kind == "brochure":
        box = panel(210 if tall else 184, (247, 241, 230, 242))
        draw.text((box[0] + 28, box[1] + 22), "独立站首页", font=title, fill=(90, 78, 62, 255))
        draw.text((box[0] + 28, box[1] + 70), "一张院子照片", font=font(48 if tall else 40), fill=(28, 25, 20, 255))
        draw.text((box[0] + 28, box[1] + 140), "没有型号，没有规格", font=body, fill=(120, 78, 42, 255))
    elif kind == "end":
        box = panel(168 if tall else 148, (16, 18, 16, 230))
        draw.text((box[0] + 28, box[1] + 24), "YARD DESK", font=title, fill=(212, 120, 42, 255))
        draw.text((box[0] + 28, box[1] + 70), "报价留给具名的人", font=body, fill=(244, 239, 228, 255))
        draw.text((box[0] + 28, box[1] + 118), "夜里，目录先回答", font=small, fill=(201, 192, 174, 255))


def render_frame(beat: dict, size: tuple[int, int], dest: Path) -> None:
    w, h = size
    bias = beat["bias45"] if size[1] / size[0] < 1.6 and "bias45" in beat else beat["bias"]
    photo = cover_crop(Image.open(SOURCE / beat["image"]).convert("RGB"), size, bias, beat.get("zoom", 1.08))
    dark = beat["image"] in {"phone-2am.jpg", "empty-office.jpg", "buyer-night.jpg"}
    photo = ImageEnhance.Brightness(photo).enhance(0.92 if dark else 0.80)
    photo = ImageEnhance.Contrast(photo).enhance(1.12)
    photo = photo.filter(ImageFilter.UnsharpMask(radius=1.2, percent=80, threshold=2))
    canvas = photo.convert("RGBA")

    shade = Image.new("RGBA", size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(shade)
    for y in range(h):
        # Keep the story readable, and leave the bottom UI band darker but free of type.
        if y < h * 0.18:
            alpha = int(90 * (1 - y / (h * 0.18)))
        elif y > h * 0.58:
            alpha = int(150 * ((y - h * 0.58) / (h * 0.42)))
        else:
            alpha = 70
        sd.line((0, y, w, y), fill=(8, 10, 8, alpha))
    canvas = Image.alpha_composite(canvas, shade)
    draw_card(canvas, beat.get("card"), size)

    draw = ImageDraw.Draw(canvas)
    tall = h / w > 1.6
    side = int(w * 0.08)
    kicker_face = font(30 if tall else 26)
    line_face = font(68 if tall else 56)
    kicker_y = int(h * (0.165 if tall else 0.15))
    kicker_w = int(draw.textlength(beat["kicker"], font=kicker_face))
    pad_x, pad_y = 14, 8
    draw.rounded_rectangle(
        (side - 6, kicker_y - pad_y, side + kicker_w + pad_x, kicker_y + kicker_face.size + pad_y),
        radius=10,
        fill=(10, 12, 10, 210),
    )
    draw.text((side, kicker_y), beat["kicker"], font=kicker_face, fill=(242, 176, 96, 255))

    # Headline sits in the Meta safe zone: below 14% and above the bottom 35%.
    y = int(h * (0.50 if tall else 0.56))
    max_width = w - side * 2
    for line in wrap(draw, beat["line"], line_face, max_width):
        draw.text((side + 2, y + 3), line, font=line_face, fill=(0, 0, 0, 180))
        draw.text((side, y), line, font=line_face, fill=(244, 239, 228, 255))
        y += int(line_face.size * 1.16)

    dest.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(dest, quality=93)


def tts(text: str, dest: Path, rate: str) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    run(
        [
            "edge-tts",
            "--voice",
            VOICE,
            f"--rate={rate}",
            "--text",
            text,
            "--write-media",
            str(dest),
        ]
    )


def write_wav(path: Path, audio: np.ndarray) -> None:
    clipped = np.clip(audio, -1.0, 1.0)
    pcm = (clipped * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as handle:
        handle.setnchannels(2)
        handle.setsampwidth(2)
        handle.setframerate(SR)
        stereo = np.column_stack((pcm, pcm)).reshape(-1)
        handle.writeframes(stereo.tobytes())


def env_hit(n: int, decay: float) -> np.ndarray:
    t = np.arange(n) / SR
    return np.exp(-t * decay)


def synth_music(seconds: float, dest: Path) -> None:
    n = int(seconds * SR)
    t = np.arange(n) / SR
    bpm = 118
    beat = 60.0 / bpm
    audio = np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(11)

    # A short commercial bed: kick, clap, hats, bass, and chord stabs.
    chords = [
        (220.00, 261.63, 329.63),
        (174.61, 220.00, 261.63),
        (196.00, 246.94, 293.66),
        (164.81, 196.00, 246.94),
    ]
    bass_notes = [55.00, 43.65, 49.00, 41.20]

    for i, start in enumerate(np.arange(0, seconds, beat)):
        s = int(start * SR)
        if s >= n:
            break
        step = i % 4

        kick_n = min(int(0.28 * SR), n - s)
        kt = np.arange(kick_n) / SR
        kick = np.sin(2 * math.pi * (92 - 40 * kt) * kt) * np.exp(-kt * 14)
        audio[s : s + kick_n] += 0.95 * kick

        bass_n = min(int(beat * 0.9 * SR), n - s)
        bt = np.arange(bass_n) / SR
        bass = np.sin(2 * math.pi * bass_notes[step] * bt) * np.minimum(1.0, bt * 40) * np.exp(-bt * 2.2)
        audio[s : s + bass_n] += 0.34 * bass

        if step in (1, 3):
            clap_n = min(int(0.16 * SR), n - s)
            noise = rng.normal(0, 1, clap_n)
            clap = noise * np.exp(-np.arange(clap_n) / SR * 28)
            audio[s : s + clap_n] += 0.22 * clap

        chord = chords[(i // 4) % 4]
        stab_n = min(int(0.42 * SR), n - s)
        st = np.arange(stab_n) / SR
        stab = sum(np.sin(2 * math.pi * freq * st) for freq in chord) / 3
        audio[s : s + stab_n] += 0.16 * stab * np.exp(-st * 4.5)

    for start in np.arange(0, seconds, beat / 2):
        s = int(start * SR)
        hat_n = min(int(0.04 * SR), n - s)
        if hat_n <= 0:
            break
        hat = rng.normal(0, 1, hat_n) * np.linspace(1, 0, hat_n)
        audio[s : s + hat_n] += 0.08 * hat

    pad = (
        0.05 * np.sin(2 * math.pi * 110 * t)
        + 0.035 * np.sin(2 * math.pi * 164.81 * t)
        + 0.025 * np.sin(2 * math.pi * 220 * t)
    )
    audio += pad * (0.55 + 0.45 * np.clip(t / max(seconds, 1), 0, 1))

    rise_start = int(max(0, seconds - 2.4) * SR)
    rt = np.arange(n - rise_start) / SR
    audio[rise_start:] += 0.10 * (rt / max(rt[-1], 0.01)) * np.sin(2 * math.pi * (240 + 180 * rt) * rt)

    hit = int(max(0, seconds - 0.45) * SR)
    ht = np.arange(n - hit) / SR
    audio[hit:] += 0.55 * np.exp(-ht * 8) * np.sin(2 * math.pi * 49 * ht)

    peak = np.max(np.abs(audio)) or 1.0
    write_wav(dest, 0.88 * audio / peak)


def concat_audio(clips: list[Path], dest: Path, gap: float) -> None:
    silence = AD / "gap.wav"
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"anullsrc=r={SR}:cl=mono",
            "-t",
            f"{gap:.3f}",
            str(silence),
        ]
    )
    listing = AD / "vo-concat.txt"
    lines = []
    for i, clip in enumerate(clips):
        wav = clip.with_suffix(".wav")
        run(["ffmpeg", "-y", "-i", str(clip), "-ar", str(SR), "-ac", "1", str(wav)])
        lines.append(f"file '{wav}'\n")
        if i < len(clips) - 1:
            lines.append(f"file '{silence}'\n")
    listing.write_text("".join(lines), encoding="utf-8")
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), "-c", "copy", str(dest)])


def render_cut(name: str, spec: dict, fmt: str, size: tuple[int, int]) -> Path:
    work = AD / f"{name}-{fmt}"
    if work.exists():
        shutil.rmtree(work)
    work.mkdir(parents=True, exist_ok=True)
    beats = spec["beats"]
    vo_clips = []
    video_clips = []
    starts = []
    cursor = 0.0
    gap = 0.03

    for i, beat in enumerate(beats):
        vo = work / f"vo-{i:02d}.mp3"
        tts(beat["vo"], vo, spec["rate"])
        vo_clips.append(vo)
        hold = max(duration(vo) + gap, 1.35)
        starts.append((cursor, cursor + hold, beat["vo"]))
        frame = work / f"frame-{i:02d}.jpg"
        render_frame(beat, size, frame)
        clip = work / f"clip-{i:02d}.mp4"
        frames = max(2, int(round(hold * 30)))
        vf = (
            f"scale={size[0]}:{size[1]},"
            f"zoompan=z='min(1.0+0.0016*on,1.07)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':"
            f"d={frames}:s={size[0]}x{size[1]}:fps=30"
        )
        run(
            [
                "ffmpeg",
                "-y",
                "-loop",
                "1",
                "-i",
                str(frame),
                "-vf",
                vf,
                "-t",
                f"{hold:.3f}",
                "-pix_fmt",
                "yuv420p",
                "-c:v",
                "libx264",
                "-preset",
                "medium",
                "-crf",
                "18",
                str(clip),
            ]
        )
        video_clips.append(clip)
        cursor += hold

    concat_list = work / "concat.txt"
    concat_list.write_text("".join(f"file '{c.name}'\n" for c in video_clips), encoding="utf-8")
    silent = work / "silent.mp4"
    run(["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c", "copy", str(silent)])

    vo_raw = work / "vo-raw.wav"
    concat_audio(vo_clips, vo_raw, gap=0.02)
    total = duration(silent)
    vo_all = work / "vo.wav"
    run(["ffmpeg", "-y", "-i", str(vo_raw), "-af", f"apad=whole_dur={total:.3f}", str(vo_all)])
    if total > spec["limit"]:
        raise SystemExit(f"{name} {fmt} is {total:.2f}s, over the {spec['limit']}s limit")
    music = work / "music.wav"
    synth_music(total + 0.15, music)

    srt = work / "captions.srt"
    srt_lines = []
    for i, (start, end, text) in enumerate(starts, 1):
        srt_lines.append(f"{i}\n{ts(start)} --> {ts(end)}\n{text}\n")
    srt.write_text("\n".join(srt_lines), encoding="utf-8")

    final = VIDEO / f"yard-desk-meta-{name}-{fmt}.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(silent),
            "-i",
            str(vo_all),
            "-i",
            str(music),
            "-filter_complex",
            "[1:a]aformat=sample_fmts=fltp:channel_layouts=stereo,volume=1.7,asplit=2[voice][voicesc];"
            "[2:a]aformat=sample_fmts=fltp:channel_layouts=stereo,volume=0.22[bed];"
            "[bed][voicesc]sidechaincompress=threshold=0.035:ratio=8:attack=12:release=180[ducked];"
            "[voice][ducked]amix=inputs=2:duration=first:dropout_transition=0,"
            "loudnorm=I=-14:TP=-1.5:LRA=8,alimiter=limit=0.95[a]",
            "-map",
            "0:v",
            "-map",
            "[a]",
            "-c:v",
            "libx264",
            "-profile:v",
            "high",
            "-pix_fmt",
            "yuv420p",
            "-r",
            "30",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-ac",
            "2",
            "-ar",
            "48000",
            "-movflags",
            "+faststart",
            "-shortest",
            str(final),
        ]
    )
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / final.name).write_bytes(final.read_bytes())
    print(f"wrote {final} ({duration(final):.2f}s)")
    return final


def ts(seconds: float) -> str:
    ms = int(round(seconds * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, milli = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{milli:03d}"


def export_posters() -> None:
    images = ROOT / "images"
    public_images = ROOT.parent / "public" / "marketing" / "images"
    images.mkdir(parents=True, exist_ok=True)
    public_images.mkdir(parents=True, exist_ok=True)
    for name in ("15s", "30s"):
        src = VIDEO / f"yard-desk-meta-{name}-9x16.mp4"
        dest = images / f"ad-poster-{name}.jpg"
        run(["ffmpeg", "-y", "-i", str(src), "-frames:v", "1", "-update", "1", str(dest)])
        (public_images / dest.name).write_bytes(dest.read_bytes())


def main() -> None:
    AD.mkdir(parents=True, exist_ok=True)
    for name, spec in CUTS.items():
        for fmt, size in FORMATS.items():
            render_cut(name, spec, fmt, size)
    hero = VIDEO / "yard-desk-meta-15s-9x16.mp4"
    (VIDEO / "yard-desk-night-reply.mp4").write_bytes(hero.read_bytes())
    (PUBLIC / "yard-desk-night-reply.mp4").write_bytes(hero.read_bytes())
    export_posters()


if __name__ == "__main__":
    main()
