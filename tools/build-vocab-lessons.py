#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
build-vocab-lessons.py — Tạo từ vựng (flashcards) cho N4/N3/N2/N1 từ word-lists trong kanji-data.

- Mỗi bài kanji (bai-26..154) → 1 bài từ vựng cùng số, gồm các từ chứa kanji của bài đó.
- Tránh trùng từ: từ đã xuất hiện ở level/bài trước sẽ bị bỏ.
- Schema giống n5-vocab-minna.json: {title, japanese, level, description, flashcards, order, published}
- Ghi ra DATA/<lvl>-vocabularies/bai-XX.json (flashcards only) + nX-vocab-minna.json (merged).
"""
import json, glob, re, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

DATA = r'C:\TUANVU\PERSONAL\Projects\Web\DATA'
KANJI_DATA = os.path.join(DATA, 'kanji-data')

LEVELS = [
    ('N4', 26, 50),
    ('N3', 51, 68),
    ('N2', 69, 92),
    ('N1', 93, 154),
]

# Từ đã dùng ở N5 (tránh trùng)
n5_words = set()
for f in glob.glob(os.path.join(DATA, 'n5-vocabularies', 'bai-*.json')):
    for e in json.load(open(f, encoding='utf-8')):
        n5_words.add(e['front'].strip())

used = set(n5_words)
summary = []

for level, lo, hi in LEVELS:
    out_dir = os.path.join(DATA, f'{level.lower()}-vocabularies')
    os.makedirs(out_dir, exist_ok=True)
    merged = []
    total_cards = 0
    for num in range(lo, hi + 1):
        kf = os.path.join(KANJI_DATA, level, f'bai-{num:02d}.json')
        if not os.path.exists(kf):
            continue
        kanji_list = json.load(open(kf, encoding='utf-8'))
        # sơ bộ mô tả: các kanji trong bài
        kj_show = '、'.join(k['kanji'] for k in kanji_list[:8]) + ('…' if len(kanji_list) > 8 else '')
        cards = []
        seen_in_lesson = set()
        for k in kanji_list:
            for w in k.get('words', []):
                word = w['word'].strip()
                if not word or word in used or word in seen_in_lesson:
                    continue
                seen_in_lesson.add(word)
                back = w['meaning'].strip()
                if not back:
                    continue
                # front: ưu tiên dạng kanji; reading: cách đọc
                cards.append({'front': word, 'reading': w.get('reading', '').strip(), 'back': back})
        if not cards:
            continue
        used.update(seen_in_lesson)
        total_cards += len(cards)
        merged.append({
            'title': f'Bài {num}',
            'japanese': f'第{num}課',
            'level': level,
            'description': f'Từ vựng {level} – Bài {num} (kanji: {kj_show})',
            'flashcards': cards,
            'order': num,
            'published': True,
        })
        # per-lesson file (flashcards only, giống n5-vocabularies/bai-XX.json)
        json.dump(cards, open(os.path.join(out_dir, f'bai-{num:02d}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    json.dump(merged, open(os.path.join(out_dir, f'{level.lower()}-vocab-minna.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    summary.append(f'{level}: {len(merged)} bài, {total_cards} thẻ')

print('\n'.join(summary))
