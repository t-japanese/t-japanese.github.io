#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
build-lessons.py — Tạo bài kanji mới cho N2 (bổ sung còn thiếu) và N1 mới.

Nguồn:
- .tmp-sources/openjlpt-kanji-{n1,n2}.json : danh sách kanji chuẩn theo level (OpenJLPT, CC BY-SA 4.0)
- .tmp-sources/openjlpt-vocab-{n1,n2}.json : từ vựng theo level để gợi ý từ cho từng kanji
- .tmp-sources/mazii-vi-lookup.json        : nghĩa tiếng Việt
- .tmp-sources/jmdict-eng-common-3.6.2.json: lọc từ thông dụng
- .tmp-sources/kanjidic2-*.json            : Hán Việt, âm on/kun

Layout bài (kanjiDocId = bai-XX-order là global):
- N2 hiện có bai-69..74 (116 kanji từ Bosch) → bổ sung 344 kanji → bai-75..
- N1 → tiếp tục đánh số sau N2
"""
import json, re, os, sys, io, glob
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '.tmp-sources')
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

KJ_PER_LESSON = 20
WORDS_PER_KANJI = 4

mazii = json.load(open(os.path.join(SRC, 'mazii-vi-lookup.json'), encoding='utf-8'))
hanviet = json.load(open(os.path.join(SRC, 'kanjidic2-hanviet.json'), encoding='utf-8'))
rm = json.load(open(os.path.join(SRC, 'kanjidic2-readings-meanings.json'), encoding='utf-8'))
kun_by, on_by = rm['kun'], rm['on']

kd_full = json.load(open(os.path.join(SRC, 'kanjidic2-en-3.6.2.json'), encoding='utf-8'))
freq = {}
kd_mean = {}
for x in kd_full['characters']:
    f = x.get('misc', {}).get('frequency')
    if f: freq[x['literal']] = f
    g = x.get('readingMeaning', {}).get('groups')
    if g:
        ms = [m['value'] for m in g[0].get('meanings', []) if m.get('lang') == 'en']
        if ms: kd_mean[x['literal']] = ms

common = json.load(open(os.path.join(SRC, 'jmdict-eng-common-3.6.2.json'), encoding='utf-8'))
common_words = set()
for w in common['words']:
    for k in w.get('kanji', []):
        if k.get('common'): common_words.add(k['text'])
    for k in w.get('kana', []):
        if k.get('common'): common_words.add(k['text'])

# JLPT vocab (all levels) cho ranking + meaning EN
jlpt_vocab = {}
for lvl in ['n5', 'n4', 'n3', 'n2', 'n1']:
    p = os.path.join(SRC, f'openjlpt-vocab-{lvl}.json')
    if not os.path.exists(p): continue
    for x in json.load(open(p, encoding='utf-8')):
        ms = '; '.join(x['meanings'][:3])
        jlpt_vocab[x['word']] = ms
        for of in x.get('other_forms') or []:
            jlpt_vocab.setdefault(of, ms)

def best_sense(g):
    ms = re.findall(r'\d+\.\s*(.*?)(?=\s*\d+\.|$)', g)
    ms = [m.strip(' .') for m in ms if m.strip(' .')]
    return ms[0] if ms else None

def clean_gloss(g):
    g = (g or '').strip()
    idx = re.search(r'(?:^|\s)1\.', g)
    if idx:
        header = g[:idx.start()].strip()
        if header and not re.search(r'[a-zぁ-んァ-ヶ一-龯]', header):
            g = g[idx.start():].strip()
    senses = re.findall(r'\d+\.\s*(.*?)(?=\s*\d+\.|$)', g)
    senses = [s.strip(' .') for s in senses if s.strip(' .')]
    seen = set(); out = []
    for s in senses:
        if s not in seen:
            seen.add(s); out.append(s)
    return '; '.join(out[:4]) if out else g

def vi_meaning(w):
    hit = mazii.get(w)
    if hit and hit[1]:
        g = clean_gloss(hit[1])
        if g and re.search(r'[a-zà-ỹăâđêôơư]', g, re.I):
            return g
    return None

def en_meaning_fallback(kanji):
    ms = kd_mean.get(kanji)
    return '; '.join(ms[:2]) if ms else ''

def words_for(kanji, jlpt_kanji_set, n=WORDS_PER_KANJI):
    """Chọn n từ phổ biến chứa kanji. Ưu tiên: từ trong JLPT vocab list > từ JMdict common."""
    scored = []
    for w in mazii:
        if kanji not in w or not (2 <= len(w) <= 4): continue
        if not re.match(r'^[一-龯]+$', w): continue
        if w not in common_words: continue
        others = w.replace(kanji, '')
        if others and any(freq.get(ch, 9999) > 2200 for ch in others): continue
        g = mazii[w][1].strip()
        if not g: continue
        vi = vi_meaning(w)
        if not vi: continue
        bonus = 0 if w in jlpt_vocab else 1000
        score = bonus + sum(freq.get(ch, 9999) for ch in others)
        scored.append((score, w))
    scored.sort()
    out = []
    seen = set()
    for s, w in scored:
        if w in seen: continue
        seen.add(w)
        out.append(w)
        if len(out) >= n: break
    return out

def reading_for(kanji, w):
    hit = mazii.get(w)
    if hit and hit[0]: return hit[0]
    hit = jlpt_vocab.get(w)
    return None

def build_entry(kanji, lesson, order, level, jlpt_kanji_set):
    hv = hanviet.get(kanji, '').strip()
    meaning = vi_meaning(kanji)  # nếu kanji本身 có trong mazii (thường không)
    if not meaning:
        # Hán Việt + nghĩa EN kanjidic2 dịch sơ: giữ Hán Việt làm chính, meaning để gloss ngắn VN
        meaning = hv if hv else en_meaning_fallback(kanji)
    on = '、'.join(on_by.get(kanji, []))
    kun = '、'.join(kun_by.get(kanji, []))
    words = []
    for w in words_for(kanji, jlpt_kanji_set):
        r = reading_for(kanji, w) or ''
        m = vi_meaning(w)
        if not m: continue
        words.append({'word': w, 'reading': r, 'meaning': m})
        if len(words) >= WORDS_PER_KANJI: break
    return {
        'lessonNumber': lesson,
        'order': order,
        'kanji': kanji,
        'hanViet': hv.upper() if hv else '',
        'meaning': meaning,
        'kunReading': kun,
        'onReading': on,
        'words': words,
        'published': True,
        'level': level,
    }

def main():
    # determine next lesson number
    def existing_kanji(level):
        s = set()
        mx = 0
        for f in glob.glob(os.path.join(ROOT, 'kanji-data', level, 'bai-*.json')):
            n = int(re.search(r'bai-(\d+)', f).group(1))
            mx = max(mx, n)
            for k in json.load(open(f, encoding='utf-8')):
                s.add(k['kanji'])
        return s, mx

    targets = []
    n2_ours, n2_max = existing_kanji('N2')
    o2 = json.load(open(os.path.join(SRC, 'openjlpt-kanji-n2.json'), encoding='utf-8'))
    o2k = [x['character'] for x in o2]
    n2_missing = [c for c in o2k if c not in n2_ours]
    targets.append(('N2', n2_missing, n2_max + 1))

    # N1: exclude everything already in N5/N4/N3/N2
    lower = set(n2_ours)
    for lvl in ['N5', 'N4', 'N3']:
        s, _ = existing_kanji(lvl)
        lower |= s
    o1 = json.load(open(os.path.join(SRC, 'openjlpt-kanji-n1.json'), encoding='utf-8'))
    o1k = [x['character'] for x in o1 if x['character'] not in lower]
    # N1 lesson start = N2 end
    n1_start = n2_max + 1 + (len(n2_missing) + KJ_PER_LESSON - 1) // KJ_PER_LESSON
    targets.append(('N1', o1k, n1_start))

    all_jlpt_kanji = set(o2k) | set(o1k) | lower

    for level, kanji_list, start_lesson in targets:
        print(f'{level}: {len(kanji_list)} kanji mới, bắt đầu bai-{start_lesson}')
        lesson = start_lesson
        for i in range(0, len(kanji_list), KJ_PER_LESSON):
            chunk = kanji_list[i:i + KJ_PER_LESSON]
            entries = []
            for order, c in enumerate(chunk, 1):
                entries.append(build_entry(c, lesson, order, level, all_jlpt_kanji))
            fname = os.path.join(ROOT, 'kanji-data', level, f'bai-{lesson}.json')
            json.dump(entries, open(fname, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
            lesson += 1
        print(f'  -> viết đến bai-{lesson - 1}')

if __name__ == '__main__':
    main()
