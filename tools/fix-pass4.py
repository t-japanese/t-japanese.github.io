#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
fix-pass4.py — Pass 4: quét toàn bộ N4/N3/N2 tìm meaning vẫn còn tiếng Anh chủ đạo
(pha cả ký tự Nhật, do fallback JMdict pass 1), rồi tra lại mazii trực tiếp.
Còn lại → CSV rà tay.
"""
import json, re, glob, os, sys, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, '.tmp-sources')
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

vmap = json.load(open(os.path.join(SRC, 'mazii-vi-lookup.json'), encoding='utf-8'))
jmap = json.load(open(os.path.join(SRC, 'jmdict-lookup.json'), encoding='utf-8'))
hanviet = json.load(open(os.path.join(SRC, 'kanjidic2-hanviet.json'), encoding='utf-8'))

def best_sense(g):
    ms = re.findall(r'\d+\.\s*(.*?)(?=\s*\d+\.|$)', g)
    ms = [m.strip(' .') for m in ms if m.strip(' .')]
    return ms[0] if ms else None

def clean_gloss(g):
    """Bỏ header Hán Việt UPPERCASE + số thứ tự, trả các sense nối bởi ';'."""
    g = g.strip()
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
    return '; '.join(out) if out else g

def en_dominant(m):
    """True nếu nghĩa chủ yếu là tiếng Anh (>=5 từ latin, không dấu tiếng Việt)."""
    m = m.strip()
    if not m: return True
    if re.search(r'[ăâđêôơưáàảãạắằẳẵặấầẩẫậéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]', m, re.I):
        return False
    latin = re.findall(r"[A-Za-z']{2,}", m)
    return len(latin) >= 5

def main():
    fixed = 0; manual = []
    for lvl in ['N4', 'N3', 'N2']:
        for f in sorted(glob.glob(os.path.join(ROOT, 'kanji-data', lvl, 'bai-*.json'))):
            data = json.load(open(f, encoding='utf-8'))
            ch = False
            for k in data:
                for w in k.get('words', []):
                    ww = (w.get('word') or '').strip()
                    m = (w.get('meaning') or '').strip()
                    if not ww or not en_dominant(m):
                        continue
                    # tra mazii trực tiếp theo các biến thể
                    hit = None
                    cands = [ww]
                    if ww.startswith('お') or ww.startswith('ご'): cands.append(ww[1:])
                    cands.append(ww.replace('＝', '').split('≠')[0])
                    for c in cands:
                        c = c.strip()
                        if c in vmap and vmap[c][1]:
                            hit = clean_gloss(vmap[c][1]); break
                    if hit:
                        w['meaning'] = hit
                        fixed += 1; ch = True
                    else:
                        manual.append((lvl, k['kanji'], ww, m[:50]))
            if ch:
                json.dump(data, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('pass4 mazii-fixed:', fixed, '| còn lại:', len(manual))
    for x in manual: print('  ', x)
    return manual

if __name__ == '__main__':
    manual = main()
    # cập nhật CSV
    rows = set()
    p = os.path.join(ROOT, 'kanji-data', 'can-tra-tay-moi.csv')
    if os.path.exists(p):
        import csv as _csv
        for r in _csv.reader(open(p, encoding='utf-8-sig')):
            if r[0] != 'Cấp độ': rows.add((r[0], r[1], r[2]))
    for lvl, kj, ww, note in manual:
        rows.add((lvl, kj, ww, 'nghĩa tiếng Anh — cần dịch tay'))
    with open(p, 'w', encoding='utf-8-sig', newline='') as fh:
        fh.write('Cấp độ,Kanji,Từ vựng,Vấn đề\n')
        for r in sorted(rows):
            fh.write(','.join('"' + str(x).replace('"','""') + '"' for x in r) + '\n')
    print('CSV rows:', len(rows))
