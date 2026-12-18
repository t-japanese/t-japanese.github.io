
## Cập nhật 2026-12-18: Import flashcards ghi thẳng lên Server

Trước đây: "Nhập JSON" của tab Flashcards chỉ đổ thẻ vào form bên phải → phải điền tên bài + bấm "Tạo flashcards" từng bài một.

Giờ (app.js `importLessonFlashcards`): nhập xong ghi thẳng Firestore như Kanji/Ngữ pháp, chọn được NHIỀU tệp một lần:

1. **Mảng thẻ thuần** `[{"front","reading","back"}]` (file bai-XX.json): hiện prompt hỏi tên bài (gợi ý từ tên file) → tạo bài ngay, mặc định level N4 (sửa lại trong form nếu cần).
2. **Bài học đầy đủ** `[{"title","level","flashcards":[...]}]` (file `nX-vocab-minna.json`): import TẤT CẢ bài trong tệp một lần — không hỏi gì, title/level/order lấy từ dữ liệu.

Sau import tự load lại danh sách + bump content version (học viên thấy data mới qua cache).
