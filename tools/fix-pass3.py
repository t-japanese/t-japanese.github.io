#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
fix-pass3.py — Pass 3: dọn nghĩa composed kém chất lượng từ pass 2 + điền reading còn thiếu.

- Reject composed meanings chứa kana rác / grammar notes → trả về trạng thái
  "cần tra tay" (meaning rỗng) và ghi CSV.
- Fix cứng một bộ từ đặc biệt (đúng nghĩa, viết tay).
- Điền reading còn thiếu từ mazii/jmdict sau khi đã clean word.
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

# ==== Override viết tay: các entry đặc biệt mà từ điển xử không đúng ====
# key: (word). value: (meaning, reading) — reading None = giữ nguyên
OVERRIDES = {
    '問い詰める': ('thẩm vấn; hỏi dây vày', 'といじためる'),
    '貴い犠牲': ('hy sinh quý giá', 'とうといぎせい'),
    '貴い時間': ('thời gian quý giá', 'とうといじかん'),
    '貴い出会い': ('cuộc gặp gỡ quý giá', 'とうといであい'),
    '乳しぼり': ('vắt sữa', 'ちちしぼり'),
    'みそ汁': ('canh miso', 'みそしる'),
    'ハロン湾': ('vịnh Hạ Long', 'ハロンわん'),
    'お仕事': ('công việc (kính ngữ)', 'おしごと'),
    'お名前': ('tên (kính ngữ)', 'おなまえ'),
    '悩み相談': ('tâm sự rắc rối', 'なやみそうだん'),
    '視る': ('nhìn; xem', 'みる'),
    '連続ドラム': ('trống liên thanh (lỗi từ: 連続ドラマ = phim truyền hình nhiều tập)', 'れんぞくドラム'),
    '欲しい': ('muốn (đồ vật)', 'ほしい'),
    '腹が立つ': ('tức giận', 'はらがたつ'),
    '同じ組': ('cùng lớp/cùng tổ', 'おなじくみ'),
    '召し上がる': ('ăn; uống (kính ngữ)', 'めしあがる'),
    '綿入り': ('có nhồi bông; áo bông', 'わたいり'),
    '永住ビザ': ('visa định cư', 'えいじゅうビザ'),
    '読者各位へ': ('gửi tới quý độc giả', 'どくしゃかくいへ'),
    '夜神ライト': ('Light Yagami (nhân vật Death Note)', 'やがみライト'),
    '年齢別にアンケート': ('khảo sát theo độ tuổi', 'ねんれいべつにアンケート'),
    'バリ島': ('đảo Bali', 'バリとう'),
    '折り畳み傘': ('ô gấp', 'おりたたみかさ'),
    'どちら様でしょうか': ('quý vị là ai? (lịch sự)', 'どちらさまでしょうか'),
    '自分で': ('tự mình làm', 'じぶんで'),
    '電話が鳴る': ('điện thoại reo', 'でんわがなる'),
    'お待ちください': ('vui lòng chờ', 'おまちください'),
    '短い間ですが': ('trong khoảng thời gian ngắn', 'みじかいあいだですが'),
    '持っていきます': ('mang đi', 'もっていきます'),
    '持って行きます': ('mang đi', 'もっていきます'),
    '複数回答': ('câu trả lời đa lựa chọn', 'ふくすうかいとう'),
    '政府打倒': ('lật đổ chính phủ', 'せいふだとう'),
    '死亡者数': ('số người tử vong', 'しぼうしゃすう'),
    '一憶円': ('100 triệu yên (lỗi từ: 一億円 = 100 triệu yên / 1億円)', 'いちおくえん'),
    '最優秀賞': ('giải thưởng xuất sắc nhất', 'さいゆうしゅうしょう'),
    '排外主義': ('chủ nghĩa bài ngoại', 'はいがいしゅぎ'),
    '単極': ('một cực (lỗi từ: 単極電池)', 'たんきょく'),
    '残毒': ('độc chất tồn dư', 'ざんどく'),
    '非常式': ('lỗi từ: 非常時 = thời khẩn cấp', 'ひじょうしき'),
    '参与社': ('lỗi từ: 参拝 = viếng đền', 'さんにょしゃ'),
    '進撃の巨人': ('Attack on Titan (manga/anime)', 'しんげきのきょじん'),
    '御馳走様でした': ('cảm ơn bữa ăn', 'ごちそうさまでした'),
    'お世話になります': ('rất mong được giúp đỡ (lịch sự)', 'おせわになります'),
    'お疲れ様です': ('xin chúc mừng (làm việc)', 'おつかれさまです'),
    '頑張ってください': ('hãy cố gắng nhé', 'がんばってください'),
    '風紀秩序': ('trật tự kỷ luật (thuần phong mỹ tục)', 'ふうきちつじょ'),
    '大学生協': ('hợp tác xã sinh viên', 'だいがくせいきょう'),
    '化粧水': ('nước hoa hồng', 'けしょうすい'),
    '洗顔料': ('sữa rửa mặt', 'せんがんりょう'),
    '美容院': ('tiệm làm tóc', 'びよういん'),
    '美容師': ('thợ làm tóc', 'びようし'),
    '会社員': ('nhân viên công ty', 'かいしゃいん'),
    '定時制高校': ('trung học ban đêm', 'ていじせいこうこう'),
    '全日制': ('hệ học ban ngày', 'ぜんにちせい'),
    '夏休み': ('nghỉ hè', 'なつやすみ'),
    '冬休み': ('nghỉ đông', 'ふゆやすみ'),
    '春休み': ('nghỉ xuân', 'はるやすみ'),
    'ゴミ捨て場': ('bãi rác', 'ごみすてば'),
    'サラダ油': ('dầu salad', 'サラダあぶら'),
    'スキー場': ('trượt tuyết; khu trượt tuyết', 'スキーじょう'),
    '急行': ('tàu tốc hành', 'きゅうこう'),
    '特急': ('tàu siêu tốc', 'とっきゅう'),
    '回覧板': ('giấy thông báo tuần hoàn', 'かいらんばん'),
    '定員オーバー': ('quá số lượng quy định', 'ていいんオーバー'),
    '常連': ('khách quen', 'じょうれん'),
    '特典': ('ưu đãi đặc biệt', 'とくてん'),
    '値引き': ('giảm giá', 'ねびき'),
    '満員電車': ('tàu điện chật kín người', 'まんいんでんしゃ'),
    '乗り換え': ('chuyển tàu', 'のりかえ'),
    '日当たり': ('hướng nắng; sự chiếu nắng', 'ひあたり'),
    '日当たりが良い': ('nắng tốt', 'ひあたりがよい'),
    '風通し': ('thông gió', 'かぜとおし'),
    '風通しが良い': ('thông gió tốt', 'かぜとおしがよい'),
    '腰が強い': ('kiên định', 'こしがつよい'),
    '鼻が高い': ('tự hào', 'はながたかい'),
    '猫の手も借りたい': ('rất bận, cần người giúp', 'ねこのてもかりたい'),
    '油を売る': ('lãng phí thời gian', 'あぶらをうる'),
    '口が重い': ('ít nói', 'くちがおもい'),
    '首を長くして待つ': ('mong chờ sốt sắng', 'くびをながくしてまつ'),
    '顔が広い': ('quen rộng', 'かおがひろい'),
    '気に入る': ('ưa thích', 'きにいる'),
    '気がする': ('cảm thấy', 'きがする'),
    '間に合う': ('kịp', 'まにあう'),
    '都合が悪い': ('bất tiện; không thuận', 'つごうがわるい'),
    '都合がいい': ('thuận tiện', 'つごうがいい'),
    '元気を出す': ('vui lên; cố lên', 'げんきをだす'),
    '気をつける': ('chú ý; cẩn thận', 'きをつける'),
    '夢が叶う': ('ước mơ thành hiện thực', 'ゆめがかなう'),
    '夢がついに叶った': ('ước mơ cuối cùng cũng thành hiện thực', 'ゆめがついにかなった'),
    '抵抗がある': ('có sự kháng cự; ngại', 'ていこうがある'),
    '働きすぎ': ('làm việc quá sức', 'はたらきすぎ'),
    'お待ちどうさま': ('khoan đã (lịch sự)', 'おまちどうさま'),
    'ご苦労様': ('vất vả rồi (cho cấp dưới)', 'ごくろうさま'),
    '行ってきます': ('con đi/về đây', 'いってきます'),
    '行ってらっしゃい': ('đi cẩn thận nhé', 'いってらっしゃい'),
    'ただいま': ('con về rồi', 'ただいま'),
    'お帰りなさい': ('chào mừng về', 'おかえりなさい'),
    'いただきます': ('con ăn đây (cảm ơn bữa ăn)', 'いただきます'),
}

