#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
final-gloss-map.py — Bảng dịch EN->VN cho TOÀN BỘ gloss kanjidic2 còn lại, áp dụng trực tiếp.
"""
import json, re, glob, os, sys, io

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

M = {
 '(kokuji)': 'chữ Nhật tự tạo', '(parallels of) latitude': 'vĩ độ', '-proof': 'chống (nước...)',
 '1.8 liter': '1,8 lít', '3-5am': 'giờ Dần (3-5h sáng)', '5-7pm': 'giờ Dậu (17-19h)',
 'a coarse camlet': 'vải thô', 'a while': 'một lát', 'abandon': 'từ bỏ', 'abide by': 'tuân thủ',
 'abolish': 'bãi bỏ', 'absorb': 'hấp thụ', 'abuse': 'lạm dụng', 'accompany': 'đồng hành',
 'accomplish': 'hoàn thành', 'accusation': 'sự buộc tội', 'accuse': 'buộc tội',
 'achievements': 'thành tích', 'act in addition to': 'kiêm nhiệm', 'admire': 'ngưỡng mộ',
 'adore': 'tôn thờ', 'adorn': 'trang điểm', 'adroit': 'lịch thiệp', 'advance': 'tiến lên',
 'advancing': 'sự tiến triển', 'affixed': 'dán vào', 'agile': ' nhanh nhẹn', 'alert': 'tỉnh táo',
 'all': 'tất cả', 'allure': 'quyến rũ', 'already': 'đã rồi', 'also': 'cũng', 'althea': 'hoa dạ yến thảo',
 'always': 'luôn luôn', 'amazed': 'kinh ngạc', 'amusement': 'sự giải trí', 'ancestral offering receptacle': 'đồ tế tổ tiên',
 'anger': 'sự giận dữ', 'animal sacrifice': 'hi sinh thú vật', 'annexed': 'sáp nhập',
 'announce': 'thông báo', 'appeal to': 'kêu gọi', 'append': 'phụ thêm', 'apprehend': 'bắt giữ',
 'arena': 'trường đấu', 'armed with': 'trang bị', 'arms': 'vũ khí', 'aroused': 'khởi phát',
 'arrange': 'sắp xếp', 'arrest': 'bắt giữ', 'artful smile': 'nụ cười ranh mãnh', 'ask': 'hỏi',
 'aspire to': 'mong muốn', 'assault': 'hành hung', 'associate': 'liên tưởng', 'assume (a name)': 'đổi tên',
 'at the mercy of (the waves)': 'trôi theo sóng', 'attach': 'gắn vào', 'attack the rebellious': 'đánh quân nổi loạn',
 'attain': 'đạt được', 'attend on': 'hầu hạ', 'audience': 'khán giả', 'audience (with king)': 'kiến vua',
 'avert': 'tránh khỏi', 'avoid': 'tránh né', 'awake': 'thức dậy', 'award to': 'trao thưởng',
 'balmy': 'dịu mát', 'banana': 'quả chuối', 'based on': 'dựa trên', 'be arbitrary': 'tùy tiện',
 'be born': 'được sinh ra', 'be careful': 'cẩn thận', 'be confused': 'bối rối', 'be content': 'hài lòng',
 'be disillusioned': 'thất vọng', 'be happy': 'hạnh phúc', 'be in disorder': 'rối loạn',
 'be indignant': 'phẫn nộ', 'be jealous': 'ghen tị', 'be luxuriant': 'xum xuê', 'be moderate': 'vừa phải',
 'be modest': 'khiêm tốn', 'be rent': 'bị xé toạc', 'be ruined': 'sụp đổ', 'be sad': 'buồn bã',
 'be sorry': 'ân hận', 'be surprised': 'ngạc nhiên', 'bear a grudge': 'trí oán hận', 'beat': 'đánh đập',
 'beautiful as a jewel': 'đẹp như ngọc', 'before': 'trước', 'begin to open': 'bắt đầu nở',
 'beguile': 'lừa dối', 'belch': 'ợ hơi', 'bequeath': 'để lại di sản', 'billows': 'sóng lớn',
 'bird': 'con chim', 'blink': 'chớp mắt', 'bloom': 'nở hoa', 'blossom': 'hoa nở', 'blue': 'màu xanh',
 'board': 'tấm ván', 'boil': 'luộc; sôi', 'boisterous': 'om sòm', 'bored': 'chán nản', 'borrowing': 'sự mượn',
 'both': 'cả hai', 'bow': 'cúi chào', 'bracing': 'sảng khoái', 'branch off': 'nhánh ra',
 'break up (land)': 'cày bừa (đất)', 'breed': 'lai giống', 'brilliant fabric design': 'hoa văn lộng lẫy',
 'brilliant white luster of a gem': 'ánh ngọc bích', 'bring along': 'mang theo', 'bring up': 'nuôi nấng',
 'broom': 'cây chổi', 'brown': 'màu nâu', 'brush (teeth)': 'đánh răng', 'bud': 'nụ hoa',
 'buddhist surplice': 'áo cà sa', 'burn': 'đốt cháy', 'bustle': 'nhộn nhịp', 'buy': 'mua',
 'by all means': 'nhất định', 'call for': 'đòi hỏi', 'call upon': 'viếng thăm', 'cape': 'mũi đất',
 'capsize': 'lật úp', 'captured': 'bị bắt', 'careful inquiry': 'hỏi kỹ', 'carry (in hand)': 'xách tay',
 'carry through': 'thực hiện trọn vẹn', 'cartoon': 'truyện tranh', 'carve': 'chạm khắc', 'casting': 'sự đúc',
 'catch': 'bắt được', 'cause': 'nguyên nhân', 'cavern': 'hang động', 'cessation': 'sự ngừng lại',
 'chafe': 'cọ xát', 'chair': 'cái ghế', 'challenge': 'thách thức', 'chant': 'đọc thần chú',
 'char': 'nướng khét', 'chase': 'đuổi theo', 'chastise': 'trừng phạt', 'cheat': 'lừa lọc',
 'checkup': 'khám sức khỏe', 'cheer': 'cổ vũ', 'chess piece': 'quân cờ', 'chinese parasol tree': 'cây ngô đồng',
 'chisel': 'cái đục', 'clamor': 'gào thét', 'clear': 'trong trẻo', 'clear (the land)': 'dọn đất',
 'cleverness': 'sự khéo léo', 'close up': 'đóng lại', 'clue': 'manh mối', 'coax': 'dỗ dành',
 'coconut tree': 'cây dừa', 'collect taxes': 'thu thuế', 'comet': 'sao chổi', 'comfort': 'an ủi',
 'commit': 'phạm phải', 'compensation': 'sự đền bù', 'complain of pain': 'kêu đau', 'complexity': 'sự phức tạp',
 'comply': 'tuân theo', 'conceal': 'che giấu', 'condescend': 'hạ mình', 'confer on': 'ban cho',
 'confess': 'thú tội', 'confinement': 'sự giam cầm', 'confused': 'mơ hồ', 'congratulate': 'chúc mừng',
 'conjecture': 'sự phỏng đoán', 'consign': 'giao phó', 'consolation': 'lời an ủi', 'console': 'an ủi',
 'constancy': 'sự kiên định', 'constrict': 'thắt chặt', 'consult': 'tham vấn', 'consult with': 'tham khảo ý kiến',
 'contend for': 'tranh giành', 'control': 'kiểm soát', 'convey': 'truyền tải', 'coral': 'san hô',
 'correctness': 'sự đúng đắn', 'corrupt': 'tham nhũng', 'cover': 'che phủ', 'craggy': 'đá gồ ghề',
 'crash': 'va đập', 'criminal': 'tù nhân', 'crop tax': 'thuế mùa màng', 'crumble': 'vụn ra',
 'crush': 'nghiền nát', 'crystal': 'pha lê', 'cultural progress': 'tiến bộ văn hóa', 'custody': 'sự tạm giam',
 'damage': 'thiệt hại', 'dance': 'nhảy múa', 'dare': 'dám', 'deceit': 'sự lừa gạt', 'declension': 'sự suy sụp',
 'decorate': 'trang trí', 'deep and broad (water)': 'nước sâu rộng', 'defer': 'hoãn lại', 'defy': 'ngược ý',
 'delude': 'lừa gạt', 'delusion': 'ảo tưởng', 'delve': 'đào sâu', 'demolish': 'phá dỡ', 'departed': 'người quá cố',
 'depend': 'phụ thuộc', 'deposit': 'tiền gửi', 'descendants': 'hậu duệ', 'describe': 'mô tả', 'desert': 'sa mạc',
 'despatch': 'phái đi', 'despise': 'khinh bỉ', 'destitution': 'cùng khổ', 'deter': 'ngăn chặn',
 'develop': 'phát triển', 'diagnose': 'chẩn đoán', 'die': 'chết', 'dig': 'đào', 'direct descent (non-bastard)': 'chính xuất',
 'discarding': 'sự vứt bỏ', 'disclose': 'tiết lộ', 'disconcerted': 'lúng túng', 'discontinue': 'đứt đoạn',
 'discreet': 'cẩn trọng', 'dispatch': 'gửi đi', 'display': 'trưng bày', 'dispossess': 'tước đoạt',
 'distant': 'xa xôi', 'disturb': 'làm phiền', 'do': 'làm', 'donate': 'quyên tặng', 'doth': 'làm (cổ)',
 'drill': 'cái khoan', 'drink': 'uống', 'drive': 'lái xe', 'drive away': 'đuổi đi', 'droop': 'rũ xuống',
 'drowsy': 'buồn ngủ', 'drunk': 'say rượu', 'during': 'trong suốt', 'ease': 'sự dễ dàng',
 'eggplant': 'quả cà tím', 'elated': 'vui sướng', 'elder brother': 'anh cả', 'embellish': 'tô điểm',
 'embrace': 'ôm', 'embroider': 'thêu', 'emit': 'thải ra', 'enclosure': 'hàng rào bao',
 'enduring': 'bền bỉ', 'engage': 'hứa hôn', 'engrave': 'khắc', 'entice': 'dỗ dụ', 'entrust to': 'giao phó',
 'entrusting with': 'sự giao phó', 'epidemic': 'bệnh dịch', 'equilibrium': 'sự cân bằng', 'erupt': 'phun trào',
 'especially': 'đặc biệt', 'eternity': 'vĩnh cửu', 'europe': 'châu Âu', 'evade': 'né tránh', 'eventide': 'buổi hoàng hôn',
 'ever': 'từng', 'ex-': 'cựu', 'examine': 'thi khảo', 'examine oneself': 'tự xét mình', 'excavate': 'khai quật',
 'except': 'trừ ra', 'exceptionally': 'đặc biệt', 'excite': 'kích thích', 'exclaim': 'la lên', 'exert': 'dốc sức',
 'exploits': 'chiến công', 'expose': 'phơi bày', 'extend over': 'trải dài', 'face': 'gương mặt', 'face-up': 'ngửa mặt lên',
 'fall (down)': 'rơi xuống', 'falsify': 'giả mạo', 'far apart': 'cách xa', 'far off': 'xa xăm',
 'fast learner': 'thông minh tiếp thu nhanh', 'fasten': 'cài chặt', 'favorable': 'thuận lợi',
 'favourable': 'thuận lợi', 'feel ashamed': 'xấu hổ', 'feel sick': 'khó chịu', 'ferment': 'lên men',
 'fermentation': 'sự lên men', 'ferry': 'phà', 'fertility': 'sự màu mỡ', 'festival float': 'xe hội',
 'fill in': 'điền vào', 'fill up': 'lấp đầy', 'filter': 'lọc', 'filtering': 'sự lọc',
 'fine (i.e. not coarse)': 'mịn', 'flow': 'chảy', 'flower stem': 'cuống hoa', 'flush out': 'đuổi ra',
 'follow': 'theo sau', 'follow along': 'đi theo', 'follow by resigning': 'từ chức theo', 'foothold': 'chỗ bám chân',
 'footprint': 'dấu chân', 'for the first time': 'lần đầu', 'for the most part': 'phần lớn', 'ford': 'lội sông',
 'forgiveness': 'sự tha thứ', 'fork in road': 'ngã ba', 'formerly': 'trước kia', 'fortification': 'công sự',
 'forward': 'về phía trước', 'foster': 'nuôi dưỡng', 'fragrant': 'thơm', 'frequency': 'tần suất',
 'frightened': 'hoảng sợ', 'furthermore': 'hơn nữa', 'gallop': 'phi nước đại', 'gargle': 'súc miệng',
 'garnish': 'trang điểm món', 'gauze': 'vải gạc', 'give': 'cho', 'give to': 'tặng cho', 'give up': 'từ bỏ',
 'glad': 'vui mừng', 'glassy': 'trong như thủy tinh', 'glow': 'phát sáng', 'glutinous': 'dẻo (nếp)',
 'go cross': 'băng qua', 'go smoothly': 'diễn ra suôn sẻ', 'go upstream': 'đi ngược dòng', 'go-between': 'người mai mối',
 'going': 'sự đi', 'graft': 'ghép', 'grate': 'bào sợi', 'greasy': 'dính mỡ', 'green': 'màu xanh lá',
 'grey starling': 'chim sáo', 'grieve over': 'than khóc', 'grind': 'xay', 'ground-breaking': 'khởi công',
 'grow thick': 'mọc dày', 'grudge': 'oán hận', 'guess': 'đoán', 'guest': 'khách', 'gun': 'khẩu súng',
 'halberd': 'cây kích', 'hamper': 'cản trở', 'hang': 'treo', 'hang out': 'thò ra', 'hatred': 'sự căm hờn',
 'headstrong': 'cứng đầu', 'heir': 'người thừa kế', 'hide': 'giấu', 'highness': 'điện hạ', 'hint': 'gợi ý',
 'hit': 'đánh trúng', 'hoist': 'nâng lên', 'horizontal': 'ngang', 'horse chestnut': 'quả dẻ ngựa', 'hug': 'ôm chặt',
 'humble oneself': 'hạ mình', 'humbly': 'khiêm nhường', 'humility': 'sự khiêm nhường', 'hurry': 'vội vàng',
 'ignore': 'phớt lờ', 'imitate': 'bắt chước', 'immediately': 'ngay lập tức', 'impatient': 'nóng nảy',
 'impede': 'cản trở', 'impel': 'đẩy mạnh', 'import': 'nhập khẩu', 'improve': 'cải thiện',
 'in a hurry': 'vội vã', 'in spite of oneself': 'vô tình', 'in turn': 'lần lượt', 'incur': 'gánh chịu',
 'indemnify': 'bồi thường', 'infer': 'suy ra', 'ingenuity': 'sự sáng tạo', 'insect': 'côn trùng',
 'insert': 'chèn vào', 'insinuate': 'ám chỉ', 'inspire': 'truyền cảm hứng', 'instigate': 'xúi giục',
 'insult': 'sỉ nhục', 'invite': 'mời', 'involuntarily': 'không tự chủ', 'involve': 'liên quan',
 'iris': 'hoa diên vĩ', 'irritate': 'chọc giận', 'japanese chess': 'cờ tướng Nhật (shogi)', 'jasmine': 'hoa nhài',
 'jubilation': 'sự reo vui', 'jump': 'nhảy', 'jumping up': 'bật nhảy lên', 'kick': 'cú đá',
 'kidnap': 'bắt cóc', 'kidney': 'cái thận', 'kindly': 'tử tế', 'kingfisher': 'chim bói cá', 'korea': 'Hàn Quốc',
 'kowtow': 'sụp lạy', 'lake': 'cái hồ', 'lament': 'than tiếc', 'lapis lazuli': 'đá lưu ly', 'latin': 'chữ Latin',
 'lay aside': 'để sang một bên', 'laziness': 'sự lười biếng', 'lead': 'dẫn dắt', 'leap': 'phóng vọt',
 'leaping up': 'phùng nhảy', 'learn': 'học', 'leave behind': 'bỏ lại', 'leave with': 'để lại cho',
 'left & right': 'trái phải', 'legitimate wife': 'chính thất', 'lengthy': 'dài dòng', 'lessen': 'làm bớt',
 'levee': 'đê', 'level': 'mức độ', 'lie': 'nói dối', 'lie along': 'nằm dài', 'limited': 'hạn chế',
 'listen': 'nghe', 'load (a vehicle)': 'chất lên xe', 'long': 'dài', 'long ago': 'ngày xưa',
 'long for': 'mong nhớ', 'long time': 'lâu dài', 'look back': 'ngoái lại', 'look up': 'ngước lên',
 "lose one's head": 'mất đầu', 'lotus': 'hoa sen', 'love dearly': 'yêu quý', 'luxuriant': 'xanh um',
 'luxury': 'xa hoa', 'magnet': 'nam châm', 'make good': 'bồi hoàn', 'make love to': 'tỏ tình',
 'make noise': 'làm ồn', 'make sport of': 'chế giễu', 'malice': 'ác ý', 'malt': 'mạch nha',
 'mantle': 'áo choàng', 'marry': 'kết hôn', 'martyrdom': 'sự tử đạo', 'matrimony': 'hôn nhân',
 'measuring box': 'hộc đong', 'measuring rod': 'thước đo', 'mediator': 'người hòa giải', 'meet': 'gặp',
 'mineral': 'khoáng sản', 'mint': 'cây bạc hà', 'mix': 'pha trộn', 'model': 'mô hình', 'moment': 'khoảnh khắc',
 'mop': 'cây lau nhà', 'more & more': 'càng ngày càng', 'moreover': 'hơn nữa', 'mottled': 'lốm đốm',
 'mound': 'gò đất', 'mountain stream': 'suối núi', 'mountains towering in a row': 'dãy núi sừng sững',
 'mt fuji': 'núi Phú Sĩ', 'nara': 'Nara', 'nativity': 'sự giáng sinh', 'naughty': 'ngỗ ngược',
 'necessarily': 'nhất thiết', 'neglect': 'xao nhãng', 'never': 'không bao giờ', 'nitrate': 'nitrat',
 'not until': 'mãi mới', 'notwithstanding': 'dù vậy', 'nourishing': 'bổ dưỡng', 'nurture': 'nuôi dưỡng',
 'obeisance': 'sự triện bái', 'obey': 'tuân lệnh', 'obscure': 'mơ hồ', 'obsolete': 'lỗi thời',
 'obstruct': 'chặn đường', 'offering': 'lễ vật', 'once': 'một lần', 'ooze': 'rỉ ra', 'open': 'mở',
 'open up farmland': 'khai hoang', 'opportunity': 'cơ hội', 'oppress': 'áp bức', 'ore': 'quặng',
 'ornament': 'đồ trang sức', 'ought': 'nên', 'outskirts': 'ngoại ô', 'overcome': 'vượt qua',
 'overgrown': 'mọc um tùm', 'paddy ridge': 'bờ ruộng', 'pale': 'nhợt nhạt', 'pamper': 'nuông chiều',
 'pardon': 'đại xá', 'particularly': 'riêng biệt', 'pass through': 'đi ngang qua', 'patterned': 'có hoa văn',
 'peaceful': 'yên bình', 'peak': 'đỉnh núi', 'penetrate': 'xuyên qua', 'perfume': 'mùi hương',
 'permeate': 'thấm vào', 'perplexity': 'sự băn khoăn', 'persevere': 'kiên trì', 'perusal': 'sự đọc kỹ',
 'phoenix tree': 'cây phượng hoàng', 'piled high': 'chất cao', 'pining': 'u sầu', 'placenta': 'nhau thai',
 'plantain': 'cây chuối', 'planting': 'sự trồng', 'play with': 'vui đùa', 'pleased': 'hài lòng',
 'pledge': 'lời thề', 'plug up': 'nút lại', 'plunder': 'cướp bóc', 'poisoned': 'bị trúng độc',
 'polish': 'đánh bóng', 'porcelain': 'gốm sứ', 'portable': 'xách tay', 'possess': 'sở hữu',
 'pox': 'bệnh đậu mùa', 'practice': 'luyện tập', 'prediction': 'lời tiên đoán', 'pregnancy': 'sự mang thai',
 'presenting something': 'trình lên', 'presents': 'món quà', 'pretend': 'giả vờ', 'prevent': 'ngăn ngừa',
 'previously': 'trước đây', 'proclaim': 'tuyên bố', 'promontory': 'mũi đá', 'promote': 'thăng chức',
 'protect': 'bảo vệ', 'prudent': 'thận trọng', 'publish': 'xuất bản', 'pupil of the eye': 'con ngươi',
 'pursue': 'truy đuổi', 'push (for)': 'thúc đẩy', 'put in': 'đặt vào', 'put up': 'treo lên',
 'put up (a notice)': 'dán thông báo', 'quarters': 'nơi ở', 'quasi-': 'bán-', 'question mark': 'dấu hỏi',
 'quietly': 'lặng lẽ', 'range': 'phạm vi', 'rapidly': 'nhanh chóng', 'rear': 'hậu phương',
 'recital': 'bài đọc', 'recite': 'ngâm thơ', 'reckless': 'liều lĩnh', 'record book': 'sổ ghi chép',
 'recur': 'tái phát', 'red-light district': 'khu đèn đỏ', 'reed used to cover tatami': 'cây đErica lát chiếu',
 'reef': 'rạn san hô', 'reel': 'cụm dây', 'refer to': 'đề cập', 'refine': 'tinh chế',
 'refreshing': 'sảng khoái', 'register': 'đăng ký', 'regret': 'hối tiếc', 'rejoice': 'hoan hỉ',
 'relax': 'thư giãn', 'relay': 'tiếp sức', 'remains': 'tàn tích', 'remorse': 'lỗi hối hận',
 'repeatedly': 'lặp đi lặp lại', 'repent': 'sám hối', 'requesting': 'xin phép', 'resemblance': 'sự tương đồng',
 'resent': 'oán giận', 'resentment': 'sự uất hận', 'reserve': 'dự trữ', 'reside in': 'cư ngụ tại',
 'resident': 'cư dân', 'resonant': 'vang vọng', 'respect': 'tôn trọng', 'retrace the past': 'hồi tưởng quá khứ',
 'return': 'trở về', 'revere': 'kính sợ', 'reverently': 'kính cẩn', 'review': 'ôn tập', 'ride': 'cưỡi',
 'ridicule': 'chế giễu', 'rinse mouth': 'súc miệng', 'ripped': 'bị xé', 'rise': 'dâng lên',
 'rise up': 'mọc lên', 'rising': 'sự mọc lên', 'risk': 'rủi ro', 'rob': 'cướp', 'rome': 'Rôma',
 'rose of sharon': 'hoa mộc cẩn', 'rub': 'chà xát', 'rue': 'hối hận', 'rugged': 'gồ ghề', 'run': 'chạy',
 'run along': 'chạy dọc theo', 'run alongside': 'chạy song song', 'rural area': 'vùng quê', 'rut': 'vệt bánh xe',
 'sac': 'túi da', 'sake radical (no. 164)': 'bộ tửu (164)', 'salt water': 'nước mặn', 'saltpeter': 'diêm tiêu',
 'sated': 'no bụng', 'satiate': 'làm no', 'satisfy': 'thỏa mãn', 'say': 'nói', 'scale': 'vảy cá',
 'scarce': 'hiếm', 'scene': 'cảnh vật', 'scent': 'mùi hương', 'scold': 'mắng', 'scorch': 'nướng cháy',
 'scour': 'chà rửa', 'scrape': 'nạo', 'scratch': 'cào', 'secrete': 'tiết ra', 'seduce': 'quyến rũ',
 'see': 'thấy', 'seeing': 'sự nhìn thấy', 'seek': 'tìm kiếm', 'seethe': 'sôi sục', 'self-effacing': 'tự hạ mình',
 'semi-': 'bán-', 'send': 'gửi', 'send back': 'gửi trả lại', 'sending': 'sự gửi đi', 'separate from': 'tách khỏi',
 'sequential': 'tuần tự', 'set aside': 'để riêng', 'sew': 'khâu vá', 'shade': 'bóng mát',
 'sheath': 'vỏ bọc', 'shirk': 'né tránh', 'shogi': 'cờ shogi', 'shout': 'hét lên', 'show resentment': 'bày tỏ oán hận',
 'show symptoms of': 'biểu hiện triệu chứng', 'shun': 'tránh mặt', 'sieving': 'sự sàng',
 'sigh': 'thở dài', 'sign of the bird': 'con giáp Dậu', 'sign of the tiger': 'con giáp Dần',
 'silk cloth': 'vải tơ lụa', 'singe': 'xém lửa', 'singing': 'sự ca hát', 'skilled': 'tài giỏi',
 'skillfully': 'thành thạo', 'skip': 'bước nhảy', 'slacken': 'lỏng ra', 'sleep': 'ngủ', 'slouch': 'vẹo lưng',
 'small tiger': 'hổ con', 'smallpox': 'bệnh đậu mùa', 'smell': 'mùi; ngửi', 'smile': 'nụ cười',
 'smiling': 'cười tươi', 'snatch away': 'giật lấy', 'sniff': 'hít mũi', 'soak in': 'ngâm vào',
 'sober up': 'tỉnh rượu', 'softly': 'mềm mại', 'solemn': 'trang trọng', 'sound of jewels': 'tiếng ngọc',
 'sow (seeds)': 'gieo hạt', 'span': 'khoảng', 'sparkle of jewelry': 'ánh ngọc lấp lánh',
 'sparkling water': 'nước sủi bọt', 'spellbound': 'say đắm', 'spin': 'quay sợi', 'spindle tree': 'cây vải ngựa',
 'spinning': 'sự quay sợi', 'spit': 'khạc nhổ', 'spotted': 'chấm bi', 'spout': 'vòi xả',
 'spread out': 'trải ra', 'sprout': 'nảy mầm', 'square character style': 'chữ vuông', 'squeeze': 'vắt',
 'state of suspension': 'trạng thái treo lơ lửng', 'stay in place': 'đứng yên', 'steep': 'dốc đứng',
 'step on': 'dẫm lên', 'steps (of throne)': 'bậc ngai', 'sticky': 'nhớt', 'still': 'vẫn',
 'stink': 'stinking tanh', 'stitch': 'đường khâu', 'stop-over': 'lưu trú', 'storehouse': 'nhà kho',
 'straight grain': 'vân thẳng', 'strangle': 'bóp cổ', 'stretch': 'giãn ra', 'strong and brave': 'mạnh mẽ dũng cảm',
 'subjugate': 'chinh phục', 'submit to': 'đầu hàng', 'subscription': 'sự đăng ký', 'suburbs': 'ngoại ô',
 'succeed': 'thành công', 'suddenly': 'đột nhiên', 'sue': 'kiện tụng', 'sugar': 'đường',
 'sugary': 'ngọt như đường', 'suit': 'bộ comple', 'summit': 'đỉnh cao', 'sunken rock': 'đá ngầm',
 'support': 'ủng hộ', 'suppose': 'giả sử', 'surrogate': 'sự thay thế', 'suspend': 'treo lơ lửng',
 'swab': 'cây lau', 'swear': 'thề', 'sweet': 'ngọt', 'take': 'lấy', 'take by force': 'cưỡng đoạt',
 'take in': 'nhận vào', 'take pleasure in': 'tận hưởng', 'tamper': 'can thiệp', 'tariff': 'thuế quan',
 'tedious': 'nhàm chán', 'tell (lies)': 'nói (dối)', 'tempering': 'sự tôi luyện', 'temporarily': 'tạm thời',
 'tempt': 'cám dỗ', 'tenth sign of chinese zodiac': 'con giáp Dậu', 'theater': 'nhà hát',
 'therefore': 'do đó', 'thick': 'dày', 'thin silk': 'lụa mỏng', 'third sign of chinese zodiac': 'con giáp Dần',
 'though': 'mặc dù', 'thrash': 'quật', 'thread': 'sợi chỉ', 'thwart': 'cản phá', 'tide': 'thủy triều',
 'tie up': 'buộc chặt', 'tired of': 'chán ngán', 'to tie': 'buộc', 'tomb': 'cái mộ', 'torment': 'đày đọa',
 'track': 'đường ray', 'train': 'huấn luyện', 'trample': 'giẫm đạp', 'transfer': 'chuyển nhượng',
 'transit': 'quá cảnh', 'transparent': 'trong suốt', 'tread': 'giẫm', 'trifle with': 'trêu ngươi',
 'trouble': 'phiền phức', 'turbidity': 'sự đục đẽo', 'turn (pages)': 'lật (trang)', 'turn around': 'quay lại',
 'turnover': 'doanh thu', 'twinkle': 'lấp lánh', 'type of deciduous tree': 'cây rụng lá', 'type of morning glory': 'loại bìm bịp',
 'tyrannize': 'bạo ngược', 'undertake': 'đảm nhận', 'unnecessarily': 'không cần thiết', 'unravel': 'gỡ rối',
 'unreeling cocoons': 'tuốt kén tơ', 'unrestrained': 'buông tha', 'uproar': 'sự náo loạn', 'usurp': 'cướp ngôi',
 'v.i.p.': 'nhân vật quan trọng', 'vague': 'mơ hồ', 'valley': 'thung lũng', 'versify': 'làm thơ',
 'vicarious': 'thay quyền', 'vomit': 'nôn mửa', 'vow': 'lời nguyền', 'wandering': 'lang thang',
 'ward off': 'ngăn tránh', 'warehouse': 'nhà kho', 'washing': 'sự giặt', 'watch over': 'trông chừng',
 'waves': 'sóng biển', 'way of doing': 'cách làm', 'wear (sword)': 'đeo (kiếm)', 'wedge': 'cái nêm',
 'weeding out': 'sự nhổ cỏ', 'west': 'hướng Tây', 'what?': 'cái gì?', 'wheel': 'bánh xe',
 'while': 'trong khi', 'wide': 'rộng', 'winding': 'khúc khuỷu', 'wink': 'nháy mắt', 'wipe': 'lau chùi',
 'wise': 'thông thái', 'with child': 'có mang', 'without authority': 'không có thẩm quyền', 'wonder': 'phép nhiệm màu',
 'woof': 'sợi ngang vải', 'woollen kimono': 'kimono len', 'wring': 'vắt kiệt', 'yearn after': 'nhớ mong',
 'yearn for': 'khao khát', 'yell': 'hét lớn', 'yet': 'vẫn chưa', 'zelkova tree': 'cây du Nhật',
}

# load kanjidic2
SRC = os.path.join(ROOT, '.tmp-sources')
kd_full = json.load(open(os.path.join(SRC, 'kanjidic2-en-3.6.2.json'), encoding='utf-8'))
kd_mean = {}
for _x in kd_full['characters']:
    _g = _x.get('readingMeaning', {}).get('groups')
    if _g:
        _ms = [m['value'] for m in _g[0].get('meanings', []) if m.get('lang') == 'en']
        if _ms: kd_mean[_x['literal']] = _ms

def translate_gloss(kanji):
    ms = kd_mean.get(kanji)
    if not ms: return ''
    out = []
    for m in ms[:3]:
        m = m.lower().strip().split(' also')[0].strip()
        if m in M:
            out.append(M[m])
    seen = set(); res = []
    for x in out:
        if x not in seen: seen.add(x); res.append(x)
    return '; '.join(res)

n = 0
for lvl in ['N2', 'N1']:
    for f in glob.glob(os.path.join(ROOT, 'kanji-data', lvl, 'bai-*.json')):
        lesson = int(re.search(r'bai-(\d+)', f).group(1))
        if lesson < 75: continue
        data = json.load(open(f, encoding='utf-8'))
        ch = False
        for k in data:
            hv = k.get('hanViet', '').strip()
            cur = k.get('meaning', '').strip()
            if cur and cur.lower() != hv.lower(): continue
            gloss = translate_gloss(k['kanji'])
            if gloss:
                k['meaning'] = f'{hv.lower()}; {gloss}' if hv else gloss
            else:
                k['meaning'] = hv
            ch = True; n += 1
        if ch:
            json.dump(data, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('final meanings translated:', n)
