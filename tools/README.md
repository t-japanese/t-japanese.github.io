# Tools — Pipeline dữ liệu kanji t-flashcard

Các script xử lý dữ liệu kanji-data (JSON → sửa lỗi → dịch tiếng Việt → Excel).
Dữ liệu trung gian (lookup tables) nằm ở `.tmp-sources/` — **KHÔNG commit vào git**
(480MB + license EDRDG/mazii). File này ghi lại nguồn tải và cách dựng lại từ đầu.

## 0. Các script

| Script | Chức năng |
|--------|-----------|
| `fix-kanji-json.py` | Pass 1 sửa N2-N4 cũ: tra mazii+jmdict (có deconjugation), fill readings |
| `fix-pass2.py` | Pass 2: biến thể chính tả + ghép nghĩa compound |
| `fix-pass3.py` | Pass 3: ~70 override viết tay + loại nghĩa rác |
| `fix-pass4.py` | Pass 4: sweep nghĩa tiếng Anh còn sót |
| `build-lessons.py` | Tạo bài mới (N2 75-92, N1 93-154): chọn từ từ mazii, rank theo freq + JLPT |
| `translate-kanji-meanings.py` | Dịch nghĩa kanji EN (kanjidic2) → VN, bảng ~900 mapping |
| `final-gloss-map.py` | Bổ sung ~800 mapping EN→VN cho kanji hiếm |
| `curate-meanings.py` | ~160 nghĩa kanji sửa tay |
| `final-audit.py` | Audit: nghĩa EN sót, thiếu reading, lỗi schema |
| `make-xlsx.py` | Xuất Excel per-level (1 sheet "Bai XX" mỗi bài, 8 cột) |

## 1. File tải từ internet (giữ lại zip gốc)

| File | Nguồn | License |
|------|-------|---------|
| `jmdict-eng-all.zip` | https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project (JMdict full release 3.6.2, bản "jmdict-simplified" full) | EDRDG — **credit bắt buộc nếu public** |
| `jmdict-eng-common.zip` | jmdict-simplified 3.6.2 "common only" release | EDRDG |
| `kanjidic2-en.zip` | EDRDG kanjidic2 3.6.2 (bản jmdict-simplified `kanjidic2-en-common.json`) | EDRDG |
| `mazii-yomitan.zip` | Yomitan dictionary export của Mazii JP-VI (tự xuất từ extension / mazii.net) | Dữ liệu cá nhân — chỉ dùng nội bộ, KHÔNG phân phối |
| `openjlpt-kanji-n{1..5}.json` | https://github.com/evanclan/OpenJLPT (danh sách kanji chuẩn JLPT) | CC BY-SA 4.0 |
| `openjlpt-vocab-n{1..5}.json` | https://github.com/evanclan/OpenJLPT (danh sách từ vựng JLPT) | CC BY-SA 4.0 |
| `anchori-part1.json`, `anchori-part2.json` | Anki deck "Anchori Kanji" (xuất từ .apkg) — nguồn tham khảo nghĩa Hán Việt | Cá nhân |

Lệnh bung zip:
```bash
cd .tmp-sources
unzip -o jmdict-eng-all.zip          # -> jmdict-all-3.6.2.json
unzip -o jmdict-eng-common.zip       # -> jmdict-eng-common-3.6.2.json
unzip -o kanjidic2-en.zip            # -> kanjidic2-en-3.6.2.json
# mazii-yomitan.zip GIỮ NGUYÊN — build-lookup đọc trực tiếp term banks
```

## 2. File tự tạo trong `.tmp-sources/` (regenerate được, không cần giữ)

| File | Tạo bởi | Ghi chú |
|------|---------|---------|
| `jmdict-lookup.json` | trích từ `jmdict-all-3.6.2.json` (form → nghĩa VI/EN rút gọn) | 467k entries |
| `mazii-vi-lookup.json` | bung `mazii-yomitan.zip` term banks (word → [reading, gloss]) | 265k entries — **lookup chính**, chứa nghĩa tiếng Việt |
| `kanjidic2-hanviet.json` | trích trường `vietnam` từ `kanjidic2-en-3.6.2.json` | Hán Việt |
| `kanjidic2-readings-meanings.json` | trích kun/on/EN meanings từ kanjidic2 | |
| `bosch-lines.json`, `bosch-words.json` | parse `Bosch TỔNG HỢP KANJI.docx` (nguồn word-list gốc của tác giả) | |
| `AUDIT-2026-12-17.md` | báo cáo audit đợt sửa N2-N4 | |

## 3. Thứ tự chạy pipeline (từ đầu)

```bash
# 1. Sửa data cũ N2-N4 (đã xong 12-2026, không cần chạy lại)
PYTHONIOENCODING=utf-8 python tools/fix-kanji-json.py
PYTHONIOENCODING=utf-8 python tools/fix-pass2.py
PYTHONIOENCODING=utf-8 python tools/fix-pass3.py
PYTHONIOENCODING=utf-8 python tools/fix-pass4.py

# 2. Tạo bài mới N2 (75-92) + N1 (93-154) — đọc openjlpt + mazii + kanjidic2
#    (build-lessons.py trỏ SRC kanji-data ở C:\TUANVU\PERSONAL\Projects\Web\DATA\kanji-data)
PYTHONIOENCODING=utf-8 python tools/build-lessons.py

# 3. Dịch nghĩa kanji EN->VN
PYTHONIOENCODING=utf-8 python tools/translate-kanji-meanings.py
PYTHONIOENCODING=utf-8 python tools/final-gloss-map.py
PYTHONIOENCODING=utf-8 python tools/curate-meanings.py

# 4. Audit cuối (en_dom=0, no_meaning=0, schema=0)
PYTHONIOENCODING=utf-8 python tools/final-audit.py

# 5. Xuất Excel (đọc JSON ở C:\TUANVU\PERSONAL\Projects\Web\DATA\kanji-data)
PYTHONIOENCODING=utf-8 python tools/make-xlsx.py
```

## 4. Vị trí data chính thức

JSON kanji-data đã chuyển sang: `C:\TUANVU\PERSONAL\Projects\Web\DATA\kanji-data`
(repo t-flashcard không giữ data, chỉ giữ code tools này).

## 5. Convention dữ liệu

- Schema entry: `{lessonNumber, order, kanji, hanViet, meaning, kunReading, onReading, words:[{word, reading, meaning}], published, level}`
- `kanjiDocId` toàn cục = `bai-${lesson 2 chữ số}-${order 2 chữ số}` — số bài không được trùng giữa các level
- Số bài hiện tại: N5 = 7..25, N4 = 26..50, N3 = 51..68, N2 = 69..92, N1 = 93..154
- Kanji kokuji/thuần Nhật (枠, 峠, 凪, 匂, 何, 貝, 畑...) có `onReading` rỗng là ĐÚNG
- `meaning` = các sense nối `'; '`, không có header Hán Việt ở đầu
- Windows: chạy Python với `PYTHONIOENCODING=utf-8 python -I -X utf8` để tránh lỗi cp1252

## 6. Số liệu cuối (12-2026)

| Level | Bài | Kanji | Từ vựng |
|-------|-----|-------|---------|
| N5 | 19 | 150 | 446 |
| N4 | 25 | 192 | 931 |
| N3 | 18 | 494 | 2,485 |
| N2 | 24 | 460 | 1,738 |
| N1 | 62 | 1,230 | 3,510 |

app.js đã hỗ trợ N1 ở 3 chỗ: `levelOrder` (~dòng 94), select cấp độ admin (~931), maxLevel học viên (~1351).
