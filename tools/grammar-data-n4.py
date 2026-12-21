# -*- coding: utf-8 -*-
"""Rebuild N4 grammar (bai 26-50) following the Minna no Nihongo So cap 2
bunkei list as taught on vnjpclub (Minna Elementary II curriculum)."""
import json, os, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
BASE = r"C:\\TUANVU\\PERSONAL\\Projects\\Web\\DATA\\N4\\n4-grammar"

# (title, pattern, meaning, usage, examples[(ja,vi)], notes[])
G = {}

G[26] = [
 ("～んです", "Vて形 / Aいくて / Aな / Nな + んです", "Giải thích lý do, hoàn cảnh (khi trả lời, xin lỗi, nhờ vả...)",
  "Nêu lý do hoặc hỏi lý do một cách tự nhiên. Hỏi: 「どうして～んですか」.",
  [("すみません、顔色が悪いですね。","Xin lỗi, anh nhìn mặt mũi xanh xao quá."),
   ("きのう 徹夜したんです。","Hôm qua tôi thức trắng đêm."),
   ("どうして来なかったんですか。","Tại sao anh không đến?"),
   ("かぜを ひいたんです。","Vì tôi bị cảm.")],
  ["Cách nói lịch sự của のです","Trong hội thoại んです dùng ở cuối câu để nhấn mạnh lý do"]),
 ("～ていただけませんか", "Vて形 + いただけませんか", "Nhờ ai đó làm giúp một cách lịch sự",
  "Cách nhờ lịch sự nhất. Trả lời đồng ý: はい、いいですよ.",
  [("もう少し ゆっくり 話していただけませんか。","Anh có thể nói chậm hơn một chút được không?"),
   ("この 漢字の 読み方を 教えていただけませんか。","Anh/chị chỉ cách đọc chữ kanji này giúp được không?")],
  ["＝～てもらえませんか nhưng lịch sự hơn","Khi nhờ người trên còn có: ～ていただけませんでしょうか"]),
 ("～たらいいですか", "Vた形 + らいいですか → Vた形 + いいですか", "Hỏi nên làm gì / làm thế nào cho tốt",
  "Hỏi cách xử lý một tình huống. Trả lời: ～たらいいですよ.",
  [("切符が 買えません。どうしたら いいですか。","Tôi không mua được vé. Phải làm sao đây?"),
   ("この 書類は どこに 出したら いいですか。","Tôi phải nộp giấy tờ này ở đâu?")],
  ["Cũng dùng để khuyên: ～たらいいですよ (Anh cứ ~ là được)"]),
 ("～んでしょう", "ん + でしょう", "Suy đoán có lý do / hỏi khẳng định",
  "んです＋でしょう: suy đoán dựa trên hoàn cảnh. Trả lời: はい、そうです。／ええ、～んです。",
  [("かぜを ひいたんですか。／はい、そうです。","Anh bị cảm à? / Vâng, đúng vậy."),
   ("きょうは 忙しいんでしょう。","Hôm nay chắc anh bận nhỉ.")],
  ["ですか → んでしょう khi đoán lý do của người khác"]),
]

G[27] = [
 ("可能形 (Thể khả năng)", "Nhóm I: い段→え段＋ます / Nhóm II: る→られる / する→できる / 来る→こられる", "Diễn tả khả năng làm được việc gì",
  "可能形 là động từ nhóm II nên chia như nhóm II (ます/ません/ました...).",
  [("私は 日本語が 話せます。","Tôi nói được tiếng Nhật."),
   ("ここで 写真を 撮れませんよ。","Ở đây không chụp ảnh được đâu."),
   ("漢字が 読めるように なりました。","Tôi đã đọc được chữ kanji rồi.")],
  ["Đối tượng dùng が (không dùng を): 日本語が話せます","できる tự nó là khả năng: 料理ができます"]),
 ("見えます／聞こえます", "N が 見えます／聞こえます", "Nhìn thấy / nghe thấy một cách tự nhiên",
  "Khác 見ます/聞きます (chủ động nhìn/nghe). Đây là cảm nhận tự nhiên.",
  [("ここから 富士山が 見えます。","Từ đây nhìn thấy núi Phú Sĩ."),
   ("音楽が 聞こえます。","Nghe thấy nhạc."),
   ("静かで 何も 聞こえません。","Im lặng quá, không nghe thấy gì cả.")],
  ["Chủ động: 電話番号を調べます — Tự nhiên: 電話番号が見えます"]),
 ("～しか～ません", "N + しか + Vません／Aない／Nじゃありません", "Chỉ..., ngoài ra không...",
  "Phần sau luôn phủ định. Nhấn mạnh sự ít ỏi, thiếu thốn.",
  [("私は 野菜しか 食べません。","Tôi chỉ ăn rau thôi."),
   ("休みは あと 2日しか ありません。","Kỳ nghỉ còn đúng 2 ngày nữa thôi."),
   ("日本語しか 話せません。","Chỉ nói được tiếng Nhật thôi.")],
  ["Cùng nghĩa だけ + khẳng định nhưng cảm xúc mạnh hơn"]),
]