# Composed meanings cần REJECT (chứa kana rác/grammar) → ghi CSV
def composed_bad(m):
    if ' — ' not in m:
        return False
    hv, vi = m.split(' — ', 1)
    if re.search(r'[ぁ-んァ-ヶ]', hv):
        return True
    if re.search(r'\boh!|indicates|suffix|particle|expression', vi, re.I):
        return True
    if re.search(r'[ぁ-んァ-ヶ]{2,}', vi.split(';')[0] if vi else ''):
        # nghĩa vi đầu tiên chứa kana dài → khả năng ghép sai
        return True
    return False

def candidates(ww):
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
        for suf, rep in [('ます','る'),('します','する'),('ました','る'),('ません','る'),('ません','ない'),
                         ('ります','る'),('けます','く'),('ぎます','ぐ'),('みます','む'),('びます','ぶ'),
                         ('ちます','つ'),('えます','る'),('ります','う')]:
            if p.endswith(suf):
                stem = p[:-len(suf)]
                add(stem + rep); add(stem)
        if p.endswith('て'): add(p[:-1]+'る')
        if p.endswith('た'): add(p[:-1]+'る')
        if p.startswith('お') and len(p)>3: add(p[1:])
        if p.startswith('ご') and len(p)>3: add(p[1:])
    return out

