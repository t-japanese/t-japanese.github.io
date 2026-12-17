#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
fix-n5.py — Sửa lỗi data N5 (vocab + grammar) trước khi tạo N4-N2-N1.

Vocab (bai-*.json + n5-vocab-minna.json):
- 白苯 → 日本, 何歲 → 何歳, バーステイ → バス停, きんこう → ぎんこう
- ドル back 'toà nhà' → 'đô la (tiền)' (front đúng, nghĩa sai)
- けんしゅうせじ back 'trainee' → 'học viên thực tập'
- 一歳 reading '一さい' → 'いっさい'
- (お手洗い) front → お手洗い, reading → おてあらい

Grammar (bai-*.json):
- bai-01 #4: note sai 'わたしはも' → 'わたしも'
- bai-11 #15: 2 example 'SAI:' ja sai chính tả → sửa
- bai-01 #1: điền vi cho example
"""
import json, glob, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

VOCAB_DIR = r'C:\TUANVU\PERSONAL\Projects\Web\DATA\n5-vocabularies'
GRAM_DIR = r'C:\TUANVU\PERSONAL\Projects\Web\DATA\n5-grammar'

VOCAB_FIX = {
 '白苯': {'front':'日本'},
 '何歲': {'front':'何歳'},
 'バーステイ': {'front':'バスてい'},
 'きんこう': {'front':'ぎんこう'},
}
BACK_FIX = {
 ('ドル', 'toà nhà'): ('ドル', 'đô la (tiền Mỹ)'),
 ('けんしゅうせじ', 'trainee'): ('けんしゅうせい', 'học viên thực tập, viên tập sự'),
 ('一歳',): {'reading':'いっさい'},
}
EXACT = [
 # (front_old, front_new, reading_new, back_new) — None = giữ nguyên
 ('白苯', '日本', 'にほん / にっぽん', None),
 ('何歲', '何歳', 'なんさい', None),
 ('バーステイ', 'バスてい', '', None),
 ('きんこう', 'ぎんこう', '', None),
 ('けんしゅうせじ', 'けんしゅうせい', '', 'học viên thực tập, viên tập sự'),
]

def fix_vocab():
    n=0
    # per-lesson files
    for f in glob.glob(VOCAB_DIR + r'\bai-*.json'):
        data=json.load(open(f,encoding='utf-8'))
        ch=False
        for e in data:
            fr=e.get('front','')
            for fo, fn, rn, bn in EXACT:
                if fr==fo:
                    e['front']=fn
                    if rn and not e.get('reading'): e['reading']=rn
                    if bn: e['back']=bn
                    ch=True; n+=1
            if fr=='ドル' and e.get('back','').strip()=='toà nhà':
                e['back']='đô la (tiền)'; ch=True; n+=1
            if fr=='一歳' and e.get('reading')=='一さい':
                e['reading']='いっさい'; ch=True; n+=1
            if fr=='(お手洗い)':
                e['front']='お手洗い'; e['reading']='おてあらい'; ch=True; n+=1
        if ch: json.dump(data, open(f,'w',encoding='utf-8'), ensure_ascii=False, indent=2)
    # minna merged file
    f = VOCAB_DIR + r'\n5-vocab-minna.json'
    data=json.load(open(f,encoding='utf-8'))
    ch=False
    for lesson in data:
        for e in lesson['flashcards']:
            fr=e.get('front','')
            for fo, fn, rn, bn in EXACT:
                if fr==fo:
                    e['front']=fn
                    if rn and not e.get('reading'): e['reading']=rn
                    if bn: e['back']=bn
                    ch=True; n+=1
            if fr=='ドル' and e.get('back','').strip()=='toà nhà':
                e['back']='đô la (tiền)'; ch=True; n+=1
            if fr=='一歳' and e.get('reading')=='一さい':
                e['reading']='いっさい'; ch=True; n+=1
            if fr=='(お手洗い)':
                e['front']='お手洗い'; e['reading']='おてあらい'; ch=True; n+=1
    if ch: json.dump(data, open(f,'w',encoding='utf-8'), ensure_ascii=False, indent=2)
    print('vocab fixes:', n)

def fix_grammar():
    n=0
    for f in glob.glob(GRAM_DIR + r'\bai-*.json'):
        data=json.load(open(f,encoding='utf-8'))
        ch=False
        for e in data:
            # bai-01 #4 sai note
            if e.get('lessonNumber')==1 and e.get('order')==4:
                e['notes']=['わたしはエンジニアです。','わたしもエンジニアです。']
                e['examples']=[{'ja':'わたしもエンジニアです。','vi':'Tôi cũng là kỹ sư.'}]
                ch=True; n+=1
            # bai-01 #1 điền vi example
            if e.get('lessonNumber')==1 and e.get('order')==1:
                for ex in e.get('examples',[]):
                    if ex.get('ja')=='わたしはけんしゅうせいです。' and not ex.get('vi'):
                        ex['vi']='Tôi là học viên thực tập.'; ch=True; n+=1
            # bai-11 #15 example SAI
            if e.get('lessonNumber')==11 and e.get('order')==15:
                for ex in e.get('examples',[]):
                    ja=ex.get('ja','')
                    if ja=='にくを だけ たべます。':
                        ex['ja']='にくだけ たべます。'; ex['vi']='(Tôi) chỉ ăn thịt.'; ch=True; n+=1
                    elif ja=='部屋に だけ います。':
                        ex['ja']='部屋に ひとりだけ います。'; ex['vi']='Chỉ có một mình trong phòng.'; ch=True; n+=1
                    elif ja=='一人（ひとり）だけ います。 (Chỉ có đúng 1 người)':
                        ex['ja']='一人（ひとり）だけ います。'; ex['vi']='Chỉ có đúng 1 người.'; ch=True; n+=1
                # NHÓM 1 note thiếu ja
                if e.get('notes') and e['notes'][0]=='NHÓM 1':
                    pass  # giữ, vô hại
        if ch: json.dump(data, open(f,'w',encoding='utf-8'), ensure_ascii=False, indent=2)
    print('grammar fixes:', n)

fix_vocab()
fix_grammar()
