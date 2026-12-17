#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
fix-kanji-json.py — Sửa data kanji N4/N3/N2 về chuẩn N5 (nghĩa tiếng Việt).

Nguồn:
- .tmp-sources/mazii-vi-lookup.json  : Từ điển Nhật-Việt (285k rows, format Yomitan) — nguồn chính cho nghĩa tiếng Việt
- .tmp-sources/jmdict-lookup.json    : JMdict full — fallback khi mazii thiếu (nghĩa tiếng Anh), + reading
- .tmp-sources/kanjidic2-hanviet.json + kanjidic2-readings-meanings.json : điền/đổi Hán Việt, kun/on thiếu

Chiến lược cho từng word entry:
1. Chuẩn hoá word: bỏ marker (が/を/～/（）), tách mảnh theo ＝:：・
2. Tra mazii (có deconjugation) → nghĩa tiếng Việt + reading
3. Fallback JMdict (nghĩa tiếng Anh — vẫn hơn tiếng Anh JMdict thô) + reading
4. Meaning tiếng Việt có sẵn: chỉ điền reading nếu thiếu
5. Entries không tra được: ghi vào file CSV để rà tay (thay can-tra-tay.csv)

Kanji entry:
- hanViet: giữ data hiện tại; điền từ kanjidic2 nếu thiếu
- kunReading/onReading: giữ; điền từ kanjidic2 nếu thiếu
- meaning: giữ tiếng Việt hiện có
"""
import json, re, glob, os, sys, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '.tmp-sources')
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

vmap = json.load(open(os.path.join(SRC, 'mazii-vi-lookup.json'), encoding='utf-8'))
jmap = json.load(open(os.path.join(SRC, 'jmdict-lookup.json'), encoding='utf-8'))
hanviet = json.load(open(os.path.join(SRC, 'kanjidic2-hanviet.json'), encoding='utf-8'))
rm = json.load(open(os.path.join(SRC, 'kanjidic2-readings-meanings.json'), encoding='utf-8'))
kun_by, on_by, en_by = rm['kun'], rm['on'], rm['en']

pat_eng = re.compile(r'^[A-Za-z][A-Za-z ,;:()\'\-/\.{}]*$')
pat_eng2 = re.compile(r'^(?:[A-Za-z][a-z\'\-]*[ ,;:()\'\-/\.]+){3,}[A-Za-z][A-Za-z ,;:()\'\-/\.{}]*')
vi_chars = re.compile(r'[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]', re.I)

def is_english(meaning):
    """Nghĩa thuần Anh hoặc Anh kèm chú thích Nhật cuối (JMdict raw)."""
    m = meaning.strip()
    if not m: return True
    if pat_eng.match(m): return True
    # ≥4 từ latin liền nhau ở đầu → JMdict Anh còn sót
    if pat_eng2.match(m) and not vi_chars.search(m[:40]): return True
    return False

def candidates(ww):
    """Sinh các dạng tra cứu từ word gốc."""
    out = []
    seen = set()
    def add(x):
        x = x.strip()
        if x and x not in seen:
            seen.add(x); out.append(x)
    w = re.sub(r'^[がをにでと~～（(（"「\[]', '', ww)
    w = re.sub(r'[)）"」\]]$', '', w)
    for p in re.split(r'[＝:：・]', w):
        p = p.strip()
        if not p: continue
        add(p)
        # deconjugation: ます-form → dict-form + masu-stem
        for suf, rep in [('ます','る'),('します','する'),('ました','る'),('ません','る'),('ません','ない'),
                         ('ります','る'),('けます','く'),('ぎます','ぐ'),('みます','む'),('びます','ぶ'),
                         ('ちます','つ'),('えます','る'),('ります','う')]:
            if p.endswith(suf):
                stem = p[:-len(suf)]
                add(stem + rep)
                add(stem)
        if p.endswith('て'): add(p[:-1]+'る')
        if p.endswith('た'): add(p[:-1]+'る')
        if p.endswith('ない') and len(p)>3: add(p[:-2]+'る')
        if p.startswith('お') and len(p)>3: add(p[1:])
        if p.startswith('ご') and len(p)>3: add(p[1:])
        if p.endswith('な') and len(p)>2: add(p[:-1])
        if p.endswith('に') and len(p)>2: add(p[:-1])
        if p.endswith('く') and len(p)>2: add(p[:-1]+'い')
        if p.endswith('し') and len(p)>2: add(p[:-1]+'い')
        if p.endswith('目') and len(p)>2: add(p[:-1])
        if p.endswith('中') and len(p)>2: add(p[:-1])
        if p.endswith('ください') and len(p)>4: add(p[:-4]+'る')
        if p.endswith('んで') and len(p)>3: add(p[:-2]+'む')
        if p.endswith('って') and len(p)>3: add(p[:-2]+'う')
        if p.endswith('って') and len(p)>3: add(p[:-2]+'く')
        m = re.match(r'^([一二三四五六七八九十百千万1-9０-９]+)(.+)$', p)
        if m and len(m.group(2))<=2: add('一'+m.group(2))
    return out

def lookup_word(ww):
    """Trả (meaning_vi, reading, source) hoặc (None, None, None)."""
    for c in candidates(ww):
        hit = vmap.get(c)
        if hit:
            reading, gloss = hit
            gloss = re.sub(r'\s*\.\s*$', '', gloss).strip()
            return gloss, reading or None, 'mazii'
    for c in candidates(ww):
        hit = jmap.get(c)
        if hit:
            reading, glosses = hit
            # bỏ gloss không phải tiếng Anh (Đức/Hà Lan...) — JMdict có nhiều ngôn ngữ
            en = [g for g in glosses if re.match(r'^[A-Za-z][A-Za-z ,;:()\'\-/\.{}]*$', g)]
            return '; '.join(en[:4]) if en else None, reading or None, 'jmdict'
    return None, None, None

def fix_words(entry, stats, manual):
    for w in entry.get('words', []):
        ww = (w.get('word') or '').strip()
        reading = (w.get('reading') or '').strip()
        meaning = (w.get('meaning') or '').strip()
        if not ww: continue

        need_meaning = is_english(meaning)
        need_reading = not reading

        m_vi, m_reading, source = (None, None, None)
        if need_meaning or need_reading:
            m_vi, m_reading, source = lookup_word(ww)

        if need_meaning and m_vi:
            w['meaning'] = m_vi
            stats['meaning_fixed'] += 1
        elif need_meaning and not meaning:
            w['meaning'] = ''
            manual.append((entry.get('level',''), entry['kanji'], ww, 'thiếu nghĩa + không tra được'))
        elif need_meaning:
            # nghĩa cũ là tiếng Anh nhưng không tra được → fallback JMdict trực tiếp
            hit = jmap.get(ww) or next((jmap[c] for c in candidates(ww) if c in jmap), None)
            if hit:
                en = [g for g in hit[1] if re.match(r"^[A-Za-z][A-Za-z ,;:()'\-/\.{}]*$", g)]
                w['meaning'] = '; '.join(en[:4])
                stats['meaning_jmdict_raw'] += 1
            else:
                manual.append((entry.get('level',''), entry['kanji'], ww, 'nghĩa tiếng Anh không tra được'))

        if need_reading:
            if m_reading:
                w['reading'] = m_reading
                stats['reading_fixed'] += 1
            elif source == 'mazii':
                manual.append((entry.get('level',''), entry['kanji'], ww, 'thiếu reading'))
            # mazii reading trống → thử tra reading từ word thuần kanji bằng jmdict
            else:
                for c in candidates(ww):
                    hit = jmap.get(c)
                    if hit and hit[0]:
                        w['reading'] = hit[0]
                        stats['reading_fixed'] += 1
                        break
                else:
                    manual.append((entry.get('level',''), entry['kanji'], ww, 'thiếu reading'))

def fix_kanji(entry, stats, manual):
    kj = entry['kanji']
    if not entry.get('hanViet','').strip() and kj in hanviet:
        entry['hanViet'] = hanviet[kj].upper()
        stats['hanviet_filled'] += 1
    if not entry.get('kunReading','').strip() and kj in kun_by:
        entry['kunReading'] = '、'.join(kun_by[kj])
        stats['kun_filled'] += 1
    if not entry.get('onReading','').strip() and kj in on_by:
        entry['onReading'] = '、'.join(on_by[kj])
        stats['on_filled'] += 1
    if not entry.get('meaning','').strip():
        if kj in en_by:
            entry['meaning'] = '; '.join(en_by[kj][:3])
            stats['kanji_meaning_filled'] += 1
        else:
            manual.append((entry.get('level',''), kj, '(kanji)', 'thiếu nghĩa kanji'))

def main():
    stats = {}
    manual = []
    for lvl in ['N4', 'N3', 'N2']:
        s = {'meaning_fixed':0,'meaning_jmdict_raw':0,'reading_fixed':0,'hanviet_filled':0,
             'kun_filled':0,'on_filled':0,'kanji_meaning_filled':0,'files':0}
        for f in sorted(glob.glob(os.path.join(ROOT, 'kanji-data', lvl, 'bai-*.json'))):
            data = json.load(open(f, encoding='utf-8'))
            for entry in data:
                entry.setdefault('level', lvl)
                fix_kanji(entry, s, manual)
                fix_words(entry, s, manual)
            json.dump(data, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
            s['files'] += 1
        stats[lvl] = s
        print(lvl, s)

    # CSV rà tay
    csv_path = os.path.join(ROOT, 'kanji-data', 'can-tra-tay-moi.csv')
    with open(csv_path, 'w', encoding='utf-8-sig', newline='') as fh:
        fh.write('Cấp độ,Kanji,Từ vựng,Vấn đề\n')
        for row in manual:
            fh.write(','.join('"' + str(x).replace('"','""') + '"' for x in row) + '\n')
    print('Manual list:', len(manual), '->', csv_path)

if __name__ == '__main__':
    main()
