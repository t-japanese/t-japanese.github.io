#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
make-xlsx.py — Tạo file Excel cho N2 (bai 69-92, đè file cũ chỉ có 69-74) và N1 (bai 93-154).
Format giống {lvl}_Kanji.xlsx cũ: 1 sheet "Bai XX" mỗi bài, 8 cột, header bold, freeze A2.
"""
import json, glob, re, os, sys, io
import openpyxl
from openpyxl.styles import Font

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
OUT_DIR = r'C:\TUANVU\PERSONAL\Projects\Web\DATA\kanji-data'
SRC_DIR = r'C:\TUANVU\PERSONAL\Projects\Web\DATA\kanji-data'

HEADER = ('Kanji', 'Hán Việt', 'Nghĩa', 'Âm Kun', 'Âm On', 'Từ vựng', 'Cách đọc', 'Nghĩa từ')
WIDTHS = {'A': 10.0, 'B': 12.0, 'C': 34.0, 'D': 30.0, 'E': 22.0, 'F': 26.0, 'G': 20.0, 'H': 40.0}

def build(level, out_name):
    wb = openpyxl.Workbook()
    default = wb.active
    files = sorted(glob.glob(os.path.join(SRC_DIR, level, 'bai-*.json')),
                   key=lambda f: int(re.search(r'bai-(\d+)', f).group(1)))
    for f in files:
        num = int(re.search(r'bai-(\d+)', f).group(1))
        ws = wb.create_sheet(f'Bai {num}')
        bold = Font(bold=True)
        for col, h in enumerate(HEADER, 1):
            c = ws.cell(row=1, column=col, value=h)
            c.font = bold
        for col, w in WIDTHS.items():
            ws.column_dimensions[col].width = w
        ws.freeze_panes = 'A2'
        r = 2
        for k in json.load(open(f, encoding='utf-8')):
            base = (k['kanji'], k['hanViet'].lower(), k['meaning'], k['kunReading'], k['onReading'])
            words = k.get('words') or [{'word':'','reading':'','meaning':''}]
            for w in words:
                ws.cell(row=r, column=1, value=base[0])
                ws.cell(row=r, column=2, value=base[1])
                ws.cell(row=r, column=3, value=base[2])
                ws.cell(row=r, column=4, value=base[3])
                ws.cell(row=r, column=5, value=base[4])
                ws.cell(row=r, column=6, value=w.get('word',''))
                ws.cell(row=r, column=7, value=w.get('reading',''))
                ws.cell(row=r, column=8, value=w.get('meaning',''))
                r += 1
    wb.remove(default)
    wb.active = 0
    out = os.path.join(OUT_DIR, out_name)
    wb.save(out)
    print(f'{out_name}: {len(wb.sheetnames)} sheets')

build('N2', 'N2_Kanji.xlsx')
build('N1', 'N1_Kanji.xlsx')