G[28] = [
 ("～ながら", "Vます (bỏ ます) + ながら、V2", "Vừa... vừa... (hai hành động cùng lúc)",
  "Hành động chính đặt sau ながら. Chủ thể hai hành động là một người.",
  [("音楽を 聞きながら 勉強します。","Tôi vừa nghe nhạc vừa học."),
   ("テレビを 見ながら ご飯を 食べます。","Tôi vừa xem tivi vừa ăn cơm.")],
  ["Khác ～たり～たり (liệt kê) và ～て (nối trước sau)"]),
 ("～ています (Trạng thái: 自動詞)", "自動詞（て形）+ います", "Diễn tả trạng thái sau hành động (đóng/mở, bật/tắt...)",
  "Với 自動詞 (閉まります・つきます...), ～ています diễn tả trạng thái kết quả.",
  [("窓が 閉まっています。","Cửa sổ đang đóng."),
   ("電気が ついて います。","Đèn đang sáng.")],
  ["So: 電気がついています (trạng thái) ≠ 電気をつけています (đang bật)"]),
 ("～し、～し", "Sーthể + し、Sーthể + し", "Liệt kê nhiều lý do / đặc điểm",
  "Kết thúc câu cũng dùng し: ～から、～し。",
  [("この アパートは 広いし、安いし、気に入っています。","Căn hộ này rộng, rẻ, tôi rất thích."),
   ("きょうは 日曜日だし、天気も いいし、人が 多いですね。","Hôm nay Chủ nhật, thời tiết đẹp nên đông người.")],
  ["Các vế có thể thêm も: 天気もいいし"]),
]

G[29] = [
 ("自動詞と他動詞", "自動詞（が）／他動詞（を）", "Động từ tự động (không cần đối tượng) và tha động từ (có đối tượng)",
  "Cặp 自動詞/他動詞: 開きます-開けます, 閉まります-閉めます, つきます-つけます, 消えます-消します...",
  [("ドアが 開きました。／ドアを 開けました。","Cửa mở. / Tôi mở cửa."),
   ("電気が 消えて います。／電気を 消します。","Đèn tắt (trạng thái). / Tôi tắt đèn.")],
  ["Học thuộc cặp 自動詞-他動詞 của bài"]),
 ("～てしまいました", "Vて形 + しまいました", "Hoàn tất / không may (sự việc đã xảy ra)",
  "Diễn tả hành động đã xong hẳn, hoặc điều không may đã xảy ra.",
  [("宿題を 忘れて しまいました。","Tôi đã quên bài tập mất rồi."),
   ("きのう かばんを 盗まれて しまいました。","Hôm qua tôi bị đánh cắp cặp.")],
  ["Nói thân mật: ～ちゃいました (忘れちゃいました)"]),
 ("自・他の ～ています", "自動詞て形 + います / 他動詞て形 + います", "So sánh trạng thái với tự/tha động từ",
  "自動詞ています = trạng thái của vật; 他動詞ています = người đang làm.",
  [("窓が 閉まっています。","Cửa sổ đang đóng (trạng thái)."),
   ("田中さんは 窓を 閉めて います。","Tanaka đang đóng cửa sổ (hành động).")],
  ["Đây là trọng tâm so sánh của bài 29"]),
]

G[30] = [
 ("～てあります", "他動詞て形 + あります", "Trạng thái kết quả do ai đó cố ý làm (đóng, treo, dán...)",
  "Chủ ngữ là vật (が/は), động từ phải là 他動詞. Nhấn mạnh trạng thái đã được chuẩn bị.",
  [("窓が 開けて あります。","Cửa sổ được mở sẵn."),
   ("壁に ポスターが 貼って あります。","Trên tường có dán poster."),
   ("会議の 資料は もう 送って あります。","Tài liệu họp tôi đã gửi sẵn rồi.")],
  ["So ～ています: 閉まっています (tự nhiên) - 閉めてあります (ai đó đã đóng)"]),
 ("～ておきます", "Vて形 + おきます", "Làm sẵn / chuẩn bị trước cho việc sau",
  "Làm trước để sau này dùng đến, hoặc hoàn tất rồi để đó.",
  [("あした 出す レポート、きょう 書いて おきます。","Báo cáo mai nộp nên hôm nay tôi viết sẵn."),
   ("旅行の 前、切符を 買って おきます。","Trước chuyến đi tôi mua vé trước.")],
  ["Nói thân mật: ～ときます (買っときます)"]),
 ("そのまま", "そのまま", "Giữ nguyên như thế, cứ thế",
  "Yêu cầu/giữ nguyên trạng thái không thay đổi.",
  [("写真を 撮りますから、そのまま 動かないで ください。","Tôi chụp ảnh, cứ giữ nguyên đừng nhích nhé."),
   ("そのままに しておいて ください。","Xin cứ để nguyên như vậy.")],
  ["そのままにしておきます (để nguyên)"]),
]

