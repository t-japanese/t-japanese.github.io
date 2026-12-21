# -*- coding: utf-8 -*-
"""Parse jina-rendered vnjpclub Minna vocab pages into word/reading/meaning lists."""
import re, sys, io, os, json
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

SRC = os.path.join(os.environ['TEMP'], 'vnjp-vocab')
OUT = r"C:\TUANVU\PERSONAL\Projects\Web\DATA\N4\n4-vocabularies"
PROMO = re.compile(r'^(日本語学習教材|語学アプリを試す|エドヤストア広告)$')

def is_kana(ch):
    return '\u3040' <= ch <= '\u30FF'

def is_jp(ch):
    return is_kana(ch) or '\u4E00' <= ch <= '\u9FFF' or ch in '・ー～々々'

def looks_jp(s):
    return s and sum(is_jp(c) for c in s) >= max(1, len(s.replace(' ', '')) // 2)

def clean_line(s):
    return re.sub(r'\s+', ' ', s).strip()

def parse_page(txt):
    lines = [l.rstrip() for l in txt.splitlines()]
    # find start: first content line after "Markdown Content:"
    try:
        start = lines.index('Markdown Content:') + 1
    except ValueError:
        start = 0
    lines = lines[start:]
    words = []
    i = 0
    n = len(lines)
    while i < n:
        raw = lines[i].strip()
        i += 1
        if not raw or PROMO.match(raw):
            continue
        if raw.startswith('＜') or raw.startswith('---') or raw.startswith('=='):
            continue
        # skip markdown artifacts
        if raw.startswith('![') or raw.startswith('[') and '](' in raw:
            continue
        # candidate word line: contains Japanese
        if not looks_jp(raw):
            continue
        # skip example-sentence lines (long, contain 。 or 、 at end with spaces)
        w = parse_word_line(raw)
        if not w:
            continue
        # gather following lines: skip promo/Hanviet(caps latin), find meaning (Vietnamese)
        meaning_parts = []
        j = i
        while j < n:
            nxt = clean_line(lines[j])
            if not nxt or PROMO.match(nxt):
                j += 1; continue
            if looks_jp(nxt):
                break
            # Vietnamese line
            if nxt == nxt.upper() and re.search(r'[A-ZĐ]', nxt) and not re.search(r'[a-zđ]', nxt):
                j += 1; continue  # Hán Việt line
            meaning_parts.append(nxt)
            j += 1
            # only first VN line = meaning; stop after one (notes follow but may be VN too)
            break
        i = j
        word, reading = w
        if meaning_parts:
            words.append((word, reading, ' '.join(meaning_parts)))
        else:
            words.append((word, reading, ''))
    return words

def parse_word_line(s):
    """Split '見ます, 診ます み ま す' -> ('見ます, 診ます', 'みます')"""
    s = clean_line(s)
    # drop trailing example fragments: word lines are short (< 40 chars typically)
    if len(s) > 60:
        return None
    # remove section markers
    s = re.sub(r'＜[^＞]*＞', '', s).strip()
    if not s:
        return None
    # tokenize by spaces
    toks = s.split(' ')
    # bracket notes [..] hold reading hints; capture and strip
    brackets = re.findall(r'\[([^\]]+)\]', s)
    toks = [t for t in toks if not (t.startswith('[') and t.endswith(']'))]
    # find the longest prefix of tokens that forms the word (contains kanji or is a kana-word)
    # heuristic: scan tokens; a token that is pure kana with length>0 and the remaining tokens
    # are all single-kana or short kana => trailing kana = reading
    # simpler: build word from tokens until we hit a run of single-char kana tokens
    word_toks = []
    rest = []
    k = 0
    while k < len(toks):
        t = toks[k]
        # reading run: current and next tokens are 1-2 char kana, and word part already has content
        if is_kana_run(t) and k + 1 < len(toks) and is_kana_run(toks[k+1]):
            rest = toks[k:]
            break
        # furigana in parens: 宇宙（うちゅう）
        word_toks.append(t)
        k += 1
    if not word_toks and rest:
        # entire line is reading (pure kana word): e.g. 'や り ま す'
        word = join_kana(rest)
        return (word, word)
    word = ' '.join(word_toks).strip()
    if not word:
        return None
    reading = join_kana(rest) if rest else ''
    # furigana parens in word: 宇宙（うちゅう） -> word 宇宙, reading fallback
    m = re.match(r'^([^\uFF08]*)(?:\uFF08([^\uFF09]+)\uFF09)?$', word)
    if m and m.group(2):
        base = m.group(1).strip()
        if not reading:
            reading = m.group(2)
        word = base if base else word
    # strip leftover furigana parens from word
    word = re.sub(r'\uFF08[^\uFF09]*\uFF09', '', word).strip()
    if not reading:
        reading = ''
    return (word, reading)

def is_kana_run(t):
    t = t.strip('.,、')
    return t and all(is_kana(c) or c in 'ー・～' for c in t)

def join_kana(toks):
    out = ''
    for t in toks:
        t = t.strip()
        if t.startswith('[') and t.endswith(']'):
            continue
        out += t
    return out.replace(' ', '')

if __name__ == '__main__':
    lessons = {}
    for num in range(26, 51):
        path = os.path.join(SRC, f'bai-{num}.txt')
        if not os.path.exists(path):
            print(f'!! missing bai-{num}.txt'); continue
        txt = open(path, encoding='utf-8', errors='ignore').read()
        if len(txt) < 3000:
            print(f'!! too short bai-{num}.txt ({len(txt)})'); continue
        words = parse_page(txt)
        lessons[num] = words
        print(f'bai-{num}: {len(words)} từ')
    # report empties
    for num, ws in lessons.items():
        for w, r, m in ws:
            if not m:
                print(f'   EMPTY meaning: bai-{num} {w}')
    total = sum(len(v) for v in lessons.values())
    print('TOTAL:', total)
    # dump parsed for inspection
    with open(os.path.join(SRC, 'parsed.json'), 'w', encoding='utf-8') as f:
        json.dump({str(k): v for k, v in lessons.items()}, f, ensure_ascii=False, indent=1)
