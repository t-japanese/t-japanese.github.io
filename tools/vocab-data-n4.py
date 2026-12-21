# -*- coding: utf-8 -*-
"""
vocab-data-n4.py — Crawl lại từ vựng N4 (Minna II, bài 26-50) từ vnjpclub.com.
Trang render JS nên fetch qua proxy r.jina.ai, sau đó parse markdown thành thẻ.
Chạy lại khi muốn cập nhật:  python tools/vocab-data-n4.py
Yêu cầu: python + curl (đã có sẵn trên Windows).
"""
import json, os, re, subprocess, sys, io, tempfile

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

SRC = os.path.join(tempfile.gettempdir(), "vnjp-vocab")
OUT = r"C:\TUANVU\PERSONAL\Projects\Web\DATA\N4\n4-vocabularies"

# ---------- fetch ----------
def fetch_all():
    os.makedirs(SRC, exist_ok=True)
    for num in range(26, 51):
        path = os.path.join(SRC, f"bai-{num}.txt")
        if os.path.exists(path) and os.path.getsize(path) > 3000:
            continue
        url = f"https://r.jina.ai/https://www.vnjpclub.com/minna-no-nihongo/bai-{num}-tu-vung.html"
        for attempt in range(3):
            r = subprocess.run(["curl", "-s", "--max-time", "180",
                                "-H", "x-set-cookie: url_direct=true",
                                "-H", "x-with-generated-summary: false",
                                url, "-o", path], capture_output=True)
            if os.path.exists(path) and os.path.getsize(path) > 3000:
                break
            import time; time.sleep(15)
        print(f"bai-{num}: {os.path.getsize(path) if os.path.exists(path) else 0} bytes")

# ---------- parse ----------
KANA_EXTRA = "ー・~～々"
LOW = set("àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ")
UP = "A-ZÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ"

def is_kana(ch): return "\u3040" <= ch <= "\u30FF"
def is_kanji(ch): return "\u4E00" <= ch <= "\u9FFF"
def is_jp(ch): return is_kana(ch) or is_kanji(ch) or ch in KANA_EXTRA

def jp_ratio(s):
    b = s.replace(" ", "")
    return sum(1 for c in b if is_jp(c)) / len(b) if b else 0

def is_jp_line(s): return jp_ratio(s) > 0.5

def is_hv(s):  # Hán Việt (chữ in hoa)
    if not re.search(f"[{UP}]", s): return False
    return not (any(c in LOW for c in s) or re.search(r"[a-z]", s))

def is_promo(s): return s.strip() in ("日本語学習教材", "語学アプリを試す")

def parse_word_line(s):
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > 55: return None
    s = re.sub(r"＜[^＞]*＞", "", s).strip()
    if not s or "。" in s: return None
    notes = re.findall(r"\[([^\]]+)\]", s)
    s = re.sub(r"\s*\[[^\]]+\]", " ", s)
    parens = re.findall(r"\uFF08([^\uFF09]*)\uFF09", s)
    s = re.sub(r"\uFF08[^\uFF09]*\uFF09", "", s).strip()
    toks = [t for t in s.split(" ") if t]
    if not toks: return None
    kanji_toks = [t for t in toks if any(is_kanji(c) for c in t)]
    kana_toks = [t for t in toks if t and all(is_kana(c) or c in KANA_EXTRA for c in t)]
    if kanji_toks:
        if len(kanji_toks) > 1 and len(kana_toks) <= 2:
            word, reading = " ".join(kanji_toks), "".join(kana_toks)
        else:
            word = " ".join(kanji_toks)
            reading = "".join(kana_toks)
            if len(toks) == 1:
                m = re.match(r"^(.*[\u4E00-\u9FFF])([\u3040-\u30FF\u30FC\uFF5E]*)$", word)
                if m and m.group(2):
                    word, reading = m.group(1), m.group(2)
            if parens:
                reading = "".join(parens) + reading
    else:
        joined = "".join(toks)
        last = toks[-1]
        if len(toks) >= 2 and len(last) >= 3 and joined.endswith(last) and joined[:-len(last)]:
            word, reading = joined[:-len(last)], last
        else:
            word = reading = joined
    word = word.strip()
    if notes:
        word += f"[{notes[0]}]"
        if len(notes) > 1 and reading:
            reading += f"[{notes[1]}]"
    if not word: return None
    if reading == word: reading = ""
    return word, reading

def parse_page(txt):
    lines = [l.strip() for l in txt.splitlines()]
    if "Markdown Content:" in lines:
        lines = lines[lines.index("Markdown Content:") + 1:]
    words, i, n = [], 0, len(lines)
    while i < n:
        l = lines[i]; i += 1
        if not l or is_promo(l) or not is_jp_line(l): continue
        w = parse_word_line(l)
        if not w: continue
        meaning, j = "", i
        for _ in range(8):
            if j >= n: break
            nxt = lines[j]
            if not nxt or is_promo(nxt): j += 1; continue
            if is_jp_line(nxt): break
            if is_hv(nxt): j += 1; continue
            if nxt.startswith("![") or (nxt.startswith("[") and "](" in nxt): j += 1; continue
            if nxt.startswith("Tiếng Việt"): break
            meaning = nxt; break
        if w[0] in ("ルビ", "英会話を体験"): continue
        words.append((w[0], w[1], meaning))
    seen, out = set(), []
    for x in words:
        if x[0] in seen: continue
        seen.add(x[0]); out.append(x)
    return out

# main
fetch_all()
lessons = {}
for num in range(26, 51):
    txt = open(os.path.join(SRC, f"bai-{num}.txt"), encoding="utf-8", errors="ignore").read()
    lessons[num] = parse_page(txt)

merged = []
for num in range(26, 51):
    cards = [{"front": w, "reading": r, "back": m} for w, r, m in lessons[num]]
    lesson = {
        "title": f"Bài {num}", "japanese": f"第{num}課", "level": "N4",
        "description": f"Từ vựng Minna no Nihongo Sơ cấp 2 – Bài {num} (theo vnjpclub.com)",
        "flashcards": cards, "order": num, "published": True,
    }
    with open(os.path.join(OUT, f"bai-{num}.json"), "w", encoding="utf-8") as f:
        json.dump(cards, f, ensure_ascii=False, indent=1)
    merged.append(lesson)

with open(os.path.join(OUT, "n4-vocab-minna.json"), "w", encoding="utf-8") as f:
    json.dump(merged, f, ensure_ascii=False, indent=1)
total = sum(len(l["flashcards"]) for l in merged)
print(f"Ghi {len(merged)} bài / {total} thẻ vào {OUT}")