G[31] = [
 ("意向形＋と思っています", "V意向形 + と思っています", "Đang định..., dự định... (thể ý chí)",
  "Ý định đã cân nhắc của bản thân. V意向形: Nhóm I: お段＋う; Nhóm II: よう; する: しよう; 来る: こよう.",
  [("アメリカへ 留学しようと 思っています。","Tôi định du học Mỹ."),
   ("この 休みに 何を しようと 思っていますか。","Kỳ nghỉ này anh định làm gì?")],
  ["意向形 một mình = đề nghị: 休もう (Cùng nghỉ nhé)"]),
 ("～つもりです", "V原形 / Vない + つもりです", "Dự định... (khẳng định hoặc phủ định)",
  "Dự định của bản thân. Phủ định: ～ないつもりです.",
  [("私は 煙草を 吸わない つもりです。","Tôi định không hút thuốc."),
   ("あした、友達に 会う つもりです。","Ngày mai tôi định gặp bạn.")],
  ["Hỏi người khác: どうするつもりですか"]),
 ("～予定です", "V原形 / N の + 予定です", "Dự kiến, có kế hoạch... (theo lịch trình)",
  "Kế hoạch đã xếp sẵn (lịch trình, chương trình).",
  [("来月、大阪へ 出張する 予定です。","Tháng sau tôi dự kiến đi công tác Osaka."),
   ("試験は 来週 行われる 予定です。","Kỳ thi dự kiến diễn ra tuần sau.")],
  ["つもり = ý định cá nhân; 予定 = kế hoạch xếp sẵn"]),
 ("～たびに", "V原形 / N の + たびに", "Mỗi khi... (đều...)",
  "Việc B luôn xảy ra mỗi khi việc A xảy ra.",
  [("この 写真を 見る たびに、母を 思い出します。","Mỗi lần xem bức ảnh này tôi lại nhớ mẹ."),
   ("テストの たびに 緊張します。","Mỗi kỳ thi tôi đều căng thẳng.")],
  ["Sách mới đưa vào bài 31"]),
]

G[32] = [
 ("～ほうがいいです", "Vた形 + ほうがいいです / Vない + ほうがいいです", "Nên..., không nên... (khuyên)",
  "Khuyên nên / không nên. Nên: Vた形; Không nên: Vない形.",
  [("薬を 飲んだ ほうが いいですよ。","Anh nên uống thuốc đấy."),
   ("無理を しない ほうが いいです。","Đừng gồng quá, không nên đâu.")],
  ["Mềm hơn 命令形; khuyên người khác nên/không nên làm gì"]),
 ("～でしょう", "Sーthể + でしょう", "Chắc là..., có lẽ là...",
  "Suy đoán có căn cứ. Trả lời xác nhận: ええ、そうです。／いいえ、違います。",
  [("田中さんは あした 来るでしょう。","Ngày mai chắc Tanaka sẽ đến."),
   ("この 本は 高くないでしょう。","Quyển sách này chắc không đắt đâu.")],
  ["Giọng lên = hỏi xác nhận; giọng xuống = tự suy đoán"]),
 ("～かもしれません", "Sーthể + かもしれません", "Có thể..., biết đâu... (khả năng thấp)",
  "Khả năng thấp hơnでしょう. Cả khẳng định lẫn phủ định.",
  [("あしたは 雨が 降るかもしれません。","Ngày mai có thể trời mưa."),
   ("山田さんは まだ 来ないかもしれません。","Có khi nào Yamada chưa đến cũng nên.")],
  ["Trả lời: はい、そうかもしれません / いいえ、～ないでしょう"]),
]

G[33] = [
 ("命令形 (Thể mệnh lệnh)", "Nhóm I: う段→え段 / Nhóm II: ろ / する: しろ / 来る: こい", "Mệnh lệnh trực tiếp: Làm đi!",
  "Dùng trong quân đội, thể thao, với con cái... người trên xuống dưới.",
  [("早く 起きろ！","Dậy mau!"),
   ("黒板を 見ろ！","Nhìn lên bảng!"),
   ("こっちへ 来い！","Lại đây!")],
  ["Lịch sự hơn: ～なさい (khuyên nhủ nhẹ nhàng)"]),
 ("禁止形 (Thể cấm chỉ)", "V原形 + な", "Cấm..., đừng...!",
  "Thêm な sau nguyên mẫu để cấm. Rất mạnh, dùng như 命令形.",
  [("写真を 撮るな！","Cấm chụp ảnh!"),
   ("ここに 入るな！","Cấm vào đây!")],
  ["Cặp 命令形-禁止形 thường dùng cùng nhau"]),
 ("～という意味です", "S／言葉 + という意味です", "Có nghĩa là...",
  "Hỏi/giải thích ý nghĩa từ hoặc câu.",
  [("「玄関」というのは 何という 意味ですか。","“玄関” có nghĩa là gì?"),
   ("この 言葉は 「すぐに」という 意味です。","Từ này có nghĩa là “ngay bây giờ”.")],
  ["Hỏi lịch sự: 何という意味でしょうか"]),
 ("～と伝えていただけませんか", "V原形 / Vない + と伝えていただけませんか", "Nhắn giúp... được không?",
  "Nhờ người khác nhắn tin/lời. Trả lời: はい、伝えておきます。",
  [("田中さんが 来たら、あした 電話するように と 伝えていただけませんか。","Nếu anh Tanaka đến, anh nhắn giúp là mai tôi sẽ gọi điện được không?")],
  ["Truyền đạt: ～と伝えます"]),
]

