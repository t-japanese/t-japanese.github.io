#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""final-audit.py — Audit tổng N2 bai-75+ / N1: en_dominant, thiếu readings, junk gloss, schema."""
import json, glob, re, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

VIET_WORDS = set('của các và những cái con người cho trong khi thì sẽ là đã rất bị được vào ra lên xuống đi đến từ với về bởi nếu nhưng hoặc hay cũng đều chỉ vẫn còn phải nên muốn muốn cần dùng làm làm việc nhà nước hơn nhất nữa nào đó đây kia này vậy thế sao ai mình bạn họ chúng tôi họ tên tuổi ngày tháng năm giờ phút giây sáng trưa chiều tối đêm khuya sớm muộn luôn thường sometimes'.split())
VN_DIACRITICS = re.compile(r'[ăâêôơưđĂÂÊÔƠƯĐàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]')

def has_vn(s):
    return bool(VN_DIACRITICS.search(s))

def is_english_dominant(s):
    if not s: return False
    latin_words = re.findall(r'[a-zA-Z]+', s)
    if len(latin_words) < 5: return False
    if has_vn(s): return False
    # các từ như 'Nước ngoài' without diacritics? has_vn catches most; allow known VN words
    known_vn = sum(1 for w in latin_words if w.lower() in VIET_WORDS)
    if known_vn >= len(latin_words) / 2: return False
    return True

issues = {'en_dom':[], 'no_meaning':[], 'no_on':[], 'junk_word_meaning':[], 'word_no_reading':[], 'word_no_meaning':[], 'schema':[]}
tot_k = 0; tot_w = 0
for lvl in ['N2','N1']:
    for f in sorted(glob.glob(os.path.join(ROOT,'kanji-data',lvl,'bai-*.json'))):
        lesson = int(re.search(r'bai-(\d+)', f).group(1))
        if lesson < 75: continue
        for i,k in enumerate(json.load(open(f,encoding='utf-8'))):
            tot_k += 1
            tag = f"{lvl}/{os.path.basename(f)}[{i}] {k.get('kanji')}"
            if not k.get('meaning','').strip(): issues['no_meaning'].append(tag)
            if is_english_dominant(k.get('meaning','')): issues['en_dom'].append((tag,k['meaning']))
            for key in ('lessonNumber','order','kanji','hanViet','meaning','kunReading','onReading','words','published','level'):
                if key not in k: issues['schema'].append(f"{tag} missing {key}")
            if not k.get('onReading','').strip(): issues['no_on'].append(tag)
            for w in k.get('words',[]):
                tot_w += 1
                wtag = f"{tag} {w.get('word')}"
                if not w.get('reading','').strip(): issues['word_no_reading'].append(wtag)
                if not w.get('meaning','').strip(): issues['word_no_meaning'].append(wtag)
                elif is_english_dominant(w['meaning']): issues['en_dom'].append((wtag,w['meaning']))
                m = w.get('meaning','')
                # junk: nghĩa chứa ký tự lạ hoặc quá ngắn không dấu
                if m and len(m.strip())<=2 and not has_vn(m): issues['junk_word_meaning'].append((wtag,m))

print(f"kanji: {tot_k}, words: {tot_w}")
for name, lst in issues.items():
    print(f"{name}: {len(lst)}")
    for x in lst[:10]: print('   ', x)
