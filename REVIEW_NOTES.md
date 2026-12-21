
## Cập nhật 2026-12-18: Import flashcards ghi thẳng lên Server

Trước đây: "Nhập JSON" của tab Flashcards chỉ đổ thẻ vào form bên phải → phải điền tên bài + bấm "Tạo flashcards" từng bài một.

Giờ (app.js `importLessonFlashcards`): nhập xong ghi thẳng Firestore như Kanji/Ngữ pháp, chọn được NHIỀU tệp một lần:

1. **Mảng thẻ thuần** `[{"front","reading","back"}]` (file bai-XX.json): hiện prompt hỏi tên bài (gợi ý từ tên file) → tạo bài ngay, mặc định level N4 (sửa lại trong form nếu cần).
2. **Bài học đầy đủ** `[{"title","level","flashcards":[...]}]` (file `nX-vocab-minna.json`): import TẤT CẢ bài trong tệp một lần — không hỏi gì, title/level/order lấy từ dữ liệu.

Sau import tự load lại danh sách + bump content version (học viên thấy data mới qua cache).

## Cập nhật 2026-12-21: N4 grammar + vocab theo đúng giáo trình Minna Sơ cấp 2 (vnjpclub)

User feedback: N4 cũ không theo đúng Minna II mà user học → dựng lại cả 2:

- **Ngữ pháp N4 (tools/grammar-data-n4.py, viết lại)**: 78 điểm / 25 bài (26-50) theo đúng bảng 文型 từng bài của giáo trình (lấy từ trang grammar-elementary-2-n4 của vnjpclub). Ví dụ: bài 26 ～んです/～ていただけませんか/～たらいいですか; bài 27 可能形/見えます/聞こえます/～しか～ません; ... bài 49-50 尊敬語/謙譲語.
- **Từ vựng N4 (tools/vocab-data-n4.py, mới)**: crawl thật từ trang tu-vung từng bài của vnjpclub (render JS → fetch qua proxy r.jina.ai rồi parse markdown). 1098 thẻ / 25 bài, gồm cả phần 会話 + 読み物 của từng bài, word/reading/meaning + ghi chú [trong ngoặc] giữ nguyên như trang hiển thị.
- File ghi ra: DATA/N4/n4-vocabularies/bai-26..50.json (mảng thẻ) + n4-vocab-minna.json (merged, import được ngay bằng "Nhập JSON" của tab Flashcards).
- Ngữ pháp import qua tab Ngữ pháp như cũ.