G[34] = [
 ("～とおりに", "V原形 / Vた形 + とおりに", "Theo đúng như...",
  "Làm theo đúng hướng dẫn, chỉ dẫn, hoặc đúng như đã thấy.",
  [("先生が 言う とおりに 練習します。","Tôi luyện tập theo đúng lời thầy nói."),
   ("メモに 書いた とおりに 作って ください。","Hãy làm theo đúng như ghi trong ghi chép."),
   ("私が する とおりに やって ください。","Anh làm y như tôi làm nhé.")],
  ["Đứng trước: ご覧のとおり (như anh thấy đấy)"]),
 ("～あとで", "Vた形 + あとで", "Sau khi...",
  "Hành động B xảy ra sau hành động A.",
  [("宿題を した あとで、テレビを 見ます。","Sau khi làm bài tập tôi xem tivi."),
   ("食事を した あとで、散歩します。","Sau bữa ăn tôi đi dạo.")],
  ["Khác てから (nối gần), あとで (khoảng cách thoáng hơn)"]),
 ("～ないで", "Vない + で", "Không... mà..., chưa... đã...",
  "Làm việc B mà không làm việc A.",
  [("きのうは 歯を 磨かないで 寝て しまいました。","Tối qua tôi ngủ luôn mà không đánh răng."),
   ("サラダは ドレッシングを 入れないで 食べます。","Salad tôi ăn không cho sốt.")],
  ["＋ください: 見ないでください (Đừng nhìn)"]),
]

G[35] = [
 ("条件形（ば）", "Nhóm I: えば / Nhóm II: れば / する: すれば / 来る: くれば", "Nếu... thì...",
  "Điều kiện chung. Tính từ: 高ければ. Danh từ: 暇なら（ば）.",
  [("この 薬を 飲めば、すぐ よくなりますよ。","Nếu uống thuốc này sẽ mau khỏi."),
   ("もっと 安ければ 買います。","Nếu rẻ hơn tôi sẽ mua.")],
  ["Không dùng với yêu cầu/lời mời trực tiếp cho người nghe → dùng ～たら"]),
 ("～なら", "S + なら", "Nếu là..., về chuyện... thì...",
  "Nhận chủ đề, đưa thông tin/đề xuất liên quan.",
  [("ニューヨークへ 行くなら、飛行機が 便利です。","Nếu anh đi New York thì máy bay tiện."),
   ("美術館なら、上野が いいですよ。","Về viện bảo tàng thì Ueno là tốt nhất đấy.")],
  ["Đưa kinh nghiệm/đề xuất về chủ đề đã nêu"]),
 ("～ばいいですか", "Vば形 + いいですか", "Làm thế nào cho tốt?",
  "Hỏi cách xử lý. Trả lời: ～ばいいですよ.",
  [("切符を 買えば いいですか。","Tôi mua vé là được đúng không?"),
   ("どこで 降りれば いいですか。","Ở đâu xuống thì đúng ạ?")],
  ["＝～たらいいですか (bài 26)"]),
]

G[36] = [
 ("～ように", "V原形 / Vない + ように", "Để mà... (mục đích nhắm tới khả năng)",
  "Mệnh đề trước là khả năng/có thể (見えます・できます・わかります) hoặc phủ định.",
  [("よく 見えるように、大きく 書きます。","Tôi viết to để nhìn rõ."),
   ("忘れないように、ノートに 書いて おきます。","Ghi vào sổ để không quên.")],
  ["Khác ～ために (động từ chủ động kiểm soát: 買う・行く)"]),
 ("～ようになります", "V原形 / Vない + ように なります", "Trở nên (có thể/cũng)... (sự thay đổi khả năng/thói quen)",
  "Thay đổi về khả năng hoặc thói quen theo thời gian.",
  [("日本語が 話せるように なりました。","Tôi đã nói được tiếng Nhật."),
   ("野菜を 食べるように なりました。","Tôi đã quen ăn rau.")],
  ["Phủ định: 話せないように なりました"]),
 ("～ようにしています", "V原形 / Vない + ように しています", "Cố gắng luôn... (thói quen chủ động)",
  "Bản thân cố gắng duy trì thói quen.",
  [("毎朝 ジョギングするように しています。","Tôi cố gắng chạy bộ mỗi sáng."),
   ("夜は 御飯を 食べないように しています。","Tôi cố không ăn cơm tối.")],
  ["ようになります = thay đổi tự nhiên; ようにしています = cố gắng chủ động"]),
]

G[37] = [
 ("受身形 (Thể bị động)", "Nhóm I: あ段＋れます / Nhóm II: られます / する: されます / 来る: こられます", "Bị... / được... (bị động)",
  "Chủ ngữ là người/vật chịu tác động. Người làm: に (hoặc から).",
  [("私は 先生に 褒められました。","Tôi được thầy khen."),
   ("私は 部長に 呼ばれました。","Tôi được trưởng phòng gọi."),
   ("この 寺は 800年前に 建てられました。","Ngôi chùa này được xây 800 năm trước.")],
  ["Dạng chia giống 可能形 (rare case tiếng Nhật)"]),
 ("N1はN2にVられます", "N1 は N2 に Vられます", "N1 bị N2 làm... (cảm giác không may)",
  "Bị động mang cảm giác khó chịu/không may cho chủ thể.",
  [("私は 犬に 手を 噛まれました。","Tôi bị con chó cắn tay."),
   ("道を 歩いて いたら、雨に 降られました。","Đang đi đường thì tôi bị mưa dội.")],
  ["Người gây ra đứng bằng に"]),
 ("～によって", "N + によって", "Do..., bởi..., tùy theo...",
  "Tác nhân trong bị động (văn viết) hoặc sự khác nhau theo điều kiện.",
  [("この 寺は 800年前に 建てられた ものです。","Ngôi chùa này được xây 800 năm trước."),
   ("人によって 考え方が 違います。","Cách nghĩ khác nhau tùy người.")],
  ["Nói nguồn tin: ～によると／によれば (theo như...)"]),
]

