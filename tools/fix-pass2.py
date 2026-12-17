#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
fix-pass2.py — Pass 2: xử lý nốt các entry còn nghĩa tiếng Anh sau pass 1.

Chiến lược:
1. Variant matching: 便せん→便箋, 乳しぼり→乳搾り, 腹がたつ→腹が立つ...
2. Compound composition: tách từ ghép thành các mảnh có trong mazii,
   ghép Hán Việt (kanjidic2) + nghĩa từng mảnh.
3. Còn lại → CSV rà tay.
"""
import json, re, glob, os, sys, io, csv

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '.tmp-sources')
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

vmap = json.load(open(os.path.join(SRC, 'mazii-vi-lookup.json'), encoding='utf-8'))
jmap = json.load(open(os.path.join(SRC, 'jmdict-lookup.json'), encoding='utf-8'))
hanviet = json.load(open(os.path.join(SRC, 'kanjidic2-hanviet.json'), encoding='utf-8'))
rm = json.load(open(os.path.join(SRC, 'kanjidic2-readings-meanings.json'), encoding='utf-8'))
kun_by, on_by = rm['kun'], rm['on']

pat_eng = re.compile(r'^[A-Za-z][A-Za-z ,;:()\'\-/\.{}]*$')
pat_eng2 = re.compile(r'^(?:[A-Za-z][a-z\'\-]*[ ,;:()\'\-/\.]+){3,}[A-Za-z][A-Za-z ,;:()\'\-/\.{}]*')
vi_re = re.compile(r'[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]', re.I)

def is_english(m):
    m = (m or '').strip()
    if not m: return True
    if pat_eng.match(m): return True
    if pat_eng2.match(m) and not vi_re.search(m[:40]): return True
    return False

def best_sense(g):
    ms = re.findall(r'\d+\.\s*(.*?)(?=\s*\d+\.|$)', g)
    ms = [m.strip(' .') for m in ms if m.strip(' .')]
    return ms[0] if ms else None

def hv_chain(w):
    out = []
    for ch in w:
        if ch in hanviet:
            out.append(hanviet[ch].split()[0])
        else:
            return None
    return ' '.join(out)

def variants(w):
    """Các biến thể chính tả thường gặp."""
    out = [w]
    reps = [('せん','箋'),('しぼり','搾り'),('まれ','希'),('がたつ','が立つ'),('がたつ','が経つ'),
            ('わけ','訳'),('かた','方'),('こわ','怖'),('たのし','楽し'),('おこな','行'),
            ('うた','歌'),('うれし','嬉し'),('たのし','楽し'),('さわ','沢'),('き',"")]
    for a, b in reps:
        if a in w:
            out.append(w.replace(a, b))
    # て-form → る
    if w.endswith('て') or w.endswith('で'):
        base = w[:-1]
        out += [base+'る', base+'う', base+'く', base+'ぐ', base+'む', base+'ぶ', base+'ぬ', base+'つ']
    # masu-stem → dict
    if w.endswith('ます'):
        stem = w[:-2]
        out += [stem+'る', stem+'う', stem+'く', stem+'ぐ', stem+'む', stem+'ぶ', stem+'つ', stem+'す']
    return out

def compose_meaning(w):
    """Ghép nghĩa từ mazii theo mảnh dài nhất; trả 'Hán Việt — nghĩa vi' hoặc None."""
    i = 0; vi = []; hv = []
    while i < len(w):
        for j in range(len(w)-i, 0, -1):
            seg = w[i:i+j]
            hit = vmap.get(seg)
            if hit and hit[1]:
                s = best_sense(hit[1])
                if not s or re.match(r'^(indicates|particle|suffix|prefix|denotes|used to|shows)', s, re.I):
                    continue
                vi.append(s)
                h = hv_chain(seg)
                hv.append(h if h else seg)
                i += j
                break
        else:
            return None
    joined_hv = ' '.join(hv)
    return f'{joined_hv} — ' + '; '.join(vi) if vi else None

def manual_rows():
    rows = set()
    p = os.path.join(ROOT, 'kanji-data', 'can-tra-tay-moi.csv')
    if os.path.exists(p):
        for r in csv.reader(open(p, encoding='utf-8-sig')):
            rows.add((r[0], r[1], r[2]))
    return rows

def main():
    fixed = 0
    manual = []
    for lvl in ['N4', 'N3', 'N2']:
        for f in sorted(glob.glob(os.path.join(ROOT, 'kanji-data', lvl, 'bai-*.json'))):
            data = json.load(open(f, encoding='utf-8'))
            changed = False
            for entry in data:
                for w in entry.get('words', []):
                    ww = (w.get('word') or '').strip()
                    m = (w.get('meaning') or '').strip()
                    if not ww or not is_english(m) and m:
                        continue
                    # 1. variant lookup
                    got = None
                    for v in variants(ww):
                        clean = re.sub(r'^[がをにでと~～（(（"「\[]', '', v)
                        clean = re.sub(r'[)）"」\]]$', '', clean)
                        for piece in re.split(r'[＝:：・]', clean):
                            piece = piece.strip()
                            if piece in vmap and best_sense(vmap[piece][1]):
                                got = f"{hv_chain(piece) or piece} — {best_sense(vmap[piece][1])}"
                                break
                        if got: break
                    # 2. compound composition (chỉ cho từ ≥2 ký tự)
                    if not got and len(ww) >= 2 and re.search(r'[一-龯]', ww):
                        got = compose_meaning(re.sub(r'^[がをにでと~～]', '', ww))
                    if got:
                        w['meaning'] = got
                        fixed += 1
                        changed = True
                    else:
                        # điền reading từ jmdict nếu thiếu
                        if not w.get('reading','').strip():
                            for c in [ww] + variants(ww):
                                if c in jmap and jmap[c][0]:
                                    w['reading'] = jmap[c][0]
                                    changed = True
                                    break
                        manual.append((lvl, entry['kanji'], ww, m[:60] or '(thiếu nghĩa)'))
            if changed:
                json.dump(data, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('pass2 fixed:', fixed)
    # merge manual CSV (dedupe với pass 1)
    rows = manual_rows()
    for r in manual:
        rows.add((r[0], r[1], r[2]))
    csv_path = os.path.join(ROOT, 'kanji-data', 'can-tra-tay-moi.csv')
    with open(csv_path, 'w', encoding='utf-8-sig', newline='') as fh:
        fh.write('Cấp độ,Kanji,Từ vựng,Vấn đề\n')
        for r in sorted(rows):
            fh.write(','.join('"' + str(x).replace('"','""') + '"' for x in r) + '\n')
    print('manual rows:', len(rows))

if __name__ == '__main__':
    main()
