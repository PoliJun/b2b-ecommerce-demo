#!/usr/bin/env python3
"""Build the Chinese Yard Desk marketing film from typeset stills and voiceover."""

from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent
IMAGES = ROOT / "images"
VIDEO = ROOT / "video"
PUBLIC = ROOT.parent / "public" / "marketing" / "video"

SCENES = [
    "poster-night-inquiry.jpg",
    "poster-vague-price.jpg",
    "poster-no-ai-price.jpg",
    "poster-chat-record.jpg",
    "poster-weak-site.jpg",
    "poster-buyer-yard.jpg",
]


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


def main() -> None:
    VIDEO.mkdir(parents=True, exist_ok=True)
    PUBLIC.mkdir(parents=True, exist_ok=True)
    voice = VIDEO / "voiceover.mp3"
    if not voice.exists():
        raise SystemExit("voiceover.mp3 is missing")

    total = duration(voice)
    scene_dur = total / len(SCENES)
    clips = []
    for i, image in enumerate(SCENES):
        clip = VIDEO / f"scene-{i:02d}.mp4"
        fade_out_start = max(0.0, scene_dur - 0.45)
        vf = (
            "scale=1920:1080:force_original_aspect_ratio=increase,"
            "crop=1920:1080,"
            f"fade=t=in:st=0:d=0.35,fade=t=out:st={fade_out_start:.3f}:d=0.45"
        )
        run(
            [
                "ffmpeg",
                "-y",
                "-loop",
                "1",
                "-i",
                str(IMAGES / image),
                "-vf",
                vf,
                "-t",
                f"{scene_dur:.3f}",
                "-r",
                "25",
                "-pix_fmt",
                "yuv420p",
                "-c:v",
                "libx264",
                "-preset",
                "medium",
                "-crf",
                "20",
                str(clip),
            ]
        )
        clips.append(clip)

    concat_list = VIDEO / "concat.txt"
    concat_list.write_text("".join(f"file '{c.name}'\n" for c in clips), encoding="utf-8")
    silent = VIDEO / "silent.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(silent),
        ]
    )
    final = VIDEO / "yard-desk-night-reply.mp4"
    run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(silent),
            "-i",
            str(voice),
            "-c:v",
            "copy",
            "-c:a",
            "aac",
            "-b:a",
            "160k",
            "-shortest",
            str(final),
        ]
    )
    (PUBLIC / "yard-desk-night-reply.mp4").write_bytes(final.read_bytes())
    print(f"wrote {final} ({duration(final):.1f}s)")


if __name__ == "__main__":
    main()