G[38] = [
 ("～のは", "V原形 + のは + A／N", "Việc... thì... (danh từ hóa の)",
  "の biến mệnh đề thành danh từ làm chủ ngữ.",
  [("毎日 運動するのは 大変です。","Vận động mỗi ngày thì cực lắm."),
   ("日本語を 勉強するのは 楽しいです。","Học tiếng Nhật thì vui.")],
  ["Đồng nghĩa ～こと; đứng trước 好き/上手 thường dùng のが"]),
 ("～のが", "V原形 + のが + A（好き・上手...）", "Thích/khéo... việc...",
  "の làm tân ngữ cho tính từ thích/ngại/khéo.",
  [("私は 音楽を 聞くのが 好きです。","Tôi thích nghe nhạc."),
   ("彼は 字を 書くのが 上手です。","Anh ấy khéo viết chữ.")],
  ["音楽が好き (thích nhạc) ≠ 音楽を聞くのが好き (thích việc nghe nhạc)"]),
 ("～のを忘れました", "V原形 + のを 忘れました", "Quên... (việc gì đó)",
  "の làm tân ngữ của 忘れます.",
  [("買物するのを 忘れました。","Tôi quên đi mua sắm."),
   ("部長に 電話するのを 忘れて しまいました。","Tôi quên gọi điện cho trưởng phòng mất rồi.")],
  ["Đồng dạng: ～のを知っています (biết rằng...)"]),
 ("～のを知っています", "Câu + のを 知っていますか", "Anh có biết rằng... không?",
  "Hỏi về việc người khác có biết một thông tin hay không.",
  [("彼が 結婚したのを 知って いますか。","Anh có biết việc anh ấy đã lấy vợ không?"),
   ("部長が 退職するのを 知って いましたか。","Anh có biết trưởng phòng sắp nghỉ việc không?")],
  ["Trả lời: はい、知っていました／いいえ、知りませんでした"]),
]

G[39] = [
 ("～て／～で (Lý do)", "Vて形 / Aいくて / Aなで / Nで + S", "Vì... nên... (nguyên nhân khách quan)",
  "Nguyên nhân/kết quả khách quan. Không dùng cho ý chí/khuyến nghị của người nói.",
  [("お金が なくて、買い物できません。","Không có tiền nên không mua được."),
   ("忙しくて、旅行に行けません。","Bận quá nên không đi du lịch được.")],
  ["Không nói: お金がなくて、旅行に行きましょう → dùng から"]),
 ("～なくて", "Vない + で / Aい（bỏい）+ くなくて / Aな + でなくて", "Không... nên... (nguyên nhân phủ định)",
  "Phủ định của nguyên nhân て.",
  [("時間が なくて、行けませんでした。","Không có thời gian nên không đi được."),
   ("この 部屋は 暗くなくて、明るいです。","Phòng này không tối mà sáng.")],
  ["Khác ないで (bài 34): 行かなくて (không đi nên...) vs 行かないで (không đi mà...)"]),
 ("～ので", "Sーthể + ので", "Vì... nên... (lịch sự, mềm mỏng)",
  "Lý do lịch sự hơn から. Dùng khi xin phép, giải thích.",
  [("用事が あるので、先に 帰ります。","Tôi có việc nên xin về trước."),
   ("電車が 遅れたので、遅刻しました。","Tàu chậm nên tôi đến muộn.")],
  ["Tính từ/N: 暇なので・学生なので"]),
]

G[40] = [
 ("疑問詞＋か", "疑問詞（誰・何・どこ・いつ...）＋か", "Ai đó, cái gì đó, đâu đó, lúc nào đó...",
  "Thêm か sau nghi vấn từ để chỉ sự không xác định.",
  [("誰かが ドアを ノックしました。","Có người gõ cửa."),
   ("何か 飲みますか。","Anh uống gì đó không?"),
   ("いつか 日本へ 行きたいです。","Tôi muốn sang Nhật vào một lúc nào đó.")],
  ["Trong câu có nghi vấn từ + ですか thì bỏ か cuối: 何か食べますか"]),
 ("～かどうか", "Câu (thể thường) + かどうか", "... hay không...",
  "Biến câu hỏi có/không thành tân ngữ.",
  [("行けるか どうか わかりません。","Không biết có đi được không."),
   ("おいしいか どうか 食べて みます。","Ăn thử xem có ngon không.")],
  ["Với nghi vấn từ thì giữ nghi vấn từ: いつ行くか (khi nào đi) — không thêm どうか"]),
 ("～てみます", "Vて形 + みます", "Thử... (một lần)",
  "Làm thử để xem kết quả/thử nghiệm.",
  [("この 料理を 食べて みます。","Tôi thử món này xem."),
   ("一度 言って みます。","Tôi thử nói một lần xem.")],
  ["Quá khứ: 食べてみました (đã thử)"]),
]

