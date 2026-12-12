#!/usr/bin/env python3
"""
Extracts exact audio duration via ffprobe and word-level timestamps via faster-whisper,
grouping words into punchy 2-4 word top-third phrases in captions.json.
"""
import argparse
import json
import os
import subprocess
from pathlib import Path
from faster_whisper import WhisperModel


def get_audio_duration(audio_path: str) -> float:
    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1",
        audio_path,
    ]
    out = subprocess.check_output(cmd, text=True).strip()
    return round(float(out), 4)


def group_into_phrases(words: list[dict], max_words: int = 4, pause_gap: float = 0.28) -> list[dict]:
    phrases = []
    current = []

    strong_punct = (".", "!", "?", ";", ":", "—", "--")
    soft_punct = (",",)

    i = 0
    n = len(words)
    while i < n:
        w = words[i]
        current.append(w)
        text = w["word"].strip()
        next_w = words[i + 1] if i + 1 < n else None
        gap = (next_w["start"] - w["end"]) if next_w else 999.0

        ends_strong = text.endswith(strong_punct)
        ends_soft = text.endswith(soft_punct) and len(current) >= 2
        long_pause = gap >= pause_gap and len(current) >= 2

        # Lookahead: if we currently have 3 words, and the NEXT word ends a sentence/clause
        # then allow 4 words together. Conversely, if we have 3 words and the word at i+2 ends
        # a sentence (meaning 5 words remain in clause), split now at 3 so the next phrase gets 2
        # instead of leaving a 1-word orphan!
        split_early_for_balance = False
        if len(current) == 3 and not (ends_strong or ends_soft) and (i + 2 < n):
            w1_txt = words[i + 1]["word"].strip()
            w2_txt = words[i + 2]["word"].strip()
            w2_gap = (words[i + 3]["start"] - words[i + 2]["end"]) if (i + 3 < n) else 999.0
            if not w1_txt.endswith(strong_punct + soft_punct) and (
                w2_txt.endswith(strong_punct + soft_punct) or w2_gap >= pause_gap or (i + 2 == n - 1)
            ):
                split_early_for_balance = True

        hit_max = len(current) >= max_words

        if ends_strong or ends_soft or hit_max or long_pause or split_early_for_balance or next_w is None:
            # If a single word got isolated without preceding strong break, merge into previous if <= 4 words
            if len(current) == 1 and phrases and len(phrases[-1]["words"]) < 4 and (
                current[0]["start"] - phrases[-1]["end"] < 0.35
            ):
                prev = phrases[-1]
                prev["words"].append(current[0])
                prev["end"] = round(current[0]["end"], 3)
                prev["text"] = " ".join(item["word"].strip() for item in prev["words"])
            else:
                phrases.append({
                    "start": round(current[0]["start"], 3),
                    "end": round(current[-1]["end"], 3),
                    "text": " ".join(item["word"].strip() for item in current),
                    "words": current,
                })
            current = []
        i += 1

    # Extend phrase visibility slightly across tiny micro-gaps (<0.22s) so captions don't flicker
    for idx in range(len(phrases) - 1):
        gap = phrases[idx + 1]["start"] - phrases[idx]["end"]
        if 0 < gap < 0.24:
            phrases[idx]["displayEnd"] = round(phrases[idx + 1]["start"] - 0.02, 3)
        else:
            phrases[idx]["displayEnd"] = round(
                min(phrases[idx]["end"] + 0.22, phrases[idx + 1]["start"] - 0.02), 3
            )
    if phrases:
        phrases[-1]["displayEnd"] = round(phrases[-1]["end"] + 0.4, 3)

    return phrases


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", default="audio/voiceover.mp3")
    parser.add_argument("--output", default="captions.json")
    parser.add_argument("--model", default=os.environ.get("WHISPER_MODEL", "base"))
    args = parser.parse_args()

    audio_path = Path(args.audio)
    if not audio_path.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    duration = get_audio_duration(str(audio_path))
    print(f"[captions] Measured exact audio duration via ffprobe: {duration:.4f}s")

    print(f"[captions] Running faster-whisper ({args.model}) on {audio_path}...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")
    segments, info = model.transcribe(
        str(audio_path),
        word_timestamps=True,
        vad_filter=True,
        initial_prompt=(
            "Neuroscience shows that writing by hand wakes up wide regions of your brain "
            "that stay mostly silent when you type. EEG studies confirm theta and alpha rhythms."
        ),
    )

    all_words = []
    segment_list = []
    for seg in segments:
        seg_words = []
        for w in (seg.words or []):
            token = w.word.strip()
            if not token:
                continue
            entry = {
                "word": token,
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3),
            }
            all_words.append(entry)
            seg_words.append(entry)
        segment_list.append({
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
            "words": seg_words,
        })

    phrases = group_into_phrases(all_words, max_words=4)

    payload = {
        "audio": str(audio_path).replace("\\", "/"),
        "duration": duration,
        "fps": 30,
        "totalFrames": int(round(duration * 30)),
        "language": info.language,
        "wordCount": len(all_words),
        "phraseCount": len(phrases),
        "phrases": phrases,
        "segments": segment_list,
    }

    out_path = Path(args.output)
    out_path.write_text(json.dumps(payload, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"[captions] Wrote {len(all_words)} words across {len(phrases)} phrases to {out_path}")


if __name__ == "__main__":
    main()