def main():
    rejected = []
    reading_fixed = 0
    for lvl in ['N4', 'N3', 'N2']:
        for f in sorted(glob.glob(os.path.join(ROOT, 'kanji-data', lvl, 'bai-*.json'))):
            data = json.load(open(f, encoding='utf-8'))
            changed = False
            for entry in data:
                # kanji-level reading fill (kun thiếu mà kanjidic2 có)
                kj = entry['kanji']
                if not entry.get('kunReading','').strip() and kj in kun_by and kun_by[kj]:
                    entry['kunReading'] = '、'.join(kun_by[kj])
                    changed = True
                for w in entry.get('words', []):
                    ww = (w.get('word') or '').strip()
                    if not ww: continue
                    m = (w.get('meaning') or '').strip()
                    # 1. Override viết tay
                    if ww in OVERRIDES:
                        om, orr = OVERRIDES[ww]
                        if m != om:
                            w['meaning'] = om
                            changed = True
                        if orr and not w.get('reading','').strip():
                            w['reading'] = orr
                            reading_fixed += 1
                            changed = True
                        continue
                    # 2. Reject composed rác
                    if composed_bad(m):
                        rejected.append((lvl, kj, ww, m[:60]))
                        w['meaning'] = ''
                        changed = True
                    # 3. Điền reading còn thiếu
                    if not w.get('reading','').strip():
                        got = None
                        for c in candidates(ww):
                            hit = vmap.get(c)
                            if hit and hit[0]:
                                got = hit[0]; break
                        if not got:
                            for c in candidates(ww):
                                hit = jmap.get(c)
                                if hit and hit[0]:
                                    got = hit[0]; break
                        if not got and re.search(r'[一-龯]', ww):
                            # đọc on của từng kanji (fallback cuối)
                            ons = [on_by.get(ch) for ch in ww if ch in on_by]
                            if ons and len(ons) == len([ch for ch in ww if re.match(r'[一-龯]', ch)]):
                                got = ''.join(o[0] for o in ons if o)
                        if got:
                            w['reading'] = got
                            reading_fixed += 1
                            changed = True
            if changed:
                json.dump(data, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('readings fixed in pass3:', reading_fixed)
    print('composed rejected:', len(rejected))
    for r in rejected[:40]: print('  ', r)
    return rejected

if __name__ == '__main__':
    rejected = main()
    # Merge vào CSV manual
    rows = set()
    p = os.path.join(ROOT, 'kanji-data', 'can-tra-tay-moi.csv')
    if os.path.exists(p):
        import csv as _csv
        for r in _csv.reader(open(p, encoding='utf-8-sig')):
            if r[0] != 'Cấp độ':
                rows.add((r[0], r[1], r[2]))
    for lvl, kj, ww, note in rejected:
        rows.add((lvl, kj, ww, 'nghĩa cần tra (ghép từ điển không chắc)'))
    with open(p, 'w', encoding='utf-8-sig', newline='') as fh:
        fh.write('Cấp độ,Kanji,Từ vựng,Vấn đề\n')
        for r in sorted(rows):
            fh.write(','.join('"' + str(x).replace('"','""') + '"' for x in r) + '\n')
    print('manual CSV rows:', len(rows))