G[41] = [
 ("～てくださいます", "Vて形 + くださいます", "(Người trên) làm cho tôi (kính ngữ)",
  "Lịch sự hơn ～てくれます. Chủ thể là người trên.",
  [("先生が 文法を 教えて くださいました。","Thầy đã dạy ngữ pháp cho tôi."),
   ("部長が 資料を 送って くださいました。","Trưởng phòng đã gửi tài liệu cho tôi.")],
  ["Nhờ lịch sự: ～てくださいませんか"]),
 ("～ていただきます", "Vて形 + いただきます", "Được (người trên) làm cho (khiêm nhường)",
  "Lịch sự hơn ～てもらいます.",
  [("先生に 作文を 直して いただきました。","Tôi được thầy sửa bài văn."),
   ("部長に 紹介して いただきました。","Tôi được trưởng phòng giới thiệu.")],
  ["Nhờ lịch sự: ～ていただけませんか"]),
 ("～てやります", "Vて形 + やります", "Làm cho (em bé, động vật, cây cối...)",
  "Hướng xuống dưới, dùng với em bé/vật nuôi/cây cối.",
  [("息子に 本を 読んで やります。","Tôi đọc sách cho con trai."),
   ("犬に 餌を やります。","Tôi cho con chó ăn."),
   ("花に 水を やります。","Tôi tưới nước cho hoa.")],
  ["Tự nhiên hơn: ～てあげます (cho người ngang/ Company dưới)"]),
]

G[42] = [
 ("～ために", "V原形 / N の + ために", "Để..., vì... (mục đích / nguyên nhân)",
  "Mục đích: hành động chủ động kiểm soát. Cũng diễn tả nguyên nhân/lợi ích.",
  [("健康の ために、毎日 歩きます。","Vì sức khỏe, tôi đi bộ mỗi ngày."),
   ("家族の ために 働きます。","Tôi làm việc vì gia đình.")],
  ["Khác ～ように (bài 36): ために dùng với động từ tự chủ (買う・行く)"]),
 ("～のに（用途）", "V原形 / N + のに", "Dùng để... (công dụng)",
  "Công dụng, mục đích sử dụng của vật.",
  [("この はさみは 紙を 切るのに 使います。","Cái kéo này dùng để cắt giấy."),
   ("英語の 勉強に この 辞書を 使います。→ 英語を 勉強するのに この 辞書を 使います。","Để học tiếng Anh tôi dùng cuốn từ điển này.")],
  ["Khác のに（逆接）bài 45"]),
 ("～のにかかります", "V原形 / N + のに + （時間・お金が）かかります", "Tốn... để làm...",
  "Thời gian/tiền bạc cần cho việc gì.",
  [("この 本を 読むのに 3時間 かかりました。","Tốn 3 tiếng để đọc quyển sách này."),
   ("東京から 大阪まで 新幹線で 2時間半 かかります。","Từ Tokyo đến Osaka mất 2 giờ 30 phút bằng Shinkansen.")],
  ["Hỏi: どのくらいかかりますか (mất bao lâu?)"]),
]

G[43] = [
 ("～そうです（様態）", "Vます（bỏ ます）+ そうです / Aい（bỏ い）+ そうです / Aな + そうです", "Có vẻ..., trông như... (dựa trên nhìn thấy)",
  "Suy đoán dựa trên ấn tượng trực tiếp. Phủ định: 降らなそうです.",
  [("この ケーキは おいしそうです。","Bánh này trông có vẻ ngon."),
   ("雨が 降りそうです。","Trời sắp mưa."),
   ("田中さんは 元気が なさそうです。","Tanaka trông có vẻ không khỏe.")],
  ["Ngoại lệ: いい→よさそう、ない→なさそう","≠ そうです（伝聞, bài 47）"]),
 ("～て来ます／～て行きます", "Vて形 + 来ます／行きます", "Làm (ở nơi khác) rồi đến / đi",
  "Hành động ở nơi khác mang kết quả đến đây (来ます) hoặc đi làm rồi (行きます).",
  [("友達の 家に お祝いを 買って 行きます。","Tôi mua quà rồi đi đến nhà bạn."),
   ("ちょっと 手紙を 出して 来ます。","Tôi đi gửi thư rồi quay lại ngay.")],
  ["Phát triển ていく／てくる (hướng di chuyển)"]),
]

G[44] = [
 ("～すぎます", "Vます（bỏ ます）+ すぎます / Aい（bỏ い）+ すぎます / Aな + すぎます / N + すぎます", "Quá mức...",
  "Quá mức cần thiết (thường mang nghĩa không tốt).",
  [("この かばんは 重すぎます。","Cái cặp này nặng quá."),
   ("きのう 勉強しすぎて、疲れました。","Hôm qua học quá nhiều nên mệt."),
   ("塩が 多すぎます。","Quá nhiều muối.")],
  ["Quá khứ: すぎました; Nối: ～すぎて"]),
 ("～やすいです／～にくいです", "Vます（bỏ ます）+ やすいです／にくいです", "Dễ... / khó...",
  "Tính chất của vật hoặc mức độ dễ/khó của hành động.",
  [("この ペンは 書きやすいです。","Cái bút này dễ viết."),
   ("この 字は 読みにくいです。","Chữ này khó đọc.")],
  ["Là tính từ い: 書きやすい字 (chữ dễ viết), そう: 書きやすそうです"]),
 ("～くします／～にします", "Aい（bỏい）+ くします / Aな + にします / N + にします", "Làm cho trở nên... / Chọn... (quyết định)",
  "①Thay đổi trạng thái một cách chủ động. ②Chọn trong nhiều lựa chọn.",
  [("テレビの 音を 大きく します。","Tôi bật to tivi lên."),
   ("コーヒーに します。","Tôi chọn cà phê."),
   ("部屋を きれいに します。","Tôi dọn phòng cho sạch.")],
  ["Hỏi chọn: 何にしますか — Trả lời: カレーにします"]),
]

G[45] = [
 ("～場合は", "V原形 / Vた形 / Aい / Aな + な / N の + 場合は", "Trong trường hợp..., nếu mà...",
  "Đặt giả định trường hợp để nêu cách xử lý. Trang trọng hơn ～たら／～ば.",
  [("火事の 場合は、エレベーターを 使わないで ください。","Trong trường hợp cháy, đừng dùng thang máy."),
   ("急な 場合は、電話で 連絡します。","Trường hợp gấp tôi sẽ liên lạc qua điện thoại."),
   ("都合が 悪い 場合は、あしたでも かまいません。","Nếu không tiện thì mai cũng được.")],
  ["Sử dụng trong quy định, hướng dẫn, thông báo"]),
 ("～のに", "Sーthể + のに", "Mặc dù... (thất vọng, tiếc nuối)",
  "Trái với mong đợi, kèm cảm xúc tiếc nuối/không hài lòng.",
  [("薬を 飲んだのに、風邪が 治りません。","Uống thuốc rồi mà cảm vẫn không khỏi."),
   ("もっと 勉強したのに、試験に 落ちました。","Đã học nhiều hơn nữa mà vẫn trượt kỳ thi.")],
  ["So ので (lý do khách quan, lịch sự) - のに (trái mong đợi, tiếc nuối)"]),
]

G[46] = [
 ("～ところです", "V原形＋ところです / Vている＋ところです / Vた＋ところです", "Sắp... / đang... / vừa mới... xong",
  "①V原形+ところ: sắp làm. ②Vている+ところ: đang làm. ③Vた+ところ: vừa làm xong.",
  [("これから 昼ご飯を 食べるところです。","Bây giờ tôi sắp ăn trưa."),
   ("今、宿題を している ところです。","Bây giờ tôi đang làm bài tập."),
   ("ちょうど 昼ご飯を 食べた ところです。","Tôi vừa ăn trưa xong.")],
  ["＋です: ちょうどいいところです (vừa khéo)"]),
 ("～たばかりです", "Vた形 + ばかりです", "Vừa mới... xong (cảm giác thời gian ngắn)",
  "Việc vừa mới xảy ra (cảm giác chủ quan).",
  [("私は 先月 日本に 来た ばかりです。","Tôi vừa mới sang Nhật tháng trước."),
   ("今、起きた ばかりです。","Tôi vừa mới dậy.")],
  ["Khác たところ: ところ = ngay lập tức; ばかり = cảm giác mới mẻ"]),
 ("～はずです", "Sーthể + はずです", "Chắc chắn là... (theo lý lẽ/kế hoạch)",
  "Suy đoán chắc chắn dựa trên căn cứ logic hoặc kế hoạch.",
  [("田中さんは 今日 来るはずです。","Tanaka chắc chắn sẽ đến hôm nay."),
   ("あの 店は 安いはずです。","Quán đó chắc rẻ đấy (vì đã từng biết).")],
  ["Phủ định: 来ないはずです"]),
]

G[47] = [
 ("～そうです（伝聞）", "Sーthể + そうです", "Nghe nói là... (truyền đạt lại thông tin)",
  "Chuyển tiếp tin mình nghe được. Không thêm ý kiến bản thân.",
  [("天気予報によると、あしたは 寒くなるそうです。","Theo dự báo thời tiết, nghe nói mai trời lạnh."),
   ("新聞によると、この 問題は 難しいそうです。","Theo báo, nghe nói vấn đề này khó.")],
  ["≠ そうです（様態, bài 43): 降りそうです (sắp mưa) vs 降るそうです (nghe nói mưa)"]),
 ("～ようです", "Sーthể + ようです", "Có vẻ..., hình như... (dựa trên quan sát)",
  "Suy đoán dựa trên bằng chứng cụ thể trước mắt.",
  [("あの 人は 学生の ようです。","Người đó có vẻ là sinh viên."),
   ("これは 私の 財布の ようです。","Cái này hình như là ví của tôi.")],
  ["Thường kèm: どうも～ようです (hình như)"]),
 ("～によると", "N + によると ～そうです", "Theo như... thì... (nguồn tin)",
  "Nêu nguồn thông tin trước そうです（伝聞）.",
  [("テレビの ニュースによると、交通が 止まった そうです。","Theo tin tivi, nghe nói giao thông đã ngừng.")],
  ["Cũng dùng: ～によれば"]),
]

G[48] = [
 ("使役形 (Thể sai khiến)", "Nhóm I: あ段＋せます / Nhóm II: させます / する: させます / 来る: させます", "Làm cho / bắt (ai) làm...",
  "Người sai khiến は + người bị sai khiến に + Vさせます (+ đối tượng を).",
  [("母は 子供に 野菜を 食べさせます。","Mẹ bắt con ăn rau."),
   ("部長は 田中さんに 資料を 送らせました。","Trưởng phòng bảo Tanaka gửi tài liệu."),
   ("司会は 選手に 自己紹介を させました。","MC bắt vận động viên tự giới thiệu.")],
  ["Người bị sai khiến: に; đối tượng của động từ: を"]),
 ("～させていただけませんか", "使役て形 + いただけませんか", "Xin cho phép tôi... (rất lịch sự)",
  "Nhờ được phép làm việc gì một cách rất lịch sự.",
  [("きょうは 少し 早く 帰らせて いただけませんか。","Hôm nay anh cho phép tôi về sớm một chút được không?"),
   ("写真を 撮らせて いただけませんか。","Cho tôi chụp ảnh được không?")],
  ["Trả lời: はい、どうぞ／すみませんが、ちょっと…"]),
 ("～させてください", "使役て形 + ください", "Hãy cho tôi... (xin phép)",
  "Xin phép làm việc gì, lịch sự hơn てください.",
  [("ちょっと 考えさせて ください。","Hãy để tôi suy nghĩ chút nhé."),
   ("自己紹介を させて ください。","Xin cho tôi tự giới thiệu.")],
  ["Cũng dùng: させてほしいです (muốn được...)"]),
]

G[49] = [
 ("尊敬語：お～になります", "お + Vます（bỏ ます）+ になります", "Kính ngữ: (người trên) làm...",
  "Nói tôn kính hành động của người trên. Dùng với nhóm I, II.",
  [("社長は あした 大阪へ 行かれます。","Giám đốc ngày mai đi Osaka."),
   ("先生は この 本を もう お読みに なりましたか。","Thầy đã đọc quyển sách này chưa ạ?")],
  ["Kết hợp động từ kính đặc biệt: いらっしゃいます・召し上がります..."]),
 ("いらっしゃいます", "行きます／来ます／います → いらっしゃいます", "Kính ngữ: đi/đến/ở",
  "Thay 行きます・来ます・います khi nói về người trên.",
  [("社長は あした 東京へ いらっしゃいます。","Giám đốc mai đi Tokyo."),
   ("先生は 今 教室に いらっしゃいます。","Thầy đang ở phòng học.")],
  ["Mời vào: どうぞ お上がり ください"]),
 ("お～ください", "お + Vます（bỏ ます）+ ください", "Kính ngữ: mời/vui lòng... (yêu cầu người trên)",
  "Yêu cầu lịch sự với người trên.",
  [("どうぞ お掛け ください。","Mời anh/chị ngồi."),
   ("お名前を お書き ください。","Xin ghi họ tên.")],
  ["＝～てください nhưng kính trọng hơn"]),
]

G[50] = [
 ("謙譲語：お／ご～します", "お + Vます（bỏ ます）+ します / ご + N + します", "Khiêm nhường: tôi làm cho (người trên)",
  "Hạ thấp bản thân khi nói về hành động của mình với người trên.",
  [("私が ご案内します。","Tôi sẽ đưa anh/chị đi."),
   ("荷物を お持ちします。","Tôi sẽ xách hành lý giúp.")],
  ["Không dùng cho hành động không liên quan người trên"]),
 ("参ります", "行きます／来ます → 参ります", "Khiêm nhường: đi/đến",
  "Thay 行きます・来ます khi nói về bản thân với người trên.",
  [("あした、事務所へ 参ります。","Mai tôi sẽ đến văn phòng."),
   ("ただいま 参ります。","Tôi sẽ đến ngay.")],
  ["Với người khác (kính): いらっしゃいます"]),
 ("申します", "言います → 申します", "Khiêm nhường: nói / tên là...",
  "Tự giới thiệu tên hoặc nói về bản thân.",
  [("私は 田中と 申します。","Tôi tên là Tanaka."),
   ("これを 何と 申しますか。","Cái này gọi là gì ạ?")],
  ["Hỏi tên người trên: お名前は何とおっしゃいますか"]),
 ("いたします", "します → いたします", "Khiêm nhường: làm",
  "Thay します khi nói về hành động của mình.",
  [("私が 予約いたします。","Tôi sẽ đặt lịch."),
   ("後で 電話いたします。","Sau tôi sẽ gọi điện.")],
  ["ご／お＋いたします: お伝えいたします (tôi truyền đạt)"]),
]

def main():
    os.makedirs(BASE, exist_ok=True)
    for lesson in sorted(G):
        out = []
        for i, (title, pattern, meaning, usage, examples, notes) in enumerate(G[lesson], 1):
            out.append({
                "lessonNumber": lesson,
                "order": i,
                "title": title,
                "pattern": pattern,
                "meaning": meaning,
                "usage": usage,
                "examples": [{"ja": ja, "vi": vi} for ja, vi in examples],
                "notes": notes,
                "published": True,
                "level": "N4",
            })
        path = os.path.join(BASE, f"bai-{lesson:02d}.json")
        with open(path, "w", encoding="utf-8") as f:
            json.dump(out, f, ensure_ascii=False, indent=1)
        print(f"bai-{lesson:02d}.json: {len(out)} diem")

    total = 0; errs = 0
    for lesson in sorted(G):
        path = os.path.join(BASE, f"bai-{lesson:02d}.json")
        d = json.load(open(path, encoding="utf-8"))
        total += len(d)
        for x in d:
            for k in ("lessonNumber","order","title","pattern","meaning","usage","examples","notes","published","level"):
                if k not in x or x[k] in ("", None):
                    print("EMPTY:", lesson, x.get("order"), k); errs += 1
            if not x["examples"]:
                print("NO EX:", lesson, x["title"]); errs += 1
            for ex in x["examples"]:
                if not ex.get("ja") or not ex.get("vi"):
                    print("BAD EX:", lesson, x["title"]); errs += 1
    print(f"TOTAL {total} points, errors: {errs}")

if __name__ == "__main__":
    main()
