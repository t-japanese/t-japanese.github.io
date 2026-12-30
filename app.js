import firebaseConfig from "./firebase-config.js";
import { formatN4Pattern, formatN4Usage } from "./grammar-format.mjs";

const themeOrder = ["dark", "light", "blue", "pink", "red"];

// ---------------------------------------------------------------------------
// i18n: UI language (vi = Vietnamese default, en = English). All user-facing
// strings go through t(); static chrome (index.html) is patched at boot and on
// language change via applyStaticChrome().
// ---------------------------------------------------------------------------
const STRINGS = {
  vi: {
    statusActive: "Hoạt động",
    statusPending: "Chờ duyệt",
    statusSuspended: "Tạm dừng",
    themeNames: { dark: "Tối", light: "Sáng", blue: "Xanh dương", pink: "Hồng", red: "Đỏ" },
    labels: { practice: "Từ vựng", kanji: "Kanji", grammar: "Ngữ pháp", looklearn: "Look & Learn", dictionary: "Từ điển", profile: "Hồ sơ", settings: "Cài đặt", admin: "Quản trị" },
    navCaption: "KHÔNG GIAN HỌC",
    connecting: "Đang kết nối...",
    connected: "Đã kết nối",
    connectedServer: "Đã kết nối Server",
    notConfigured: "Chưa cấu hình",
    cannotConnect: "Không thể kết nối",
    cannotLoadData: "Không thể tải dữ liệu",
    loginToStudy: "Đăng nhập để học",
    guestLearner: "Khách học",
    welcomeYou: "Chào mừng bạn",
    adminRole: "Quản trị viên",
    studentRole: "Học viên",
    signIn: "Đăng nhập",
    signUp: "Đăng ký",
    profile: "Hồ sơ",
    settings: "Cài đặt",
    adminNav: "Quản trị",
    signOut: "Đăng xuất",
    loading: "Đang tải",
    verifying: "Đang xác minh tài khoản",
    pleaseWait: "Vui lòng đợi trong giây lát.",
    mainNav: "Điều hướng chính",
    mobileNav: "Điều hướng trên thiết bị di động",
    home: "trang chủ",
    textSizeAdjust: "Điều chỉnh cỡ chữ",
    textSmaller: "Giảm cỡ chữ",
    textLarger: "Tăng cỡ chữ",
    toggleTheme: "Chuyển giao diện",
    accountOptions: "Tùy chọn tài khoản",
    accountMenuRole: "Vai trò",
    aboutTitle: "Dữ liệu chưa sẵn sàng",
    loadingData: "Đang tải dữ liệu",
    retryOrContact: "Hãy thử tải lại trang hoặc liên hệ quản trị viên.",
    fontNote: "Giao diện và cỡ chữ được lưu trong tài khoản của bạn.",
    customize: "TÙY CHỈNH KHÔNG GIAN HỌC",
    appearance: "Giao diện",
    current: "Hiện tại",
    chooseTheme: "Chọn giao diện",
    fontSize: "Cỡ chữ",
    kanjiReading: "Cách đọc Kanji",
    readingFront: "Mặt trước",
    readingBack: "Mặt sau",
    readingSideHelp: "Áp dụng cho từ có kanji; từ không có kanji vẫn hiện cách đọc ở mặt trước",
    readingPlacement: "Vị trí hiển thị cách đọc",
    reverseStudy: "Học ngược",
    meaningFirst: "Nghĩa trước",
    japaneseFirst: "Tiếng Nhật trước",
    reverseStudyHelp: "Hiện mặt nghĩa tiếng Việt ra trước khi lật thẻ — áp dụng cho Flashcard, Ngữ pháp và Kanji",
    reverseMode: "Chế độ học ngược",
    language: "Ngôn ngữ",
    languageHelp: "Ngôn ngữ hiển thị của giao diện",
    adminRow: "Quản trị",
    adminRowHelp: "Quản lý bài học, kanji, ngữ pháp và học viên",
    openAdmin: "Mở Quản trị →",
    accountSection: "TÀI KHOẢN",
    login: "Đăng nhập",
    loginEm: "ログイン",
    createAccount: "Tạo tài khoản",
    createAccountJp: "Tạo tài khoản học viên để bắt đầu hành trình học tiếng Nhật.",
    loginToContinue: "Đăng nhập để tiếp tục học tập.",
    createStudentAccount: "Tạo tài khoản học viên",
    adminActivateNote: "Sau khi đăng ký, quản trị viên cần cấp cấp độ và kích hoạt tài khoản.",
    useEmailPassword: "Sử dụng email và mật khẩu tài khoản của bạn.",
    fullName: "Họ tên",
    yourName: "Tên của bạn",
    email: "Email",
    password: "Mật khẩu",
    atLeast6: "Ít nhất 6 ký tự",
    hasAccount: "Đã có tài khoản? Đăng nhập",
    noAccount: "Chưa có tài khoản? Tạo tài khoản học viên",
    forgotPassword: "Quên mật khẩu?",
    resetEmailSent: "Đã gửi email đặt lại mật khẩu",
    resetEmailHelp: "Kiểm tra hộp thư (kể cả mục Spam) và làm theo hướng dẫn để đặt mật khẩu mới.",
    journeyTitle: "HÀNH TRÌNH CỦA BẠN",
    profileHeading: "Hồ sơ",
    profileSub: "Những bước nhỏ hôm nay sẽ tạo nên tiến bộ ngày mai.",
    defaultName: "Người học tiếng Nhật",
    localAccount: "Tài khoản học tập trên thiết bị này",
    studying: "ĐANG HỌC",
    pendingReview: "CHỜ DUYỆT",
    suspended: "TẠM KHÓA",
    notGranted: "CHƯA ĐƯỢC CẤP QUYỀN",
    noAccessTitle: "Chưa được cấp quyền học",
    pendingAccount: "Tài khoản đang chờ quản trị viên duyệt.",
    suspendedAccount: "Tài khoản đang tạm khóa. Hãy liên hệ quản trị viên.",
    needLevelActivate: "Quản trị viên cần cấp cấp độ học và kích hoạt tài khoản.",
    tipKeepGoing: "Tiếp tục giữ nhịp nhé",
    tip10min: "Chỉ cần 10 phút mỗi ngày là đủ để tiến bộ đều đặn.",
    tipManage: "Bạn đang ở chế độ quản lý",
    tipManageDesc: "Dùng khu vực Quản trị để quản lý bài học và học viên.",
    tipSynced: "Tiến độ đã được đồng bộ",
    tipSyncedDesc: "Bạn có thể luyện từ vựng trên các thiết bị khác.",
    tipWaiting: "Tài khoản đang chờ cấp quyền",
    tipWaitingDesc: "Từ vựng sẽ sẵn sàng sau khi được cấp quyền học.",
    practiceVocab: "Luyện từ vựng →",
    editName: "Sửa tên hiển thị",
    saveName: "Lưu tên",
    cancel: "Hủy",
    emptyLoginToStudy: "Đăng nhập để luyện tập",
    loginOrCreate: "Đăng nhập hoặc tạo tài khoản",
    loginOrCreateSuffix: " để bắt đầu sau khi được cấp quyền học.",
    emptyNoCards: "Chưa có thẻ ghi nhớ",
    adminAddCards: "Quản trị viên cần thêm thẻ từ/cụm từ và nghĩa trong phần quản trị bài học.",
    allLessons: "Tất cả bài",
    lessonWord: "Bài",
    chooseLesson: "Chọn bài học",
    close: "Đóng",
    level: "Cấp độ",
    multiSelect: "Chọn nhiều",
    fromLesson: "Từ bài",
    toLesson: "Đến bài",
    apply: "Áp dụng",
    searchLesson: "Tìm bài...",
    searchLessonAria: "Tìm bài học",
    noLessonFound: "Không tìm thấy bài nào",
    clearSelection: "Bỏ chọn hết",
    clearSelectionTitle: "Bỏ chọn hết (học cả cấp độ)",
    selectedCount: "bài đã chọn",
    noneSelected: "Chưa chọn bài — học cả cấp độ",
    done: "Xong",
    pickLessonAria: "Chọn bài học để luyện tập",
    vietFace: "NGHĨA TIẾNG VIỆT",
    jpWordFace: "TỪ / CỤM TỪ TIẾNG NHẬT",
    tapToFlip: "Nhấn vào thẻ để lật",
    meaningLabel: "NGHĨA",
    patternLabel: "MẪU CÂU",
    tapSeePattern: "Nhấn vào thẻ để xem mẫu câu",
    tapSeeMeaning: "Nhấn vào thẻ để xem nghĩa",
    vocabFace: "TỪ VỰNG",
    flipToSeeBack: "Lật thẻ để xem mặt sau",
    flipToSeeMeaning: "Lật thẻ để xem nghĩa",
    flippedCard: "Thẻ đã lật. Bấm để xem lại từ tiếng Nhật.",
    flippedGrammar: "Thẻ đã lật. Bấm để xem lại mẫu câu.",
    flippedKanji: "Thẻ đã lật. Bấm để xem lại kanji.",
    notKnown: "Chưa thuộc",
    known: "Đã thuộc",
    notKnownBadge: "Chưa thuộc",
    knownBadge: "Đã thuộc",
    swipeKnown: "✓ ĐÃ THUỘC",
    swipeNotKnown: "× CHƯA THUỘC",
    speakerOn: "Bật loa",
    speakerOff: "Tắt loa",
    speakerMutedTitle: "Loa đang tắt — bấm để bật (A)",
    speakerTitle: "Bấm để tắt loa (A)",
    undoLast: "↩ Hoàn tác",
    undoLastTitle: "Hoàn tác lần trả thẻ gần nhất",
    undoLastCard: "↩ Hoàn tác thẻ vừa rồi",
    shuffle: "Xáo trộn",
    reset: "↻ Đặt lại",
    resetRound: "↻ Đặt lại lượt học",
    exitStudy: "✕ Thoát luyện thẻ",
    studyHint: "← → : chưa/đã thuộc · ↑ ↓ hoặc Space: lật thẻ · A: loa",
    practiceProgress: "Tiến độ lượt học",
    grammarProgress: "Tiến độ luyện thẻ ngữ pháp",
    kanjiProgress: "Tiến độ luyện thẻ kanji",
    roundComplete: "Hoàn thành lượt học",
    roundCompleteCards: "Bạn đã thuộc {known} / {total} thẻ. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.",
    roundCompleteGrammar: "Bạn đã thuộc {known} / {total} mẫu câu. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.",
    roundCompleteKanji: "Bạn đã thuộc {known} / {total} từ vựng. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.",
    roundCompleteLookLearn: "Bạn đã thuộc {known} / {total} thẻ. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.",
    startStudy: "🎴 Luyện thẻ",
    grammarCount: "mẫu câu",
    grammarHeading: "Ngữ pháp",
    meaning: "Nghĩa",
    usage: "Cách dùng",
    examples: "Ví dụ",
    tables: "Bảng chia",
    mistakes: "Lỗi thường gặp",
    notes: "⚠ Lưu ý",
    noGrammar: "Chưa có ngữ pháp",
    adminAddGrammar: "Quản trị viên cần thêm ngữ pháp trong phần quản trị.",
    loginGrammar: "Đăng nhập để học ngữ pháp",
    pickGrammarAria: "Chọn bài ngữ pháp",
    kanjiHeading: "Kanji",
    noKanji: "Chưa có kanji",
    adminAddKanji: "Quản trị viên cần thêm kanji trong phần quản trị.",
    noLookLearn: "Chưa có Look & Learn",
    kanjiModeLabel: "Chế độ học Kanji",
    focusLabel: "Phạm vi từ vựng",
    resumeAsk: "Tiếp tục học từ vị trí lần trước?",
    resumeContinue: "Tiếp tục",
    resumeStartOver: "Học từ đầu",
    focusAllWords: "Tất cả",
    focusMainWords: "Từ highlighted",
    adminTabKanjiStd: "Kanji - Standard",
    adminTabKanjiLL: "Kanji - Look & Learn",
    kanjiModeStandard: "Standard",
    kanjiModeLookLearn: "Look & Learn",
    looklearnEyebrow: "Thẻ trực quan",
    looklearnNumberPlaceholder: "Ví dụ: 1-32 (N5-N4), 33-67 (N3-N2)",
    looklearnRangeNN54: "bài 1-32",
    looklearnRangeNN32: "bài 33-67",
    looklearnAdminSub: "Quản lý bộ thẻ Look & Learn - cùng cấu trúc với Kanji.",
    looklearnList: "Danh sách Look & Learn",
    noLookLearnAdmin: "Chưa có nội dung",
    noLookLearnAdminHint: "Dùng \u201cNhập JSON\u201d để nhập các tệp bài học cùng lúc, hoặc \u201cMới\u201d để thêm thủ công.",
    adminAddLookLearn: "Quản trị viên cần thêm nội dung Look & Learn trong phần quản trị.",
    loginKanji: "Đăng nhập để học kanji",
    readings: "Cách đọc",
    vocab: "Từ vựng",
    kanjiCount: "kanji",
    pickKanjiAria: "Chọn bài kanji",
    pickLookLearnAria: "Chọn bài Look & Learn",
    dictionaryHeading: "Từ điển",
    dictionarySub: "Từ vựng tiếng Nhật và tra từ điển.",
    searchPlaceholder: "Tiếng Nhật, romaji, tiếng Việt",
    searchAria: "Tra từ Nhật, romaji hoặc tiếng Việt",
    searchButton: "Tra",
    searchOptions: "Tùy chọn tra cứu",
    resultSource: "Nguồn kết quả",
    all: "Tất cả",
    searchInApp: "Tìm kiếm trong ứng dụng",
    resultsFor: "Kết quả cho",
    resultsCount: "kết quả",
    noResults: "Không tìm thấy kết quả",
    noResultsHint: "Thử từ khóa khác nhé.",
    whichWord: "Bạn muốn tra từ nào?",
    dictEmptyHint: "Tìm bằng tiếng Nhật, romaji hoặc tiếng Việt.",
    appResultsN4: "Dữ liệu N4",
    appResults: "Tìm kiếm trong ứng dụng",
    noLessonMatch: "Không tìm thấy bài học phù hợp",
    noLessonMatchHint: "Thử từ khóa khác nhé.",
    sourceNote: "Nghĩa tiếng Việt được hiển thị kèm nghĩa gốc tiếng Anh.",
    jishoLink: "Tra trên Jisho.org ↗",
    speakWord: "Đọc từ tiếng Nhật",
    someNotTranslated: "Một số nghĩa chưa dịch được; các nghĩa tiếng Anh vẫn được hiển thị.",
    translateFail: "Không thể dịch từ khóa tiếng Việt lúc này. Hãy thử lại sau.",
    dictConnectFail: "Không thể kết nối từ điển lúc này. Hãy thử lại sau.",
    dictNotFound: "Không tìm thấy từ phù hợp.",
    translatedError: "Dịch vụ dịch trả về lỗi {code}",
    translatedNoResult: "Dịch vụ dịch không trả về kết quả",
    jotobaError: "Jotoba trả về lỗi {code}",
    settingsSavedFail: "Không thể lưu cài đặt vào tài khoản. Hãy thử lại sau.",
    requiredFields: "Vui lòng kiểm tra các trường bắt buộc.",
    grammarUpdated: "Đã cập nhật mẫu câu.",
    grammarCreated: "Đã tạo mẫu câu.",
    grammarSaveDenied: "Server từ chối lưu (permission-denied). Kiểm tra vai trò admin và quyền quản lý trên Server.",
    grammarSaveFail: "Không thể lưu mẫu câu ({code}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.",
    grammarDeleted: "Đã xóa mẫu câu.",
    grammarDeleteFail: "Không thể xóa mẫu câu. Hãy thử lại sau.",
    grammarDeleteConfirm: "Xóa mẫu câu “{name}”?",
    maxExamples: "Mỗi mẫu câu có thể có tối đa 30 ví dụ.",
    maxNotes: "Mỗi mẫu câu có thể có tối đa 30 lưu ý.",
    grammarImported: "Đã nhập {count} mẫu câu{failed}.",
    grammarImportNone: "Không nhập được tệp nào. Hãy kiểm tra định dạng JSON.",
    grammarImportPartial: "Đã nhập {count} mẫu câu trước khi lỗi xảy ra.",
    kanjiUpdated: "Đã cập nhật kanji.",
    kanjiCreated: "Đã tạo kanji.",
    kanjiSaveFail: "Không thể lưu kanji ({code}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.",
    kanjiDeleted: "Đã xóa kanji.",
    kanjiDeleteFail: "Không thể xóa kanji. Hãy thử lại sau.",
    kanjiDeleteConfirm: "Xóa kanji “{name}”?",
    maxWords: "Mỗi kanji có thể có tối đa 50 từ vựng.",
    kanjiImported: "Đã nhập {count} kanji{failed}.",
    kanjiImportNone: "Không nhập được tệp nào. Hãy kiểm tra định dạng JSON.",
    kanjiImportPartial: "Đã nhập {count} kanji trước khi lỗi xảy ra.",
    lessonUpdated: "Đã cập nhật từ vựng.",
    lessonCreated: "Đã tạo từ vựng.",
    lessonSaveFail: "Không thể lưu từ vựng ({code}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.",
    lessonDeleted: "Đã xóa từ vựng.",
    lessonDeleteFail: "Không thể xóa bài học. Hãy thử lại sau.",
    lessonDeleteConfirm: "Xóa bài học “{name}”?",
    maxCards: "Mỗi bài học có thể có tối đa 100 thẻ ghi nhớ.",
    cardNeedBoth: "Thẻ {index}: nhập cả từ/cụm từ tiếng Nhật và nghĩa tiếng Việt.",
    cardInvalid: "Thẻ {index}: dữ liệu không hợp lệ.",
    cardNeedFrontBack: "Thẻ {index}: cần có front và back.",
    cardTooLong: "Thẻ {index}: nội dung vượt giới hạn cho phép.",
    lessonTitlePrompt: "Tên bài học cho \"{file}\":",
    lessonTitleDefault: "Từ vựng bài {number}",
    lessonTitleEmpty: "Chưa nhập tên bài học.",
    jsonInvalidList: "JSON phải là danh sách thẻ hoặc danh sách bài học (title + flashcards).",
    fileJsonInvalid: "Tệp {file}: JSON không hợp lệ.",
    fileImportFail: "Tệp {file}: {message}",
    fileImportBadLesson: "Tệp {file}: không nhập được (thiếu flashcards hợp lệ).",
    importSummary: "Đã nhập {lessons} bài học · {cards} thẻ{failed}.",
    importNone: "Không có bài học nào được nhập.",
    knownSaveFail: "Không thể lưu tiến độ thẻ đã thuộc. Hãy thử lại sau.",
    knownResetFail: "Không thể đặt lại tiến độ thẻ đã thuộc. Hãy thử lại sau.",
    sessionSaveFail: "Không thể ghi nhận thời gian luyện thẻ. Hãy thử lại.",
    studyTimeSaveFail: "Không thể lưu thời gian học. Hãy thử lại.",
    studentsLoadFail: "Không tải được danh sách học viên. Hãy kiểm tra quyền quản lý rồi thử lại.",
    studentsTimeFail: "Thời gian học chưa thể tải.",
    roleVerifyFail: "Không thể xác minh vai trò tài khoản; chưa thể tải danh sách học viên.",
    usersLoadFail: "Không tải được danh sách tài khoản. Hãy kiểm tra quyền quản lý rồi thử lại.",
    studentActivateConfirm: "Bạn muốn kích hoạt tài khoản {name}?",
    studentSuspendConfirm: "Bạn muốn tạm dừng tài khoản {name}?",
    studentStatusUpdated: "Đã {verb} tài khoản học viên.",
    studentStatusFail: "Không thể cập nhật trạng thái tài khoản. Hãy thử lại sau.",
    adminOnlyLevel: "Chỉ quản trị viên mới có thể thay đổi cấp độ học.",
    chooseValidLevel: "Chọn cấp độ học hợp lệ.",
    levelSaved: "Đã đặt cấp độ học tối đa: {level}.",
    levelSaveFail: "Không thể cập nhật cấp độ học. Hãy thử lại sau.",
    nameLengthInvalid: "Tên hiển thị phải có từ 1 đến 80 ký tự.",
    nameUpdated: "Đã cập nhật tên hiển thị.",
    nameSaveFail: "Không thể cập nhật tên. Hãy thử lại.",
    adminOnlyRole: "Chỉ quản trị viên mới có thể thay đổi vai trò.",
    roleChangeForbidden: "Không thể thay đổi vai trò của tài khoản này.",
    roleAlreadySet: "Vai trò này đã được thiết lập.",
    roleGrantConfirm: "Cấp quyền quản trị viên cho {name}?",
    roleRevokeConfirm: "Chuyển {name} về học viên? Họ sẽ cần được cấp cấp độ và kích hoạt lại.",
    roleGranted: "Đã cấp quyền quản trị viên. Tài khoản cần tải lại trang để áp dụng.",
    roleRevoked: "Đã chuyển tài khoản về học viên. Tài khoản cần tải lại trang để áp dụng.",
    roleSaveFail: "Không thể cập nhật vai trò. Hãy thử lại sau.",
    resetKnownConfirm: "Bỏ dấu \"đã thuộc\" của {count} thẻ trong bài này? Các thẻ sẽ xuất hiện lại từ đầu.",
    resetKnownGrammarConfirm: "Bỏ dấu \"đã thuộc\" của {count} mẫu câu trong bài này? Các thẻ sẽ xuất hiện lại từ đầu.",
    enterName: "Vui lòng nhập họ tên.",
    signupDone: "Tài khoản đã tạo và đang chờ duyệt.",
    loginSuccess: "Đăng nhập thành công.",
    resetEmailInput: "Nhập email của bạn vào ô Email trước, sau đó bấm Quên mật khẩu.",
    resetEmailSentTo: "Đã gửi email đặt lại mật khẩu tới {email}.",
    accountLoadFail: "Không thể tải tài khoản lúc này. Hãy thử lại sau.",
    connectFail: "Không thể kết nối lúc này. Hãy thử lại sau.",
    firebaseMissing: "Chưa cấu hình Firebase. Hãy điền cấu hình của dự án mới vào firebase-config.js.",
    lessonLoadFail: "Không thể tải bài học lúc này. Hãy thử lại sau.",
    authEmailInUse: "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.",
    authInvalidEmail: "Email không hợp lệ. Hãy kiểm tra lại địa chỉ email.",
    authWeakPassword: "Mật khẩu chưa đủ mạnh. Hãy chọn mật khẩu khác.",
    authInvalidCredential: "Email hoặc mật khẩu không đúng.",
    authTooMany: "Bạn đã thử quá nhiều lần. Hãy đợi một lúc rồi thử lại.",
    authNetwork: "Không thể kết nối lúc này. Hãy kiểm tra mạng và thử lại.",
    authDefault: "Không thể hoàn tất yêu cầu. Vui lòng thử lại sau.",
    adminHeading: "Quản trị",
    adminEyebrow: "QUẢN LÝ NỘI DUNG",
    adminSub: "Tạo, cập nhật và xuất bản bộ thẻ từ vựng cho người học.",
    importJson: "⇪ Nhập JSON",
    newVocab: "＋ Từ vựng mới",
    tabsLessons: "Từ vựng",
    tabsGrammar: "Ngữ pháp",
    tabsStudents: "Học viên",
    tabsRoles: "Vai trò",
    kanjiEyebrow: "QUẢN LÝ KANJI",
    kanjiAdminSub: "Quản lý kanji và từ vựng liên quan theo bài học.",
    newKanji: "＋ Kanji mới",
    grammarEyebrow: "QUẢN LÝ NGỮ PHÁP",
    grammarAdminSub: "Quản lý các mẫu câu ngữ pháp theo bài học.",
    newGrammar: "＋ Mẫu câu mới",
    rolesEyebrow: "QUẢN LÝ TÀI KHOẢN",
    rolesAdminSub: "Hệ thống chỉ có hai vai trò: quản trị viên và học viên.",
    refresh: "↻ Làm mới",
    studentsEyebrow: "QUẢN LÝ HỌC VIÊN VÀ TIẾN ĐỘ",
    studentsAdminSub: "Xem tiến độ, thời gian học và quản lý quyền truy cập.",
    lessonList: "Danh sách từ vựng",
    items: "mục",
    published: "Đã đăng",
    draft: "Bản nháp",
    editCards: "Sửa flashcards",
    deleteCards: "Xóa flashcards",
    noLessons: "Chưa có flashcards",
    noLessonsHint: "Dùng “Nhập JSON” để nhập cả tệp bài học cùng lúc, hoặc “Flashcards mới” để thêm thủ công.",
    editingCards: "Chỉnh sửa từ vựng",
    creatingCards: "Tạo từ vựng mới",
    cancelEdit: "Hủy sửa",
    requiredMark: "Các trường có dấu * là bắt buộc",
    lessonTitle: "Tên bài học *",
    lessonTitlePlaceholder: "Ví dụ: Từ vựng bài 1",
    shortDesc: "Mô tả ngắn",
    descPlaceholder: "Mục tiêu của bài học",
    publishPublic: "Xuất bản công khai",
    saveChanges: "Lưu thay đổi",
    createVocab: "Tạo từ vựng",
    cardEditorTitle: "Thẻ ghi nhớ",
    cardEditorHelp: "Thêm từ/cụm từ tiếng Nhật, cách đọc tùy chọn và nghĩa tiếng Việt. Nếu có cách đọc, thẻ sẽ hiển thị cách đọc phía trên kanji.",
    addCard: "＋ Thêm từ / cụm từ",
    cardLegend: "Thẻ",
    cardFront: "Từ / cụm từ tiếng Nhật",
    cardReading: "Cách đọc (không bắt buộc)",
    cardBack: "Nghĩa tiếng Việt",
    removeCard: "Xóa thẻ",
    cardExample: "Ví dụ: từ điển",
    grammarList: "Danh sách ngữ pháp",
    sampleCount: "mẫu câu",
    editGrammar: "Sửa mẫu câu",
    deleteGrammar: "Xóa mẫu câu",
    noGrammarAdmin: "Chưa có ngữ pháp",
    noGrammarAdminHint: "Dùng “Nhập JSON” để nhập 25 tệp bài học cùng lúc, hoặc “Mẫu câu mới” để thêm thủ công.",
    editingGrammar: "Chỉnh sửa mẫu câu",
    creatingGrammar: "Tạo mẫu câu mới",
    lessonNumber: "Bài số *",
    lessonNumberPlaceholder: "Ví dụ: 1 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)",
    orderInLesson: "Thứ tự trong bài *",
    autoFill: "Tự điền",
    levelN5: "N5 (bài 1-25)",
    levelN4: "N4 (bài 26-50)",
    levelN3: "N3 (bài 51-68)",
    levelN2: "N2 (bài 69-92)",
    levelN1: "N1 (bài 93-154)",
    grammarTitle: "Tiêu đề *",
    grammarTitlePlaceholder: "Ví dụ: N1 LÀ N2",
    pattern: "Mẫu câu (tiếng Nhật)",
    patternPlaceholder: "Ví dụ: N1はN2です。",
    vietMeaning: "Nghĩa tiếng Việt",
    meaningPlaceholder: "N1 là N2",
    howToUse: "Cách dùng",
    usagePlaceholder: "Giải thích cách dùng mẫu câu",
    examplesSection: "Ví dụ",
    examplesHelp: "Mỗi ví dụ gồm câu tiếng Nhật và nghĩa tiếng Việt.",
    addExample: "＋ Thêm ví dụ",
    exampleLegend: "Ví dụ",
    exampleJa: "Câu tiếng Nhật",
    exampleVi: "Nghĩa tiếng Việt",
    removeExample: "Xóa ví dụ",
    notesSection: "Lưu ý",
    notesHelp: "Mỗi dòng là một lưu ý riêng.",
    addNote: "＋ Thêm lưu ý",
    notePlaceholder: "Nội dung lưu ý",
    removeNote: "Xóa lưu ý",
    createGrammar: "Tạo mẫu câu",
    kanjiList: "Danh sách kanji",
    noKanjiAdmin: "Chưa có kanji",
    noKanjiAdminHint: "Dùng “Nhập JSON” để nhập các tệp bài học cùng lúc, hoặc “Kanji mới” để thêm thủ công.",
    editKanji: "Sửa kanji",
    deleteKanji: "Xóa kanji",
    editingKanji: "Chỉnh sửa kanji",
    creatingKanji: "Tạo kanji mới",
    kanjiNumber: "Bài số *",
    kanjiNumberPlaceholder: "Ví dụ: 7 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)",
    kanjiGlyph: "Chữ Kanji *",
    kanjiGlyphPlaceholder: "例: 会",
    hanViet: "Hán Việt",
    kanjiMeaning: "Nghĩa tiếng Việt",
    kanjiMeaningPlaceholder: "Gặp gỡ, Hội họp",
    kunReading: "Âm Kun",
    onReading: "Âm On",
    relatedWords: "Từ vựng liên quan",
    relatedWordsHelp: "Mỗi từ gồm chữ kanji, cách đọc và nghĩa tiếng Việt.",
    addWord: "＋ Thêm từ vựng",
    wordLegend: "Từ vựng",
    wordField: "Từ",
    wordReading: "Cách đọc",
    wordMeaning: "Nghĩa",
    removeWord: "Xóa từ",
    createKanji: "Tạo kanji",
    wordPlaceholder: "例: 会社",
    readingPlaceholder: "かいしゃ",
    wordMeaningPlaceholder: "Công ty",
    statStudents: "HỌC VIÊN",
    statRegistered: "Tài khoản đã đăng ký",
    statActive: "ĐANG HOẠT ĐỘNG",
    statPendingSuspended: "{pending} chờ duyệt · {suspended} tạm dừng",
    statAverage: "TIẾN ĐỘ TRUNG BÌNH",
    statByLevel: "Theo cấp độ được giao",
    statTotalTime: "TỔNG THỜI GIAN HỌC",
    statTimeNote: "Chỉ tính khi trang đang mở và được xem",
    studentRoster: "Danh sách học viên",
    signupViaProfile: "Đăng ký qua mục Hồ sơ",
    searchStudent: "Tìm học viên...",
    searchStudentAria: "Tìm học viên",
    noLevel: "Chưa cấp",
    pause: "Tạm dừng",
    activate: "Kích hoạt",
    noStudentsFound: "Không tìm thấy học viên",
    noStudents: "Chưa có học viên",
    searchOtherHint: "Thử tìm theo tên hoặc email khác.",
    signupHereHint: "Học viên có thể tạo tài khoản tại mục Hồ sơ trên trang học.",
    progressTitle: "Tiến độ học tập",
    lastActive: "Hoạt động gần nhất",
    lessonsDone: "Bài hoàn thành",
    progress: "Tiến độ",
    studyTime: "Thời gian học",
    status: "Trạng thái",
    maxLevelLabel: "Cấp độ tối đa được học",
    chooseLevel: "Chọn cấp độ...",
    levelN5Only: "N5 · Chỉ N5",
    levelN5N4: "N4 · N5 + N4",
    levelN5N4N3: "N3 · N5 + N4 + N3",
    levelUpToN2: "N2 · N5 + N4 + N3 + N2",
    levelUpToN1: "N1 · N5 + N4 + N3 + N2 + N1",
    studentLevelNote: "Học viên chỉ được học sau khi đã chọn cấp độ và được kích hoạt.",
    saveLevel: "Lưu cấp độ",
    maxLevelFixed: "Cấp độ tối đa: {level}",
    adminOnlyLevelNote: "Chỉ quản trị viên mới có thể thay đổi cấp độ học.",
    noCompletion: "Chưa hoàn thành bài học",
    noCompletionHint: "Tiến độ sẽ xuất hiện khi học viên hoàn thành lượt luyện flashcard.",
    completedLast: "Hoàn thành lần cuối {date}",
    studyTimeTitle: "Thời gian học",
    sessionsNote: "{count} phiên · chỉ tính khi trang đang được xem",
    noStudyTime: "Chưa có thời gian học",
    noStudyTimeHint: "Thời gian sẽ xuất hiện khi học viên luyện flashcard.",
    sessionFlashcard: "Flashcard",
    sessionLesson: "Bài học",
    sessionDone: "Hoàn thành",
    sessionEnded: "Đã kết thúc",
    sessionStudying: "Đang học",
    cardsStudied: "thẻ đã học",
    cardsKnown: "đã thuộc",
    pickStudent: "Chọn học viên để xem tiến độ",
    pickStudentHint: "Chi tiết bài đã hoàn thành sẽ hiển thị tại đây.",
    registeredAccounts: "Tài khoản đã đăng ký",
    roleToggleNote: "Chỉ có thể đổi vai trò giữa học viên và quản trị viên",
    searchAccount: "Tìm tài khoản...",
    searchAccountAria: "Tìm tài khoản",
    noAccountsFound: "Không tìm thấy tài khoản",
    noAccounts: "Chưa có tài khoản",
    accountsAppearHint: "Tài khoản học viên sẽ xuất hiện sau khi đăng ký.",
    roleStudent: "Học viên",
    roleAdmin: "Quản trị viên",
    roleOf: "Vai trò của {name}",
    save: "Lưu",
    lessonWordN: "Bài {number}",
    flashcardMode: "Flashcard",
    noClearTime: "chưa rõ thời gian",
    hourMin: "giờ",
    minute: "phút",
    second: "giây",
    manyLessons: "Nhiều bài học",
    allLessonsTitle: "Tất cả bài học",
    lessonsWord: "Bài",
    lessonN: "Bài {number}",
    lessonNumbers: "Bài {numbers}",
    grammarCardOf: "Bài {number} · {title}",
    errorTitle: "Lỗi"
  },
  en: {
    statusActive: "Active",
    statusPending: "Pending",
    statusSuspended: "Paused",
    themeNames: { dark: "Dark", light: "Light", blue: "Blue", pink: "Pink", red: "Red" },
    labels: { practice: "Vocabulary", kanji: "Kanji", grammar: "Grammar", looklearn: "Look & Learn", dictionary: "Dictionary", profile: "Profile", settings: "Settings", admin: "Admin" },
    navCaption: "STUDY SPACE",
    connecting: "Connecting...",
    connected: "Connected",
    connectedServer: "Connected to Server",
    notConfigured: "Not configured",
    cannotConnect: "Cannot connect",
    cannotLoadData: "Cannot load data",
    loginToStudy: "Sign in to study",
    guestLearner: "Guest learner",
    welcomeYou: "Welcome",
    adminRole: "Administrator",
    studentRole: "Student",
    signIn: "Sign in",
    signUp: "Sign up",
    profile: "Profile",
    settings: "Settings",
    adminNav: "Admin",
    signOut: "Sign out",
    loading: "Loading",
    verifying: "Verifying account",
    pleaseWait: "Please wait a moment.",
    mainNav: "Main navigation",
    mobileNav: "Mobile navigation",
    home: "home",
    textSizeAdjust: "Adjust text size",
    textSmaller: "Smaller text",
    textLarger: "Larger text",
    toggleTheme: "Switch theme",
    accountOptions: "Account options",
    accountMenuRole: "Role",
    aboutTitle: "Data not ready",
    loadingData: "Loading data",
    retryOrContact: "Try reloading the page or contact the administrator.",
    fontNote: "Theme and text size are saved to your account.",
    customize: "CUSTOMIZE YOUR STUDY SPACE",
    appearance: "Theme",
    current: "Current",
    chooseTheme: "Choose theme",
    fontSize: "Text size",
    kanjiReading: "Kanji reading",
    readingFront: "Front side",
    readingBack: "Back side",
    readingSideHelp: "Applies to words with kanji; words without kanji always show the reading on the front",
    readingPlacement: "Reading position",
    reverseStudy: "Reverse study",
    meaningFirst: "Meaning first",
    japaneseFirst: "Japanese first",
    reverseStudyHelp: "Show the Vietnamese meaning first when flipping cards — applies to Flashcards, Grammar and Kanji",
    reverseMode: "Reverse study mode",
    language: "Language",
    languageHelp: "Interface display language",
    adminRow: "Admin",
    adminRowHelp: "Manage lessons, kanji, grammar and students",
    openAdmin: "Open Admin →",
    accountSection: "ACCOUNT",
    login: "Sign in",
    loginEm: "ログイン",
    createAccount: "Create account",
    createAccountJp: "Create a student account to start your Japanese learning journey.",
    loginToContinue: "Sign in to continue studying.",
    createStudentAccount: "Create student account",
    adminActivateNote: "After signing up, an administrator needs to grant a level and activate your account.",
    useEmailPassword: "Use your account email and password.",
    fullName: "Full name",
    yourName: "Your name",
    email: "Email",
    password: "Password",
    atLeast6: "At least 6 characters",
    hasAccount: "Already have an account? Sign in",
    noAccount: "No account yet? Create a student account",
    forgotPassword: "Forgot password?",
    resetEmailSent: "Password reset email sent",
    resetEmailHelp: "Check your inbox (including Spam) and follow the instructions to set a new password.",
    journeyTitle: "YOUR JOURNEY",
    profileHeading: "Profile",
    profileSub: "Small steps today build tomorrow's progress.",
    defaultName: "Japanese learner",
    localAccount: "Study account on this device",
    studying: "STUDYING",
    pendingReview: "PENDING",
    suspended: "SUSPENDED",
    notGranted: "NO ACCESS YET",
    noAccessTitle: "Study access not granted",
    pendingAccount: "Your account is waiting for administrator approval.",
    suspendedAccount: "Your account is suspended. Please contact the administrator.",
    needLevelActivate: "An administrator needs to grant a study level and activate your account.",
    tipKeepGoing: "Keep up the pace",
    tip10min: "Just 10 minutes a day is enough to make steady progress.",
    tipManage: "You are in management mode",
    tipManageDesc: "Use the Admin area to manage lessons and students.",
    tipSynced: "Progress synced",
    tipSyncedDesc: "You can practice vocabulary on other devices.",
    tipWaiting: "Account awaiting access",
    tipWaitingDesc: "Vocabulary will be available once you are granted access.",
    practiceVocab: "Practice vocabulary →",
    editName: "Edit display name",
    saveName: "Save name",
    cancel: "Cancel",
    emptyLoginToStudy: "Sign in to practice",
    loginOrCreate: "Sign in or create an account",
    loginOrCreateSuffix: " to start once you are granted access.",
    emptyNoCards: "No flashcards yet",
    adminAddCards: "The administrator needs to add words/phrases with meanings in the lesson admin.",
    allLessons: "All lessons",
    lessonWord: "Lesson",
    chooseLesson: "Choose lessons",
    close: "Close",
    level: "Level",
    multiSelect: "Multi-select",
    fromLesson: "From lesson",
    toLesson: "To lesson",
    apply: "Apply",
    searchLesson: "Search lessons...",
    searchLessonAria: "Search lessons",
    noLessonFound: "No lessons found",
    clearSelection: "Clear selection",
    clearSelectionTitle: "Clear selection (study the whole level)",
    selectedCount: "lessons selected",
    noneSelected: "No lesson selected — studying the whole level",
    done: "Done",
    pickLessonAria: "Pick lessons to practice",
    vietFace: "VIETNAMESE MEANING",
    jpWordFace: "JAPANESE WORD / PHRASE",
    tapToFlip: "Tap the card to flip",
    meaningLabel: "MEANING",
    patternLabel: "PATTERN",
    tapSeePattern: "Tap the card to see the pattern",
    tapSeeMeaning: "Tap the card to see the meaning",
    vocabFace: "VOCABULARY",
    flipToSeeBack: "Flip the card to see the back",
    flipToSeeMeaning: "Flip the card to see the meaning",
    flippedCard: "Card flipped. Tap to see the Japanese word again.",
    flippedGrammar: "Card flipped. Tap to see the pattern again.",
    flippedKanji: "Card flipped. Tap to see the kanji again.",
    notKnown: "Not known",
    known: "Known",
    notKnownBadge: "Not known",
    knownBadge: "Known",
    swipeKnown: "✓ KNOWN",
    swipeNotKnown: "× NOT KNOWN",
    speakerOn: "Unmute",
    speakerOff: "Mute",
    speakerMutedTitle: "Speaker muted — press to unmute (A)",
    speakerTitle: "Press to mute (A)",
    undoLast: "↩ Undo",
    undoLastTitle: "Undo the last answer",
    undoLastCard: "↩ Undo last card",
    shuffle: "Shuffle",
    reset: "↻ Reset",
    resetRound: "↻ Reset round",
    exitStudy: "✕ Exit flashcards",
    studyHint: "← → : not/known · ↑ ↓ or Space: flip card · A: speaker",
    practiceProgress: "Round progress",
    grammarProgress: "Grammar flashcard progress",
    kanjiProgress: "Kanji flashcard progress",
    roundComplete: "Round complete",
    roundCompleteCards: "You know {known} / {total} cards. Known cards stay hidden until you press Reset.",
    roundCompleteGrammar: "You know {known} / {total} patterns. Known cards stay hidden until you press Reset.",
    roundCompleteKanji: "You know {known} / {total} words. Known cards stay hidden until you press Reset.",
    roundCompleteLookLearn: "You know {known} / {total} cards. Known cards stay hidden until you press Reset.",
    startStudy: "🎴 Flashcards",
    grammarCount: "patterns",
    grammarHeading: "Grammar",
    meaning: "Meaning",
    usage: "Usage",
    examples: "Examples",
    tables: "Conjugation tables",
    mistakes: "Common mistakes",
    notes: "⚠ Notes",
    noGrammar: "No grammar yet",
    adminAddGrammar: "The administrator needs to add grammar in the admin area.",
    loginGrammar: "Sign in to study grammar",
    pickGrammarAria: "Pick grammar lessons",
    kanjiHeading: "Kanji",
    noKanji: "No kanji yet",
    adminAddKanji: "The administrator needs to add kanji in the admin area.",
    noLookLearn: "No Look & Learn yet",
    kanjiModeLabel: "Kanji study mode",
    focusLabel: "Word scope",
    resumeAsk: "Continue from where you left off?",
    resumeContinue: "Continue",
    resumeStartOver: "Start over",
    focusAllWords: "All",
    focusMainWords: "Highlighted words",
    adminTabKanjiStd: "Kanji - Standard",
    adminTabKanjiLL: "Kanji - Look & Learn",
    kanjiModeStandard: "Standard",
    kanjiModeLookLearn: "Look & Learn",
    looklearnEyebrow: "Visual cards",
    looklearnNumberPlaceholder: "e.g. 1-32 (N5-N4), 33-67 (N3-N2)",
    looklearnRangeNN54: "lessons 1-32",
    looklearnRangeNN32: "lessons 33-67",
    looklearnAdminSub: "Manage the Look & Learn deck - same structure as Kanji.",
    looklearnList: "Look & Learn list",
    noLookLearnAdmin: "Nothing here yet",
    noLookLearnAdminHint: "Use \"Import JSON\" to import lesson files at once, or \"New\" to add manually.",
    adminAddLookLearn: "The administrator needs to add Look & Learn content in the admin area.",
    loginKanji: "Sign in to study kanji",
    readings: "Readings",
    vocab: "Vocabulary",
    kanjiCount: "kanji",
    pickKanjiAria: "Pick kanji lessons",
    pickLookLearnAria: "Pick Look & Learn lessons",
    dictionaryHeading: "Dictionary",
    dictionarySub: "Japanese vocabulary and word lookup.",
    searchPlaceholder: "Japanese, romaji, Vietnamese",
    searchAria: "Look up Japanese, romaji or Vietnamese",
    searchButton: "Search",
    searchOptions: "Search options",
    resultSource: "Result source",
    all: "All",
    searchInApp: "Search in the app",
    resultsFor: "Results for",
    resultsCount: "results",
    noResults: "No results found",
    noResultsHint: "Try another keyword.",
    whichWord: "Which word do you want to look up?",
    dictEmptyHint: "Search in Japanese, romaji or Vietnamese.",
    appResultsN4: "N4 data",
    appResults: "Search in the app",
    noLessonMatch: "No matching lessons",
    noLessonMatchHint: "Try another keyword.",
    sourceNote: "Vietnamese meanings are shown together with the original English meanings.",
    jishoLink: "Search on Jisho.org ↗",
    speakWord: "Read the Japanese word",
    someNotTranslated: "Some meanings could not be translated; English meanings are still shown.",
    translateFail: "Could not translate the Vietnamese keyword right now. Try again later.",
    dictConnectFail: "Could not connect to the dictionary right now. Try again later.",
    dictNotFound: "No matching words found.",
    translatedError: "Translation service returned error {code}",
    translatedNoResult: "Translation service returned no result",
    jotobaError: "Jotoba returned error {code}",
    settingsSavedFail: "Could not save settings to your account. Try again later.",
    requiredFields: "Please check the required fields.",
    grammarUpdated: "Grammar pattern updated.",
    grammarCreated: "Grammar pattern created.",
    grammarSaveDenied: "Server refused to save (permission-denied). Check the admin role and management permissions on the Server.",
    grammarSaveFail: "Could not save the grammar pattern ({code}). See details in the browser console.",
    grammarDeleted: "Grammar pattern deleted.",
    grammarDeleteFail: "Could not delete the grammar pattern. Try again later.",
    grammarDeleteConfirm: "Delete the pattern \"{name}\"?",
    maxExamples: "Each pattern can have up to 30 examples.",
    maxNotes: "Each pattern can have up to 30 notes.",
    grammarImported: "Imported {count} patterns{failed}.",
    grammarImportNone: "No files imported. Check the JSON format.",
    grammarImportPartial: "Imported {count} patterns before the error occurred.",
    kanjiUpdated: "Kanji updated.",
    kanjiCreated: "Kanji created.",
    kanjiSaveFail: "Could not save the kanji ({code}). See details in the browser console.",
    kanjiDeleted: "Kanji deleted.",
    kanjiDeleteFail: "Could not delete the kanji. Try again later.",
    kanjiDeleteConfirm: "Delete kanji \"{name}\"?",
    maxWords: "Each kanji can have up to 50 vocabulary words.",
    kanjiImported: "Imported {count} kanji{failed}.",
    kanjiImportNone: "No files imported. Check the JSON format.",
    kanjiImportPartial: "Imported {count} kanji before the error occurred.",
    lessonUpdated: "Vocabulary updated.",
    lessonCreated: "Vocabulary created.",
    lessonSaveFail: "Could not save the vocabulary ({code}). See details in the browser console.",
    lessonDeleted: "Vocabulary deleted.",
    lessonDeleteFail: "Could not delete the lesson. Try again later.",
    lessonDeleteConfirm: "Delete the lesson \"{name}\"?",
    maxCards: "Each lesson can have up to 100 flashcards.",
    cardNeedBoth: "Card {index}: enter both the Japanese word/phrase and the Vietnamese meaning.",
    cardInvalid: "Card {index}: invalid data.",
    cardNeedFrontBack: "Card {index}: front and back are required.",
    cardTooLong: "Card {index}: content exceeds the allowed limit.",
    lessonTitlePrompt: "Lesson title for \"{file}\":",
    lessonTitleDefault: "Vocabulary lesson {number}",
    lessonTitleEmpty: "Lesson title is required.",
    jsonInvalidList: "JSON must be a list of cards or a list of lessons (title + flashcards).",
    fileJsonInvalid: "File {file}: invalid JSON.",
    fileImportFail: "File {file}: {message}",
    fileImportBadLesson: "File {file}: could not import (missing valid flashcards).",
    importSummary: "Imported {lessons} lessons · {cards} cards{failed}.",
    importNone: "No lessons were imported.",
    knownSaveFail: "Could not save known-card progress. Try again later.",
    knownResetFail: "Could not reset known-card progress. Try again later.",
    sessionSaveFail: "Could not record flashcard study time. Try again.",
    studyTimeSaveFail: "Could not save study time. Try again.",
    studentsLoadFail: "Could not load the student list. Check management permissions and try again.",
    studentsTimeFail: "Study time could not be loaded.",
    roleVerifyFail: "Could not verify the account role; the student list is unavailable.",
    usersLoadFail: "Could not load the account list. Check management permissions and try again.",
    studentActivateConfirm: "Activate the account {name}?",
    studentSuspendConfirm: "Suspend the account {name}?",
    studentStatusUpdated: "Account {verb}.",
    studentStatusFail: "Could not update the account status. Try again later.",
    adminOnlyLevel: "Only administrators can change the study level.",
    chooseValidLevel: "Choose a valid study level.",
    levelSaved: "Maximum study level set: {level}.",
    levelSaveFail: "Could not update the study level. Try again later.",
    nameLengthInvalid: "Display name must be 1 to 80 characters.",
    nameUpdated: "Display name updated.",
    nameSaveFail: "Could not update the name. Try again.",
    adminOnlyRole: "Only administrators can change roles.",
    roleChangeForbidden: "This account's role cannot be changed.",
    roleAlreadySet: "This role is already set.",
    roleGrantConfirm: "Grant administrator role to {name}?",
    roleRevokeConfirm: "Move {name} back to student? They will need a level granted and reactivation.",
    roleGranted: "Administrator role granted. The account needs to reload the page to apply it.",
    roleRevoked: "Account moved back to student. The account needs to reload the page to apply it.",
    roleSaveFail: "Could not update the role. Try again later.",
    resetKnownConfirm: "Clear the \"known\" mark of {count} cards in this deck? They will appear again from the start.",
    resetKnownGrammarConfirm: "Clear the \"known\" mark of {count} patterns in this deck? They will appear again from the start.",
    enterName: "Please enter your full name.",
    signupDone: "Account created and pending approval.",
    loginSuccess: "Signed in successfully.",
    resetEmailInput: "Enter your email in the Email field first, then press Forgot password.",
    resetEmailSentTo: "Password reset email sent to {email}.",
    accountLoadFail: "Could not load the account right now. Try again later.",
    connectFail: "Cannot connect right now. Try again later.",
    firebaseMissing: "Firebase is not configured. Fill your new project's config into firebase-config.js.",
    lessonLoadFail: "Could not load lessons right now. Try again later.",
    authEmailInUse: "This email is already registered. Sign in or use another email.",
    authInvalidEmail: "Invalid email. Check the email address.",
    authWeakPassword: "Password is too weak. Choose another one.",
    authInvalidCredential: "Email or password is incorrect.",
    authTooMany: "Too many attempts. Wait a moment and try again.",
    authNetwork: "Cannot connect right now. Check your network and try again.",
    authDefault: "Could not complete the request. Please try again later.",
    adminHeading: "Admin",
    adminEyebrow: "CONTENT MANAGEMENT",
    adminSub: "Create, update and publish vocabulary decks for learners.",
    importJson: "⇪ Import JSON",
    newVocab: "＋ New vocabulary",
    tabsLessons: "Vocabulary",
    tabsGrammar: "Grammar",
    tabsStudents: "Students",
    tabsRoles: "Roles",
    kanjiEyebrow: "KANJI MANAGEMENT",
    kanjiAdminSub: "Manage kanji and related vocabulary by lesson.",
    newKanji: "＋ New kanji",
    grammarEyebrow: "GRAMMAR MANAGEMENT",
    grammarAdminSub: "Manage grammar patterns by lesson.",
    newGrammar: "＋ New pattern",
    rolesEyebrow: "ACCOUNT MANAGEMENT",
    rolesAdminSub: "The system has only two roles: administrator and student.",
    refresh: "↻ Refresh",
    studentsEyebrow: "STUDENT & PROGRESS MANAGEMENT",
    studentsAdminSub: "View progress, study time and manage access.",
    lessonList: "Vocabulary list",
    items: "items",
    published: "Published",
    draft: "Draft",
    editCards: "Edit flashcards",
    deleteCards: "Delete flashcards",
    noLessons: "No flashcards yet",
    noLessonsHint: "Use \"Import JSON\" to import lesson files at once, or \"New vocabulary\" to add manually.",
    editingCards: "Edit vocabulary",
    creatingCards: "Create new vocabulary",
    cancelEdit: "Cancel editing",
    requiredMark: "Fields marked * are required",
    lessonTitle: "Lesson title *",
    lessonTitlePlaceholder: "E.g.: Vocabulary lesson 1",
    shortDesc: "Short description",
    descPlaceholder: "Goal of the lesson",
    publishPublic: "Publish publicly",
    saveChanges: "Save changes",
    createVocab: "Create vocabulary",
    cardEditorTitle: "Flashcards",
    cardEditorHelp: "Add Japanese words/phrases, an optional reading and the Vietnamese meaning. If a reading exists, the card shows it above the kanji.",
    addCard: "＋ Add word / phrase",
    cardLegend: "Card",
    cardFront: "Japanese word / phrase",
    cardReading: "Reading (optional)",
    cardBack: "Vietnamese meaning",
    removeCard: "Remove card",
    cardExample: "E.g.: dictionary",
    grammarList: "Grammar list",
    sampleCount: "patterns",
    editGrammar: "Edit pattern",
    deleteGrammar: "Delete pattern",
    noGrammarAdmin: "No grammar yet",
    noGrammarAdminHint: "Use \"Import JSON\" to import 25 lesson files at once, or \"New pattern\" to add manually.",
    editingGrammar: "Edit pattern",
    creatingGrammar: "Create new pattern",
    lessonNumber: "Lesson number *",
    lessonNumberPlaceholder: "E.g.: 1 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)",
    orderInLesson: "Order in lesson *",
    autoFill: "Auto",
    levelN5: "N5 (lessons 1-25)",
    levelN4: "N4 (lessons 26-50)",
    levelN3: "N3 (lessons 51-68)",
    levelN2: "N2 (lessons 69-92)",
    levelN1: "N1 (lessons 93-154)",
    grammarTitle: "Title *",
    grammarTitlePlaceholder: "E.g.: N1 is N2",
    pattern: "Pattern (Japanese)",
    patternPlaceholder: "E.g.: N1はN2です。",
    vietMeaning: "Vietnamese meaning",
    meaningPlaceholder: "N1 is N2",
    howToUse: "Usage",
    usagePlaceholder: "Explain how to use the pattern",
    examplesSection: "Examples",
    examplesHelp: "Each example has a Japanese sentence and its Vietnamese meaning.",
    addExample: "＋ Add example",
    exampleLegend: "Example",
    exampleJa: "Japanese sentence",
    exampleVi: "Vietnamese meaning",
    removeExample: "Remove example",
    notesSection: "Notes",
    notesHelp: "Each line is a separate note.",
    addNote: "＋ Add note",
    notePlaceholder: "Note content",
    removeNote: "Remove note",
    createGrammar: "Create pattern",
    kanjiList: "Kanji list",
    noKanjiAdmin: "No kanji yet",
    noKanjiAdminHint: "Use \"Import JSON\" to import lesson files at once, or \"New kanji\" to add manually.",
    editKanji: "Edit kanji",
    deleteKanji: "Delete kanji",
    editingKanji: "Edit kanji",
    creatingKanji: "Create new kanji",
    kanjiNumber: "Lesson number *",
    kanjiNumberPlaceholder: "E.g.: 7 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)",
    kanjiGlyph: "Kanji character *",
    kanjiGlyphPlaceholder: "E.g.: 会",
    hanViet: "Sino-Vietnamese",
    kanjiMeaning: "Vietnamese meaning",
    kanjiMeaningPlaceholder: "Meeting, gathering",
    kunReading: "Kun reading",
    onReading: "On reading",
    relatedWords: "Related vocabulary",
    relatedWordsHelp: "Each word has the kanji, its reading and a Vietnamese meaning.",
    addWord: "＋ Add vocabulary",
    wordLegend: "Vocabulary",
    wordField: "Word",
    wordReading: "Reading",
    wordMeaning: "Meaning",
    removeWord: "Remove word",
    createKanji: "Create kanji",
    wordPlaceholder: "E.g.: 会社",
    readingPlaceholder: "かいしゃ",
    wordMeaningPlaceholder: "Company",
    statStudents: "STUDENTS",
    statRegistered: "Registered accounts",
    statActive: "ACTIVE",
    statPendingSuspended: "{pending} pending · {suspended} suspended",
    statAverage: "AVERAGE PROGRESS",
    statByLevel: "By assigned level",
    statTotalTime: "TOTAL STUDY TIME",
    statTimeNote: "Counted only while the page is open and visible",
    studentRoster: "Student roster",
    signupViaProfile: "Signed up via Profile",
    searchStudent: "Search students...",
    searchStudentAria: "Search students",
    noLevel: "Not granted",
    pause: "Pause",
    activate: "Activate",
    noStudentsFound: "No students found",
    noStudents: "No students yet",
    searchOtherHint: "Try another name or email.",
    signupHereHint: "Students can create an account in the Profile section of the study page.",
    progressTitle: "Study progress",
    lastActive: "Last active: {date}",
    lessonsDone: "Lessons completed",
    progress: "Progress",
    studyTime: "Study time",
    status: "Status",
    maxLevelLabel: "Maximum study level",
    chooseLevel: "Choose a level...",
    levelN5Only: "N5 · N5 only",
    levelN5N4: "N4 · N5 + N4",
    levelN5N4N3: "N3 · N5 + N4 + N3",
    levelUpToN2: "N2 · N5 + N4 + N3 + N2",
    levelUpToN1: "N1 · N5 + N4 + N3 + N2 + N1",
    studentLevelNote: "Students can study only after a level is chosen and the account is activated.",
    saveLevel: "Save level",
    maxLevelFixed: "Maximum level: {level}",
    adminOnlyLevelNote: "Only administrators can change the study level.",
    noCompletion: "No lessons completed",
    noCompletionHint: "Progress appears when the student completes flashcard rounds.",
    completedLast: "Last completed {date}",
    studyTimeTitle: "Study time",
    sessionsNote: "{count} sessions · counted only while the page is visible",
    noStudyTime: "No study time yet",
    noStudyTimeHint: "Time appears when the student practices flashcards.",
    sessionFlashcard: "Flashcard",
    sessionLesson: "Lesson",
    sessionDone: "Completed",
    sessionEnded: "Ended",
    sessionStudying: "Studying",
    cardsStudied: "cards studied",
    cardsKnown: "known",
    pickStudent: "Pick a student to see progress",
    pickStudentHint: "Completed lesson details will appear here.",
    registeredAccounts: "Registered accounts",
    roleToggleNote: "Roles can only switch between student and administrator",
    searchAccount: "Search accounts...",
    searchAccountAria: "Search accounts",
    noAccountsFound: "No accounts found",
    noAccounts: "No accounts yet",
    accountsAppearHint: "Student accounts appear after they sign up.",
    roleStudent: "Student",
    roleAdmin: "Administrator",
    roleOf: "Role of {name}",
    save: "Save",
    lessonWordN: "Lesson {number}",
    flashcardMode: "Flashcard",
    noClearTime: "unknown time",
    hourMin: "h",
    minute: "min",
    second: "s",
    manyLessons: "Multiple lessons",
    allLessonsTitle: "All lessons",
    lessonsWord: "Lesson",
    lessonN: "Lesson {number}",
    lessonNumbers: "Lesson {numbers}",
    grammarCardOf: "Lesson {number} · {title}",
    errorTitle: "Error"
  }
};

const state = {
  db: null,
  auth: null,
  authSdk: null,
  firestore: null,
  firebaseReady: false,
  authReady: false,
  adminRequested: false,
  preferenceWriteQueue: Promise.resolve(),
  textScale: 1,
  lang: "vi",
  kanjiReadingSide: "front",
  autoSpeak: true,
  meaningFirst: false,
  practiceHistory: [],
  grammarHistory: [],
  kanjiHistory: [],
  user: null,
  isAdmin: false,
  lessons: [],
  route: location.hash.replace(/^#\/?/, "").split("/")[0] || "practice",
  editId: null,
  adminTab: "lessons",
  students: [],
  selectedStudentId: null,
  studentSearch: "",
  studentError: "",
  managedUsers: [],
  roleSearch: "",
  roleError: "",
  studentProfile: null,
  authMode: "signin",
  passwordResetSent: false,
  profileNameEditing: false,
  studentSignupInProgress: false,
  practiceQueue: [],
  practiceKnown: [],
  practiceDeckSignature: "",
  practiceOriginalQueue: [],
  practiceLevel: "N5",
  practiceSelectedLessons: [],
  practiceMultiSelect: false,
  practiceShuffled: false,
  practiceRevealed: false,
  grammarLessons: [],
  grammarLevel: "N5",
  grammarSelectedNumbers: [],
  grammarMultiSelect: false,
  grammarStudyMode: false,
  grammarOpenId: null,
  grammarEditId: null,
  grammarQueue: [],
  grammarKnown: [],
  grammarDeckSignature: "",
  grammarOriginalQueue: [],
  grammarShuffled: false,
  grammarRevealed: false,
  kanjiLessons: [],
  kanjiLevel: "N5",
  kanjiSelectedNumbers: [],
  kanjiMultiSelect: false,
  kanjiStudyMode: false,
  kanjiOpenId: null,
  kanjiEditId: null,
  kanjiQueue: [],
  kanjiKnown: [],
  // Kanji page mode, derived from the route in renderKanji/renderLookLearn
  kanjiMode: "standard",
  // Look & Learn focus: false = all words, true = only highlighted (main) words
  looklearnFocusHighlight: false,
  // Resume prompt: page + saved card id awaiting the user's continue/dismiss choice
  resumePrompt: null,
  looklearnLessons: [],
  looklearnLevel: "N5-N4",
  looklearnSelectedNumbers: [],
  looklearnMultiSelect: false,
  looklearnStudyMode: false,
  looklearnOpenId: null,
  looklearnEditId: null,
  looklearnQueue: [],
  looklearnKnown: [],
  looklearnOriginalQueue: [],
  looklearnShuffled: false,
  looklearnRevealed: false,
  looklearnHistory: [],
  knownProgress: { flashcards: new Set(), grammar: new Set(), kanji: new Set() },
  contentVersion: 0,
  contentCacheValid: false,
  kanjiDeckSignature: "",
  kanjiOriginalQueue: [],
  kanjiShuffled: false,
  kanjiRevealed: false,
  lessonPickerOpen: null,
  lessonPickerSearch: "",
  learningSession: null,
  learningSessionQueue: Promise.resolve(),
  learningSessionInterval: null,
  dictionaryResults: [],
  dictionaryAppResults: [],
  dictionaryQuery: "",
  dictionarySource: "all",
  dictionaryExternalUrl: "",
  dictionaryAppSearchActive: false,
  dictionaryTranslationWarning: "",
  dictionaryRequestId: 0,
  dataError: ""
};

const view = document.querySelector("#app-view");
// t(key, params): translate a UI string for the current language; params fill {placeholders}
const t = (key, params = {}) => {
  const table = STRINGS[state.lang] || STRINGS.vi;
  let text = table[key] ?? STRINGS.vi[key] ?? key;
  Object.entries(params).forEach(([name, value]) => {
    text = text.split(`{${name}}`).join(String(value));
  });
  return text;
};
// themeName/label helpers read the active language at call time
const themeName = (theme) => (STRINGS[state.lang] || STRINGS.vi).themeNames[theme] || theme;
const routeLabel = (route) => (STRINGS[state.lang] || STRINGS.vi).labels[route] || route;
// Static chrome in index.html (sidebar, topbar, menus) is translated in place
function applyStaticChrome() {
  document.documentElement.lang = state.lang;
  document.title = state.lang === "en" ? "t-JP · Japanese Vocabulary" : "t-JP · Từ vựng tiếng Nhật";
  const setText = (selector, text) => {
    const el = document.querySelector(selector);
    if (el) el.textContent = text;
  };
  const setAttr = (selector, attr, text) => {
    document.querySelectorAll(selector).forEach((el) => el.setAttribute(attr, text));
  };
  setText(".nav-caption", t("navCaption"));
  document.querySelectorAll('.side-nav [data-nav] span:last-child').forEach((el) => {
    el.textContent = routeLabel(el.closest("[data-nav]").dataset.nav);
  });
  document.querySelectorAll('.mobile-nav [data-nav] small').forEach((el) => {
    el.textContent = routeLabel(el.closest("[data-nav]").dataset.nav);
  });
  setAttr(".side-nav", "aria-label", t("mainNav"));
  setAttr(".mobile-nav", "aria-label", t("mobileNav"));
  setAttr(".brand", "aria-label", `t-JP - ${t("home")}`);
  setAttr(".text-size-controls", "aria-label", t("textSizeAdjust"));
  setAttr("#text-smaller", "aria-label", t("textSmaller"));
  setAttr("#text-smaller", "title", t("textSmaller"));
  setAttr("#text-larger", "aria-label", t("textLarger"));
  setAttr("#text-larger", "title", t("textLarger"));
  setAttr("#theme-button", "aria-label", t("toggleTheme"));
  setAttr("#theme-button", "title", t("toggleTheme"));
  setAttr(".account-menu", "aria-label", t("accountOptions"));
  setText("#account-signin span", t("signIn"));
  setText("#account-signup span", t("signUp"));
  setText("#account-profile span", t("profile"));
  setText("#account-admin span", t("adminNav"));
  setText("#account-settings span", t("settings"));
  setText("#account-signout span", t("signOut"));
  setAttr("#signout-button", "aria-label", t("signOut"));
  setAttr("#signout-button", "title", t("signOut"));
  setAttr("#account-admin", "title", t("adminNav"));
}
const levelOrder = ["N5", "N4", "N3", "N2", "N1"];
const allowedLevels = (maxLevel) => {
  const maxLevelIndex = levelOrder.indexOf(maxLevel);
  return maxLevelIndex < 0 ? [] : levelOrder.slice(0, maxLevelIndex + 1);
};
const hasManagementAccess = () => state.isAdmin;
const studentStatusLabel = (status) => status === "active" ? t("statusActive") : status === "pending" ? t("statusPending") : t("statusSuspended");
const studentAccessReady = () => state.studentProfile?.status === "active" && allowedLevels(state.studentProfile.maxLevel).length > 0;
const accessibleLessons = () => {
  if (hasManagementAccess()) return state.lessons;
  if (!state.user) return [];
  const levels = allowedLevels(state.studentProfile?.maxLevel);
  // N4 fallback matches the lesson form default - legacy lessons missing the level field stay visible
  return state.lessons.filter((lesson) => lesson.published !== false && levels.includes(lesson.level || "N4"));
};
// Stable progress keys: level prefix keeps "known" marks valid if lesson numbering changes later
const knownLevelPrefix = (level) => String(level || "N5").trim().toLowerCase() || "n5";
const lessonPracticeCards = (lesson) => {
  const cards = Array.isArray(lesson.flashcards)
    ? lesson.flashcards
    : typeof lesson.flashcardBack === "string" && lesson.flashcardBack.trim()
      ? [{ front: lesson.japanese, back: lesson.flashcardBack }]
      : [];
  return cards
    .filter((card) => card && typeof card.front === "string" && card.front.trim() && typeof card.back === "string" && card.back.trim())
    .map((card) => ({
      ...card,
      reading: typeof card.reading === "string" ? card.reading.trim() : "",
      id: `${knownLevelPrefix(lesson.level)}-${lesson.id}:${card.front.trim()}`,
      lessonTitle: lesson.title,
      level: lesson.level
    }));
};
const practiceLessonOptions = () => accessibleLessons()
  .filter((lesson) => lesson.published !== false && lessonPracticeCards(lesson).length)
  .sort((left, right) => (left.order || 0) - (right.order || 0));
// Lesson picker: pick a level first, then lessons (single / multi / range). Nothing selected = study the whole level.
const pickerFields = {
  practice: { level: "practiceLevel", selected: "practiceSelectedLessons", multi: "practiceMultiSelect", signature: "practiceDeckSignature" },
  grammar: { level: "grammarLevel", selected: "grammarSelectedNumbers", multi: "grammarMultiSelect", signature: "grammarDeckSignature" },
  kanji: { level: "kanjiLevel", selected: "kanjiSelectedNumbers", multi: "kanjiMultiSelect", signature: "kanjiDeckSignature" },
  looklearn: { level: "looklearnLevel", selected: "looklearnSelectedNumbers", multi: "looklearnMultiSelect", signature: "looklearnDeckSignature" }
};
const practiceLevels = () => {
  const levels = [...new Set(practiceLessonOptions().map((lesson) => lesson.level || "N5"))];
  return levelOrder.filter((level) => levels.includes(level));
};
const selectedPracticeLevel = () => practiceLevels().includes(state.practiceLevel) ? state.practiceLevel : practiceLevels()[0] || "N5";
const practiceLessonsForLevel = (level) => practiceLessonOptions().filter((lesson) => (lesson.level || "N5") === level);
const practicePickerLessons = () => practiceLessonsForLevel(selectedPracticeLevel())
  .map((lesson, index) => ({ key: lesson.id, number: lesson.order || index + 1, label: lesson.title || t("sessionLesson"), title: lesson.title }));
const selectedPracticeLessonKeys = () => {
  const validKeys = new Set(practicePickerLessons().map((lesson) => lesson.key));
  return state.practiceSelectedLessons.filter((key) => validKeys.has(key));
};
const practiceFlashcards = () => {
  const selected = new Set(selectedPracticeLessonKeys());
  return practiceLessonsForLevel(selectedPracticeLevel())
    .filter((lesson) => !selected.size || selected.has(lesson.id))
    .flatMap(lessonPracticeCards);
};
// Grammar helpers: deterministic doc id per (lesson, order) keeps imports idempotent
const grammarDocId = (lessonNumber, order) => `bai-${String(lessonNumber).padStart(2, "0")}-${String(order).padStart(2, "0")}`;
// Vocabulary lessons: deterministic doc id from the title keeps re-imports idempotent
// (same title overwrites instead of creating a duplicate lesson)
const lessonDocId = (title) => {
  const slug = String(title || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9\u4e00-\u9faf\u3040-\u30ff]+/g, "-").replace(/^-+|-+$/g, "");
  return `lesson-${slug || `n-${Date.now()}`}`.slice(0, 120);
};
// Lesson numbers are disjoint per level (same as kanji): N5=1..25, N4=26..50, N3=51..68, N2=69..92, N1=93..154
const levelFromLessonNumber = (lessonNumber) => {
  const n = Number(lessonNumber) || 0;
  if (n <= 25) return "N5";
  if (n <= 50) return "N4";
  if (n <= 68) return "N3";
  if (n <= 92) return "N2";
  return "N1";
};
const accessibleGrammar = () => {
  if (hasManagementAccess()) return state.grammarLessons;
  if (!state.user || !studentAccessReady()) return [];
  return state.grammarLessons.filter((item) => item.published !== false);
};
// Grammar data may lack the level field - default N5; once level is added to JSON it filters automatically
const grammarItemLevel = (item) => item.level || "N5";
const grammarLevels = () => {
  const levels = [...new Set(accessibleGrammar().map(grammarItemLevel))];
  return levelOrder.filter((level) => levels.includes(level));
};
const selectedGrammarLevel = () => grammarLevels().includes(state.grammarLevel) ? state.grammarLevel : grammarLevels()[0] || "N5";
const grammarLessonNumbers = (level = selectedGrammarLevel()) => [...new Set(accessibleGrammar().filter((item) => grammarItemLevel(item) === level).map((item) => Number(item.lessonNumber) || 0))].sort((left, right) => left - right);
const grammarPickerLessons = () => grammarLessonNumbers().map((number) => ({ key: String(number), number, label: "", title: t("lessonN", { number }) }));
const selectedGrammarNumbers = () => {
  const valid = new Set(grammarLessonNumbers());
  return state.grammarSelectedNumbers.map(Number).filter((number) => valid.has(number));
};
const grammarPoints = () => {
  const selected = new Set(selectedGrammarNumbers());
  const level = selectedGrammarLevel();
  return accessibleGrammar().filter((item) => grammarItemLevel(item) === level && (!selected.size || selected.has(Number(item.lessonNumber) || 0)));
};
// Kanji helpers: deterministic doc id per (lesson, order) keeps imports idempotent
const kanjiDocId = (lessonNumber, order) => `bai-${String(lessonNumber).padStart(2, "0")}-${String(order).padStart(2, "0")}`;
// Progress key for grammar/kanji cards: level-prefixed doc id (study queue keeps plain doc ids)
const knownItemKey = (point) => `${knownLevelPrefix(point.level)}-${point.id}`;
// Kanji study cards = each vocabulary word of a kanji (word + reading + meaning).
// A kanji with no vocabulary falls back to a single card for the kanji itself.
// options.wordFilter narrows which words become cards (Look & Learn highlight mode);
// card ids keep the ORIGINAL word index so known marks survive filter toggles.
const kanjiStudyCards = (points, options = {}) => points.flatMap((point) => {
  const words = (Array.isArray(point.words) ? point.words : [])
    .map((word, index) => ({ word, index }))
    .filter((entry) => entry.word && String(entry.word.word || "").trim() && (!options.wordFilter || options.wordFilter(entry.word)))
    .map((entry) => ({
      id: `${point.id}:w${entry.index}`,
      pointId: point.id,
      word: String(entry.word.word).trim(),
      reading: String(entry.word.reading || "").trim(),
      meaning: String(entry.word.meaning || "").trim(),
      kanji: String(point.kanji || "").trim(),
      hanViet: String(point.hanViet || "").trim(),
      lessonNumber: Number(point.lessonNumber) || 0,
      level: point.level
    }));
  if (words.length) return words;
  return [{
    id: point.id,
    pointId: point.id,
    word: String(point.kanji || "").trim(),
    reading: String(point.onReading || point.kunReading || "").trim(),
    meaning: String(point.meaning || "").trim(),
    kanji: String(point.kanji || "").trim(),
    hanViet: String(point.hanViet || "").trim(),
    lessonNumber: Number(point.lessonNumber) || 0,
    level: point.level
  }];
});
// Known key for kanji cards: tracked per vocabulary word (id = pointId + word index)
const kanjiCardKey = (card) => `${knownLevelPrefix(card.level)}-${card.id}`;
const accessibleKanji = () => {
  if (hasManagementAccess()) return state.kanjiLessons;
  if (!state.user || !studentAccessReady()) return [];
  return state.kanjiLessons.filter((item) => item.published !== false);
};
// Kanji data may lack the level field - default N5; once level is added to JSON it filters automatically
const kanjiItemLevel = (item) => item.level || "N5";
const kanjiLevels = () => {
  const levels = [...new Set(accessibleKanji().map(kanjiItemLevel))];
  return levelOrder.filter((level) => levels.includes(level));
};
const selectedKanjiLevel = () => kanjiLevels().includes(state.kanjiLevel) ? state.kanjiLevel : kanjiLevels()[0] || "N5";
const kanjiLessonNumbers = (level = selectedKanjiLevel()) => [...new Set(accessibleKanji().filter((item) => kanjiItemLevel(item) === level).map((item) => Number(item.lessonNumber) || 0))].sort((left, right) => left - right);
const kanjiPickerLessons = () => kanjiLessonNumbers().map((number) => ({ key: String(number), number, label: "", title: t("lessonN", { number }) }));
const selectedKanjiNumbers = () => {
  const valid = new Set(kanjiLessonNumbers());
  return state.kanjiSelectedNumbers.map(Number).filter((number) => valid.has(number));
};
const kanjiPoints = () => {
  const selected = new Set(selectedKanjiNumbers());
  const level = selectedKanjiLevel();
  return accessibleKanji().filter((item) => kanjiItemLevel(item) === level && (!selected.size || selected.has(Number(item.lessonNumber) || 0)));
};
// Look & Learn: identical structure to Kanji (lessons -> study cards per vocabulary word).
// Levels come in pairs with continuous numbering: N5-N4 = lessons 1-32, N3-N2 = lessons 33-67.
const looklearnDocId = kanjiDocId;
const looklearnLevelFromLesson = (lessonNumber) => {
  const n = Number(lessonNumber) || 0;
  if (n <= 32) return "N5-N4";
  if (n <= 67) return "N3-N2";
  return "N1";
};
const accessibleLookLearn = () => {
  if (hasManagementAccess()) return state.looklearnLessons;
  if (!state.user || !studentAccessReady()) return [];
  return state.looklearnLessons.filter((item) => item.published !== false);
};
// Legacy entries may carry a single level (N5/N4/N3/N2) - fold them into the pair groups
const looklearnItemLevel = (item) => {
  const level = item.level || looklearnLevelFromLesson(item.lessonNumber);
  if (level === "N5" || level === "N4") return "N5-N4";
  if (level === "N3" || level === "N2") return "N3-N2";
  return level;
};
const looklearnLevels = () => {
  const levels = [...new Set(accessibleLookLearn().map(looklearnItemLevel))];
  return ["N5-N4", "N3-N2", "N1"].filter((level) => levels.includes(level));
};
const selectedLookLearnLevel = () => looklearnLevels().includes(state.looklearnLevel) ? state.looklearnLevel : looklearnLevels()[0] || "N5-N4";
const looklearnLessonNumbers = (level = selectedLookLearnLevel()) => [...new Set(accessibleLookLearn().filter((item) => looklearnItemLevel(item) === level).map((item) => Number(item.lessonNumber) || 0))].sort((left, right) => left - right);
const looklearnPickerLessons = () => looklearnLessonNumbers().map((number) => ({ key: String(number), number, label: "", title: t("lessonN", { number }) }));
const selectedLookLearnNumbers = () => {
  const valid = new Set(looklearnLessonNumbers());
  return state.looklearnSelectedNumbers.map(Number).filter((number) => valid.has(number));
};
const looklearnPoints = () => {
  const selected = new Set(selectedLookLearnNumbers());
  const level = selectedLookLearnLevel();
  return accessibleLookLearn().filter((item) => looklearnItemLevel(item) === level && (!selected.size || selected.has(Number(item.lessonNumber) || 0)));
};
// Look & Learn "focus on highlight": single filter shared by study cards and the
// detail word list so both never diverge. main===true marks a highlighted word.
const looklearnWordIsMain = (word) => word?.main === true;
const filterLookLearnWords = (words) => (state.looklearnFocusHighlight
  ? (Array.isArray(words) ? words : []).filter(looklearnWordIsMain)
  : (Array.isArray(words) ? words : []));
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
// Grammar data carries <ruby>kanji<rt>kana</rt></ruby> markup. Render it safely:
// escape everything first, then restore only whitelisted ruby/rt tag pairs.
const renderRuby = (value = "") => escapeHtml(value)
  .replace(/&lt;ruby&gt;((?:(?!&lt;ruby&gt;).)*?)&lt;rt&gt;((?:(?!&lt;\/rt&gt;).)*?)&lt;\/rt&gt;&lt;\/ruby&gt;/g, '<ruby>$1<rt>$2</rt></ruby>');
// Plain-text version for TTS: ruby base only (drop the reading annotations and tags)
const stripRuby = (value = "") => String(value).replace(/<ruby>(.*?)<rt>.*?<\/rt><\/ruby>/g, "$1");

const routeFromHash = () => (location.hash.replace(/^#\/?/, "").split("/")[0] || "practice");
const setRoute = (route) => { location.hash = `/${route}`; };

function showToast(message, kind = "") {
  const toast = document.createElement("div");
  toast.className = `toast ${kind}`;
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  window.setTimeout(() => toast.remove(), 4200);
}

function authErrorMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return t("authEmailInUse");
    case "auth/invalid-email":
      return t("authInvalidEmail");
    case "auth/weak-password":
      return t("authWeakPassword");
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return t("authInvalidCredential");
    case "auth/too-many-requests":
      return t("authTooMany");
    case "auth/network-request-failed":
      return t("authNetwork");
    default:
      return t("authDefault");
  }
}

function adjustTextScale(change) {
  state.textScale = Math.min(1.6, Math.max(0.8, Number((state.textScale + change).toFixed(2))));
  document.documentElement.style.setProperty("--ui-scale", String(state.textScale));
  localStorage.setItem("haru-text-scale", String(state.textScale));
}

function applyStoredPreferences(preferences) {
  if (preferences?.lang === "vi" || preferences?.lang === "en") {
    state.lang = preferences.lang;
    localStorage.setItem("haru-lang", preferences.lang);
  }
  if (preferences?.kanjiReadingSide === "front" || preferences?.kanjiReadingSide === "back") {
    state.kanjiReadingSide = preferences.kanjiReadingSide;
    localStorage.setItem("haru-kanji-reading-side", preferences.kanjiReadingSide);
  }
  if (preferences?.meaningFirst === true || preferences?.meaningFirst === false) {
    state.meaningFirst = preferences.meaningFirst;
    localStorage.setItem("haru-meaning-first", preferences.meaningFirst ? "1" : "");
  }
  if (preferences?.autoSpeak === true || preferences?.autoSpeak === false) {
    state.autoSpeak = preferences.autoSpeak;
    localStorage.setItem("haru-auto-speak", preferences.autoSpeak ? "1" : "");
  }
  const textScale = Number(preferences?.textScale);
  if (!themeOrder.includes(preferences?.theme) || !Number.isFinite(textScale) || textScale < 0.8 || textScale > 1.6) return false;
  document.documentElement.dataset.theme = preferences.theme;
  state.textScale = textScale;
  document.documentElement.style.setProperty("--ui-scale", String(textScale));
  localStorage.setItem("haru-theme", preferences.theme);
  localStorage.setItem("haru-text-scale", String(textScale));
  return true;
}

async function savePreferencesToAccount() {
  if (!state.user || !state.firestore) return;
  const userId = state.user.uid;
  const firestore = state.firestore;
  const db = state.db;
  const preferences = {
    theme: themeOrder.includes(document.documentElement.dataset.theme)
      ? document.documentElement.dataset.theme
      : "dark",
    textScale: state.textScale,
    lang: state.lang === "en" ? "en" : "vi",
    kanjiReadingSide: state.kanjiReadingSide === "back" ? "back" : "front",
    meaningFirst: state.meaningFirst === true,
    autoSpeak: state.autoSpeak !== false
  };
  const previousWrite = state.preferenceWriteQueue;
  const currentWrite = previousWrite.catch(() => {}).then(() =>
    firestore.updateDoc(firestore.doc(db, "users", userId), { preferences })
  );
  state.preferenceWriteQueue = currentWrite;
  try {
    await currentWrite;
  } catch (error) {
    showToast(t("settingsSavedFail"), "error");
  }
}

function setConnection(connected, label) {
  document.querySelector("#connection-label").textContent = label;
  document.querySelector("#connection-dot").classList.toggle("online", connected);
}

function closeAccountMenu(focusTrigger = false) {
  const menu = document.querySelector("#account-menu");
  const trigger = document.querySelector("#profile-shortcut");
  if (!menu || !trigger) return;
  menu.hidden = true;
  trigger.setAttribute("aria-expanded", "false");
  if (focusTrigger) trigger.focus();
}

function updateUserChrome() {
  const displayName = state.user?.displayName || state.user?.email || t("guestLearner");
  document.querySelector("#sidebar-user-name").textContent = displayName;
  document.querySelector("#top-user-name").textContent = displayName;
  document.querySelector("#sidebar-user-sub").textContent = state.isAdmin ? t("adminRole") : (state.user ? t("studentRole") : t("welcomeYou"));
  document.querySelector("#sidebar-avatar").textContent = displayName.slice(0, 1).toLocaleUpperCase();
  document.querySelector("#signout-button").hidden = !state.user;
  document.querySelector("#account-signin").hidden = Boolean(state.user);
  document.querySelector("#account-signup").hidden = Boolean(state.user);
  document.querySelector("#account-profile").hidden = !state.user;
  document.querySelector("#account-settings").hidden = !state.user;
  document.querySelector("#account-admin").hidden = !state.authReady || !state.user || !hasManagementAccess();
  document.querySelector("#account-menu-divider").hidden = !state.user;
  document.querySelector("#account-signout").hidden = !state.user;
  document.querySelectorAll('[data-nav="kanji"]').forEach((item) => {
    item.hidden = !state.authReady || !state.user;
  });
  document.querySelectorAll('[data-nav="grammar"]').forEach((item) => {
    item.hidden = !state.authReady || !state.user;
  });
  document.querySelectorAll('[data-nav="dictionary"]').forEach((item) => {
    item.hidden = !state.authReady || !state.user;
  });
  applyStaticChrome();
}

function render() {
  if (!routeLabel(state.route)) state.route = "practice";
  if (["admin", "settings", "dictionary", "grammar", "kanji", "looklearn"].includes(state.route) && !state.authReady) {
    document.querySelector("#page-label").textContent = t("loading");
    updateUserChrome();
    view.innerHTML = `<div class="setup-notice"><span class="notice-symbol">i</span><div><strong>${t("verifying")}</strong><p>${t("pleaseWait")}</p></div></div>`;
    return;
  }
  if (["dictionary", "settings", "grammar", "kanji", "looklearn"].includes(state.route) && !state.user) {
    setRoute("profile");
    return;
  }
  if (state.route === "admin" && !hasManagementAccess()) {
    state.adminRequested = !state.user;
    setRoute(state.user ? "practice" : "profile");
    return;
  }
  // Study pages show the Japanese subtitle in the topbar instead of a duplicated in-page heading
  const pageEm = { practice: "練習", grammar: "文法", kanji: "漢字", looklearn: "見学" }[state.route];
  const pageLabel = document.querySelector("#page-label");
  if (state.route === "profile" && !state.user) pageLabel.textContent = t("login");
  else pageLabel.innerHTML = `${escapeHtml(routeLabel(state.route))}${pageEm ? ` <em lang="ja">${pageEm}</em>` : ""}`;
  // Look & Learn lives under the Kanji nav item
  document.querySelectorAll("[data-nav]").forEach((item) => item.classList.toggle("active", item.dataset.nav === state.route || (state.route === "looklearn" && item.dataset.nav === "kanji")));
  updateUserChrome();
  if (state.route === "practice") view.innerHTML = renderPractice();
  if (state.route === "grammar") view.innerHTML = renderGrammar();
  if (state.route === "kanji") view.innerHTML = renderKanji();
  if (state.route === "looklearn") view.innerHTML = renderLookLearn();
  if (state.route === "dictionary") view.innerHTML = renderDictionary();
  if (state.route === "profile") view.innerHTML = renderProfile();
  if (state.route === "settings") view.innerHTML = renderSettings();
  if (state.route === "admin") view.innerHTML = renderAdmin();
  const greetingDay = view.querySelector(".welcome-row .eyebrow");
  if (greetingDay) greetingDay.innerHTML = `<span class="eyebrow-line"></span>${new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toLocaleUpperCase(state.lang === "en" ? "en-US" : "vi-VN")}`;
}

function renderSetupNotice() {
  const notice = state.dataError
    ? `<strong>${t("aboutTitle")}</strong><p>${escapeHtml(state.dataError)} ${t("retryOrContact")}</p>`
    : `<strong>${t("loadingData")}</strong><p>${t("pleaseWait")}</p>`;
  return `<div class="setup-notice"><span class="notice-symbol">i</span><div>${notice}</div></div>`;
}

// Resume position: remember the last studied card per page so returning to the same
// deck can offer "continue where you left off". Stored in localStorage as
// haru-resume-<page> = { signature, cardId }. Cleared when the deck is reset/finished.
const RESUME_PAGES = ["practice", "grammar", "kanji", "looklearn"];
const resumeStorageKey = (page) => `haru-resume-${page}`;
const readResumePosition = (page) => {
  try {
    const raw = JSON.parse(localStorage.getItem(resumeStorageKey(page)) || "null");
    return raw && typeof raw.signature === "string" && typeof raw.cardId === "string" ? raw : null;
  } catch {
    return null;
  }
};
const writeResumePosition = (page, signature, cardId) => {
  try {
    localStorage.setItem(resumeStorageKey(page), JSON.stringify({ signature, cardId }));
  } catch { /* storage full - resume is best-effort */ }
};
const clearResumePosition = (page) => {
  try {
    localStorage.removeItem(resumeStorageKey(page));
  } catch { /* ignore */ }
};

// Called right after a deck sync inside render: if a saved position exists for this
// exact deck and it still points to a queued card, offer to continue from there (once).
const maybeOfferResume = (page, signature, queue, cardIdOf) => {
  if (state.resumePrompt) return; // a prompt is already pending
  const saved = readResumePosition(page);
  if (!saved || saved.signature !== signature || saved.cardId === queue[0]) return;
  if (!queue.includes(saved.cardId)) {
    clearResumePosition(page);
    return;
  }
  state.resumePrompt = { page, signature, cardId: saved.cardId };
};

// Banner shown at the top of the study deck when a saved position exists
const renderResumeBanner = () => {
  if (!state.resumePrompt) return "";
  return `<div class="resume-banner" role="status"><span aria-hidden="true">↻</span><span>${t("resumeAsk")}</span><button type="button" class="button button-primary resume-yes" data-action="resume-continue">${t("resumeContinue")}</button><button type="button" class="text-button resume-no" data-action="resume-dismiss">${t("resumeStartOver")}</button></div>`;
};

function syncPracticeDeck(cards) {
  const signature = JSON.stringify(cards.map((card) => [card.id, card.front, card.reading, card.back]));
  if (state.practiceDeckSignature === signature) return;
  state.practiceDeckSignature = signature;
  const known = state.knownProgress.flashcards;
  state.practiceQueue = cards.filter((card) => !known.has(card.id)).map((card) => card.id);
  state.practiceOriginalQueue = cards.map((card) => card.id);
  state.practiceKnown = cards.filter((card) => known.has(card.id)).map((card) => card.id);
  state.practiceShuffled = false;
  state.practiceRevealed = false;
  state.practiceHistory = [];
}

function syncGrammarDeck(points) {
  const signature = JSON.stringify(points.map((point) => [point.id, point.pattern, point.meaning, point.title]));
  if (state.grammarDeckSignature === signature) return;
  state.grammarDeckSignature = signature;
  const known = state.knownProgress.grammar;
  state.grammarQueue = points.filter((point) => !known.has(knownItemKey(point))).map((point) => point.id);
  state.grammarOriginalQueue = points.map((point) => point.id);
  state.grammarKnown = points.filter((point) => known.has(knownItemKey(point))).map((point) => point.id);
  state.grammarShuffled = false;
  state.grammarRevealed = false;
  state.grammarHistory = [];
}

function syncKanjiDeck(points) {
  const cards = kanjiStudyCards(points);
  const signature = JSON.stringify(cards.map((card) => [card.id, card.word, card.reading, card.meaning]));
  if (state.kanjiDeckSignature === signature) return;
  state.kanjiDeckSignature = signature;
  const known = state.knownProgress.kanji;
  state.kanjiQueue = cards.filter((card) => !known.has(kanjiCardKey(card))).map((card) => card.id);
  state.kanjiOriginalQueue = cards.map((card) => card.id);
  state.kanjiKnown = cards.filter((card) => known.has(kanjiCardKey(card))).map((card) => card.id);
  state.kanjiShuffled = false;
  state.kanjiRevealed = false;
  state.kanjiHistory = [];
}

function syncLookLearnDeck(points) {
  const cards = kanjiStudyCards(points, { wordFilter: state.looklearnFocusHighlight ? looklearnWordIsMain : null });
  const signature = JSON.stringify(cards.map((card) => [card.id, card.word, card.reading, card.meaning]));
  if (state.looklearnDeckSignature === signature) return;
  state.looklearnDeckSignature = signature;
  const known = state.knownProgress.looklearn;
  state.looklearnQueue = cards.filter((card) => !known.has(kanjiCardKey(card))).map((card) => card.id);
  state.looklearnOriginalQueue = cards.map((card) => card.id);
  state.looklearnKnown = cards.filter((card) => known.has(kanjiCardKey(card))).map((card) => card.id);
  state.looklearnShuffled = false;
  state.looklearnRevealed = false;
  state.looklearnHistory = [];
}

const lessonPickerSummary = (lessons, selectedKeys) => {
  if (!selectedKeys.length) return t("allLessons");
  if (selectedKeys.length === 1) {
    const lesson = lessons.find((item) => item.key === selectedKeys[0]);
    if (lesson?.title) return lesson.title.length > 30 ? `${lesson.title.slice(0, 29)}…` : lesson.title;
  }
  const byKey = new Map(lessons.map((lesson) => [lesson.key, lesson.number]));
  const numbers = selectedKeys.map((key) => byKey.get(key)).filter((number) => Number.isFinite(number)).sort((left, right) => left - right);
  if (!numbers.length) return t("allLessons");
  const runs = [];
  let start = numbers[0];
  let prev = numbers[0];
  for (const number of numbers.slice(1)) {
    if (number === prev + 1) {
      prev = number;
      continue;
    }
    runs.push(start === prev ? `${start}` : `${start}–${prev}`);
    start = prev = number;
  }
  runs.push(start === prev ? `${start}` : `${start}–${prev}`);
  const text = `${t("lessonWord")} ${runs.join(", ")}`;
  return text.length > 34 ? `${t("lessonWord")} ${numbers[0]}–${numbers[numbers.length - 1]}…` : text;
};

function renderLessonPicker(page, { levels, level, lessons, selectedKeys, multiSelect, ariaLabel }) {
  const selectedSet = new Set(selectedKeys);
  const summary = lessonPickerSummary(lessons, selectedKeys);
  const trigger = `<button type="button" class="lesson-picker-trigger" data-action="${page}-picker-open" aria-haspopup="dialog" aria-expanded="${state.lessonPickerOpen === page}"><span aria-hidden="true">📖</span><strong>${escapeHtml(level)}</strong><span aria-hidden="true">·</span><span>${escapeHtml(summary)}</span><span class="lesson-picker-caret" aria-hidden="true">▾</span></button>`;
  if (state.lessonPickerOpen !== page) return `<div class="lesson-picker">${trigger}</div>`;
  const query = state.lessonPickerSearch.trim().toLocaleLowerCase();
  const visibleLessons = query
    ? lessons.filter((lesson) => String(lesson.number).includes(query) || (lesson.title || `${t("lessonWord")} ${lesson.number}`).toLocaleLowerCase().includes(query))
    : lessons;
  const numbers = lessons.map((lesson) => lesson.number);
  const minNumber = Math.min(...numbers);
  const maxNumber = Math.max(...numbers);
  const levelChips = levels.map((item) => `<button type="button" class="lesson-chip lesson-chip-level${item === level ? " is-selected" : ""}" data-action="${page}-level" data-level="${item}" aria-pressed="${item === level}">${item}</button>`).join("");
  // Look & Learn only: sliding switch between all words and highlighted (main) words
  const focusChip = page === "looklearn"
    ? `<button type="button" class="focus-switch${state.looklearnFocusHighlight ? " on" : ""}" data-action="set-looklearn-focus" data-focus="${state.looklearnFocusHighlight ? "all" : "main"}" role="switch" aria-checked="${state.looklearnFocusHighlight}" title="${t("focusLabel")}"><span class="focus-switch-track"><span class="focus-switch-label">${state.looklearnFocusHighlight ? t("focusMainWords") : t("focusAllWords")}</span><span class="focus-switch-thumb"></span></span></button>`
    : "";
  const lessonChips = visibleLessons.length ? visibleLessons.map((lesson) => {
    const isSelected = selectedSet.has(lesson.key);
    const name = lesson.title || `${t("lessonWord")} ${lesson.number}`;
    return `<button type="button" class="lesson-chip lesson-chip-lesson${isSelected ? " is-selected" : ""}" data-action="${page}-lesson" data-lesson="${escapeHtml(lesson.key)}" aria-pressed="${isSelected}" aria-label="${escapeHtml(name)}" title="${escapeHtml(name)}"><i>${lesson.number}</i>${lesson.label ? `<span>${escapeHtml(lesson.label)}</span>` : ""}</button>`;
  }).join("") : `<p class="lesson-picker-empty">${t("noLessonFound")}</p>`;
  const clearChip = selectedKeys.length ? `<button type="button" class="lesson-chip lesson-chip-clear" data-action="${page}-clear" aria-label="${t("clearSelection")}" title="${t("clearSelectionTitle")}">✕</button>` : "";
  return `<div class="lesson-picker">
    ${trigger}
    <div class="lesson-modal" data-action="${page}-picker-backdrop">
      <div class="lesson-modal-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(ariaLabel)}" data-action="${page}-picker-card">
        <header class="lesson-modal-head"><strong>${t("chooseLesson")}</strong><button type="button" class="lesson-modal-close" data-action="${page}-picker-close" aria-label="${t("close")}">✕</button></header>
        <div class="lesson-picker-bar">
          <span class="lesson-picker-caption">${t("level")}</span>${levelChips}
          <span class="lesson-picker-sep" aria-hidden="true"></span>
          ${focusChip}
          <button type="button" class="lesson-chip lesson-chip-mode${multiSelect ? " is-selected" : ""}" data-action="${page}-multi" aria-pressed="${multiSelect}">${t("multiSelect")}</button>
          <span class="lesson-range"><input type="number" inputmode="numeric" id="${page}-range-from" min="${minNumber}" max="${maxNumber}" placeholder="${t("fromLesson")}" aria-label="${t("fromLesson")}"><span class="lesson-range-arrow" aria-hidden="true">→</span><input type="number" inputmode="numeric" id="${page}-range-to" min="${minNumber}" max="${maxNumber}" placeholder="${t("toLesson")}" aria-label="${t("toLesson")}"><button type="button" class="lesson-chip lesson-chip-apply" data-action="${page}-range">${t("apply")}</button></span>
        </div>
        <input type="search" id="${page}-lesson-search" class="lesson-search" placeholder="🔍 ${t("searchLesson")}" value="${escapeHtml(state.lessonPickerSearch)}" aria-label="${t("searchLessonAria")}">
        <div class="lesson-picker-chips" role="group" aria-label="${escapeHtml(ariaLabel)}">${lessonChips}${clearChip}</div>
        <footer class="lesson-modal-foot"><span class="lesson-picker-count">${selectedKeys.length ? `${selectedKeys.length} ${t("selectedCount")}` : t("noneSelected")}</span><button type="button" class="button button-primary" data-action="${page}-picker-close">${t("done")}</button></footer>
      </div>
    </div>
  </div>`;
}

function renderPracticeLessonSelector() {
  const levels = practiceLevels();
  const lessons = practicePickerLessons();
  if (!levels.length || !lessons.length) return "";
  return renderLessonPicker("practice", {
    levels,
    level: selectedPracticeLevel(),
    lessons,
    selectedKeys: selectedPracticeLessonKeys(),
    multiSelect: state.practiceMultiSelect,
    ariaLabel: t("pickLessonAria")
  });
}

function renderPractice() {
  const cards = practiceFlashcards();
  void ensurePracticeLearningSession(cards);
  const lessonSelector = renderPracticeLessonSelector();
  syncPracticeDeck(cards);
  maybeOfferResume("practice", state.practiceDeckSignature, state.practiceQueue, (id) => id);
  if (!cards.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>練</span><strong>${guest ? t("emptyLoginToStudy") : accessPending ? t("noAccessTitle") : t("emptyNoCards")}</strong><p>${guest ? `<a href="#/profile">${t("loginOrCreate")}</a>${t("loginOrCreateSuffix")}` : accessPending ? t("needLevelActivate") : t("adminAddCards")}</p></div>`;
  }
  if (!state.practiceQueue.length) {
    return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>${t("roundComplete")}</h2><p>${t("roundCompleteCards", { known: state.practiceKnown.length, total: cards.length })}</p><div class="practice-complete-actions"><button class="button button-primary" data-action="practice-reset">${t("resetRound")}</button>${state.practiceHistory.length ? `<button class="button button-quiet" data-action="practice-undo">${t("undoLastCard")}</button>` : ""}</div></section>`;
  }
  const cardById = new Map(cards.map((card) => [card.id, card]));
  const card = cardById.get(state.practiceQueue[0]);
  if (!card) return "";
  const remaining = state.practiceQueue.length;
  const known = state.practiceKnown.length;
  const notKnown = cards.length - known;
  const progressPercent = cards.length ? Math.round((known / cards.length) * 100) : 0;
  // "Kanji reading side" setting: front (ruby over the kanji) or back (next to the Vietnamese meaning)
  const readingOnBack = state.kanjiReadingSide === "back" && Boolean(card.reading);
  const front = card.reading && !readingOnBack
    ? `<ruby><span lang="ja">${escapeHtml(card.front)}</span><rt lang="ja">${escapeHtml(card.reading)}</rt></ruby>`
    : `<span lang="ja">${escapeHtml(card.front)}</span>`;
  // Reverse mode: show the Vietnamese meaning first, flip to reveal the Japanese
  const meaningFirst = state.meaningFirst === true;
  const frontFace = meaningFirst
    ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.practiceRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.back)}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">春</span></span>`
    : `<span class="flashcard-face flashcard-front" aria-hidden="${state.practiceRevealed}"><span class="flashcard-label">${t("jpWordFace")}</span><strong>${front}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">春</span></span>`;
  const backFace = meaningFirst
    ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.practiceRevealed}"><span class="flashcard-label">${t("jpWordFace")}</span><strong>${front}</strong>${card.reading && readingOnBack ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${card.lessonTitle}${card.level ? ` · ${card.level}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">知</span></span>`
    : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.practiceRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.back)}</strong>${readingOnBack ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${card.lessonTitle}${card.level ? ` · ${card.level}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">知</span></span>`;
  const speakButton = `<button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="speak-card" aria-label="${state.autoSpeak === false ? t("speakerOn") : t("speakerOff")}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? t("speakerMutedTitle") : t("speakerTitle")}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>`;
  return `<section class="practice-wrap">${lessonSelector}${renderResumeBanner()}<div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${notKnown}</i>${t("notKnownBadge")}</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${cards.length}" aria-valuenow="${known}" aria-label="${t("practiceProgress")}"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>${t("knownBadge")}</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.practiceRevealed ? "is-flipped" : ""}" id="flashcard" role="button" tabindex="0" aria-label="${t("flipToSeeBack")}" aria-pressed="${state.practiceRevealed}">
          ${speakButton}
          <span class="flashcard-inner">
            ${frontFace}
            ${backFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">${t("swipeKnown")}</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">${t("swipeNotKnown")}</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="practice-skip" aria-label="${t("notKnown")}"><span aria-hidden="true">×</span><span class="review-text">${t("notKnown")}</span></button>
        <button class="practice-review-button practice-known" data-action="practice-known" aria-label="${t("known")}"><span aria-hidden="true">✓</span><span class="review-text">${t("known")}</span></button>
      </div><div class="practice-undo-actions">
        <button class="button button-quiet" data-action="practice-undo" ${state.practiceHistory.length ? "" : "disabled"} title="${t("undoLastTitle")}">${t("undoLast")}</button>
        </div><div class="practice-deck-actions">
        <button class="button button-quiet ${state.practiceShuffled ? "is-selected" : ""}" data-action="practice-shuffle" aria-pressed="${state.practiceShuffled}" ${remaining < 2 ? "disabled" : ""}><span aria-hidden="true">${state.practiceShuffled ? "✓" : "⇄"}</span>${t("shuffle")}</button>
        <button class="button button-quiet" data-action="practice-reset">${t("reset")}</button>
      </div></div>
      <p class="practice-hint">${t("studyHint")}</p>
    </section>`;
}

function animatePracticeCardFlip(card, revealed) {
  const inner = card.querySelector(".flashcard-inner");
  if (!inner || typeof inner.animate !== "function") return;
  const fromTransform = getComputedStyle(inner).transform;
  inner.getAnimations().forEach((animation) => animation.cancel());
  const animation = inner.animate([
    { transform: fromTransform },
    { transform: `rotateY(${revealed ? 180 : 0}deg)` }
  ], {
    duration: 680,
    easing: "cubic-bezier(.2, .75, .25, 1)",
    fill: "both"
  });
  animation.onfinish = () => animation.cancel();
}

function speakJapaneseText(text, force = false) {
  if (!text || !("speechSynthesis" in window)) return;
  if (!force && state.autoSpeak === false) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "ja-JP";
  utterance.rate = 0.9;
  const japaneseVoice = window.speechSynthesis.getVoices()
    .find((voice) => voice.lang?.toLowerCase().startsWith("ja"));
  if (japaneseVoice) utterance.voice = japaneseVoice;
  window.speechSynthesis.speak(utterance);
}

// Update speaker button icon/state in place (no full re-render)
function updateSpeakButtons() {
  document.querySelectorAll(".flashcard-speak").forEach((button) => {
    const muted = state.autoSpeak === false;
    button.classList.toggle("is-muted", muted);
    button.textContent = muted ? "🔇" : "🔊";
    button.setAttribute("aria-label", muted ? t("speakerOn") : t("speakerOff"));
    button.setAttribute("aria-pressed", String(!muted));
    button.title = muted ? t("speakerMutedTitle") : t("speakerTitle");
    if (muted) button.classList.remove("is-speaking");
  });
}

// Toggle speaker: mute stops current playback; unmute speaks the current card right away
function toggleAutoSpeak() {
  state.autoSpeak = state.autoSpeak === false;
  localStorage.setItem("haru-auto-speak", state.autoSpeak ? "1" : "");
  if (state.autoSpeak === false) {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  } else if (state.route === "practice") {
    speakPracticeCard(true);
  } else if (state.route === "grammar") {
    speakGrammarCard(true);
  } else if (state.route === "kanji") {
    speakKanjiCard(true);
  } else if (state.route === "looklearn") {
    speakLookLearnCard(true);
  } else if (state.route === "settings") {
    render();
  }
}

function speakPracticeCard(force = false) {
  if (state.route !== "practice" || !state.practiceQueue.length) return;
  const cards = practiceFlashcards();
  const card = cards.find((item) => item.id === state.practiceQueue[0]);
  if (!card) return;
  speakJapaneseText(card.reading || card.front, force);
  const button = document.querySelector(".flashcard-speak");
  if (button) {
    button.classList.toggle("is-muted", state.autoSpeak === false);
    if (state.autoSpeak === false) return;
    button.classList.add("is-speaking");
    window.setTimeout(() => button.classList.remove("is-speaking"), 1200);
  }
}

function renderGrammarLessonSelector() {
  const levels = grammarLevels();
  const lessons = grammarPickerLessons();
  if (!levels.length || !lessons.length) return "";
  return renderLessonPicker("grammar", {
    levels,
    level: selectedGrammarLevel(),
    lessons,
    selectedKeys: selectedGrammarNumbers().map(String),
    multiSelect: state.grammarMultiSelect,
    ariaLabel: t("pickGrammarAria")
  });
}

function renderGrammarDetail(point) {
  const usage = grammarItemLevel(point) === "N4" ? formatN4Usage(point.usage) : String(point.usage || "").trim();
  const meaning = String(point.meaning || "").trim();
  const notes = (Array.isArray(point.notes) ? point.notes : []).filter((note) => String(note || "").trim());
  const examples = (Array.isArray(point.examples) ? point.examples : []).filter((example) => example && (String(example.ja || "").trim() || String(example.vi || "").trim()));
  const tables = (Array.isArray(point.tables) ? point.tables : []).filter((table) => table && Array.isArray(table.rows) && table.rows.length);
  const mistakes = (Array.isArray(point.mistakes) ? point.mistakes : []).filter((item) => item && (String(item.ng || "").trim() || String(item.ok || "").trim()));
  return `<div class="grammar-detail">
    ${meaning ? `<div class="grammar-zone grammar-meaning"><span class="grammar-zone-label">${t("meaning")}</span><p lang="vi">${renderRuby(meaning)}</p></div>` : ""}
    ${usage ? `<div class="grammar-zone grammar-usage"><span class="grammar-zone-label">${t("usage")}</span><p lang="vi">${renderRuby(usage)}</p></div>` : ""}
    ${tables.length ? `<div class="grammar-zone grammar-tables"><span class="grammar-zone-label">${t("tables")}</span>${tables.map((table) => `<table class="grammar-table"><thead><tr>${(table.headers || []).map((header) => `<th>${renderRuby(header)}</th>`).join("")}</tr></thead><tbody>${table.rows.map((row) => `<tr>${row.map((cell) => `<td>${renderRuby(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table>`).join("")}</div>` : ""}
    ${examples.length ? `<div class="grammar-zone grammar-examples"><span class="grammar-zone-label">${t("examples")}</span>${examples.map((example) => `<div class="grammar-example">${String(example.ja || "").trim() ? `<p lang="ja">${renderRuby(example.ja)}</p>` : ""}${String(example.vi || "").trim() ? `<small lang="vi">${renderRuby(example.vi)}</small>` : ""}</div>`).join("")}</div>` : ""}
    ${mistakes.length ? `<div class="grammar-zone grammar-mistakes"><span class="grammar-zone-label">${t("mistakes")}</span>${mistakes.map((item) => `<div class="grammar-mistake"><span class="grammar-mistake-ng" lang="ja">✗ ${renderRuby(item.ng)}</span><span class="grammar-mistake-ok" lang="ja">✓ ${renderRuby(item.ok)}</span>${String(item.why || "").trim() ? `<small lang="vi">${renderRuby(item.why)}</small>` : ""}</div>`).join("")}</div>` : ""}
    ${notes.length ? `<div class="grammar-zone grammar-notes"><span class="grammar-zone-label">${t("notes")}</span>${notes.map((note) => `<p lang="vi">${renderRuby(note)}</p>`).join("")}</div>` : ""}
  </div>`;
}

function renderGrammar() {
  const points = grammarPoints();
  const lessonSelector = renderGrammarLessonSelector();
  if (!points.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>文</span><strong>${guest ? t("loginGrammar") : accessPending ? t("noAccessTitle") : t("noGrammar")}</strong><p>${guest ? `<a href="#/profile">${t("loginOrCreate")}</a>${t("loginOrCreateSuffix")}` : accessPending ? t("needLevelActivate") : t("adminAddGrammar")}</p></div>`;
  }
  if (state.grammarStudyMode) {
    syncGrammarDeck(points);
    maybeOfferResume("grammar", state.grammarDeckSignature, state.grammarQueue, (id) => id);
    if (!state.grammarQueue.length) {
      return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>${t("roundComplete")}</h2><p>${t("roundCompleteGrammar", { known: state.grammarKnown.length, total: points.length })}</p><div class="practice-complete-actions"><button class="button button-primary" data-action="grammar-reset">${t("resetRound")}</button>${state.grammarHistory.length ? `<button class="button button-quiet" data-action="grammar-undo">${t("undoLastCard")}</button>` : ""}</div></section>`;
    }
    const pointById = new Map(points.map((point) => [point.id, point]));
    const point = pointById.get(state.grammarQueue[0]);
    if (!point) return "";
    const known = state.grammarKnown.length;
    const progressPercent = points.length ? Math.round((known / points.length) * 100) : 0;
    const pattern = String(point.pattern || point.title || "").trim();
    const meaning = String(point.meaning || "").trim() || String(point.title || "").trim();
    const meaningFirst = state.meaningFirst === true;
    const grammarFrontFace = meaningFirst
      ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.grammarRevealed}"><span class="flashcard-label">${t("meaningLabel")}</span><strong lang="vi">${renderRuby(meaning)}</strong><small>${t("tapSeePattern")}</small><span class="card-watermark" aria-hidden="true">文</span></span>`
      : `<span class="flashcard-face flashcard-front" aria-hidden="${state.grammarRevealed}"><span class="flashcard-label">${t("patternLabel")}</span><strong lang="ja">${renderRuby(pattern)}</strong><small>${t("tapSeeMeaning")}</small><span class="card-watermark" aria-hidden="true">文</span></span>`;
    const grammarBackFace = meaningFirst
      ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.grammarRevealed}"><span class="flashcard-label">${t("patternLabel")}</span><strong lang="ja">${renderRuby(pattern)}</strong><small>${escapeHtml(t("grammarCardOf", { number: point.lessonNumber, title: point.title || "" }))}</small><span class="card-watermark" aria-hidden="true">意</span></span>`
      : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.grammarRevealed}"><span class="flashcard-label">${t("meaningLabel")}</span><strong lang="vi">${escapeHtml(meaning)}</strong><small>${escapeHtml(t("grammarCardOf", { number: point.lessonNumber, title: point.title || "" }))}</small><span class="card-watermark" aria-hidden="true">意</span></span>`;
    return `${lessonSelector}
      ${renderResumeBanner()}<section class="practice-wrap"><div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${points.length - known}</i>${t("notKnownBadge")}</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${points.length}" aria-valuenow="${known}" aria-label="${t("grammarProgress")}"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>${t("knownBadge")}</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.grammarRevealed ? "is-flipped" : ""}" id="grammar-flashcard" role="button" tabindex="0" aria-label="${t("flipToSeeMeaning")}" aria-pressed="${state.grammarRevealed}">
          <button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="grammar-speak-card" aria-label="${state.autoSpeak === false ? t("speakerOn") : t("speakerOff")}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? t("speakerMutedTitle") : t("speakerTitle")}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>
          <span class="flashcard-inner">
            ${grammarFrontFace}
            ${grammarBackFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">${t("swipeKnown")}</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">${t("swipeNotKnown")}</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="grammar-skip" aria-label="${t("notKnown")}"><span aria-hidden="true">×</span><span class="review-text">${t("notKnown")}</span></button>
        <button class="practice-review-button practice-known" data-action="grammar-known" aria-label="${t("known")}"><span aria-hidden="true">✓</span><span class="review-text">${t("known")}</span></button>
      </div><div class="practice-undo-actions">
        <button class="button button-quiet" data-action="grammar-undo" ${state.grammarHistory.length ? "" : "disabled"} title="${t("undoLastTitle")}">${t("undoLast")}</button>
        </div><div class="practice-deck-actions">
        <button class="button button-quiet ${state.grammarShuffled ? "is-selected" : ""}" data-action="grammar-shuffle" aria-pressed="${state.grammarShuffled}" ${state.grammarQueue.length < 2 ? "disabled" : ""}><span aria-hidden="true">${state.grammarShuffled ? "✓" : "⇄"}</span>${t("shuffle")}</button>
        <button class="button button-quiet" data-action="grammar-reset">${t("reset")}</button>
        <button class="button button-quiet" data-action="grammar-exit-study">${t("exitStudy")}</button>
      </div></div>
      <p class="practice-hint">${t("studyHint")}</p>
    </section>`;
  }
  const list = points.map((point) => {
    const isOpen = state.grammarOpenId === point.id;
    const pattern = String(point.pattern || "").trim();
    const displayPattern = grammarItemLevel(point) === "N4" ? formatN4Pattern(pattern) : pattern;
    return `<article class="grammar-card ${isOpen ? "open" : ""}">
      <button type="button" class="grammar-card-head" data-action="grammar-toggle" data-id="${escapeHtml(point.id)}" aria-expanded="${isOpen}">
        <span class="grammar-number">${point.order}</span>
        <span class="grammar-head-main"><strong lang="vi">${escapeHtml(point.title || "")}</strong>${pattern ? `<span class="grammar-pattern${grammarItemLevel(point) === "N4" ? " grammar-pattern-multiline" : ""}" lang="ja">${renderRuby(displayPattern)}</span>` : ""}</span>
        <span class="grammar-chevron" aria-hidden="true">⌄</span>
      </button>
      ${isOpen ? renderGrammarDetail(point) : ""}
    </article>`;
  }).join("");
  return `${lessonSelector}
    <section class="grammar-wrap">
      <div class="grammar-toolbar"><button class="button button-primary" data-action="grammar-enter-study">${t("startStudy")}</button><span class="grammar-count">${points.length} ${t("grammarCount")}</span></div>
      <div class="grammar-list">${list}</div>
    </section>`;
}

function renderKanjiLessonSelector() {
  const levels = kanjiLevels();
  const lessons = kanjiPickerLessons();
  if (!levels.length || !lessons.length) return "";
  return renderLessonPicker("kanji", {
    levels,
    level: selectedKanjiLevel(),
    lessons,
    selectedKeys: selectedKanjiNumbers().map(String),
    multiSelect: state.kanjiMultiSelect,
    ariaLabel: t("pickKanjiAria")
  });
}

function handleLessonPickerAction(page, verb, target) {
  const fields = pickerFields[page];
  if (verb === "picker-open") {
    state.lessonPickerOpen = page;
    state.lessonPickerSearch = "";
    render();
    return;
  }
  if (verb === "picker-close" || verb === "picker-backdrop") {
    state.lessonPickerOpen = null;
    render();
    return;
  }
  if (verb === "picker-card") return;
  if (verb === "level") {
    state[fields.level] = target.dataset.level || "";
    state[fields.selected] = [];
  } else if (verb === "multi") {
    state[fields.multi] = !state[fields.multi];
  } else if (verb === "lesson") {
    const key = target.dataset.lesson || "";
    const current = state[fields.selected];
    state[fields.selected] = state[fields.multi]
      ? (current.includes(key) ? current.filter((item) => item !== key) : [...current, key])
      : (current.length === 1 && current[0] === key ? [] : [key]);
  } else if (verb === "clear") {
    state[fields.selected] = [];
  } else if (verb === "range") {
    applyLessonRange(page);
    return;
  }
  state[fields.signature] = "";
  if (page === "grammar") state.grammarOpenId = null;
  if (page === "kanji") state.kanjiOpenId = null;
  if (page === "looklearn") state.looklearnOpenId = null;
  render();
}

function applyLessonRange(page) {
  const fields = pickerFields[page];
  const lessons = page === "practice" ? practicePickerLessons() : page === "grammar" ? grammarPickerLessons() : page === "looklearn" ? looklearnPickerLessons() : kanjiPickerLessons();
  const from = Number(document.querySelector(`#${page}-range-from`)?.value);
  const to = Number(document.querySelector(`#${page}-range-to`)?.value);
  if (!lessons.length || !Number.isFinite(from) || !Number.isFinite(to)) return;
  const keys = lessons.filter((lesson) => lesson.number >= Math.min(from, to) && lesson.number <= Math.max(from, to)).map((lesson) => lesson.key);
  state[fields.selected] = [...new Set([...state[fields.selected], ...keys])];
  state[fields.signature] = "";
  if (page === "grammar") state.grammarOpenId = null;
  if (page === "kanji") state.kanjiOpenId = null;
  if (page === "looklearn") state.looklearnOpenId = null;
  render();
}

// Kanji page mode switcher: Standard (kanji collection) vs Look & Learn deck
function renderKanjiModeSwitch() {
  const modes = [["standard", t("kanjiModeStandard")], ["looklearn", t("kanjiModeLookLearn")]];
  return `<div class="kanji-mode-switch" role="tablist" aria-label="${t("kanjiModeLabel")}">${modes.map(([mode, label]) => `<button type="button" class="kanji-mode-option${(state.kanjiMode || "standard") === mode ? " selected" : ""}" data-action="set-kanji-mode" data-mode="${mode}" role="tab" aria-selected="${(state.kanjiMode || "standard") === mode}">${label}</button>`).join("")}</div>`;
}

function renderKanjiDetail(point, options = {}) {
  const isLookLearn = options.looklearn === true;
  const meaning = String(point.meaning || "").trim();
  const kunReading = String(point.kunReading || "").trim();
  const onReading = String(point.onReading || "").trim();
  // Look & Learn: reuse the shared focus filter + show a badge distinguishing
  // highlighted (main) words from regular ones when "All" is selected
  const words = (isLookLearn ? filterLookLearnWords(point.words) : (Array.isArray(point.words) ? point.words : []))
    .filter((word) => word && (String(word.word || "").trim() || String(word.reading || "").trim()));
  return `<div class="kanji-detail">
    ${meaning ? `<div class="grammar-zone grammar-meaning"><span class="grammar-zone-label">${t("meaning")}</span><p lang="vi">${escapeHtml(meaning)}</p></div>` : ""}
    ${kunReading || onReading ? `<div class="grammar-zone kanji-readings"><span class="grammar-zone-label">${t("readings")}</span>${kunReading ? `<p class="kanji-kun" lang="ja"><strong>Kun</strong>${escapeHtml(kunReading)}</p>` : ""}${onReading ? `<p class="kanji-on" lang="ja"><strong>On</strong>${escapeHtml(onReading)}</p>` : ""}</div>` : ""}
    ${words.length ? `<div class="grammar-zone grammar-examples"><span class="grammar-zone-label">${t("vocab")}</span>${words.map((word) => `<div class="kanji-word"><p lang="ja"><strong>${escapeHtml(word.word || "")}</strong>${String(word.reading || "").trim() ? `<span lang="ja">${escapeHtml(word.reading)}</span>` : ""}${isLookLearn && looklearnWordIsMain(word) ? `<span class="kanji-word-main-badge" title="${t("focusMainWords")}">★</span>` : ""}</p>${String(word.meaning || "").trim() ? `<small lang="vi">${escapeHtml(word.meaning)}</small>` : ""}</div>`).join("")}</div>` : ""}
  </div>`;
}

// Look & Learn: same study/list UI as Kanji, backed by the "looklearn" collection
function renderLookLearn() {
  // Mode follows the route: #/kanji = Standard, #/looklearn = Look & Learn
  state.kanjiMode = "looklearn";
  const points = looklearnPoints();
  const lessonSelector = renderKanjiModeSwitch() + renderLookLearnLessonSelector();
  if (!points.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>見</span><strong>${guest ? t("loginKanji") : accessPending ? t("noAccessTitle") : t("noLookLearn")}</strong><p>${guest ? `<a href="#/profile">${t("loginOrCreate")}</a>${t("loginOrCreateSuffix")}` : accessPending ? t("needLevelActivate") : t("adminAddLookLearn")}</p></div>`;
  }
  if (state.looklearnStudyMode) {
    syncLookLearnDeck(points);
    maybeOfferResume("looklearn", state.looklearnDeckSignature, state.looklearnQueue, (id) => id);
    const allCards = kanjiStudyCards(points, { wordFilter: state.looklearnFocusHighlight ? looklearnWordIsMain : null });
    if (!state.looklearnQueue.length) {
      return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>${t("roundComplete")}</h2><p>${t("roundCompleteLookLearn", { known: state.looklearnKnown.length, total: allCards.length })}</p><div class="practice-complete-actions"><button class="button button-primary" data-action="looklearn-reset">${t("resetRound")}</button>${state.looklearnHistory.length ? `<button class="button button-quiet" data-action="looklearn-undo">${t("undoLastCard")}</button>` : ""}</div></section>`;
    }
    const cardById = new Map(allCards.map((card) => [card.id, card]));
    const card = cardById.get(state.looklearnQueue[0]);
    if (!card) return "";
    const known = state.looklearnKnown.length;
    const progressPercent = allCards.length ? Math.round((known / allCards.length) * 100) : 0;
    const meaningFirst = state.meaningFirst === true;
    const readingOnBack = state.kanjiReadingSide === "back" && Boolean(card.reading);
    const wordFront = card.reading && !readingOnBack
      ? `<ruby><span lang="ja">${escapeHtml(card.word)}</span><rt lang="ja">${escapeHtml(card.reading)}</rt></ruby>`
      : `<span lang="ja">${escapeHtml(card.word)}</span>`;
    const watermark = card.kanji.slice(0, 1) || "見";
    const frontFace = meaningFirst
      ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.looklearnRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-front" aria-hidden="${state.looklearnRevealed}"><span class="flashcard-label">${t("vocabFace")}</span><strong>${wordFront}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    const backFace = meaningFirst
      ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.looklearnRevealed}"><span class="flashcard-label">${t("vocabFace")}</span><strong>${wordFront}</strong>${readingOnBack && card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${t("lessonWord")} ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}${card.meaning ? ` · ${card.meaning}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.looklearnRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong>${readingOnBack && card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${t("lessonWord")} ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    return `${lessonSelector}
      ${renderResumeBanner()}<section class="practice-wrap"><div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${allCards.length - known}</i>${t("notKnownBadge")}</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${allCards.length}" aria-valuenow="${known}" aria-label="${t("kanjiProgress")}"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>${t("knownBadge")}</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.looklearnRevealed ? "is-flipped" : ""}" id="looklearn-flashcard" role="button" tabindex="0" aria-label="${t("flipToSeeMeaning")}" aria-pressed="${state.looklearnRevealed}">
          <button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="looklearn-speak-card" aria-label="${state.autoSpeak === false ? t("speakerOn") : t("speakerOff")}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? t("speakerMutedTitle") : t("speakerTitle")}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>
          <span class="flashcard-inner">
            ${frontFace}
            ${backFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">${t("swipeKnown")}</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">${t("swipeNotKnown")}</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="looklearn-skip" aria-label="${t("notKnown")}"><span aria-hidden="true">×</span><span class="review-text">${t("notKnown")}</span></button>
        <button class="practice-review-button practice-known" data-action="looklearn-known" aria-label="${t("known")}"><span aria-hidden="true">✓</span><span class="review-text">${t("known")}</span></button>
      </div><div class="practice-undo-actions">
        <button class="button button-quiet" data-action="looklearn-undo" ${state.looklearnHistory.length ? "" : "disabled"} title="${t("undoLastTitle")}">${t("undoLast")}</button>
        </div><div class="practice-deck-actions">
        <button class="button button-quiet ${state.looklearnShuffled ? "is-selected" : ""}" data-action="looklearn-shuffle" aria-pressed="${state.looklearnShuffled}" ${state.looklearnQueue.length < 2 ? "disabled" : ""}><span aria-hidden="true">${state.looklearnShuffled ? "✓" : "⇄"}</span>${t("shuffle")}</button>
        <button class="button button-quiet" data-action="looklearn-reset">${t("reset")}</button>
        <button class="button button-quiet" data-action="looklearn-exit-study">${t("exitStudy")}</button>
      </div></div>
      <p class="practice-hint">${t("studyHint")}</p>
    </section>`;
  }
  const list = points.map((point) => {
    const isOpen = state.looklearnOpenId === point.id;
    const meaning = String(point.meaning || "").trim();
    const hanViet = String(point.hanViet || "").trim();
    return `<article class="grammar-card kanji-card ${isOpen ? "open" : ""}">
      <button type="button" class="grammar-card-head" data-action="looklearn-toggle" data-id="${escapeHtml(point.id)}" aria-expanded="${isOpen}">
        <span class="kanji-glyph" lang="ja">${escapeHtml(point.kanji || "")}</span>
        <span class="grammar-head-main"><span class="kanji-hanviet" lang="vi">${escapeHtml(hanViet)}</span>${meaning ? `<span class="grammar-pattern" lang="vi">${escapeHtml(meaning)}</span>` : ""}</span>
        <span class="grammar-chevron" aria-hidden="true">⌄</span>
      </button>
      ${isOpen ? renderKanjiDetail(point, { looklearn: true }) : ""}
    </article>`;
  }).join("");
  return `${lessonSelector}
    <section class="grammar-wrap">
      <div class="grammar-toolbar"><button class="button button-primary" data-action="looklearn-enter-study">${t("startStudy")}</button><span class="grammar-count">${points.length} ${t("kanjiCount")}</span></div>
      <div class="grammar-list">${list}</div>
    </section>`;
}

function renderKanji() {
  // Mode follows the route: #/kanji = Standard, #/looklearn = Look & Learn
  state.kanjiMode = "standard";
  const points = kanjiPoints();
  const lessonSelector = renderKanjiModeSwitch() + renderKanjiLessonSelector();
  if (!points.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>漢</span><strong>${guest ? t("loginKanji") : accessPending ? t("noAccessTitle") : t("noKanji")}</strong><p>${guest ? `<a href="#/profile">${t("loginOrCreate")}</a>${t("loginOrCreateSuffix")}` : accessPending ? t("needLevelActivate") : t("adminAddKanji")}</p></div>`;
  }
  if (state.kanjiStudyMode) {
    const points = kanjiPoints();
    syncKanjiDeck(points);
    maybeOfferResume("kanji", state.kanjiDeckSignature, state.kanjiQueue, (id) => id);
    const allCards = kanjiStudyCards(points);
    if (!state.kanjiQueue.length) {
      return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>${t("roundComplete")}</h2><p>${t("roundCompleteKanji", { known: state.kanjiKnown.length, total: allCards.length })}</p><div class="practice-complete-actions"><button class="button button-primary" data-action="kanji-reset">${t("resetRound")}</button>${state.kanjiHistory.length ? `<button class="button button-quiet" data-action="kanji-undo">${t("undoLastCard")}</button>` : ""}</div></section>`;
    }
    const cardById = new Map(allCards.map((card) => [card.id, card]));
    const card = cardById.get(state.kanjiQueue[0]);
    if (!card) return "";
    const known = state.kanjiKnown.length;
    const progressPercent = allCards.length ? Math.round((known / allCards.length) * 100) : 0;
    const meaningFirst = state.meaningFirst === true;
    const readingOnBack = state.kanjiReadingSide === "back" && Boolean(card.reading);
    const wordFront = card.reading && !readingOnBack
      ? `<ruby><span lang="ja">${escapeHtml(card.word)}</span><rt lang="ja">${escapeHtml(card.reading)}</rt></ruby>`
      : `<span lang="ja">${escapeHtml(card.word)}</span>`;
    const watermark = card.kanji.slice(0, 1) || "漢";
    const kanjiFrontFace = meaningFirst
      ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.kanjiRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-front" aria-hidden="${state.kanjiRevealed}"><span class="flashcard-label">${t("vocabFace")}</span><strong>${wordFront}</strong><small>${t("tapToFlip")}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    const kanjiBackFace = meaningFirst
      ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.kanjiRevealed}"><span class="flashcard-label">${t("vocabFace")}</span><strong>${wordFront}</strong>${readingOnBack && card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${t("lessonWord")} ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}${card.meaning ? ` · ${card.meaning}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.kanjiRevealed}"><span class="flashcard-label">${t("vietFace")}</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong>${readingOnBack && card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${t("lessonWord")} ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    return `${lessonSelector}
      ${renderResumeBanner()}<section class="practice-wrap"><div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${allCards.length - known}</i>${t("notKnownBadge")}</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${allCards.length}" aria-valuenow="${known}" aria-label="${t("kanjiProgress")}"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>${t("knownBadge")}</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.kanjiRevealed ? "is-flipped" : ""}" id="kanji-flashcard" role="button" tabindex="0" aria-label="${t("flipToSeeMeaning")}" aria-pressed="${state.kanjiRevealed}">
          <button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="kanji-speak-card" aria-label="${state.autoSpeak === false ? t("speakerOn") : t("speakerOff")}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? t("speakerMutedTitle") : t("speakerTitle")}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>
          <span class="flashcard-inner">
            ${kanjiFrontFace}
            ${kanjiBackFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">${t("swipeKnown")}</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">${t("swipeNotKnown")}</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="kanji-skip" aria-label="${t("notKnown")}"><span aria-hidden="true">×</span><span class="review-text">${t("notKnown")}</span></button>
        <button class="practice-review-button practice-known" data-action="kanji-known" aria-label="${t("known")}"><span aria-hidden="true">✓</span><span class="review-text">${t("known")}</span></button>
      </div><div class="practice-undo-actions">
        <button class="button button-quiet" data-action="kanji-undo" ${state.kanjiHistory.length ? "" : "disabled"} title="${t("undoLastTitle")}">${t("undoLast")}</button>
        </div><div class="practice-deck-actions">
        <button class="button button-quiet ${state.kanjiShuffled ? "is-selected" : ""}" data-action="kanji-shuffle" aria-pressed="${state.kanjiShuffled}" ${state.kanjiQueue.length < 2 ? "disabled" : ""}><span aria-hidden="true">${state.kanjiShuffled ? "✓" : "⇄"}</span>${t("shuffle")}</button>
        <button class="button button-quiet" data-action="kanji-reset">${t("reset")}</button>
        <button class="button button-quiet" data-action="kanji-exit-study">${t("exitStudy")}</button>
      </div></div>
      <p class="practice-hint">${t("studyHint")}</p>
    </section>`;
  }
  const list = points.map((point) => {
    const isOpen = state.kanjiOpenId === point.id;
    const meaning = String(point.meaning || "").trim();
    const hanViet = String(point.hanViet || "").trim();
    return `<article class="grammar-card kanji-card ${isOpen ? "open" : ""}">
      <button type="button" class="grammar-card-head" data-action="kanji-toggle" data-id="${escapeHtml(point.id)}" aria-expanded="${isOpen}">
        <span class="kanji-glyph" lang="ja">${escapeHtml(point.kanji || "")}</span>
        <span class="grammar-head-main"><span class="kanji-hanviet" lang="vi">${escapeHtml(hanViet)}</span>${meaning ? `<span class="grammar-pattern" lang="vi">${escapeHtml(meaning)}</span>` : ""}</span>
        <span class="grammar-chevron" aria-hidden="true">⌄</span>
      </button>
      ${isOpen ? renderKanjiDetail(point) : ""}
    </article>`;
  }).join("");
  return `${lessonSelector}
    <section class="grammar-wrap">
      <div class="grammar-toolbar"><button class="button button-primary" data-action="kanji-enter-study">${t("startStudy")}</button><span class="grammar-count">${points.length} ${t("kanjiCount")}</span></div>
      <div class="grammar-list">${list}</div>
    </section>`;
}

function renderLookLearnLessonSelector() {
  const levels = looklearnLevels();
  const lessons = looklearnPickerLessons();
  if (!levels.length || !lessons.length) return "";
  return renderLessonPicker("looklearn", {
    levels,
    level: selectedLookLearnLevel(),
    lessons,
    selectedKeys: selectedLookLearnNumbers().map(String),
    multiSelect: state.looklearnMultiSelect,
    ariaLabel: t("pickLookLearnAria")
  });
}

function renderDictionary() {
  const resultRows = state.dictionaryResults.length
    ? state.dictionaryResults.map((item) => `<article class="dictionary-card"><div class="dictionary-word"><div class="dictionary-word-text"><strong lang="ja">${escapeHtml(item.japanese || "—")}</strong><span lang="ja">${escapeHtml(item.reading || "")}</span></div><button type="button" class="dictionary-speak" data-action="dictionary-speak" data-text="${escapeHtml(item.reading || item.japanese || "")}" aria-label="${t("speakWord")}" title="${t("speakWord")}">🔊</button></div><div class="dictionary-meaning">${(item.senses || []).slice(0, 2).map((sense) => `${sense.vietnamese_definitions?.length ? `<p class="meaning-vietnamese" lang="vi">${escapeHtml(sense.vietnamese_definitions.join("; "))}</p>` : ""}${sense.english_definitions?.length ? `<small class="meaning-english" lang="en">${escapeHtml(sense.english_definitions.join("; "))}</small>` : ""}`).join("")}</div></article>`).join("")
    : `<div class="dictionary-empty"><span class="dictionary-mark">辞</span><strong>${state.dictionaryQuery ? t("noResults") : t("whichWord")}</strong><p>${state.dictionaryQuery ? t("noResultsHint") : t("dictEmptyHint")}</p></div>`;
  const appResultRows = state.dictionaryAppResults.map((lesson) => `<article class="dictionary-card dictionary-app-card"><span class="dictionary-word"><strong>${escapeHtml(lesson.title)}</strong><span>${escapeHtml(lesson.level || "")} · ${escapeHtml(lesson.japanese || "")}</span></span><span class="dictionary-meaning"><span>${escapeHtml(lesson.description || "")}</span></span></article>`).join("");
  const showAppResults = state.dictionaryAppSearchActive || state.dictionarySource === "n4";
  return `<section class="dictionary-search-card"><h1>${t("dictionaryHeading")}</h1>
      <form class="dictionary-form" id="dictionary-form" role="search"><span aria-hidden="true">⌕</span><input id="dictionary-input" name="keyword" value="${escapeHtml(state.dictionaryQuery)}" aria-label="${t("searchAria")}" placeholder="${t("searchPlaceholder")}" autocomplete="off" required><button class="button button-primary" type="submit">${t("searchButton")}</button></form>
    </section>
    <details class="dictionary-options" open><summary>${t("searchOptions")}</summary><div class="dictionary-options-body"><fieldset class="dictionary-source-options"><legend>${t("resultSource")}</legend><label><input type="radio" name="dictionary-source" value="all" ${state.dictionarySource === "all" ? "checked" : ""}> ${t("all")}</label></fieldset><button class="text-button dictionary-app-search" type="button" data-action="dictionary-app-search">${t("searchInApp")}</button></div></details>
    ${state.dictionaryTranslationWarning ? `<p class="dictionary-translation-warning" role="status">${escapeHtml(state.dictionaryTranslationWarning)}</p>` : ""}
    ${state.dictionaryQuery && state.dictionarySource === "all" && !state.dictionaryAppSearchActive ? `<div class="dictionary-result-heading"><span>${t("resultsFor")} “${escapeHtml(state.dictionaryQuery)}”</span><strong>${state.dictionaryResults.length} ${t("resultsCount")}</strong></div>` : ""}
    ${state.dictionarySource === "all" && !state.dictionaryAppSearchActive ? `<div class="dictionary-results">${resultRows}</div>` : ""}
    ${state.dictionaryExternalUrl ? `<p class="dictionary-external-link"><a href="${escapeHtml(state.dictionaryExternalUrl)}" target="_blank" rel="noopener noreferrer">${t("jishoLink")}</a></p>` : ""}
    ${showAppResults ? `<section class="dictionary-app-results"><h2>${state.dictionarySource === "n4" ? t("appResultsN4") : t("appResults")} <span>${state.dictionaryAppResults.length}</span></h2><div class="dictionary-results">${appResultRows || `<div class="dictionary-empty"><strong>${t("noLessonMatch")}</strong><p>${t("noLessonMatchHint")}</p></div>`}</div></section>` : ""}
    <p class="source-note">${t("sourceNote")}</p>`;
}

function renderSettings() {
  const currentTheme = themeOrder.includes(document.documentElement.dataset.theme)
    ? document.documentElement.dataset.theme
    : "dark";
  return `<section class="page-intro"><p class="eyebrow">${t("customize")}</p><h1>${t("settings")} <em>設定</em></h1><p>${t("fontNote")}</p></section>
    <section class="settings-panel">
      <div class="settings-row"><div><strong>${t("language")}</strong><small>${t("languageHelp")}</small></div><div class="reading-side-options" role="radiogroup" aria-label="${t("language")}">${[["vi", "Tiếng Việt"], ["en", "English"]].map(([code, label]) => `<button type="button" class="reading-side-option${state.lang === code ? " selected" : ""}" data-action="set-language" data-lang="${code}" role="radio" aria-checked="${state.lang === code}">${label}</button>`).join("")}</div></div>
      <div class="settings-row"><div><strong>${t("appearance")}</strong><small>${t("current")}: ${themeName(currentTheme)}</small></div><div class="theme-options" role="radiogroup" aria-label="${t("chooseTheme")}">${themeOrder.map((theme) => `<button type="button" class="theme-option theme-${theme} ${currentTheme === theme ? "selected" : ""}" data-action="set-theme" data-theme="${theme}" role="radio" aria-checked="${currentTheme === theme}" aria-label="${themeName(theme)}"><span></span>${themeName(theme)}</button>`).join("")}</div></div>
      <div class="settings-row"><div><strong>${t("fontSize")}</strong><small>${t("current")}: ${Math.round(state.textScale * 100)}%</small></div><div class="text-size-controls" role="group" aria-label="${t("textSizeAdjust")}"><button class="text-size-button" data-action="text-smaller" aria-label="${t("textSmaller")}">A−</button><button class="text-size-button" data-action="text-larger" aria-label="${t("textLarger")}">A+</button></div></div>
      <div class="settings-row"><div><strong>${t("kanjiReading")}</strong><small>${t("current")}: ${state.kanjiReadingSide === "back" ? t("readingBack") : t("readingFront")} · ${t("readingSideHelp")}</small></div><div class="reading-side-options" role="radiogroup" aria-label="${t("readingPlacement")}">${[["front", t("readingFront")], ["back", t("readingBack")]].map(([side, sideLabel]) => `<button type="button" class="reading-side-option${state.kanjiReadingSide === side ? " selected" : ""}" data-action="set-kanji-reading-side" data-side="${side}" role="radio" aria-checked="${state.kanjiReadingSide === side}">${sideLabel}</button>`).join("")}</div></div>
      <div class="settings-row"><div><strong>${t("reverseStudy")}</strong><small>${t("current")}: ${state.meaningFirst ? t("meaningFirst") : t("japaneseFirst")} · ${t("reverseStudyHelp")}</small></div><div class="reading-side-options" role="radiogroup" aria-label="${t("reverseMode")}">${[["off", t("japaneseFirst")], ["on", t("meaningFirst")]].map(([value, label]) => `<button type="button" class="reading-side-option${(state.meaningFirst ? "on" : "off") === value ? " selected" : ""}" data-action="set-meaning-first" data-value="${value}" role="radio" aria-checked="${(state.meaningFirst ? "on" : "off") === value}">${label}</button>`).join("")}</div></div>
      ${hasManagementAccess() ? `<div class="settings-row"><div><strong>${t("adminRow")}</strong><small>${t("adminRowHelp")}</small></div><button class="button button-quiet" data-action="account-admin">${t("openAdmin")}</button></div>` : ""}
    </section>`;
}

function renderProfile() {
  if (!state.firebaseReady) return `<section class="page-intro"><p class="eyebrow">${t("accountSection")}</p><h1>${t("login")} <em>${t("loginEm")}</em></h1></section>${renderSetupNotice()}`;
  if (state.firebaseReady && !state.user) {
    const signingUp = state.authMode === "signup";
    return `<section class="page-intro"><p class="eyebrow">${t("accountSection")}</p><h1>${signingUp ? t("createAccount") : t("login")} <em>${signingUp ? "登録" : "ログイン"}</em></h1><p>${signingUp ? t("createAccountJp") : t("loginToContinue")}</p></section>
      <form class="auth-card" id="student-auth-form"><div class="auth-icon">春</div><h2>${signingUp ? t("createStudentAccount") : t("login")}</h2><p>${signingUp ? t("adminActivateNote") : t("useEmailPassword")}</p>
        ${signingUp ? `<label>${t("fullName")}<input name="displayName" required maxlength="80" autocomplete="name" placeholder="${t("yourName")}"></label>` : ""}
        <label>${t("email")}<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label>
        <label>${t("password")}<input name="password" type="password" required minlength="6" autocomplete="${signingUp ? "new-password" : "current-password"}" placeholder="${t("atLeast6")}"></label>
        <button class="button button-primary full-button" type="submit">${signingUp ? t("createAccount") : t("login")} <span>→</span></button>
        <button class="text-button auth-switch" type="button" data-action="toggle-auth-mode">${signingUp ? t("hasAccount") : t("noAccount")}</button>
        ${!signingUp ? `<button class="text-button auth-switch" type="button" data-action="send-password-reset">${t("forgotPassword")}</button>` : ""}
        ${!signingUp && state.passwordResetSent ? `<div class="setup-notice auth-reset-notice"><span class="notice-symbol">✉</span><div><strong>${t("resetEmailSent")}</strong><p>${t("resetEmailHelp")}</p></div></div>` : ""}
      </form>`;
  }
  const name = state.studentProfile?.displayName || state.user?.displayName || t("defaultName");
  const email = state.user?.email || t("localAccount");
  const studentLevel = state.studentProfile?.maxLevel
    ? `${escapeHtml(state.studentProfile.maxLevel)} · ${t("studying")}`
    : state.studentProfile?.status === "pending"
      ? t("pendingReview")
      : state.studentProfile?.status === "suspended"
        ? t("suspended")
        : t("notGranted");
  const accessNotice = state.user && !hasManagementAccess() && !studentAccessReady()
    ? `<div class="setup-notice"><span class="notice-symbol">i</span><div><strong>${t("noAccessTitle")}</strong><p>${state.studentProfile?.status === "pending" ? t("pendingAccount") : state.studentProfile?.status === "suspended" ? t("suspendedAccount") : t("needLevelActivate")}</p></div></div>`
    : "";
  const profileTip = !state.user
    ? [t("tipKeepGoing"), t("tip10min")]
    : hasManagementAccess()
      ? [t("tipManage"), t("tipManageDesc")]
      : studentAccessReady()
        ? [t("tipSynced"), t("tipSyncedDesc")]
        : [t("tipWaiting"), t("tipWaitingDesc")];
  return `<section class="page-intro"><p class="eyebrow">${t("journeyTitle")}</p><h1>${t("profileHeading")} <em>プロフィール</em></h1><p>${t("profileSub")}</p></section>
    <section class="profile-panel"><div class="profile-cover"></div><div class="profile-main"><div class="profile-avatar">${escapeHtml(name.slice(0, 1).toLocaleUpperCase())}</div><div>${state.profileNameEditing
      ? `<form class="profile-name-inline-form" id="profile-name-form"><h2><input class="profile-name-inline-input" name="displayName" required maxlength="80" value="${escapeHtml(name)}" aria-label="${t("editName")}" autocomplete="name"><button class="profile-name-save" type="submit" aria-label="${t("saveName")}">✓</button><button class="profile-name-cancel" type="button" data-action="cancel-profile-name" aria-label="${t("cancel")}">×</button></h2></form>`
      : `<h2>${escapeHtml(name)}${!hasManagementAccess() ? `<button class="profile-name-edit" type="button" data-action="edit-profile-name" aria-label="${t("editName")}">✎</button>` : ""}</h2>`}<p>${escapeHtml(email)}</p></div><span class="level-pill">${state.isAdmin ? t("adminRole").toLocaleUpperCase() : studentLevel}</span></div></section>
    ${accessNotice}
    <div class="profile-tip"><span>✦</span><div><strong>${profileTip[0]}</strong><p>${profileTip[1]}</p></div><a href="#/practice">${t("practiceVocab")}</a></div>
    ${state.user ? `<button class="button button-quiet profile-signout" data-action="sign-out">${t("signOut")} ↗</button>` : ""}`;
}

function lessonFlashcardsForEditor(lesson) {
  if (Array.isArray(lesson?.flashcards)) return lesson.flashcards;
  return typeof lesson?.flashcardBack === "string" && lesson.flashcardBack.trim()
    ? [{ front: lesson.japanese || "", back: lesson.flashcardBack }]
    : [];
}

function renderLessonFlashcardEditorRow(card = {}, index = 0) {
  card = card && typeof card === "object" ? card : {};
  return `<fieldset class="flashcard-editor-row" data-lesson-flashcard>
    <legend>${t("cardLegend")} <span data-flashcard-number>${index + 1}</span></legend>
    <div class="form-grid flashcard-editor-grid"><label>${t("cardFront")}<input data-flashcard-front maxlength="100" value="${escapeHtml(card.front || "")}" placeholder="例: 辞書"></label><label>${t("cardReading")}<input data-flashcard-reading maxlength="100" value="${escapeHtml(card.reading || "")}" placeholder="例: じしょ"></label><label>${t("cardBack")}<textarea data-flashcard-back rows="2" maxlength="500" placeholder="${t("cardExample")}">${escapeHtml(card.back || "")}</textarea></label></div>
    <button type="button" class="text-button danger-text" data-action="flashcard-remove">${t("removeCard")}</button>
  </fieldset>`;
}

function renderLessonFlashcardEditor(lesson) {
  const cards = lessonFlashcardsForEditor(lesson);
  return `<section class="flashcard-editor">
    <div><strong>${t("cardEditorTitle")}</strong><p>${t("cardEditorHelp")}</p></div>
    <div id="lesson-flashcard-list">${cards.map((card, index) => renderLessonFlashcardEditorRow(card, index)).join("")}</div>
    <div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="flashcard-add">${t("addCard")}</button></div>
    <small class="flashcard-import-help">JSON: [{"front":"辞書","reading":"じしょ","back":"từ điển"}] — nhập xong tạo bài ngay (sẽ hỏi tên bài). Cũng hỗ trợ dạng bài học đầy đủ [{"title","level","flashcards":[...]}]: một tệp nhiều bài sẽ nhập tất cả.</small>
  </section>`;
}

function renumberLessonFlashcards() {
  document.querySelectorAll("[data-lesson-flashcard]").forEach((row, index) => {
    row.querySelector("[data-flashcard-number]").textContent = String(index + 1);
  });
}

function renderAdmin() {
  if (!hasManagementAccess()) return renderSetupNotice();
  const tabs = `<div class="admin-tabs"><button class="admin-tab ${state.adminTab === "lessons" ? "selected" : ""}" data-admin-tab="lessons">${t("tabsLessons")}</button><button class="admin-tab ${state.adminTab === "kanji" ? "selected" : ""}" data-admin-tab="kanji">${t("adminTabKanjiStd")} <span>${state.kanjiLessons.length}</span></button><button class="admin-tab ${state.adminTab === "looklearn" ? "selected" : ""}" data-admin-tab="looklearn">${t("adminTabKanjiLL")} <span>${state.looklearnLessons.length}</span></button><button class="admin-tab ${state.adminTab === "grammar" ? "selected" : ""}" data-admin-tab="grammar">${t("tabsGrammar")} <span>${state.grammarLessons.length}</span></button><button class="admin-tab ${state.adminTab === "students" ? "selected" : ""}" data-admin-tab="students">${t("tabsStudents")} <span>${state.students.length}</span></button>${state.isAdmin ? `<button class="admin-tab ${state.adminTab === "roles" ? "selected" : ""}" data-admin-tab="roles">${t("tabsRoles")}</button>` : ""}</div>`;
  if (state.adminTab === "kanji") return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("kanjiEyebrow")}</p><h1>${t("adminTabKanjiStd")} <em>漢字</em></h1><p>${t("kanjiAdminSub")}</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="kanji-import">${t("importJson")}</button><input type="file" data-kanji-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-kanji">${t("newKanji")}</button></div></section>${tabs}${renderAdminKanji()}`;
  if (state.adminTab === "looklearn") return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("looklearnEyebrow")}</p><h1>${t("adminTabKanjiLL")} <em>見学</em></h1><p>${t("looklearnAdminSub")}</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="looklearn-import">${t("importJson")}</button><input type="file" data-looklearn-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-looklearn">${t("newKanji")}</button></div></section>${tabs}${renderAdminLookLearn()}`;
  if (state.adminTab === "grammar") return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("grammarEyebrow")}</p><h1>${t("grammarHeading")} <em>文法</em></h1><p>${t("grammarAdminSub")}</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="grammar-import">${t("importJson")}</button><input type="file" data-grammar-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-grammar">${t("newGrammar")}</button></div></section>${tabs}${renderAdminGrammar()}`;
  if (state.adminTab === "roles" && state.isAdmin) return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("rolesEyebrow")}</p><h1>${t("tabsRoles")} <em>権限</em></h1><p>${t("rolesAdminSub")}</p></div><button class="button button-quiet" data-action="refresh-users">${t("refresh")}</button></section>${tabs}${renderAdminRoles()}`;
  if (state.adminTab === "students") return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("studentsEyebrow")}</p><h1>${t("tabsStudents")} <em>学習者</em></h1><p>${t("studentsAdminSub")}</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="refresh-students">${t("refresh")}</button></div></section>${state.studentError ? `<div class="error-banner" role="alert">${escapeHtml(state.studentError)}</div>` : ""}${tabs}${renderAdminStudents()}`;
  const current = state.editId ? state.lessons.find((item) => item.id === state.editId) : null;
  return `<section class="page-intro admin-heading"><div><p class="eyebrow">${t("adminEyebrow")}</p><h1>${t("adminHeading")} <em>管理</em></h1><p>${t("adminSub")}</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="flashcard-import">${t("importJson")}</button><input type="file" data-flashcard-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-lesson">${t("newVocab")}</button></div></section>${tabs}
    <div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>${t("lessonList")}</strong><small>${state.lessons.length} ${t("items")}</small></div></div>
    <div class="admin-lesson-list">${state.lessons.length ? state.lessons.map((lesson) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="status-dot ${lesson.published ? "online" : ""}"></span><div><strong>${escapeHtml(lesson.title)}</strong><small>${escapeHtml(lesson.japanese || "")} · ${escapeHtml(lesson.level || "N4")} · ${(lesson.flashcards || []).length} ${t("cardLegend").toLocaleLowerCase()}</small></div></div><div class="admin-row-actions"><span class="publish-label ${lesson.published ? "published" : ""}">${lesson.published ? t("published") : t("draft")}</span><button class="icon-button compact" data-action="edit-lesson" data-id="${escapeHtml(lesson.id)}" aria-label="${t("editCards")}">✎</button><button class="icon-button compact danger-icon" data-action="delete-lesson" data-id="${escapeHtml(lesson.id)}" aria-label="${t("deleteCards")}">×</button></div></article>`).join("") : `<div class="empty-state compact-empty"><strong>${t("noLessons")}</strong><p>${t("noLessonsHint")}</p></div>`}</div></section>
    <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? t("editingCards") : t("creatingCards")}</strong><small>${t("requiredMark")}</small></div>${current ? `<button class="text-button" data-action="new-lesson">${t("cancelEdit")}</button>` : ""}</div>
    <form id="lesson-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
      <label>${t("lessonTitle")}<input name="title" required maxlength="100" value="${escapeHtml(current?.title || "")}" placeholder="${t("lessonTitlePlaceholder")}"></label>
      <label>${t("level")}<select name="level"><option ${current?.level === "N5" ? "selected" : ""}>N5</option><option ${!current || current.level === "N4" ? "selected" : ""}>N4</option><option ${current?.level === "N3" ? "selected" : ""}>N3</option><option ${current?.level === "N2" ? "selected" : ""}>N2</option><option ${current?.level === "N1" ? "selected" : ""}>N1</option></select></label>
      <label>${t("shortDesc")}<input name="description" maxlength="180" value="${escapeHtml(current?.description || "")}" placeholder="${t("descPlaceholder")}"></label>
      ${renderLessonFlashcardEditor(current)}
      <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> ${t("publishPublic")}</label>
      <button class="button button-primary full-button" type="submit">${current ? t("saveChanges") : t("createVocab")} <span>→</span></button>
    </form></section></div>`;
}

function renderAdminGrammar() {
  const current = state.grammarEditId ? state.grammarLessons.find((item) => item.id === state.grammarEditId) : null;
  const grouped = new Map();
  state.grammarLessons.forEach((item) => {
    const key = Number(item.lessonNumber) || 0;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  });
  const groups = [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  const listHtml = groups.length ? groups.map(([lessonNumber, items]) => `<div class="grammar-admin-group"><div class="grammar-admin-group-head"><strong>${t("lessonWord")} ${lessonNumber}</strong><small>${items.length} ${t("sampleCount")}</small></div>${items.map((item) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="grammar-number small">${item.order}</span><div><strong>${escapeHtml(item.title || "")}</strong><small lang="ja">${escapeHtml(item.pattern || "")}</small></div></div><div class="admin-row-actions"><span class="publish-label ${item.published ? "published" : ""}">${item.published ? t("published") : t("draft")}</span><button class="icon-button compact" data-action="edit-grammar" data-id="${escapeHtml(item.id)}" aria-label="${t("editGrammar")}">✎</button><button class="icon-button compact danger-icon" data-action="delete-grammar" data-id="${escapeHtml(item.id)}" aria-label="${t("deleteGrammar")}">×</button></div></article>`).join("")}</div>`).join("") : `<div class="empty-state compact-empty"><strong>${t("noGrammarAdmin")}</strong><p>${t("noGrammarAdminHint")}</p></div>`;
  const examples = current?.examples || [];
  const notes = current?.notes || [];
  return `<div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>${t("grammarList")}</strong><small>${state.grammarLessons.length} ${t("sampleCount")} · ${groups.length} ${t("lessonWord").toLocaleLowerCase()}</small></div></div><div class="admin-lesson-list">${listHtml}</div></section>
  <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? t("editingGrammar") : t("creatingGrammar")}</strong><small>${t("requiredMark")}</small></div>${current ? `<button class="text-button" data-action="new-grammar">${t("cancelEdit")}</button>` : ""}</div>
  <form id="grammar-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
    <div class="form-grid"><label>${t("lessonNumber")}<input name="lessonNumber" type="number" min="1" max="154" required value="${escapeHtml(current?.lessonNumber ?? "")}" placeholder="${t("lessonNumberPlaceholder")}"></label><label>${t("orderInLesson")}<input name="order" type="number" min="1" max="99" required value="${escapeHtml(current?.order ?? "")}" placeholder="${t("autoFill")}" data-auto-order="grammar"></label><label>${t("level")}<select name="level"><option value="N5" ${current?.level === "N5" || !current ? "selected" : ""}>${t("levelN5")}</option><option value="N4" ${current?.level === "N4" ? "selected" : ""}>${t("levelN4")}</option><option value="N3" ${current?.level === "N3" ? "selected" : ""}>${t("levelN3")}</option><option value="N2" ${current?.level === "N2" ? "selected" : ""}>${t("levelN2")}</option><option value="N1" ${current?.level === "N1" ? "selected" : ""}>${t("levelN1")}</option></select></label></div>
    <label>${t("grammarTitle")}<input name="title" required maxlength="200" value="${escapeHtml(current?.title || "")}" placeholder="${t("grammarTitlePlaceholder")}"></label>
    <label>${t("pattern")}<input name="pattern" maxlength="300" value="${escapeHtml(current?.pattern || "")}" placeholder="${t("patternPlaceholder")}"></label>
    <label>${t("vietMeaning")}<textarea name="meaning" rows="2" maxlength="1000" placeholder="${t("meaningPlaceholder")}">${escapeHtml(current?.meaning || "")}</textarea></label>
    <label>${t("howToUse")}<textarea name="usage" rows="3" maxlength="2000" placeholder="${t("usagePlaceholder")}">${escapeHtml(current?.usage || "")}</textarea></label>
    <section class="flashcard-editor"><div><strong>${t("examplesSection")}</strong><p>${t("examplesHelp")}</p></div><div id="grammar-example-list">${examples.map((example, index) => renderGrammarExampleRow(example, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="grammar-example-add">${t("addExample")}</button></div></section>
    <section class="flashcard-editor"><div><strong>${t("notesSection")}</strong><p>${t("notesHelp")}</p></div><div id="grammar-note-list">${notes.map((note, index) => renderGrammarNoteRow(note, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="grammar-note-add">${t("addNote")}</button></div></section>
    <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> ${t("publishPublic")}</label>
    <button class="button button-primary full-button" type="submit">${current ? t("saveChanges") : t("createGrammar")} <span>→</span></button>
  </form></section></div>`;
}

function renderGrammarExampleRow(example = {}, index = 0) {
  example = example && typeof example === "object" ? example : {};
  return `<fieldset class="flashcard-editor-row" data-grammar-example>
    <legend>${t("exampleLegend")} <span data-grammar-number>${index + 1}</span></legend>
    <div class="form-grid grammar-example-grid"><label>${t("exampleJa")}<input data-grammar-ja maxlength="300" value="${escapeHtml(example.ja || "")}" placeholder="例: わたしはけんしゅうせいです。"></label><label>${t("exampleVi")}<input data-grammar-vi maxlength="300" value="${escapeHtml(example.vi || "")}" placeholder="(Tôi là thực tập sinh)"></label></div>
    <button type="button" class="text-button danger-text" data-action="grammar-example-remove">${t("removeExample")}</button>
  </fieldset>`;
}

function renderGrammarNoteRow(note = "", index = 0) {
  return `<div class="grammar-note-row" data-grammar-note><input data-grammar-note-input maxlength="500" value="${escapeHtml(note)}" placeholder="${t("notePlaceholder")}"><button type="button" class="icon-button compact danger-icon" data-action="grammar-note-remove" aria-label="${t("removeNote")}">×</button></div>`;
}

function renumberGrammarRows() {
  document.querySelectorAll("[data-grammar-example]").forEach((row, index) => {
    row.querySelector("[data-grammar-number]").textContent = String(index + 1);
  });
}

function readGrammarExamples(form) {
  const rows = [...form.querySelectorAll("[data-grammar-example]")];
  if (rows.length > 30) return { examples: [], error: t("maxExamples") };
  const examples = [];
  for (const row of rows) {
    const ja = row.querySelector("[data-grammar-ja]").value.trim();
    const vi = row.querySelector("[data-grammar-vi]").value.trim();
    if (!ja && !vi) continue;
    examples.push({ ja, vi });
  }
  return { examples, error: "" };
}

function readGrammarNotes(form) {
  const rows = [...form.querySelectorAll("[data-grammar-note-input]")];
  if (rows.length > 30) return { notes: [], error: t("maxNotes") };
  return { notes: rows.map((row) => row.value.trim()).filter(Boolean), error: "" };
}

async function saveGrammar(form) {
  const formData = new FormData(form);
  const id = String(formData.get("id") || "").trim();
  const exampleData = readGrammarExamples(form);
  if (exampleData.error) {
    showToast(exampleData.error, "error");
    return;
  }
  const noteData = readGrammarNotes(form);
  if (noteData.error) {
    showToast(noteData.error, "error");
    return;
  }
  const lessonNumber = Number(formData.get("lessonNumber"));
  const order = Number(formData.get("order"));
  const point = {
    lessonNumber,
    order,
    level: String(formData.get("level") || "N5").trim(),
    title: String(formData.get("title") || "").trim(),
    pattern: String(formData.get("pattern") || "").trim(),
    meaning: String(formData.get("meaning") || "").trim(),
    usage: String(formData.get("usage") || "").trim(),
    examples: exampleData.examples,
    notes: noteData.notes,
    published: formData.get("published") === "on",
    updatedAt: new Date().toISOString()
  };
  // The form cannot edit tables/mistakes/subtitle - carry them over from the existing
  // point so saving an edit never drops that imported data
  const existingPoint = id ? state.grammarLessons.find((item) => item.id === id) : null;
  if (existingPoint) {
    if (Array.isArray(existingPoint.tables)) point.tables = existingPoint.tables;
    if (Array.isArray(existingPoint.mistakes)) point.mistakes = existingPoint.mistakes;
    if (typeof existingPoint.subtitle === "string") point.subtitle = existingPoint.subtitle;
  }
  if (!Number.isFinite(lessonNumber) || lessonNumber < 1 || !Number.isFinite(order) || order < 1 || !point.title) {
    showToast(t("requiredFields"), "error");
    return;
  }
  try {
    const { collection, doc, serverTimestamp } = state.firestore;
    point.updatedAt = serverTimestamp();
    const pointRef = id ? doc(state.db, "grammar", id) : doc(state.db, "grammar", grammarDocId(lessonNumber, order));
    if (!id) point.createdAt = serverTimestamp();
    await state.firestore.setDoc(pointRef, point, { merge: true });
    bumpContentVersion();
    state.grammarEditId = null;
    await loadGrammar();
    render();
    showToast(id ? t("grammarUpdated") : t("grammarCreated"));
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save grammar point.", error);
    showToast(errorCode === "permission-denied"
      ? t("grammarSaveDenied")
      : t("grammarSaveFail", { code: errorCode }),
    "error");
  }
}

async function editGrammar(id) {
  const point = state.grammarLessons.find((item) => item.id === id);
  if (!point || !hasManagementAccess()) return;
  state.grammarEditId = id;
  render();
  view.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteGrammar(id) {
  const point = state.grammarLessons.find((item) => item.id === id);
  if (!point || !window.confirm(t("grammarDeleteConfirm", { name: point.title || point.pattern || id }))) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "grammar", id));
    bumpContentVersion();
    await loadGrammar();
    render();
    showToast(t("grammarDeleted"));
  } catch (error) {
    showToast(t("grammarDeleteFail"), "error");
  }
}

async function importGrammarFiles(input) {
  const files = [...(input.files || [])];
  if (!files.length) return;
  let imported = 0;
  let failed = 0;
  const { collection, doc, serverTimestamp, writeBatch } = state.firestore;
  try {
    for (const file of files) {
      if (file.size > 512 * 1024) {
        failed += 1;
        continue;
      }
      try {
        const parsed = JSON.parse(await file.text());
        const entries = Array.isArray(parsed) ? parsed : parsed?.grammar;
        if (!Array.isArray(entries)) throw new Error("not-array");
        const batch = writeBatch(state.db);
        let batchCount = 0;
        for (const entry of entries) {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("bad-entry");
          const lessonNumber = Number(entry.lessonNumber);
          const order = Number(entry.order);
          if (!Number.isFinite(lessonNumber) || !Number.isFinite(order)) throw new Error("bad-entry");
          const title = typeof entry.title === "string" ? entry.title.trim() : "";
          if (!title) throw new Error("bad-entry");
          const examples = (Array.isArray(entry.examples) ? entry.examples : []).slice(0, 30).map((example) => ({
            ja: typeof example?.ja === "string" ? example.ja.trim().slice(0, 300) : "",
            vi: typeof example?.vi === "string" ? example.vi.trim().slice(0, 300) : ""
          }));
          const notes = (Array.isArray(entry.notes) ? entry.notes : []).slice(0, 30)
            .map((note) => (typeof note === "string" ? note.trim().slice(0, 500) : ""))
            .filter(Boolean);
          // Tables (headers + rows) and mistakes (ng/ok/why) pass through as-is - the
          // detail view renders them and they may contain ruby markup
          const tables = (Array.isArray(entry.tables) ? entry.tables : []).slice(0, 5).map((table) => ({
            headers: (Array.isArray(table?.headers) ? table.headers : []).slice(0, 6).map((header) => String(header || "").slice(0, 100)),
            rows: (Array.isArray(table?.rows) ? table.rows : []).slice(0, 20).map((row) => (Array.isArray(row) ? row : []).slice(0, 6).map((cell) => String(cell || "").slice(0, 300)))
          })).filter((table) => table.rows.length);
          const mistakes = (Array.isArray(entry.mistakes) ? entry.mistakes : []).slice(0, 10).map((item) => ({
            ng: typeof item?.ng === "string" ? item.ng.trim().slice(0, 200) : "",
            ok: typeof item?.ok === "string" ? item.ok.trim().slice(0, 200) : "",
            why: typeof item?.why === "string" ? item.why.trim().slice(0, 500) : ""
          })).filter((item) => item.ng || item.ok);
          batch.set(doc(state.db, "grammar", grammarDocId(lessonNumber, order)), {
            lessonNumber,
            order,
            level: typeof entry.level === "string" && entry.level.trim() ? entry.level.trim() : levelFromLessonNumber(lessonNumber),
            title: title.slice(0, 200),
            pattern: typeof entry.pattern === "string" ? entry.pattern.trim().slice(0, 300) : "",
            meaning: typeof entry.meaning === "string" ? entry.meaning.trim().slice(0, 1000) : "",
            usage: typeof entry.usage === "string" ? entry.usage.trim().slice(0, 2000) : "",
            examples,
            notes,
            tables,
            mistakes,
            published: entry.published !== false,
            updatedAt: serverTimestamp()
          }, { merge: true });
          batchCount += 1;
          imported += 1;
          if (batchCount >= 400) {
            await batch.commit();
            batchCount = 0;
          }
        }
        if (batchCount) await batch.commit();
      } catch (error) {
        console.error(`Import failed for a file (imported so far: ${imported}).`, error);
        failed += 1;
      }
    }
    if (imported) bumpContentVersion();
    await loadGrammar();
    render();
    if (imported) showToast(t("grammarImported", { count: imported, failed: failed ? ` \u00b7 ${failed} ${t("filesFailed")}` : "" }));
    else showToast(t("grammarImportNone"), "error");
  } catch (error) {
    console.error("Could not import grammar files.", error);
    showToast(t("grammarImportPartial", { count: imported }), "error");
  } finally {
    input.value = "";
  }
}

function renderKanjiWordRow(word = {}, index = 0) {
  word = word && typeof word === "object" ? word : {};
  return `<fieldset class="flashcard-editor-row" data-kanji-word>
    <legend>${t("wordLegend")} <span data-kanji-number>${index + 1}</span></legend>
    <div class="form-grid kanji-word-grid"><label>${t("wordField")}<input data-kanji-word-input maxlength="100" value="${escapeHtml(word.word || "")}" placeholder="${t("wordPlaceholder")}"></label><label>${t("wordReading")}<input data-kanji-reading-input maxlength="100" value="${escapeHtml(word.reading || "")}" placeholder="${t("readingPlaceholder")}"></label><label>${t("wordMeaning")}<input data-kanji-meaning-input maxlength="300" value="${escapeHtml(word.meaning || "")}" placeholder="${t("wordMeaningPlaceholder")}"></label></div>
    <button type="button" class="text-button danger-text" data-action="kanji-word-remove">${t("removeWord")}</button>
  </fieldset>`;
}

function renderAdminKanji() {
  const current = state.kanjiEditId ? state.kanjiLessons.find((item) => item.id === state.kanjiEditId) : null;
  const grouped = new Map();
  state.kanjiLessons.forEach((item) => {
    const key = Number(item.lessonNumber) || 0;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  });
  const groups = [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  const listHtml = groups.length ? groups.map(([lessonNumber, items]) => `<div class="grammar-admin-group"><div class="grammar-admin-group-head"><strong>${t("lessonWord")} ${lessonNumber}</strong><small>${items.length} ${t("kanjiCount")}</small></div>${items.map((item) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="grammar-number small">${item.order}</span><div><strong lang="ja">${escapeHtml(item.kanji || "")}</strong><small lang="vi">${escapeHtml(item.hanViet || "")}${item.meaning ? ` · ${escapeHtml(item.meaning)}` : ""}</small></div></div><div class="admin-row-actions"><span class="publish-label ${item.published ? "published" : ""}">${item.published ? t("published") : t("draft")}</span><button class="icon-button compact" data-action="edit-kanji" data-id="${escapeHtml(item.id)}" aria-label="${t("editKanji")}">✎</button><button class="icon-button compact danger-icon" data-action="delete-kanji" data-id="${escapeHtml(item.id)}" aria-label="${t("deleteKanji")}">×</button></div></article>`).join("")}</div>`).join("") : `<div class="empty-state compact-empty"><strong>${t("noKanjiAdmin")}</strong><p>${t("noKanjiAdminHint")}</p></div>`;
  const words = current?.words || [];
  return `<div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>${t("kanjiList")}</strong><small>${state.kanjiLessons.length} ${t("kanjiCount")} · ${groups.length} ${t("lessonWord").toLocaleLowerCase()}</small></div></div><div class="admin-lesson-list">${listHtml}</div></section>
  <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? t("editingKanji") : t("creatingKanji")}</strong><small>${t("requiredMark")}</small></div>${current ? `<button class="text-button" data-action="new-kanji">${t("cancelEdit")}</button>` : ""}</div>
  <form id="kanji-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
    <div class="form-grid"><label>${t("kanjiNumber")}<input name="lessonNumber" type="number" min="1" max="154" required value="${escapeHtml(current?.lessonNumber ?? "")}" placeholder="${t("kanjiNumberPlaceholder")}"></label><label>${t("orderInLesson")}<input name="order" type="number" min="1" max="99" required value="${escapeHtml(current?.order ?? "")}" placeholder="${t("autoFill")}" data-auto-order="kanji"></label><label>${t("level")}<select name="level"><option value="N5" ${current?.level === "N5" || !current ? "selected" : ""}>${t("levelN5")}</option><option value="N4" ${current?.level === "N4" ? "selected" : ""}>${t("levelN4")}</option><option value="N3" ${current?.level === "N3" ? "selected" : ""}>${t("levelN3")}</option><option value="N2" ${current?.level === "N2" ? "selected" : ""}>${t("levelN2")}</option><option value="N1" ${current?.level === "N1" ? "selected" : ""}>${t("levelN1")}</option></select></label></div>
    <div class="form-grid"><label>${t("kanjiGlyph")}<input name="kanji" required maxlength="10" lang="ja" value="${escapeHtml(current?.kanji || "")}" placeholder="${t("kanjiGlyphPlaceholder")}"></label><label>${t("hanViet")}<input name="hanViet" maxlength="50" value="${escapeHtml(current?.hanViet || "")}" placeholder="HỘI"></label></div>
    <label>${t("kanjiMeaning")}<textarea name="meaning" rows="2" maxlength="1000" placeholder="${t("kanjiMeaningPlaceholder")}">${escapeHtml(current?.meaning || "")}</textarea></label>
    <div class="form-grid"><label>${t("kunReading")}<input name="kunReading" maxlength="200" lang="ja" value="${escapeHtml(current?.kunReading || "")}" placeholder="あ・う"></label><label>${t("onReading")}<input name="onReading" maxlength="200" lang="ja" value="${escapeHtml(current?.onReading || "")}" placeholder="カイ、エ"></label></div>
    <section class="flashcard-editor"><div><strong>${t("relatedWords")}</strong><p>${t("relatedWordsHelp")}</p></div><div id="kanji-word-list">${words.map((word, index) => renderKanjiWordRow(word, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="kanji-word-add">${t("addWord")}</button></div></section>
    <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> ${t("publishPublic")}</label>
    <button class="button button-primary full-button" type="submit">${current ? t("saveChanges") : t("createKanji")} <span>→</span></button>
  </form></section></div>`;
}

function renumberKanjiRows() {
  document.querySelectorAll("[data-kanji-word]").forEach((row, index) => {
    row.querySelector("[data-kanji-number]").textContent = String(index + 1);
  });
}

function renumberLookLearnRows() {
  document.querySelectorAll("[data-looklearn-word]").forEach((row, index) => {
    row.querySelector("[data-looklearn-number]").textContent = String(index + 1);
  });
}

function readKanjiWords(form) {
  const rows = [...form.querySelectorAll("[data-kanji-word]")];
  if (rows.length > 50) return { words: [], error: t("maxWords") };
  const words = [];
  for (const row of rows) {
    const word = row.querySelector("[data-kanji-word-input]").value.trim();
    const reading = row.querySelector("[data-kanji-reading-input]").value.trim();
    const meaning = row.querySelector("[data-kanji-meaning-input]").value.trim();
    if (!word && !reading && !meaning) continue;
    words.push({ word, reading, meaning });
  }
  return { words, error: "" };
}

async function saveKanji(form) {
  const formData = new FormData(form);
  const id = String(formData.get("id") || "").trim();
  const wordData = readKanjiWords(form);
  if (wordData.error) {
    showToast(wordData.error, "error");
    return;
  }
  const lessonNumber = Number(formData.get("lessonNumber"));
  const order = Number(formData.get("order"));
  const point = {
    lessonNumber,
    order,
    level: String(formData.get("level") || "N5").trim(),
    kanji: String(formData.get("kanji") || "").trim(),
    hanViet: String(formData.get("hanViet") || "").trim(),
    meaning: String(formData.get("meaning") || "").trim(),
    kunReading: String(formData.get("kunReading") || "").trim(),
    onReading: String(formData.get("onReading") || "").trim(),
    words: wordData.words,
    published: formData.get("published") === "on",
    updatedAt: new Date().toISOString()
  };
  if (!Number.isFinite(lessonNumber) || lessonNumber < 1 || !Number.isFinite(order) || order < 1 || !point.kanji) {
    showToast(t("requiredFields"), "error");
    return;
  }
  try {
    const { doc, serverTimestamp } = state.firestore;
    point.updatedAt = serverTimestamp();
    const pointRef = id ? doc(state.db, "kanji", id) : doc(state.db, "kanji", kanjiDocId(lessonNumber, order));
    if (!id) point.createdAt = serverTimestamp();
    await state.firestore.setDoc(pointRef, point, { merge: true });
    bumpContentVersion();
    state.kanjiEditId = null;
    await loadKanji();
    render();
    showToast(id ? t("kanjiUpdated") : t("kanjiCreated"));
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save kanji entry.", error);
    showToast(errorCode === "permission-denied"
      ? t("grammarSaveDenied")
      : t("kanjiSaveFail", { code: errorCode }),
    "error");
  }
}

async function editKanji(id) {
  const point = state.kanjiLessons.find((item) => item.id === id);
  if (!point || !hasManagementAccess()) return;
  state.kanjiEditId = id;
  render();
  view.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteKanji(id) {
  const point = state.kanjiLessons.find((item) => item.id === id);
  if (!point || !window.confirm(t("kanjiDeleteConfirm", { name: point.kanji || id }))) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "kanji", id));
    bumpContentVersion();
    await loadKanji();
    render();
    showToast(t("kanjiDeleted"));
  } catch (error) {
    showToast(t("kanjiDeleteFail"), "error");
  }
}

async function importKanjiFiles(input) {
  const files = [...(input.files || [])];
  if (!files.length) return;
  let imported = 0;
  let failed = 0;
  const { doc, serverTimestamp, writeBatch } = state.firestore;
  try {
    for (const file of files) {
      if (file.size > 512 * 1024) {
        failed += 1;
        continue;
      }
      try {
        const parsed = JSON.parse(await file.text());
        const entries = Array.isArray(parsed) ? parsed : parsed?.kanji;
        if (!Array.isArray(entries)) throw new Error("not-array");
        const batch = writeBatch(state.db);
        let batchCount = 0;
        for (const entry of entries) {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("bad-entry");
          const lessonNumber = Number(entry.lessonNumber);
          const order = Number(entry.order);
          if (!Number.isFinite(lessonNumber) || !Number.isFinite(order)) throw new Error("bad-entry");
          const kanji = typeof entry.kanji === "string" ? entry.kanji.trim() : "";
          if (!kanji) throw new Error("bad-entry");
          const words = (Array.isArray(entry.words) ? entry.words : []).slice(0, 50).map((word) => ({
            word: typeof word?.word === "string" ? word.word.trim().slice(0, 100) : "",
            reading: typeof word?.reading === "string" ? word.reading.trim().slice(0, 100) : "",
            meaning: typeof word?.meaning === "string" ? word.meaning.trim().slice(0, 300) : ""
          }));
          batch.set(doc(state.db, "kanji", kanjiDocId(lessonNumber, order)), {
            lessonNumber,
            order,
            level: typeof entry.level === "string" && entry.level.trim() ? entry.level.trim() : levelFromLessonNumber(lessonNumber),
            kanji: kanji.slice(0, 10),
            hanViet: typeof entry.hanViet === "string" ? entry.hanViet.trim().slice(0, 50) : "",
            meaning: typeof entry.meaning === "string" ? entry.meaning.trim().slice(0, 1000) : "",
            kunReading: typeof entry.kunReading === "string" ? entry.kunReading.trim().slice(0, 200) : "",
            onReading: typeof entry.onReading === "string" ? entry.onReading.trim().slice(0, 200) : "",
            words,
            published: entry.published !== false,
            updatedAt: serverTimestamp()
          }, { merge: true });
          batchCount += 1;
          imported += 1;
          if (batchCount >= 400) {
            await batch.commit();
            batchCount = 0;
          }
        }
        if (batchCount) await batch.commit();
      } catch (error) {
        console.error(`Import failed for a file (imported so far: ${imported}).`, error);
        failed += 1;
      }
    }
    if (imported) bumpContentVersion();
    await loadKanji();
    render();
    if (imported) showToast(t("kanjiImported", { count: imported, failed: failed ? ` \u00b7 ${failed} ${t("filesFailed")}` : "" }));
    else showToast(t("kanjiImportNone"), "error");
  } catch (error) {
    console.error("Could not import kanji files.", error);
    showToast(t("kanjiImportPartial", { count: imported }), "error");
  } finally {
    input.value = "";
  }
}

// Look & Learn admin: identical editor to Kanji, writing to the "looklearn" collection
function renderAdminLookLearn() {
  const current = state.looklearnEditId ? state.looklearnLessons.find((item) => item.id === state.looklearnEditId) : null;
  const grouped = new Map();
  state.looklearnLessons.forEach((item) => {
    const key = Number(item.lessonNumber) || 0;
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  });
  const groups = [...grouped.entries()].sort((a, b) => a[0] - b[0]);
  const listHtml = groups.length ? groups.map(([lessonNumber, items]) => `<div class="grammar-admin-group"><div class="grammar-admin-group-head"><strong>${t("lessonWord")} ${lessonNumber}</strong><small>${items.length} ${t("kanjiCount")}</small></div>${items.map((item) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="grammar-number small">${item.order}</span><div><strong lang="ja">${escapeHtml(item.kanji || "")}</strong><small lang="vi">${escapeHtml(item.hanViet || "")}${item.meaning ? ` · ${escapeHtml(item.meaning)}` : ""}</small></div></div><div class="admin-row-actions"><span class="publish-label ${item.published ? "published" : ""}">${item.published ? t("published") : t("draft")}</span><button class="icon-button compact" data-action="edit-looklearn" data-id="${escapeHtml(item.id)}" aria-label="${t("editKanji")}">✎</button><button class="icon-button compact danger-icon" data-action="delete-looklearn" data-id="${escapeHtml(item.id)}" aria-label="${t("deleteKanji")}">×</button></div></article>`).join("")}</div>`).join("") : `<div class="empty-state compact-empty"><strong>${t("noLookLearnAdmin")}</strong><p>${t("noLookLearnAdminHint")}</p></div>`;
  const words = current?.words || [];
  return `<div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>${t("looklearnList")}</strong><small>${state.looklearnLessons.length} ${t("kanjiCount")} · ${groups.length} ${t("lessonWord").toLocaleLowerCase()}</small></div></div><div class="admin-lesson-list">${listHtml}</div></section>
  <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? t("editingKanji") : t("creatingKanji")}</strong><small>${t("requiredMark")}</small></div>${current ? `<button class="text-button" data-action="new-looklearn">${t("cancelEdit")}</button>` : ""}</div>
  <form id="looklearn-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
    <div class="form-grid"><label>${t("kanjiNumber")}<input name="lessonNumber" type="number" min="1" max="154" required value="${escapeHtml(current?.lessonNumber ?? "")}" placeholder="${t("looklearnNumberPlaceholder")}"></label><label>${t("orderInLesson")}<input name="order" type="number" min="1" max="99" required value="${escapeHtml(current?.order ?? "")}" placeholder="${t("autoFill")}" data-auto-order="looklearn"></label><label>${t("level")}<select name="level"><option value="N5-N4" ${current?.level === "N5-N4" || !current ? "selected" : ""}>N5-N4 (${t("looklearnRangeNN54")})</option><option value="N3-N2" ${current?.level === "N3-N2" ? "selected" : ""}>N3-N2 (${t("looklearnRangeNN32")})</option><option value="N1" ${current?.level === "N1" ? "selected" : ""}>N1</option></select></label></div>
    <div class="form-grid"><label>${t("kanjiGlyph")}<input name="kanji" required maxlength="10" lang="ja" value="${escapeHtml(current?.kanji || "")}" placeholder="${t("kanjiGlyphPlaceholder")}"></label><label>${t("hanViet")}<input name="hanViet" maxlength="50" value="${escapeHtml(current?.hanViet || "")}" placeholder="HỘI"></label></div>
    <label>${t("kanjiMeaning")}<textarea name="meaning" rows="2" maxlength="1000" placeholder="${t("kanjiMeaningPlaceholder")}">${escapeHtml(current?.meaning || "")}</textarea></label>
    <div class="form-grid"><label>${t("kunReading")}<input name="kunReading" maxlength="200" lang="ja" value="${escapeHtml(current?.kunReading || "")}" placeholder="あ・う"></label><label>${t("onReading")}<input name="onReading" maxlength="200" lang="ja" value="${escapeHtml(current?.onReading || "")}" placeholder="カイ、エ"></label></div>
    <section class="flashcard-editor"><div><strong>${t("relatedWords")}</strong><p>${t("relatedWordsHelp")}</p></div><div id="looklearn-word-list">${words.map((word, index) => renderLookLearnWordRow(word, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="looklearn-word-add">${t("addWord")}</button></div></section>
    <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> ${t("publishPublic")}</label>
    <button class="button button-primary full-button" type="submit">${current ? t("saveChanges") : t("createKanji")} <span>→</span></button>
  </form></section></div>`;
}

function renderLookLearnWordRow(word = {}, index = 0) {
  word = word && typeof word === "object" ? word : {};
  return `<fieldset class="flashcard-editor-row" data-looklearn-word>
    <legend>${t("wordLegend")} <span data-looklearn-number>${index + 1}</span></legend>
    <div class="form-grid kanji-word-grid"><label>${t("wordField")}<input data-looklearn-word-input maxlength="100" value="${escapeHtml(word.word || "")}" placeholder="${t("wordPlaceholder")}"></label><label>${t("wordReading")}<input data-looklearn-reading-input maxlength="100" value="${escapeHtml(word.reading || "")}" placeholder="${t("readingPlaceholder")}"></label><label>${t("wordMeaning")}<input data-looklearn-meaning-input maxlength="300" value="${escapeHtml(word.meaning || "")}" placeholder="${t("wordMeaningPlaceholder")}"></label></div>
    <button type="button" class="text-button danger-text" data-action="looklearn-word-remove">${t("removeWord")}</button>
  </fieldset>`;
}

function readLookLearnWords(form) {
  const rows = [...form.querySelectorAll("[data-looklearn-word]")];
  if (rows.length > 50) return { words: [], error: t("maxWords") };
  const words = [];
  for (const row of rows) {
    const word = row.querySelector("[data-looklearn-word-input]").value.trim();
    const reading = row.querySelector("[data-looklearn-reading-input]").value.trim();
    const meaning = row.querySelector("[data-looklearn-meaning-input]").value.trim();
    if (!word && !reading && !meaning) continue;
    words.push({ word, reading, meaning });
  }
  return { words, error: "" };
}

async function saveLookLearn(form) {
  const formData = new FormData(form);
  const id = String(formData.get("id") || "").trim();
  const wordData = readLookLearnWords(form);
  if (wordData.error) {
    showToast(wordData.error, "error");
    return;
  }
  const lessonNumber = Number(formData.get("lessonNumber"));
  const order = Number(formData.get("order"));
  const point = {
    lessonNumber,
    order,
    level: String(formData.get("level") || "N5-N4").trim(),
    kanji: String(formData.get("kanji") || "").trim(),
    hanViet: String(formData.get("hanViet") || "").trim(),
    meaning: String(formData.get("meaning") || "").trim(),
    kunReading: String(formData.get("kunReading") || "").trim(),
    onReading: String(formData.get("onReading") || "").trim(),
    words: wordData.words,
    published: formData.get("published") === "on",
    updatedAt: new Date().toISOString()
  };
  if (!Number.isFinite(lessonNumber) || lessonNumber < 1 || !Number.isFinite(order) || order < 1 || !point.kanji) {
    showToast(t("requiredFields"), "error");
    return;
  }
  try {
    const { doc, serverTimestamp } = state.firestore;
    point.updatedAt = serverTimestamp();
    const pointRef = id ? doc(state.db, "looklearn", id) : doc(state.db, "looklearn", looklearnDocId(lessonNumber, order));
    if (!id) point.createdAt = serverTimestamp();
    await state.firestore.setDoc(pointRef, point, { merge: true });
    bumpContentVersion();
    state.looklearnEditId = null;
    await loadLookLearn();
    render();
    showToast(id ? t("kanjiUpdated") : t("kanjiCreated"));
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save Look & Learn entry.", error);
    showToast(errorCode === "permission-denied"
      ? t("grammarSaveDenied")
      : t("kanjiSaveFail", { code: errorCode }),
    "error");
  }
}

async function editLookLearn(id) {
  const point = state.looklearnLessons.find((item) => item.id === id);
  if (!point || !hasManagementAccess()) return;
  state.looklearnEditId = id;
  render();
  view.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteLookLearn(id) {
  const point = state.looklearnLessons.find((item) => item.id === id);
  if (!point || !window.confirm(t("kanjiDeleteConfirm", { name: point.kanji || id }))) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "looklearn", id));
    bumpContentVersion();
    await loadLookLearn();
    render();
    showToast(t("kanjiDeleted"));
  } catch (error) {
    showToast(t("kanjiDeleteFail"), "error");
  }
}

async function importLookLearnFiles(input) {
  const files = [...(input.files || [])];
  if (!files.length) return;
  let imported = 0;
  let failed = 0;
  const { doc, serverTimestamp, writeBatch } = state.firestore;
  try {
    for (const file of files) {
      if (file.size > 512 * 1024) {
        failed += 1;
        continue;
      }
      try {
        const parsed = JSON.parse(await file.text());
        const entries = Array.isArray(parsed) ? parsed : parsed?.kanji;
        if (!Array.isArray(entries)) throw new Error("not-array");
        const batch = writeBatch(state.db);
        let batchCount = 0;
        for (const entry of entries) {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error("bad-entry");
          const lessonNumber = Number(entry.lessonNumber);
          const order = Number(entry.order);
          if (!Number.isFinite(lessonNumber) || !Number.isFinite(order)) throw new Error("bad-entry");
          const kanji = typeof entry.kanji === "string" ? entry.kanji.trim() : "";
          if (!kanji) throw new Error("bad-entry");
          // main marks the highlighted (primary) word of the Look & Learn book
          const words = (Array.isArray(entry.words) ? entry.words : []).slice(0, 50).map((word) => ({
            word: typeof word?.word === "string" ? word.word.trim().slice(0, 100) : "",
            reading: typeof word?.reading === "string" ? word.reading.trim().slice(0, 100) : "",
            meaning: typeof word?.meaning === "string" ? word.meaning.trim().slice(0, 300) : "",
            main: word?.main === true
          }));
          batch.set(doc(state.db, "looklearn", looklearnDocId(lessonNumber, order)), {
            lessonNumber,
            order,
            level: typeof entry.level === "string" && entry.level.trim() ? entry.level.trim() : looklearnLevelFromLesson(lessonNumber),
            kanji: kanji.slice(0, 10),
            hanViet: typeof entry.hanViet === "string" ? entry.hanViet.trim().slice(0, 50) : "",
            meaning: typeof entry.meaning === "string" ? entry.meaning.trim().slice(0, 1000) : "",
            kunReading: typeof entry.kunReading === "string" ? entry.kunReading.trim().slice(0, 200) : "",
            onReading: typeof entry.onReading === "string" ? entry.onReading.trim().slice(0, 200) : "",
            words,
            published: entry.published !== false,
            updatedAt: serverTimestamp()
          }, { merge: true });
          batchCount += 1;
          imported += 1;
          if (batchCount >= 400) {
            await batch.commit();
            batchCount = 0;
          }
        }
        if (batchCount) await batch.commit();
      } catch (error) {
        console.error(`Import failed for a file (imported so far: ${imported}).`, error);
        failed += 1;
      }
    }
    if (imported) bumpContentVersion();
    await loadLookLearn();
    render();
    if (imported) showToast(t("kanjiImported", { count: imported, failed: failed ? ` \u00b7 ${failed} ${t("filesFailed")}` : "" }));
    else showToast(t("kanjiImportNone"), "error");
  } catch (error) {
    console.error("Could not import Look & Learn files.", error);
    showToast(t("kanjiImportPartial", { count: imported }), "error");
  } finally {
    input.value = "";
  }
}

function renderAdminStudents() {
  const total = state.students.length;
  const active = state.students.filter((student) => student.status === "active").length;
  const pending = state.students.filter((student) => student.status === "pending").length;
  const suspended = Math.max(0, total - active - pending);
  const average = total ? Math.round(state.students.reduce((sum, student) => sum + student.progressPercent, 0) / total) : 0;
  const totalLearningSeconds = state.students.reduce((sum, student) => sum + (Number(student.learningTimeSeconds) || 0), 0);
  const filtered = state.students.filter((student) => `${student.displayName} ${student.email}`.toLocaleLowerCase().includes(state.studentSearch.toLocaleLowerCase()));
  const selected = state.students.find((student) => student.id === state.selectedStudentId);
  const learningSessionRows = selected?.learningSessions?.length
    ? aggregateLearningSessions(selected.learningSessions).map((session) => {
      const modeLabel = session.mode === "flashcard" ? t("flashcardMode") : t("sessionLesson");
      const statusLabel = session.endedAt ? session.completed ? t("sessionDone") : t("sessionEnded") : t("sessionStudying");
      const cardProgress = session.mode === "flashcard"
        ? ` · ${Number(session.completedCards) || 0} ${t("cardsStudied")} · ${Number(session.knownCards) || 0} ${t("cardsKnown")}`
        : "";
      return `<div class="student-learning-session"><span><strong>${escapeHtml(session.lessonTitle || t("sessionLesson"))}</strong><small>${modeLabel} · ${statusLabel} · ${escapeHtml(formatDate(session.startedAt))}</small><small>${escapeHtml(formatLearningDuration(session.durationSeconds))}${cardProgress}</small></span></div>`;
    }).join("")
    : `<div class="empty-state compact-empty"><strong>${t("noStudyTime")}</strong><p>${t("noStudyTimeHint")}</p></div>`;
  // Completed lesson = at least one completed flashcard session; sorted by latest completion
  const selectedSessions = selected?.learningSessions || [];
  const learningSessionsByLesson = new Map();
  selectedSessions.forEach((session) => {
    if (session.mode !== "flashcard" || !session.completed || !session.lessonId) return;
    const existing = learningSessionsByLesson.get(session.lessonId);
    if (!existing || timestampValue(session.endedAt || session.startedAt) > timestampValue(existing.endedAt || existing.startedAt)) {
      learningSessionsByLesson.set(session.lessonId, session);
    }
  });
  const completedLessons = [...learningSessionsByLesson.keys()]
    .map((lessonId) => state.lessons.find((lesson) => lesson.id === lessonId))
    .filter(Boolean)
    .sort((a, b) => timestampValue(learningSessionsByLesson.get(b.id)?.endedAt) - timestampValue(learningSessionsByLesson.get(a.id)?.endedAt));
  const studentLevelControl = selected && (state.isAdmin
    ? `<form class="student-level-form" id="student-level-form" data-student-id="${escapeHtml(selected.id)}">
        <label>${t("maxLevelLabel")}<select name="maxLevel"><option value="" disabled ${selected.maxLevel ? "" : "selected"}>${t("chooseLevel")}</option><option value="N5" ${selected.maxLevel === "N5" ? "selected" : ""}>${t("levelN5Only")}</option><option value="N4" ${selected.maxLevel === "N4" ? "selected" : ""}>${t("levelN5N4")}</option><option value="N3" ${selected.maxLevel === "N3" ? "selected" : ""}>${t("levelN5N4N3")}</option><option value="N2" ${selected.maxLevel === "N2" ? "selected" : ""}>${t("levelUpToN2")}</option><option value="N1" ${selected.maxLevel === "N1" ? "selected" : ""}>${t("levelUpToN1")}</option></select></label>
        <small>${t("studentLevelNote")}</small>
        <button class="button button-primary full-button" type="submit">${t("saveLevel")}</button>
      </form>`
    : `<div class="student-level-form"><strong>${t("maxLevelFixed", { level: escapeHtml(selected.maxLevel || t("noLevel")) })}</strong><small>${t("adminOnlyLevelNote")}</small></div>`);
  return `<div class="student-stats">
      <article><span>${t("statStudents")}</span><strong>${total}</strong><small>${t("statRegistered")}</small></article>
      <article><span>${t("statActive")}</span><strong>${active}</strong><small>${t("statPendingSuspended", { pending, suspended })}</small></article>
      <article><span>${t("statAverage")}</span><strong>${average}%</strong><small>${t("statByLevel")}</small></article>
      <article><span>${t("statTotalTime")}</span><strong>${escapeHtml(formatLearningDuration(totalLearningSeconds))}</strong><small>${t("statTimeNote")}</small></article>
    </div>
    ${state.studentError ? `<div class="error-banner" role="alert">${escapeHtml(state.studentError)}</div>` : ""}
    <div class="student-admin-layout"><section class="admin-list-panel student-roster">
      <div class="admin-panel-heading student-list-heading"><div><strong>${t("studentRoster")}</strong><small>${t("signupViaProfile")}</small></div><label class="search-field"><span>⌕</span><input id="student-search" type="search" value="${escapeHtml(state.studentSearch)}" placeholder="${t("searchStudent")}" aria-label="${t("searchStudentAria")}"></label></div>
      <div class="student-list">${filtered.length ? filtered.map((student) => `<article class="student-row ${student.id === state.selectedStudentId ? "selected" : ""}">
        <button class="student-open" data-action="view-student" data-id="${escapeHtml(student.id)}"><span class="student-avatar">${escapeHtml((student.displayName || student.email || "H").slice(0, 1).toLocaleUpperCase())}</span><span class="student-identity"><strong>${escapeHtml(student.displayName || t("studentRole"))}</strong><small>${escapeHtml(student.email || "")} · ${escapeHtml(student.maxLevel || t("noLevel"))}</small></span><span class="student-progress-cell"><span class="student-progress-value">${student.completedCount}/${student.levelLessonCount}</span><span class="progress-track"><span style="width:${student.progressPercent}%"></span></span></span><span class="student-status ${student.status === "active" ? "is-active" : student.status === "pending" ? "is-pending" : "is-suspended"}">${escapeHtml(studentStatusLabel(student.status))}</span></button>
        <button class="text-button student-status-action" data-action="toggle-student-status" data-id="${escapeHtml(student.id)}">${student.status === "active" ? t("pause") : t("activate")}</button>
      </article>`).join("") : `<div class="empty-state"><span>◉</span><strong>${total ? t("noStudentsFound") : t("noStudents")}</strong><p>${total ? t("searchOtherHint") : t("signupHereHint")}</p></div>`}</div>
    </section>
    <section class="admin-form-panel student-detail-panel">${selected ? `<div class="admin-panel-heading"><div><strong>${t("progressTitle")}</strong><small>${escapeHtml(selected.displayName || selected.email)}</small></div><button class="icon-button compact" data-action="close-student-detail" aria-label="${t("close")}">×</button></div>
      <div class="student-detail-summary"><span class="student-avatar large">${escapeHtml((selected.displayName || selected.email || "H").slice(0, 1).toLocaleUpperCase())}</span><div><strong>${escapeHtml(selected.displayName || t("studentRole"))}</strong><small>${escapeHtml(selected.email || "")}</small><small>${t("lastActive", { date: escapeHtml(formatDate(selected.lastActiveAt)) })}</small></div></div>
      <div class="student-detail-metrics"><span><strong>${selected.completedCount}</strong>${t("lessonsDone")}</span><span><strong>${selected.progressPercent}%</strong>${t("progress")}</span><span><strong>${escapeHtml(formatLearningDuration(selected.learningTimeSeconds))}</strong>${t("studyTime")}</span><span><strong>${escapeHtml(studentStatusLabel(selected.status))}</strong>${t("status")}</span></div>
      ${studentLevelControl}
      <div class="student-progress-list">${completedLessons.length ? completedLessons.map((lesson) => {
        const lastSession = learningSessionsByLesson.get(lesson.id);
        return `<div class="student-completion"><span class="completed-check">✓</span><span><strong>${escapeHtml(lesson.title || t("sessionLesson"))}</strong><small>${t("completedLast", { date: escapeHtml(formatDate(lastSession?.endedAt || lastSession?.startedAt)) })}</small></span></div>`;
      }).join("") : `<div class="empty-state compact-empty"><strong>${t("noCompletion")}</strong><p>${t("noCompletionHint")}</p></div>`}</div>
      <section class="student-learning-sessions"><div class="admin-panel-heading"><div><strong>${t("studyTimeTitle")}</strong><small>${t("sessionsNote", { count: selected.learningSessionCount || 0 })}</small></div></div>${learningSessionRows}</section>
    ` : `<div class="student-detail-empty"><span>進</span><strong>${t("pickStudent")}</strong><p>${t("pickStudentHint")}</p></div>`}</section></div>`;
}

function renderAdminRoles() {
  const search = state.roleSearch.toLocaleLowerCase();
  const filtered = state.managedUsers.filter((user) => {
    const profile = state.students.find((student) => student.id === user.id);
    return `${user.email || ""} ${profile?.displayName || ""}`.toLocaleLowerCase().includes(search);
  });
  return `<section class="admin-list-panel role-management-panel">
    <div class="admin-panel-heading student-list-heading"><div><strong>${t("registeredAccounts")}</strong><small>${t("roleToggleNote")}</small></div><label class="search-field"><span>⌕</span><input id="role-search" type="search" value="${escapeHtml(state.roleSearch)}" placeholder="${t("searchAccount")}" aria-label="${t("searchAccountAria")}"></label></div>
    ${state.roleError ? `<div class="error-banner" role="alert">${escapeHtml(state.roleError)}</div>` : ""}
    <div class="role-account-list">${filtered.length ? filtered.map((user) => {
      const profile = state.students.find((student) => student.id === user.id);
      const role = user.role === "admin" ? "admin" : "student";
      const protectedAccount = user.id === state.user?.uid;
      const displayName = profile?.displayName || user.email || t("studentRole");
      return `<article class="role-account-row">
        <span class="student-avatar">${escapeHtml(displayName.slice(0, 1).toLocaleUpperCase())}</span>
        <span class="role-account-identity"><strong>${escapeHtml(displayName)}</strong><small>${escapeHtml(user.email || "")}</small></span>
        <span class="publish-label ${role === "admin" ? "published" : ""}">${role === "admin" ? t("roleAdmin") : t("roleStudent")}</span>
        <form class="account-role-form" data-user-id="${escapeHtml(user.id)}">
          <select name="role" aria-label="${t("roleOf", { name: escapeHtml(user.email || displayName) })}" ${protectedAccount ? "disabled" : ""}>
            <option value="student" ${role === "student" ? "selected" : ""}>${t("roleStudent")}</option>
            <option value="admin" ${role === "admin" ? "selected" : ""}>${t("roleAdmin")}</option>
          </select>
          <button class="button button-quiet" type="submit" ${protectedAccount ? "disabled" : ""}>${t("save")}</button>
        </form>
      </article>`;
    }).join("") : `<div class="empty-state compact-empty"><strong>${state.managedUsers.length ? t("noAccountsFound") : t("noAccounts")}</strong><p>${state.managedUsers.length ? t("searchOtherHint") : t("accountsAppearHint")}</p></div>`}</div>
  </section>`;
}

function timestampValue(value) {
  if (value && typeof value.toDate === "function") return value.toDate().getTime();
  const parsed = new Date(value || 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDate(value) {
  const timestamp = timestampValue(value);
  return timestamp ? new Intl.DateTimeFormat(state.lang === "en" ? "en-US" : "vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp)) : t("noClearTime");
}

function formatLearningDuration(seconds) {
  const totalSeconds = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  if (hours) return `${hours} ${t("hourMin")} ${minutes} ${t("minute")}`;
  if (minutes) return `${minutes} ${t("minute")} ${remainingSeconds} ${t("second")}`;
  return `${remainingSeconds} ${t("second")}`;
}

function learningDayKey(value) {
  const timestamp = timestampValue(value);
  if (!timestamp) return "";
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function aggregateLearningSessions(sessions) {
  const byDay = new Map();
  sessions.forEach((session) => {
    const dayKey = learningDayKey(session.startedAt);
    if (!dayKey) return;
    const current = byDay.get(dayKey);
    const sessionTimestamp = timestampValue(session.startedAt);
    const aggregate = current || {
      ...session,
      durationSeconds: 0,
      completedCards: 0,
      knownCards: 0,
      sessionCount: 0
    };
    aggregate.durationSeconds += Number(session.durationSeconds) || 0;
    aggregate.completedCards += Number(session.completedCards) || 0;
    aggregate.knownCards += Number(session.knownCards) || 0;
    aggregate.sessionCount += 1;
    if (!current || sessionTimestamp > timestampValue(current.startedAt)) {
      aggregate.lessonTitle = session.lessonTitle;
      aggregate.mode = session.mode;
      aggregate.startedAt = session.startedAt;
      aggregate.endedAt = session.endedAt;
      aggregate.completed = session.completed;
    }
    byDay.set(dayKey, aggregate);
  });
  return [...byDay.values()].sort((a, b) => timestampValue(b.startedAt) - timestampValue(a.startedAt));
}

async function initializeFirebase() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
    state.dataError = t("firebaseMissing");
    state.authReady = true;
    setConnection(false, t("notConfigured"));
    render();
    return;
  }
  try {
    const [appSdk, authSdk, firestoreSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js")
    ]);
    const app = appSdk.initializeApp(firebaseConfig);
    state.auth = authSdk.getAuth(app);
    state.authSdk = authSdk;
    state.db = firestoreSdk.getFirestore(app);
    state.firestore = firestoreSdk;
    state.firebaseReady = true;
    setConnection(true, t("connected"));
    authSdk.onAuthStateChanged(state.auth, async (user) => {
      state.authReady = false;
      state.user = user;
      state.isAdmin = false;
      state.profileNameEditing = false;
      updateUserChrome();
      state.studentProfile = null;
      state.editId = null;
      state.grammarEditId = null;
      state.grammarStudyMode = false;
      state.grammarOpenId = null;
      state.kanjiEditId = null;
      state.kanjiStudyMode = false;
      state.kanjiOpenId = null;
      state.looklearnEditId = null;
      state.looklearnStudyMode = false;
      state.looklearnOpenId = null;
      state.knownProgress = { flashcards: new Set(), grammar: new Set(), kanji: new Set(), looklearn: new Set() };
      state.practiceHistory = [];
      state.grammarHistory = [];
      state.kanjiHistory = [];
      state.looklearnHistory = [];
      state.students = [];
      state.selectedStudentId = null;
      state.studentError = "";
      state.adminTab = "lessons";
      state.managedUsers = [];
      state.roleError = "";
      state.dataError = "";
      state.passwordResetSent = false;
      if (user) {
        try {
          const userRef = firestoreSdk.doc(state.db, "users", user.uid);
          const roleSnapshot = await firestoreSdk.getDoc(userRef);
          let role = roleSnapshot.exists() ? roleSnapshot.data().role : "";
          if (roleSnapshot.exists() && !applyStoredPreferences(roleSnapshot.data().preferences)) {
            await savePreferencesToAccount();
          }
          if (!roleSnapshot.exists()) {
            role = "student";
            if (!state.studentSignupInProgress) {
              await firestoreSdk.setDoc(userRef, { email: user.email || "", role });
              await savePreferencesToAccount();
            }
          }
          state.isAdmin = role === "admin";
          if (!state.isAdmin && !state.studentSignupInProgress) {
            const studentRef = firestoreSdk.doc(state.db, "students", user.uid);
            const studentSnapshot = await firestoreSdk.getDoc(studentRef);
            if (!studentSnapshot.exists()) {
              const profile = {
                uid: user.uid,
                displayName: user.displayName || user.email?.split("@")[0] || "Học viên",
                email: user.email || "",
                status: "pending",
                maxLevel: null,
                createdAt: firestoreSdk.serverTimestamp(),
                lastActiveAt: firestoreSdk.serverTimestamp()
              };
              await firestoreSdk.setDoc(studentRef, profile);
              state.studentProfile = { ...profile, uid: user.uid };
            } else {
              const profile = studentSnapshot.data();
              state.studentProfile = {
                uid: user.uid,
                ...profile,
                status: profile.status || "pending",
                maxLevel: profile.maxLevel ?? null
              };
              if (state.studentProfile.status === "active") {
                await firestoreSdk.updateDoc(studentRef, { lastActiveAt: firestoreSdk.serverTimestamp() });
              }
            }
          }
        } catch (error) {
          state.dataError = t("accountLoadFail");
          showToast(state.dataError, "error");
        }
      }
      await loadKnownProgress();
      await refreshContentVersion();
      await loadLessons();
      await loadGrammar();
      await loadKanji();
      await loadLookLearn();
      if (hasManagementAccess()) await loadManagedUsers();
      if (hasManagementAccess()) await loadStudents();
      state.authReady = true;
      if (state.adminRequested && hasManagementAccess()) {
        state.adminRequested = false;
        setRoute("admin");
      } else if (state.adminRequested && user) {
        state.adminRequested = false;
      }
      render();
    });
  } catch (error) {
    state.firebaseReady = false;
    state.dataError = t("connectFail");
    state.authReady = true;
    setConnection(false, t("cannotConnect"));
    render();
  }
}

// Content cache: students keep lessons/grammar/kanji in localStorage and only refetch the
// collections when the admin-bumped version doc (meta/content) changes. Admins always read live.
const CONTENT_CACHE_KEYS = {
  lessons: "haru-cache-lessons",
  grammar: "haru-cache-grammar",
  kanji: "haru-cache-kanji",
  looklearn: "haru-cache-looklearn"
};
const CONTENT_CACHE_VERSION_KEY = "haru-cache-content-version";
const CONTENT_CACHE_TIME_KEY = "haru-cache-content-time";
// Safety net: refetch at least once a day even if the version doc could not be updated
const CONTENT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const readStoredContentVersion = () => {
  try {
    return Number(localStorage.getItem(CONTENT_CACHE_VERSION_KEY) || 0) || 0;
  } catch {
    return -1;
  }
};

const readStoredCacheTime = () => {
  try {
    return Number(localStorage.getItem(CONTENT_CACHE_TIME_KEY)) || 0;
  } catch {
    return 0;
  }
};

const readContentCache = (name) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CONTENT_CACHE_KEYS[name]) || "null");
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const writeContentCache = (name, items) => {
  try {
    // Timestamps are not needed by students; dropping them keeps the cache smaller
    const slim = items.map(({ createdAt, updatedAt, ...rest }) => rest);
    localStorage.setItem(CONTENT_CACHE_KEYS[name], JSON.stringify(slim));
  } catch {
    // Storage full or unavailable: drop the caches so the next load fetches everything again
    try {
      Object.values(CONTENT_CACHE_KEYS).forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem(CONTENT_CACHE_VERSION_KEY);
      localStorage.removeItem(CONTENT_CACHE_TIME_KEY);
    } catch { /* ignore */ }
  }
};

const storeContentCacheVersion = () => {
  try {
    localStorage.setItem(CONTENT_CACHE_VERSION_KEY, String(state.contentVersion));
    localStorage.setItem(CONTENT_CACHE_TIME_KEY, String(Date.now()));
  } catch { /* ignore */ }
};

async function refreshContentVersion() {
  state.contentCacheValid = false;
  if (!state.user || hasManagementAccess() || !state.firestore || !studentAccessReady()) return;
  try {
    const snapshot = await state.firestore.getDoc(state.firestore.doc(state.db, "meta", "content"));
    state.contentVersion = snapshot.exists() ? Number(snapshot.data().version) || 0 : 0;
    const storedAt = readStoredCacheTime();
    state.contentCacheValid = state.contentVersion === readStoredContentVersion()
      && storedAt > 0
      && Date.now() - storedAt < CONTENT_CACHE_TTL_MS;
  } catch (error) {
    // Missing rules for meta or offline: fall back to fetching everything
    console.error("Could not read the content version.", error);
    state.contentVersion = 0;
    state.contentCacheValid = false;
  }
}

// Admin content edits bump the version so student caches refresh on their next visit
function bumpContentVersion() {
  if (!hasManagementAccess() || !state.firestore) return;
  state.firestore.setDoc(
    state.firestore.doc(state.db, "meta", "content"),
    { version: state.firestore.increment(1), updatedAt: state.firestore.serverTimestamp() },
    { merge: true }
  ).catch((error) => console.error("Could not bump the content version.", error));
}

async function loadLessons() {
  if (!state.firebaseReady) return;
  const { collection, getDocs, query, where } = state.firestore;
  if (!state.user && !hasManagementAccess()) {
    state.lessons = [];
    setConnection(true, t("loginToStudy"));
    return;
  }
  if (!hasManagementAccess() && state.user && !studentAccessReady()) {
    state.lessons = [];
    setConnection(true, t("connectedServer"));
    return;
  }
  // Students: reuse the cached lessons while the content version is unchanged
  if (!hasManagementAccess() && state.contentCacheValid) {
    const cached = readContentCache("lessons");
    if (cached) {
      state.lessons = cached;
      state.dataError = "";
      setConnection(true, t("connectedServer"));
      return;
    }
  }
  try {
    const lessonsRef = collection(state.db, "lessons");
    // Students fetch every published lesson (level filtering happens in accessibleLessons)
    // so the cache stays valid when their allowed levels change.
    const lessonQuery = hasManagementAccess()
      ? lessonsRef
      : query(lessonsRef, where("published", "==", true));
    const snapshot = await getDocs(lessonQuery);
    state.lessons = snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    if (!hasManagementAccess()) {
      writeContentCache("lessons", state.lessons);
      storeContentCacheVersion();
    }
    state.dataError = "";
    setConnection(true, t("connectedServer"));
  } catch (error) {
    state.dataError = t("lessonLoadFail");
    setConnection(false, t("cannotLoadData"));
    showToast(state.dataError, "error");
  }
}

async function loadGrammar() {
  if (!state.firebaseReady) return;
  if (!state.user && !hasManagementAccess()) {
    state.grammarLessons = [];
    return;
  }
  if (!hasManagementAccess() && state.user && !studentAccessReady()) {
    state.grammarLessons = [];
    return;
  }
  // Students: reuse the cached grammar points while the content version is unchanged
  if (!hasManagementAccess() && state.contentCacheValid) {
    const cached = readContentCache("grammar");
    if (cached) {
      state.grammarLessons = cached;
      return;
    }
  }
  const { collection, getDocs, query, where } = state.firestore;
  try {
    const grammarRef = collection(state.db, "grammar");
    const grammarQuery = hasManagementAccess() ? grammarRef : query(grammarRef, where("published", "==", true));
    const snapshot = await getDocs(grammarQuery);
    state.grammarLessons = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (Number(a.lessonNumber) || 0) - (Number(b.lessonNumber) || 0) || (Number(a.order) || 0) - (Number(b.order) || 0));
    if (!hasManagementAccess()) {
      writeContentCache("grammar", state.grammarLessons);
      storeContentCacheVersion();
    }
  } catch (error) {
    console.error("Could not load grammar points.", error);
    state.grammarLessons = [];
  }
}

async function loadKanji() {
  if (!state.firebaseReady) return;
  if (!state.user && !hasManagementAccess()) {
    state.kanjiLessons = [];
    return;
  }
  if (!hasManagementAccess() && state.user && !studentAccessReady()) {
    state.kanjiLessons = [];
    return;
  }
  // Students: reuse the cached kanji entries while the content version is unchanged
  if (!hasManagementAccess() && state.contentCacheValid) {
    const cached = readContentCache("kanji");
    if (cached) {
      state.kanjiLessons = cached;
      return;
    }
  }
  const { collection, getDocs, query, where } = state.firestore;
  try {
    const kanjiRef = collection(state.db, "kanji");
    const kanjiQuery = hasManagementAccess() ? kanjiRef : query(kanjiRef, where("published", "==", true));
    const snapshot = await getDocs(kanjiQuery);
    state.kanjiLessons = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (Number(a.lessonNumber) || 0) - (Number(b.lessonNumber) || 0) || (Number(a.order) || 0) - (Number(b.order) || 0));
    if (!hasManagementAccess()) {
      writeContentCache("kanji", state.kanjiLessons);
      storeContentCacheVersion();
    }
  } catch (error) {
    console.error("Could not load kanji entries.", error);
    state.kanjiLessons = [];
  }
}

async function loadLookLearn() {
  if (!state.firebaseReady) return;
  if (!state.user && !hasManagementAccess()) {
    state.looklearnLessons = [];
    return;
  }
  if (!hasManagementAccess() && state.user && !studentAccessReady()) {
    state.looklearnLessons = [];
    return;
  }
  // Students: reuse the cached entries while the content version is unchanged
  if (!hasManagementAccess() && state.contentCacheValid) {
    const cached = readContentCache("looklearn");
    if (cached) {
      state.looklearnLessons = cached;
      return;
    }
  }
  const { collection, getDocs, query, where } = state.firestore;
  try {
    const ref = collection(state.db, "looklearn");
    const q = hasManagementAccess() ? ref : query(ref, where("published", "==", true));
    const snapshot = await getDocs(q);
    state.looklearnLessons = snapshot.docs
      .map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (Number(a.lessonNumber) || 0) - (Number(b.lessonNumber) || 0) || (Number(a.order) || 0) - (Number(b.order) || 0));
    if (!hasManagementAccess()) {
      writeContentCache("looklearn", state.looklearnLessons);
      storeContentCacheVersion();
    }
  } catch (error) {
    console.error("Could not load Look & Learn entries.", error);
    state.looklearnLessons = [];
  }
}

// Persistent "known" tracking: students/{uid}/progress/{page} stores knownIds[] of stable card keys.
// Known cards stay hidden across sessions until the deck's reset button clears them.
async function loadKnownProgress() {
  const emptySets = { flashcards: new Set(), grammar: new Set(), kanji: new Set(), looklearn: new Set() };
  if (!state.user || hasManagementAccess() || !state.firestore) {
    state.knownProgress = emptySets;
    return;
  }
  const { collection, getDocs } = state.firestore;
  try {
    const snapshot = await getDocs(collection(state.db, "students", state.user.uid, "progress"));
    const sets = { flashcards: new Set(), grammar: new Set(), kanji: new Set(), looklearn: new Set() };
    snapshot.docs.forEach((docSnapshot) => {
      if (!sets[docSnapshot.id]) return;
      const ids = docSnapshot.data().knownIds;
      sets[docSnapshot.id] = new Set(Array.isArray(ids) ? ids.map(String) : []);
    });
    state.knownProgress = sets;
  } catch (error) {
    console.error("Could not load known-card progress.", error);
    state.knownProgress = emptySets;
  }
}

function persistKnownProgress(page, cardKey, isKnown) {
  if (!state.user || hasManagementAccess() || !state.firestore) return;
  const change = isKnown ? state.firestore.arrayUnion(cardKey) : state.firestore.arrayRemove(cardKey);
  state.firestore.setDoc(
    state.firestore.doc(state.db, "students", state.user.uid, "progress", page),
    { knownIds: change },
    { merge: true }
  ).catch((error) => {
    console.error("Could not save known-card progress.", error);
    showToast(t("knownSaveFail"), "error");
  });
}

function clearKnownProgress(page, cardKeys) {
  if (!state.user || hasManagementAccess() || !state.firestore || !cardKeys.length) return;
  state.firestore.setDoc(
    state.firestore.doc(state.db, "students", state.user.uid, "progress", page),
    { knownIds: state.firestore.arrayRemove(...cardKeys) },
    { merge: true }
  ).catch((error) => {
    console.error("Could not clear known-card progress.", error);
    showToast(t("knownResetFail"), "error");
  });
}

function markKnownProgress(page, cardKey, isKnown) {
  const store = state.knownProgress[page];
  if (!store) return;
  if (isKnown) {
    if (store.has(cardKey)) return;
    store.add(cardKey);
    persistKnownProgress(page, cardKey, true);
  } else {
    if (!store.has(cardKey)) return;
    store.delete(cardKey);
    persistKnownProgress(page, cardKey, false);
  }
}

// Clears persisted known marks for every card of the current deck (used by the reset buttons)
function resetKnownProgressForDeck(page, items, knownIds, keyOf) {
  if (!knownIds.length) return;
  const keyById = new Map(items.map((item) => [item.id, keyOf(item)]));
  const keys = knownIds.map((cardId) => keyById.get(cardId)).filter(Boolean);
  const store = state.knownProgress[page];
  keys.forEach((key) => store.delete(key));
  clearKnownProgress(page, keys);
}

const learningPageIsActive = () => document.visibilityState === "visible" && document.hasFocus();

function queueLearningSessionOperation(operation) {
  state.learningSessionQueue = state.learningSessionQueue.then(operation, operation);
  return state.learningSessionQueue;
}

function syncLearningSessionElapsed(persist = false) {
  const session = state.learningSession;
  if (!session) return;
  const now = performance.now();
  if (session.active && learningPageIsActive()) {
    session.elapsedSeconds += Math.max(0, (now - session.lastTickAt) / 1000);
  }
  session.lastTickAt = now;
  // Persist only on the 30s cycle (and at session finish) - one write per 30s caps
  // quota usage; final numbers are always corrected by finishLearningSessionNow
  if (!persist || session.elapsedSeconds < session.nextPersistAt) return;
  session.nextPersistAt = session.elapsedSeconds + 30;
  const durationSeconds = Math.round(session.elapsedSeconds);
  queueLearningSessionOperation(() => state.firestore.updateDoc(session.ref, {
    durationSeconds,
    completedCards: session.completedCards,
    knownCards: session.knownCards
  })).catch((error) => {
    console.error("Could not save learning time.", error);
  });
}

function startLearningSessionTimer() {
  if (state.learningSessionInterval) return;
  state.learningSessionInterval = window.setInterval(() => syncLearningSessionElapsed(true), 1000);
}

function stopLearningSessionTimer() {
  if (!state.learningSessionInterval) return;
  window.clearInterval(state.learningSessionInterval);
  state.learningSessionInterval = null;
}

async function finishLearningSessionNow(completed) {
  const session = state.learningSession;
  if (!session) return;
  syncLearningSessionElapsed(false);
  state.learningSession = null;
  stopLearningSessionTimer();
  const durationSeconds = Math.round(session.elapsedSeconds);
  await state.firestore.updateDoc(session.ref, {
    endedAt: state.firestore.serverTimestamp(),
    durationSeconds,
    completed,
    completedCards: session.completedCards,
    knownCards: session.knownCards
  });
}

function finishLearningSession(completed = false) {
  return queueLearningSessionOperation(() => finishLearningSessionNow(completed));
}

function startLearningSession(mode, lessonId, lessonTitle, cardCount = null) {
  if (!state.user || hasManagementAccess() || !studentAccessReady()) return Promise.resolve();
  const uid = state.user.uid;
  const key = `${mode}:${lessonId}`;
  if (state.learningSession?.key === key) return Promise.resolve();
  return queueLearningSessionOperation(async () => {
    if (state.learningSession?.key === key) return;
    if (state.learningSession) await finishLearningSessionNow(false);
    const { collection, doc, serverTimestamp, setDoc } = state.firestore;
    const ref = doc(collection(state.db, "students", uid, "learningSessions"));
    await setDoc(ref, {
      mode,
      lessonId,
      lessonTitle,
      startedAt: serverTimestamp(),
      endedAt: null,
      durationSeconds: 0,
      completed: false,
      completedCards: 0,
      knownCards: 0,
      cardCount
    });
    state.learningSession = {
      ref,
      key,
      mode,
      lessonId,
      lessonTitle,
      cardCount,
      elapsedSeconds: 0,
      completedCards: 0,
      knownCards: 0,
      nextPersistAt: 30,
      lastTickAt: performance.now(),
      active: learningPageIsActive()
    };
    startLearningSessionTimer();
  });
}

function updateLearningSessionResult(known) {
  const session = state.learningSession;
  if (!session || session.mode !== "flashcard") return;
  // Memory-only counters - persisted on the 30s cycle (syncLearningSessionElapsed)
  // and at session end (finishLearningSessionNow) to save write quota
  session.completedCards += 1;
  if (known) session.knownCards += 1;
}

async function ensurePracticeLearningSession(cards) {
  if (!cards.length || !state.user || hasManagementAccess() || !studentAccessReady()) return;
  const lessons = practicePickerLessons();
  const selectedSet = new Set(selectedPracticeLessonKeys());
  const chosen = lessons.filter((lesson) => selectedSet.has(lesson.key));
  const level = selectedPracticeLevel();
  const numberList = chosen.map((lesson) => lesson.number).join(", ");
  const lessonId = chosen.length === 1 ? chosen[0].key : chosen.length ? `multi:${level}:${chosen.map((lesson) => lesson.number).join(",")}` : `all:${level}`;
  const title = chosen.length === 1 ? chosen[0].title : chosen.length ? (numberList.length <= 40 ? t("lessonNumbers", { numbers: numberList }) : t("manyLessons")) : t("allLessonsTitle");
  try {
    await startLearningSession("flashcard", lessonId, title, cards.length);
  } catch (error) {
    console.error("Could not start flashcard learning session.", error);
    showToast(t("sessionSaveFail"), "error");
  }
}

async function loadStudents() {
  if (!hasManagementAccess()) return;
  if (state.roleError) {
    state.students = [];
    state.selectedStudentId = null;
    state.studentError = t("roleVerifyFail");
    return;
  }
  const { collection, collectionGroup, getDocs } = state.firestore;
  try {
    const studentSnapshot = await getDocs(collection(state.db, "students"));
    const learningSessionsByStudent = new Map();
    let learningSessionLoadFailed = false;
    try {
      const learningSessionSnapshot = await getDocs(collectionGroup(state.db, "learningSessions"));
      learningSessionSnapshot.docs.forEach((item) => {
        const studentRef = item.ref.parent.parent;
        if (!studentRef) return;
        const entries = learningSessionsByStudent.get(studentRef.id) || [];
        entries.push({ id: item.id, ...item.data() });
        learningSessionsByStudent.set(studentRef.id, entries);
      });
    } catch {
      try {
        const learningSessionSnapshots = await Promise.all(studentSnapshot.docs.map((student) =>
          getDocs(collection(state.db, "students", student.id, "learningSessions"))
        ));
        studentSnapshot.docs.forEach((student, index) => {
          learningSessionsByStudent.set(student.id, learningSessionSnapshots[index].docs.map((item) => ({ id: item.id, ...item.data() })));
        });
      } catch {
        learningSessionLoadFailed = true;
      }
    }
    const usersById = new Map(state.managedUsers.map((user) => [user.id, user]));
    const rosterDocs = studentSnapshot.docs.filter((item) => {
      const role = usersById.get(item.id)?.role;
      return role === undefined || role === "student";
    });
    state.students = rosterDocs.map((item) => {
      const data = item.data();
      const learningSessions = learningSessionsByStudent.get(item.id) || [];
      const learningTimeSeconds = aggregateLearningSessions(learningSessions)
        .reduce((sum, session) => sum + (Number(session.durationSeconds) || 0), 0);
      const maxLevel = data.maxLevel ?? null;
      const eligibleLessonIds = new Set(state.lessons
        .filter((lesson) => lesson.published !== false && allowedLevels(maxLevel).includes(lesson.level || "N4"))
        .map((lesson) => lesson.id));
      // Progress counts completed flashcard sessions (the progress subcollection now
      // only stores knownIds - legacy per-lesson completion data no longer exists)
      const eligibleSessions = learningSessions.filter((session) =>
        session.mode === "flashcard" && session.completed
        && session.lessonId && eligibleLessonIds.has(session.lessonId));
      const completedCount = new Set(eligibleSessions.map((session) => session.lessonId)).size;
      const levelLessonCount = eligibleLessonIds.size;
      return {
        id: item.id,
        ...data,
        status: data.status || "pending",
        maxLevel,
        learningSessions,
        learningTimeSeconds,
        learningSessionCount: aggregateLearningSessions(learningSessions).length,
        completedCount,
        levelLessonCount,
        progressPercent: levelLessonCount ? Math.min(100, Math.round((completedCount / levelLessonCount) * 100)) : 0
      };
    }).sort((a, b) => String(a.displayName || a.email).localeCompare(String(b.displayName || b.email), "vi"));
    if (!state.students.some((student) => student.id === state.selectedStudentId)) state.selectedStudentId = null;
    const warnings = [];
    if (learningSessionLoadFailed) warnings.push(t("studentsTimeFail"));
    state.studentError = warnings.length ? warnings.join(" ") : "";
    if (learningSessionLoadFailed) showToast(state.studentError, "error");
  } catch (error) {
    state.students = [];
    state.studentError = t("studentsLoadFail");
    showToast(state.studentError, "error");
  }
}

async function loadManagedUsers() {
  if (!hasManagementAccess()) return;
  const { collection, getDocs } = state.firestore;
  try {
    const snapshot = await getDocs(collection(state.db, "users"));
    state.managedUsers = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => String(a.email || "").localeCompare(String(b.email || "")));
    state.roleError = "";
  } catch (error) {
    state.managedUsers = [];
    state.roleError = t("usersLoadFail");
  }
}

async function toggleStudentStatus(uid) {
  const student = state.students.find((item) => item.id === uid);
  if (!student) return;
  const status = student.status === "active" ? "suspended" : "active";
  const confirmName = student.displayName || student.email;
  if (!window.confirm(status === "active" ? t("studentActivateConfirm", { name: confirmName }) : t("studentSuspendConfirm", { name: confirmName }))) return;
  try {
    await state.firestore.updateDoc(state.firestore.doc(state.db, "students", uid), {
      status,
      updatedAt: state.firestore.serverTimestamp()
    });
    await loadStudents();
    render();
    showToast(t("studentStatusUpdated", { verb: status === "active" ? t("verbActivate") : t("verbPause") }));
  } catch (error) {
    showToast(t("studentStatusFail"), "error");
  }
}

async function saveStudentLevel(form) {
  if (!state.isAdmin) {
    showToast(t("adminOnlyLevel"), "error");
    return;
  }
  const uid = form.dataset.studentId;
  const maxLevel = String(new FormData(form).get("maxLevel") || "");
  if (!uid || !levelOrder.includes(maxLevel)) {
    showToast(t("chooseValidLevel"), "error");
    return;
  }
  try {
    await state.firestore.updateDoc(state.firestore.doc(state.db, "students", uid), {
      maxLevel,
      updatedAt: state.firestore.serverTimestamp()
    });
    await loadStudents();
    render();
    showToast(t("levelSaved", { level: maxLevel }));
  } catch (error) {
    showToast(t("levelSaveFail"), "error");
  }
}

async function saveProfileDisplayName(form) {
  const displayName = String(new FormData(form).get("displayName") || "").trim();
  if (!displayName || displayName.length > 80) {
    showToast(t("nameLengthInvalid"), "error");
    return;
  }
  if (!state.user || hasManagementAccess()) return;
  try {
    await state.authSdk.updateProfile(state.user, { displayName });
    await state.firestore.updateDoc(state.firestore.doc(state.db, "students", state.user.uid), {
      displayName,
      lastActiveAt: state.firestore.serverTimestamp()
    });
    state.studentProfile = { ...state.studentProfile, displayName };
    state.user.displayName = displayName;
    state.profileNameEditing = false;
    render();
    showToast(t("nameUpdated"));
  } catch (error) {
    console.error("Could not update profile display name.", error);
    showToast(t("nameSaveFail"), "error");
  }
}

async function saveAccountRole(form) {
  if (!state.isAdmin) {
    showToast(t("adminOnlyRole"), "error");
    return;
  }
  const uid = form.dataset.userId;
  const targetRole = String(new FormData(form).get("role") || "");
  const account = state.managedUsers.find((item) => item.id === uid);
  if (!uid || !account || !["student", "admin"].includes(targetRole) || uid === state.user?.uid) {
    showToast(t("roleChangeForbidden"), "error");
    return;
  }
  if (account.role === targetRole) {
    showToast(t("roleAlreadySet"));
    return;
  }
  const displayName = state.students.find((student) => student.id === uid)?.displayName || account.email?.split("@")[0] || "Học viên";
  const confirmation = targetRole === "admin"
    ? t("roleGrantConfirm", { name: account.email || displayName })
    : t("roleRevokeConfirm", { name: account.email || displayName });
  if (!window.confirm(confirmation)) return;
  try {
    const { doc, getDoc, serverTimestamp, writeBatch } = state.firestore;
    const studentRef = doc(state.db, "students", uid);
    const studentSnapshot = await getDoc(studentRef);
    const batch = writeBatch(state.db);
    batch.update(doc(state.db, "users", uid), { role: targetRole });
    if (targetRole === "student" && studentSnapshot.exists()) {
      batch.update(studentRef, {
        status: "pending",
        maxLevel: null,
        updatedAt: serverTimestamp()
      });
    }
    await batch.commit();
    await loadManagedUsers();
    await loadStudents();
    render();
    showToast(targetRole === "admin" ? t("roleGranted") : t("roleRevoked"));
  } catch (error) {
    showToast(t("roleSaveFail"), "error");
  }
}

async function signOutCurrentUser() {
  if (state.auth) await state.authSdk.signOut(state.auth);
}

const dictionaryTranslationCache = new Map();

async function translateDictionaryText(text, from, to) {
  const source = String(text || "").trim();
  if (!source) return "";
  const cacheKey = `${from}:${to}:${source}`;
  if (dictionaryTranslationCache.has(cacheKey)) return dictionaryTranslationCache.get(cacheKey);
  const params = new URLSearchParams({ q: source.slice(0, 450), langpair: `${from}|${to}` });
  const response = await fetch(`https://api.mymemory.translated.net/get?${params}`);
  if (!response.ok) throw new Error(t("translatedError", { code: response.status }));
  const result = await response.json();
  const translatedText = result.responseStatus === 200 ? String(result.responseData?.translatedText || "").trim() : "";
  if (!translatedText) throw new Error(t("translatedNoResult"));
  if (dictionaryTranslationCache.size >= 120) dictionaryTranslationCache.delete(dictionaryTranslationCache.keys().next().value);
  dictionaryTranslationCache.set(cacheKey, translatedText);
  return translatedText;
}

async function addVietnameseMeanings(entries) {
  let translationFailed = false;
  const prepared = entries.map((entry) => ({
    ...entry,
    englishDefinitions: (entry.englishDefinitions || []).filter(Boolean).slice(0, 3),
    vietnameseDefinitions: []
  }));
  const translationParts = [];
  let sourceLength = 0;
  for (const [entryIndex, entry] of prepared.entries()) {
    for (const definition of entry.englishDefinitions) {
      const nextLength = sourceLength + definition.length + (translationParts.length ? 1 : 0);
      if (nextLength > 430) {
        translationFailed = true;
        break;
      }
      translationParts.push({ entryIndex, definition });
      sourceLength = nextLength;
    }
  }
  if (translationParts.length) {
    try {
      const translated = await translateDictionaryText(translationParts.map((part) => part.definition).join("\n"), "en", "vi");
      const definitions = translated.split(/\r?\n/).map((definition) => definition.trim()).filter(Boolean);
      if (definitions.length === translationParts.length) {
        translationParts.forEach((part, index) => prepared[part.entryIndex].vietnameseDefinitions.push(definitions[index]));
      } else if (translationParts.length === 1) {
        prepared[translationParts[0].entryIndex].vietnameseDefinitions.push(translated);
      } else {
        translationFailed = true;
      }
    } catch (error) {
      translationFailed = true;
    }
  }
  return {
    results: prepared.map((entry) => ({
      japanese: entry.japanese,
      reading: entry.reading,
      senses: [{
        english_definitions: entry.englishDefinitions,
        vietnamese_definitions: entry.vietnameseDefinitions
      }]
    })),
    translationFailed
  };
}

function normalizeDictionarySearchText(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLocaleLowerCase();
}

function findDictionaryLessons(query, level = "") {
  const searchTerm = normalizeDictionarySearchText(query.trim());
  if (!searchTerm) return [];
  return accessibleLessons().filter((lesson) => {
    if (lesson.published === false || (level && lesson.level !== level)) return false;
    const searchableText = [lesson.title, lesson.japanese, lesson.description]
      .map(normalizeDictionarySearchText)
      .join(" ");
    return searchableText.includes(searchTerm);
  });
}

function searchDictionaryInApp() {
  const query = document.querySelector("#dictionary-input")?.value || state.dictionaryQuery;
  if (!query.trim()) return;
  state.dictionaryQuery = query.trim();
  state.dictionaryAppResults = findDictionaryLessons(state.dictionaryQuery);
  state.dictionaryAppSearchActive = true;
  state.dictionarySource = "all";
  state.dictionaryResults = [];
  state.dictionaryExternalUrl = "";
  state.dictionaryTranslationWarning = "";
  render();
}

async function searchDictionary(query) {
  state.dictionaryQuery = query.trim();
  if (!state.dictionaryQuery) return;
  const requestId = ++state.dictionaryRequestId;
  const source = document.querySelector('input[name="dictionary-source"]:checked')?.value || state.dictionarySource;
  state.dictionarySource = source;
  state.dictionaryTranslationWarning = "";
  state.dictionaryResults = [];
  state.dictionaryAppResults = source === "all" ? findDictionaryLessons(state.dictionaryQuery) : [];
  state.dictionaryAppSearchActive = source === "n4" || (source === "all" && state.dictionaryAppResults.length > 0);
  state.dictionaryExternalUrl = "";
  const vietnameseInput = /[\u0300-\u036fđĐ]/i.test(state.dictionaryQuery.normalize("NFD"));
  if (source === "n4") {
    state.dictionaryAppResults = findDictionaryLessons(state.dictionaryQuery, "N4");
    render();
    return;
  }
  try {
    const searchTerm = vietnameseInput
      ? await translateDictionaryText(state.dictionaryQuery, "vi", "en")
      : state.dictionaryQuery;
    state.dictionaryExternalUrl = `https://jisho.org/search/${encodeURIComponent(searchTerm)}`;
    const response = await fetch("https://jotoba.de/api/search/words", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: searchTerm, language: "English", no_english: false })
    });
    if (requestId !== state.dictionaryRequestId) return;
    if (!response.ok) throw new Error(t("jotobaError", { code: response.status }));
    const result = await response.json();
    const words = Array.isArray(result.words) ? result.words : [];
    const entries = words.length
      ? words.slice(0, 8).map((item) => ({
        japanese: item.reading?.kanji || item.reading?.kana || "",
        reading: item.reading?.kana || "",
        englishDefinitions: (item.senses || []).flatMap((sense) => Array.isArray(sense.glosses) ? sense.glosses : [])
      }))
      : (Array.isArray(result.kanji) ? result.kanji.slice(0, 8).map((item) => ({
        japanese: item.literal || "",
        reading: [...(item.onyomi || []), ...(item.kunyomi || [])].slice(0, 4).join("、"),
        englishDefinitions: Array.isArray(item.meanings) ? item.meanings : []
      })) : []);
    const translatedResults = await addVietnameseMeanings(entries);
    if (requestId !== state.dictionaryRequestId) return;
    state.dictionaryResults = translatedResults.results;
    if (translatedResults.translationFailed) state.dictionaryTranslationWarning = t("someNotTranslated");
    render();
    if (!state.dictionaryResults.length) showToast(t("dictNotFound"));
  } catch (error) {
    if (requestId !== state.dictionaryRequestId) return;
    state.dictionaryTranslationWarning = vietnameseInput ? t("translateFail") : t("dictConnectFail");
    render();
  }
}

function readLessonFlashcards(form) {
  const rows = [...form.querySelectorAll("[data-lesson-flashcard]")];
  if (rows.length > 100) return { flashcards: [], error: t("maxCards") };
  const flashcards = [];
  for (const [index, row] of rows.entries()) {
    const front = row.querySelector("[data-flashcard-front]").value.trim();
    const reading = row.querySelector("[data-flashcard-reading]").value.trim();
    const back = row.querySelector("[data-flashcard-back]").value.trim();
    if (!front && !reading && !back) continue;
    if (!front || !back) return { flashcards: [], error: t("cardNeedBoth", { index: index + 1 }) };
    flashcards.push({ front, reading, back });
  }
  return { flashcards, error: "" };
}

// Flashcard import writes straight to Firestore (same as grammar/kanji). Two formats:
// 1. Plain card array [{"front","reading","back"}] -> ONE new lesson (title auto-asked).
// 2. Array of full lesson objects [{title, japanese, level, description, flashcards, order, published}]
//    (e.g. n4-vocab-minna.json) -> all lessons imported, one setDoc per lesson.
async function importLessonFlashcards(input) {
  const files = [...(input.files || [])];
  if (!files.length) return;
  const { collection, doc, serverTimestamp } = state.firestore;
  let importedLessons = 0;
  let importedCards = 0;
  let failed = 0;
  try {
    for (const file of files) {
      try {
        const parsed = JSON.parse(await file.text());
        // Full-lesson format: items carry title + flashcards
        const lessonEntries = Array.isArray(parsed) ? parsed.filter((item) => item && typeof item === "object" && !Array.isArray(item) && Array.isArray(item.flashcards)) : [];
        if (lessonEntries.length) {
          for (const entry of lessonEntries) {
            const cards = entry.flashcards.map((card) => ({
              front: typeof card?.front === "string" ? card.front.trim().slice(0, 100) : "",
              reading: typeof card?.reading === "string" ? card.reading.trim().slice(0, 100) : "",
              back: typeof card?.back === "string" ? card.back.trim().slice(0, 500) : ""
            })).filter((card) => card.front && card.back);
            if (!cards.length) throw new Error("bad-lesson");
            const order = Number.isFinite(Number(entry.order)) && Number(entry.order) > 0
              ? Number(entry.order)
              : state.lessons.length + importedLessons + 1;
            const lesson = {
              title: (typeof entry.title === "string" && entry.title.trim() ? entry.title.trim() : t("lessonN", { number: order })).slice(0, 100),
              japanese: (typeof entry.japanese === "string" ? entry.japanese.trim() : (cards[0]?.front || "")).slice(0, 100),
              level: typeof entry.level === "string" && entry.level.trim() ? entry.level.trim() : "N4",
              description: (typeof entry.description === "string" ? entry.description.trim() : "").slice(0, 180),
              flashcardBack: "",
              flashcards: cards,
              order,
              published: entry.published !== false,
              updatedAt: serverTimestamp(),
              createdAt: serverTimestamp()
            };
            await state.firestore.setDoc(doc(state.db, "lessons", lessonDocId(lesson.title)), lesson, { merge: true });
            importedLessons += 1;
            importedCards += cards.length;
          }
          continue;
        }
        // Plain card array: ask for the lesson title, then create the lesson directly
        const entries = Array.isArray(parsed) ? parsed : parsed?.flashcards;
        if (!Array.isArray(entries) || !entries.length) throw new Error(t("jsonInvalidList"));
        const cards = entries.map((entry, index) => {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error(t("cardInvalid", { index: index + 1 }));
          const front = typeof entry.front === "string" ? entry.front.trim() : "";
          const reading = typeof entry.reading === "string" ? entry.reading.trim() : "";
          const back = typeof entry.back === "string" ? entry.back.trim() : "";
          if (!front || !back) throw new Error(t("cardNeedFrontBack", { index: index + 1 }));
          if (front.length > 100 || reading.length > 100 || back.length > 500) throw new Error(t("cardTooLong", { index: index + 1 }));
          return { front, reading, back };
        });
        const suggestedTitle = file.name.replace(/\.json$/i, "").replace(/^n\d-/, "").replace(/-/g, " ").trim();
        const title = window.prompt(t("lessonTitlePrompt", { file: file.name }), suggestedTitle || t("lessonTitleDefault", { number: state.lessons.length + 1 }));
        if (title === null) continue; // user cancelled this file
        if (!title.trim()) throw new Error(t("lessonTitleEmpty"));
        const lesson = {
          title: title.trim().slice(0, 100),
          japanese: cards[0].front.slice(0, 100),
          level: "N4",
          description: "",
          flashcardBack: "",
          flashcards: cards,
          order: state.lessons.length + importedLessons + 1,
          published: true,
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp()
        };
        await state.firestore.setDoc(doc(state.db, "lessons", lessonDocId(lesson.title)), lesson, { merge: true });
        importedLessons += 1;
        importedCards += cards.length;
      } catch (error) {
        failed += 1;
        console.error(`Could not import "${file.name}".`, error);
        showToast(error instanceof SyntaxError
          ? t("fileJsonInvalid", { file: file.name })
          : error.message && error.message !== "bad-lesson" ? t("fileImportFail", { file: file.name, message: error.message }) : t("fileImportBadLesson", { file: file.name }), "error");
      }
    }
    if (importedLessons) {
      bumpContentVersion();
      await loadLessons();
      render();
      showToast(t("importSummary", { lessons: importedLessons, cards: importedCards, failed: failed ? ` \u00b7 ${failed} ${t("filesFailed")}` : "" }));
    } else if (!failed) {
      showToast(t("importNone"), "error");
    }
  } finally {
    input.value = "";
  }
}

async function saveLesson(form) {
  const formData = new FormData(form);
  const id = String(formData.get("id") || "").trim();
  const flashcardData = readLessonFlashcards(form);
  if (flashcardData.error) {
    showToast(flashcardData.error, "error");
    return;
  }
  // Order field was removed from the form: keep the existing value when editing, otherwise append at the end
  const existingLesson = id ? state.lessons.find((item) => item.id === id) : null;
  const lesson = {
    title: String(formData.get("title") || "").trim(),
    // Japanese keyword is derived from the first flashcard instead of a separate form field
    japanese: flashcardData.flashcards[0]?.front || "",
    level: String(formData.get("level") || "N4"),
    description: String(formData.get("description") || "").trim(),
    flashcardBack: "",
    flashcards: flashcardData.flashcards,
    order: existingLesson ? Number(existingLesson.order) || 0 : state.lessons.length + 1,
    published: formData.get("published") === "on",
    updatedAt: new Date().toISOString()
  };
  if (!lesson.title) {
    showToast(t("requiredFields"), "error");
    return;
  }
  try {
    const { collection, doc, serverTimestamp } = state.firestore;
    lesson.updatedAt = serverTimestamp();
    const lessonRef = id ? doc(state.db, "lessons", id) : doc(collection(state.db, "lessons"));
    if (!id) lesson.createdAt = serverTimestamp();
    await state.firestore.setDoc(lessonRef, lesson, { merge: true });
    bumpContentVersion();
    state.editId = null;
    await loadLessons();
    render();
    showToast(id ? t("lessonUpdated") : t("lessonCreated"));
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save lesson to server.", error);
    showToast(errorCode === "permission-denied"
      ? t("grammarSaveDenied")
      : t("lessonSaveFail", { code: errorCode }),
    "error");
  }
}

async function editLesson(id) {
  const lesson = state.lessons.find((item) => item.id === id);
  if (!lesson || !hasManagementAccess()) return;
  state.editId = id;
  render();
  view.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteLesson(id) {
  const lesson = state.lessons.find((item) => item.id === id);
  if (!lesson || !window.confirm(t("lessonDeleteConfirm", { name: lesson.title }))) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "lessons", id));
    bumpContentVersion();
    await loadLessons();
    render();
    showToast(t("lessonDeleted"));
  } catch (error) {
    showToast(t("lessonDeleteFail"), "error");
  }
}

let practiceSwipe = null;
let suppressPracticeFlipCard = null;
let grammarSwipe = null;
let suppressGrammarFlipCard = null;
let kanjiSwipe = null;
let looklearnSwipe = null;
let suppressKanjiFlipCard = null;
let suppressLookLearnFlipCard = null;

let practiceAnimating = false;

function commitPracticeResult(result) {
  if (state.route !== "practice" || !state.practiceQueue.length) return;
  const cardId = state.practiceQueue.shift();
  const known = result === "known";
  state.practiceHistory.push({ cardId, cardKey: cardId, result: known ? "known" : "not-known" });
  updateLearningSessionResult(known);
  if (known) {
    if (!state.practiceKnown.includes(cardId)) state.practiceKnown.push(cardId);
    markKnownProgress("flashcards", cardId, true);
  } else {
    state.practiceQueue.push(cardId);
    markKnownProgress("flashcards", cardId, false);
  }
  state.practiceRevealed = false;
  if (!state.practiceQueue.length) {
    void finishLearningSession(true).catch((error) => {
      console.error("Could not finish flashcard learning session.", error);
      showToast(t("studyTimeSaveFail"), "error");
    });
  }
  writeResumePosition("practice", state.practiceDeckSignature, state.practiceQueue[0] || "");
  render();
  const nextCard = document.querySelector("#flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
  window.setTimeout(() => speakPracticeCard(), 350);
}

function recordPracticeResult(result) {
  commitPracticeResult(result);
}

// Undo answers one step at a time (a full history stack): "known" -> card returns to
// the front of the queue and is removed from the known list; "not-known" -> pull the
// card from the queue tail back to the front. Repeated presses keep walking back.
function undoPracticeResult() {
  const last = state.practiceHistory.pop();
  if (!last) return;
  const index = state.practiceQueue.indexOf(last.cardId);
  if (index !== -1) state.practiceQueue.splice(index, 1);
  state.practiceQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.practiceKnown = state.practiceKnown.filter((id) => id !== last.cardId);
    markKnownProgress("flashcards", last.cardKey, false);
  }
  const session = state.learningSession;
  if (session && session.mode === "flashcard") {
    session.completedCards = Math.max(0, session.completedCards - 1);
    if (last.result === "known") session.knownCards = Math.max(0, session.knownCards - 1);
  }
  state.practiceRevealed = false;
  render();
}

function animatePracticeResult(result) {
  if (practiceAnimating) return;
  const cardEl = document.querySelector("#flashcard");
  if (!cardEl) {
    commitPracticeResult(result);
    return;
  }
  practiceAnimating = true;
  cardEl.classList.add(result === "known" ? "swipe-out-right" : "swipe-out-left");
  window.setTimeout(() => {
    practiceAnimating = false;
    commitPracticeResult(result);
  }, 240);
}

function commitGrammarResult(result) {
  if (state.route !== "grammar" || !state.grammarStudyMode || !state.grammarQueue.length) return;
  const cardId = state.grammarQueue.shift();
  const known = result === "known";
  const point = grammarPoints().find((item) => item.id === cardId);
  if (!point) {
    // Card no longer in the deck (lesson just edited/deleted) - skip, never write a wrong key
    state.grammarRevealed = false;
    render();
    return;
  }
  const cardKey = knownItemKey(point);
  state.grammarHistory.push({ cardId, cardKey, result: known ? "known" : "not-known" });
  if (known) {
    if (!state.grammarKnown.includes(cardId)) state.grammarKnown.push(cardId);
    markKnownProgress("grammar", cardKey, true);
  } else {
    state.grammarQueue.push(cardId);
    markKnownProgress("grammar", cardKey, false);
  }
  state.grammarRevealed = false;
  writeResumePosition("grammar", state.grammarDeckSignature, state.grammarQueue[0] || "");
  render();
  const nextCard = document.querySelector("#grammar-flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
}

function undoGrammarResult() {
  const last = state.grammarHistory.pop();
  if (!last) return;
  const index = state.grammarQueue.indexOf(last.cardId);
  if (index !== -1) state.grammarQueue.splice(index, 1);
  state.grammarQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.grammarKnown = state.grammarKnown.filter((id) => id !== last.cardId);
    markKnownProgress("grammar", last.cardKey, false);
  }
  state.grammarRevealed = false;
  render();
}

function animateGrammarResult(result) {
  if (practiceAnimating) return;
  const cardEl = document.querySelector("#grammar-flashcard");
  if (!cardEl) {
    commitGrammarResult(result);
    return;
  }
  practiceAnimating = true;
  cardEl.classList.add(result === "known" ? "swipe-out-right" : "swipe-out-left");
  window.setTimeout(() => {
    practiceAnimating = false;
    commitGrammarResult(result);
  }, 240);
}

function speakGrammarCard(force = false) {
  if (state.route !== "grammar" || !state.grammarStudyMode || !state.grammarQueue.length) return;
  const points = grammarPoints();
  const point = points.find((item) => item.id === state.grammarQueue[0]);
  if (!point) return;
  speakJapaneseText(stripRuby(String(point.pattern || point.title || "")), force);
  const button = document.querySelector(".flashcard-speak");
  if (button) {
    button.classList.toggle("is-muted", state.autoSpeak === false);
    if (state.autoSpeak === false) return;
    button.classList.add("is-speaking");
    window.setTimeout(() => button.classList.remove("is-speaking"), 1200);
  }
}

function commitKanjiResult(result) {
  if (state.route !== "kanji" || !state.kanjiStudyMode || !state.kanjiQueue.length) return;
  const cardId = state.kanjiQueue.shift();
  const known = result === "known";
  const card = kanjiStudyCards(kanjiPoints()).find((item) => item.id === cardId);
  if (!card) {
    // Card no longer in the deck (lesson just edited/deleted) - skip, never write a wrong key
    state.kanjiRevealed = false;
    render();
    return;
  }
  const cardKey = kanjiCardKey(card);
  state.kanjiHistory.push({ cardId, cardKey, result: known ? "known" : "not-known" });
  if (known) {
    if (!state.kanjiKnown.includes(cardId)) state.kanjiKnown.push(cardId);
    markKnownProgress("kanji", cardKey, true);
  } else {
    state.kanjiQueue.push(cardId);
    markKnownProgress("kanji", cardKey, false);
  }
  state.kanjiRevealed = false;
  writeResumePosition("kanji", state.kanjiDeckSignature, state.kanjiQueue[0] || "");
  render();
  const nextCard = document.querySelector("#kanji-flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
}

function undoKanjiResult() {
  const last = state.kanjiHistory.pop();
  if (!last) return;
  const index = state.kanjiQueue.indexOf(last.cardId);
  if (index !== -1) state.kanjiQueue.splice(index, 1);
  state.kanjiQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.kanjiKnown = state.kanjiKnown.filter((id) => id !== last.cardId);
    markKnownProgress("kanji", last.cardKey, false);
  }
  state.kanjiRevealed = false;
  render();
}

function animateKanjiResult(result) {
  if (practiceAnimating) return;
  const cardEl = document.querySelector("#kanji-flashcard");
  if (!cardEl) {
    commitKanjiResult(result);
    return;
  }
  practiceAnimating = true;
  cardEl.classList.add(result === "known" ? "swipe-out-right" : "swipe-out-left");
  window.setTimeout(() => {
    practiceAnimating = false;
    commitKanjiResult(result);
  }, 240);
}

// Look & Learn: same commit/undo/animate flow as kanji, against its own deck
function commitLookLearnResult(result) {
  if (state.route !== "looklearn" || !state.looklearnStudyMode || !state.looklearnQueue.length) return;
  const cardId = state.looklearnQueue.shift();
  const known = result === "known";
  const card = kanjiStudyCards(looklearnPoints(), { wordFilter: state.looklearnFocusHighlight ? looklearnWordIsMain : null }).find((item) => item.id === cardId);
  if (!card) {
    // Card no longer in the deck (lesson just edited/deleted) - skip, never write a wrong key
    state.looklearnRevealed = false;
    render();
    return;
  }
  const cardKey = kanjiCardKey(card);
  state.looklearnHistory.push({ cardId, cardKey, result: known ? "known" : "not-known" });
  if (known) {
    if (!state.looklearnKnown.includes(cardId)) state.looklearnKnown.push(cardId);
    markKnownProgress("looklearn", cardKey, true);
  } else {
    state.looklearnQueue.push(cardId);
    markKnownProgress("looklearn", cardKey, false);
  }
  state.looklearnRevealed = false;
  writeResumePosition("looklearn", state.looklearnDeckSignature, state.looklearnQueue[0] || "");
  render();
  const nextCard = document.querySelector("#looklearn-flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
}

function undoLookLearnResult() {
  const last = state.looklearnHistory.pop();
  if (!last) return;
  const index = state.looklearnQueue.indexOf(last.cardId);
  if (index !== -1) state.looklearnQueue.splice(index, 1);
  state.looklearnQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.looklearnKnown = state.looklearnKnown.filter((id) => id !== last.cardId);
    markKnownProgress("looklearn", last.cardKey, false);
  }
  state.looklearnRevealed = false;
  render();
}

function animateLookLearnResult(result) {
  if (practiceAnimating) return;
  const cardEl = document.querySelector("#looklearn-flashcard");
  if (!cardEl) {
    commitLookLearnResult(result);
    return;
  }
  practiceAnimating = true;
  cardEl.classList.add(result === "known" ? "swipe-out-right" : "swipe-out-left");
  window.setTimeout(() => {
    practiceAnimating = false;
    commitLookLearnResult(result);
  }, 240);
}

function speakKanjiCard(force = false) {
  if (state.route !== "kanji" || !state.kanjiStudyMode || !state.kanjiQueue.length) return;
  const card = kanjiStudyCards(kanjiPoints()).find((item) => item.id === state.kanjiQueue[0]);
  if (!card) return;
  speakJapaneseText(card.reading ? `${card.word}。 ${card.reading}` : card.word, force);
  const button = document.querySelector(".flashcard-speak");
  if (button) {
    button.classList.toggle("is-muted", state.autoSpeak === false);
    if (state.autoSpeak === false) return;
    button.classList.add("is-speaking");
    window.setTimeout(() => button.classList.remove("is-speaking"), 1200);
  }
}

function speakLookLearnCard(force = false) {
  if (state.route !== "looklearn" || !state.looklearnStudyMode || !state.looklearnQueue.length) return;
  const card = kanjiStudyCards(looklearnPoints(), { wordFilter: state.looklearnFocusHighlight ? looklearnWordIsMain : null }).find((item) => item.id === state.looklearnQueue[0]);
  if (!card) return;
  speakJapaneseText(card.reading ? `${card.word}。 ${card.reading}` : card.word, force);
  const button = document.querySelector(".flashcard-speak");
  if (button) {
    button.classList.toggle("is-muted", state.autoSpeak === false);
    if (state.autoSpeak === false) return;
    button.classList.add("is-speaking");
    window.setTimeout(() => button.classList.remove("is-speaking"), 1200);
  }
}

document.addEventListener("pointerdown", (event) => {
  if (event.button !== 0) return;
  if (state.route === "practice" && !practiceSwipe) {
    const card = event.target.closest("#flashcard");
    if (card) {
      practiceSwipe = {
        card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        deltaY: 0,
        dragging: false
      };
      return;
    }
  }
  if (state.route === "grammar" && state.grammarStudyMode && !grammarSwipe) {
    const card = event.target.closest("#grammar-flashcard");
    if (card) {
      grammarSwipe = {
        card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        deltaY: 0,
        dragging: false
      };
      return;
    }
  }
  if (state.route === "kanji" && state.kanjiStudyMode && !kanjiSwipe) {
    const card = event.target.closest("#kanji-flashcard");
    if (card) {
      kanjiSwipe = {
        card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        deltaY: 0,
        dragging: false
      };
    }
  }
  if (state.route === "looklearn" && state.looklearnStudyMode && !looklearnSwipe) {
    const card = event.target.closest("#looklearn-flashcard");
    if (card) {
      looklearnSwipe = {
        card,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        deltaX: 0,
        deltaY: 0,
        dragging: false
      };
    }
  }
});

document.addEventListener("pointermove", (event) => {
  const swipe = practiceSwipe && event.pointerId === practiceSwipe.pointerId
    ? practiceSwipe
    : grammarSwipe && event.pointerId === grammarSwipe.pointerId
      ? grammarSwipe
      : kanjiSwipe && event.pointerId === kanjiSwipe.pointerId
        ? kanjiSwipe
        : looklearnSwipe && event.pointerId === looklearnSwipe.pointerId
          ? looklearnSwipe
          : null;
  if (!swipe) return;
  swipe.deltaX = event.clientX - swipe.startX;
  swipe.deltaY = event.clientY - swipe.startY;
  if (!swipe.dragging) {
    if (Math.abs(swipe.deltaX) < 8 && Math.abs(swipe.deltaY) < 8) return;
    if (Math.abs(swipe.deltaY) >= Math.abs(swipe.deltaX)) {
      if (swipe === practiceSwipe) practiceSwipe = null;
      else if (swipe === grammarSwipe) grammarSwipe = null;
      else if (swipe === kanjiSwipe) kanjiSwipe = null;
      else looklearnSwipe = null;
      return;
    }
    swipe.dragging = true;
    swipe.card.classList.add("is-dragging");
    swipe.card.setPointerCapture(event.pointerId);
  }
  const progress = Math.min(1, Math.abs(swipe.deltaX) / 120);
  const angle = Math.max(-13, Math.min(13, swipe.deltaX / 18));
  swipe.card.classList.toggle("drag-left", swipe.deltaX < 0);
  swipe.card.classList.toggle("drag-right", swipe.deltaX > 0);
  swipe.card.style.setProperty("--swipe-x", `${swipe.deltaX}px`);
  swipe.card.style.setProperty("--swipe-angle", `${angle}deg`);
  swipe.card.style.setProperty("--swipe-progress", String(progress));
});

document.addEventListener("pointerup", (event) => {
  const isPractice = practiceSwipe && event.pointerId === practiceSwipe.pointerId;
  const isGrammar = grammarSwipe && event.pointerId === grammarSwipe.pointerId;
  const isKanji = kanjiSwipe && event.pointerId === kanjiSwipe.pointerId;
  const isLookLearn = looklearnSwipe && event.pointerId === looklearnSwipe.pointerId;
  if (!isPractice && !isGrammar && !isKanji && !isLookLearn) return;
  const swipe = isPractice ? practiceSwipe : isGrammar ? grammarSwipe : isKanji ? kanjiSwipe : looklearnSwipe;
  if (isPractice) practiceSwipe = null;
  else if (isGrammar) grammarSwipe = null;
  else if (isKanji) kanjiSwipe = null;
  else looklearnSwipe = null;
  if (!swipe.dragging) return;

  if (isPractice) {
    suppressPracticeFlipCard = swipe.card;
    window.setTimeout(() => {
      if (suppressPracticeFlipCard === swipe.card) suppressPracticeFlipCard = null;
    }, 500);
  } else if (isGrammar) {
    suppressGrammarFlipCard = swipe.card;
    window.setTimeout(() => {
      if (suppressGrammarFlipCard === swipe.card) suppressGrammarFlipCard = null;
    }, 500);
  } else if (isKanji) {
    suppressKanjiFlipCard = swipe.card;
    window.setTimeout(() => {
      if (suppressKanjiFlipCard === swipe.card) suppressKanjiFlipCard = null;
    }, 500);
  } else {
    suppressLookLearnFlipCard = swipe.card;
    window.setTimeout(() => {
      if (suppressLookLearnFlipCard === swipe.card) suppressLookLearnFlipCard = null;
    }, 500);
  }
  const accepted = Math.abs(swipe.deltaX) >= 100 && Math.abs(swipe.deltaX) > Math.abs(swipe.deltaY) * 1.2;
  swipe.card.classList.remove("is-dragging");
  if (!accepted) {
    swipe.card.classList.remove("drag-left", "drag-right");
    swipe.card.style.removeProperty("--swipe-x");
    swipe.card.style.removeProperty("--swipe-angle");
    swipe.card.style.removeProperty("--swipe-progress");
    return;
  }

  const result = swipe.deltaX > 0 ? "known" : "not-known";
  swipe.card.classList.add(result === "known" ? "swipe-out-right" : "swipe-out-left");
  window.setTimeout(() => {
    if (!swipe.card.isConnected) return;
    if (isPractice && state.route === "practice") recordPracticeResult(result);
    if (isGrammar && state.route === "grammar" && state.grammarStudyMode) commitGrammarResult(result);
    if (isKanji && state.route === "kanji" && state.kanjiStudyMode) commitKanjiResult(result);
    if (isLookLearn && state.route === "looklearn" && state.looklearnStudyMode) commitLookLearnResult(result);
  }, 260);
});

document.addEventListener("pointercancel", (event) => {
  const isPractice = practiceSwipe && event.pointerId === practiceSwipe.pointerId;
  const isGrammar = grammarSwipe && event.pointerId === grammarSwipe.pointerId;
  const isKanji = kanjiSwipe && event.pointerId === kanjiSwipe.pointerId;
  const isLookLearn = looklearnSwipe && event.pointerId === looklearnSwipe.pointerId;
  if (!isPractice && !isGrammar && !isKanji && !isLookLearn) return;
  const { card, dragging } = isPractice ? practiceSwipe : isGrammar ? grammarSwipe : isKanji ? kanjiSwipe : looklearnSwipe;
  if (isPractice) practiceSwipe = null;
  else if (isGrammar) grammarSwipe = null;
  else if (isKanji) kanjiSwipe = null;
  else looklearnSwipe = null;
  if (!dragging) return;
  card.classList.remove("is-dragging", "drag-left", "drag-right");
  card.style.removeProperty("--swipe-x");
  card.style.removeProperty("--swipe-angle");
  card.style.removeProperty("--swipe-progress");
});

document.addEventListener("click", async (event) => {
  if (!event.target.closest(".account-menu-wrap")) closeAccountMenu();
  const target = event.target.closest("[data-action], [data-admin-tab], #flashcard, #grammar-flashcard, #kanji-flashcard, #looklearn-flashcard, #theme-button, #profile-shortcut, #signout-button");
  if (!target) return;
  if (target.dataset.nav) return;
  const pickerMatch = typeof target.dataset.action === "string" ? target.dataset.action.match(/^(practice|grammar|kanji|looklearn)-(level|multi|lesson|clear|range|picker-open|picker-close|picker-backdrop|picker-card)$/) : null;
  if (pickerMatch) {
    handleLessonPickerAction(pickerMatch[1], pickerMatch[2], target);
    return;
  }
  if (target.dataset.adminTab) {
    state.adminTab = target.dataset.adminTab;
    state.editId = null;
    state.grammarEditId = null;
    state.kanjiEditId = null;
    render();
    return;
  }
  if (target.dataset.action === "edit-profile-name") {
    state.profileNameEditing = true;
    render();
    const input = document.querySelector("#profile-name-form input");
    input?.focus();
    input?.select();
    return;
  }
  if (target.dataset.action === "cancel-profile-name") {
    state.profileNameEditing = false;
    render();
    return;
  }
  if (target.id === "profile-shortcut") {
    const menu = document.querySelector("#account-menu");
    const open = menu.hidden;
    menu.hidden = !open;
    target.setAttribute("aria-expanded", String(open));
    return;
  }
  if (target.dataset.action === "account-signin" || target.dataset.action === "account-signup") {
    state.authMode = target.dataset.action === "account-signup" ? "signup" : "signin";
    closeAccountMenu();
    if (state.route === "profile") render();
    else setRoute("profile");
    return;
  }
  if (target.dataset.action === "account-profile") {
    closeAccountMenu();
    setRoute("profile");
    return;
  }
  if (target.dataset.action === "account-settings") {
    closeAccountMenu();
    setRoute("settings");
    return;
  }
  if (target.dataset.action === "account-admin") {
    closeAccountMenu();
    setRoute("admin");
    return;
  }
  if (target.dataset.action === "set-theme") {
    const theme = target.dataset.theme;
    if (!themeOrder.includes(theme)) return;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("haru-theme", theme);
    if (state.route === "settings") render();
    await savePreferencesToAccount();
    return;
  }
  if (target.dataset.action === "toggle-theme") {
    const currentTheme = themeOrder.includes(document.documentElement.dataset.theme)
      ? document.documentElement.dataset.theme
      : "dark";
    const nextTheme = themeOrder[(themeOrder.indexOf(currentTheme) + 1) % themeOrder.length];
    document.documentElement.dataset.theme = nextTheme;
    localStorage.setItem("haru-theme", nextTheme);
    if (state.route === "settings") render();
    await savePreferencesToAccount();
    return;
  }
  if (target.id === "signout-button") {
    closeAccountMenu();
    await signOutCurrentUser();
    return;
  }
  if (target.dataset.action === "speak-card") {
    event.stopPropagation();
    toggleAutoSpeak();
    updateSpeakButtons();
    return;
  }
  if (target.dataset.action === "grammar-speak-card") {
    event.stopPropagation();
    toggleAutoSpeak();
    updateSpeakButtons();
    return;
  }
  if (target.dataset.action === "kanji-speak-card" || target.dataset.action === "looklearn-speak-card") {
    event.stopPropagation();
    toggleAutoSpeak();
    updateSpeakButtons();
    return;
  }
  if (target.dataset.action === "dictionary-speak") {
    event.stopPropagation();
    speakJapaneseText(target.dataset.text || "");
    target.classList.add("is-speaking");
    window.setTimeout(() => target.classList.remove("is-speaking"), 1200);
    return;
  }
  if (target.id === "flashcard") {
    if (suppressPracticeFlipCard === target) {
      suppressPracticeFlipCard = null;
      return;
    }
    const revealed = !state.practiceRevealed;
    animatePracticeCardFlip(target, revealed);
    state.practiceRevealed = revealed;
    // Flipping to the Japanese face with speaker on -> speak; flipping back stays silent
    if (revealed && state.autoSpeak !== false) speakPracticeCard();
    target.classList.toggle("is-flipped", state.practiceRevealed);
    target.setAttribute("aria-pressed", String(state.practiceRevealed));
    target.setAttribute("aria-label", state.practiceRevealed ? t("flippedCard") : t("flipToSeeBack"));
    target.querySelector(".flashcard-front").setAttribute("aria-hidden", String(state.practiceRevealed));
    target.querySelector(".flashcard-back-face").setAttribute("aria-hidden", String(!state.practiceRevealed));
    return;
  }
  if (target.id === "grammar-flashcard") {
    if (suppressGrammarFlipCard === target) {
      suppressGrammarFlipCard = null;
      return;
    }
    state.grammarRevealed = !state.grammarRevealed;
    // Flipping to the Japanese face with speaker on -> speak; flipping back stays silent
    if (state.grammarRevealed && state.autoSpeak !== false) speakGrammarCard();
    target.classList.toggle("is-flipped", state.grammarRevealed);
    target.setAttribute("aria-pressed", String(state.grammarRevealed));
    target.setAttribute("aria-label", state.grammarRevealed ? t("flippedGrammar") : t("flipToSeeMeaning"));
    target.querySelector(".flashcard-front").setAttribute("aria-hidden", String(state.grammarRevealed));
    target.querySelector(".flashcard-back-face").setAttribute("aria-hidden", String(!state.grammarRevealed));
    return;
  }
  if (target.id === "kanji-flashcard") {
    if (suppressKanjiFlipCard === target) {
      suppressKanjiFlipCard = null;
      return;
    }
    state.kanjiRevealed = !state.kanjiRevealed;
    // Flipping to the Japanese face with speaker on -> speak; flipping back stays silent
    if (state.kanjiRevealed && state.autoSpeak !== false) speakKanjiCard();
    target.classList.toggle("is-flipped", state.kanjiRevealed);
    target.setAttribute("aria-pressed", String(state.kanjiRevealed));
    target.setAttribute("aria-label", state.kanjiRevealed ? t("flippedKanji") : t("flipToSeeMeaning"));
    target.querySelector(".flashcard-front").setAttribute("aria-hidden", String(state.kanjiRevealed));
    target.querySelector(".flashcard-back-face").setAttribute("aria-hidden", String(!state.kanjiRevealed));
    return;
  }
  if (target.id === "looklearn-flashcard") {
    if (suppressLookLearnFlipCard === target) {
      suppressLookLearnFlipCard = null;
      return;
    }
    state.looklearnRevealed = !state.looklearnRevealed;
    // Flipping to the Japanese face with speaker on -> speak; flipping back stays silent
    if (state.looklearnRevealed && state.autoSpeak !== false) speakLookLearnCard();
    target.classList.toggle("is-flipped", state.looklearnRevealed);
    target.setAttribute("aria-pressed", String(state.looklearnRevealed));
    target.setAttribute("aria-label", state.looklearnRevealed ? t("flippedKanji") : t("flipToSeeMeaning"));
    target.querySelector(".flashcard-front").setAttribute("aria-hidden", String(state.looklearnRevealed));
    target.querySelector(".flashcard-back-face").setAttribute("aria-hidden", String(!state.looklearnRevealed));
    return;
  }
  switch (target.dataset.action) {
    case "dictionary-app-search":
      searchDictionaryInApp();
      break;
    case "text-smaller":
      adjustTextScale(-0.1);
      if (state.route === "settings") render();
      await savePreferencesToAccount();
      break;
    case "text-larger":
      adjustTextScale(0.1);
      if (state.route === "settings") render();
      await savePreferencesToAccount();
      break;
    case "set-kanji-reading-side": {
      state.kanjiReadingSide = target.dataset.side === "back" ? "back" : "front";
      localStorage.setItem("haru-kanji-reading-side", state.kanjiReadingSide);
      if (state.route === "settings") render();
      await savePreferencesToAccount();
      break;
    }
    case "set-meaning-first": {
      state.meaningFirst = target.dataset.value === "on";
      localStorage.setItem("haru-meaning-first", state.meaningFirst ? "1" : "");
      if (state.route === "settings") render();
      await savePreferencesToAccount();
      break;
    }
    case "set-language": {
      // Language switch: re-render everything (chrome + page) and persist the choice
      state.lang = target.dataset.lang === "en" ? "en" : "vi";
      localStorage.setItem("haru-lang", state.lang);
      render();
      await savePreferencesToAccount();
      break;
    }
    case "practice-skip":
      animatePracticeResult("not-known");
      break;
    case "practice-known":
      animatePracticeResult("known");
      break;
    case "practice-undo":
      undoPracticeResult();
      break;
    case "practice-shuffle": {
      if (state.practiceQueue.length < 2) break;
      state.practiceHistory = [];
      if (state.practiceShuffled) {
        const remaining = new Set(state.practiceQueue);
        state.practiceQueue = state.practiceOriginalQueue.filter((cardId) => remaining.has(cardId));
        state.practiceShuffled = false;
      } else {
        for (let index = state.practiceQueue.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [state.practiceQueue[index], state.practiceQueue[swapIndex]] = [state.practiceQueue[swapIndex], state.practiceQueue[index]];
        }
        state.practiceShuffled = true;
      }
      state.practiceRevealed = false;
      render();
      break;
    }
    case "practice-reset": {
      clearResumePosition("practice");
      const cards = practiceFlashcards();
      syncPracticeDeck(cards);
      if (state.practiceKnown.length && !window.confirm(t("resetKnownConfirm", { count: state.practiceKnown.length }))) break;
      resetKnownProgressForDeck("flashcards", cards, state.practiceKnown, (card) => card.id);
      state.practiceQueue = cards.map((card) => card.id);
      state.practiceOriginalQueue = state.practiceQueue.slice();
      state.practiceKnown = [];
      state.practiceShuffled = false;
      state.practiceRevealed = false;
      state.practiceHistory = [];
      render();
      break;
    }
    case "grammar-toggle":
      state.grammarOpenId = state.grammarOpenId === target.dataset.id ? null : target.dataset.id;
      render();
      break;
    case "grammar-enter-study":
      state.grammarStudyMode = true;
      state.grammarOpenId = null;
      state.grammarDeckSignature = "";
      render();
      break;
    case "grammar-exit-study":
      state.grammarStudyMode = false;
      state.grammarRevealed = false;
      render();
      break;
    case "grammar-skip":
      animateGrammarResult("not-known");
      break;
    case "grammar-known":
      animateGrammarResult("known");
      break;
    case "grammar-undo":
      undoGrammarResult();
      break;
    case "grammar-shuffle": {
      if (state.grammarQueue.length < 2) break;
      state.grammarHistory = [];
      if (state.grammarShuffled) {
        const remaining = new Set(state.grammarQueue);
        state.grammarQueue = state.grammarOriginalQueue.filter((cardId) => remaining.has(cardId));
        state.grammarShuffled = false;
      } else {
        for (let index = state.grammarQueue.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [state.grammarQueue[index], state.grammarQueue[swapIndex]] = [state.grammarQueue[swapIndex], state.grammarQueue[index]];
        }
        state.grammarShuffled = true;
      }
      state.grammarRevealed = false;
      render();
      break;
    }
    case "grammar-reset": {
      clearResumePosition("grammar");
      const points = grammarPoints();
      syncGrammarDeck(points);
      if (state.grammarKnown.length && !window.confirm(t("resetKnownGrammarConfirm", { count: state.grammarKnown.length }))) break;
      resetKnownProgressForDeck("grammar", points, state.grammarKnown, knownItemKey);
      state.grammarQueue = points.map((point) => point.id);
      state.grammarOriginalQueue = state.grammarQueue.slice();
      state.grammarKnown = [];
      state.grammarShuffled = false;
      state.grammarRevealed = false;
      state.grammarHistory = [];
      render();
      break;
    }
    case "grammar-import":
      document.querySelector("[data-grammar-json-file]")?.click();
      break;
    case "new-grammar":
      state.grammarEditId = null;
      render();
      break;
    case "edit-grammar":
      await editGrammar(target.dataset.id);
      break;
    case "delete-grammar":
      await deleteGrammar(target.dataset.id);
      break;
    case "grammar-example-add": {
      const list = document.querySelector("#grammar-example-list");
      list.insertAdjacentHTML("beforeend", renderGrammarExampleRow({}, list.children.length));
      renumberGrammarRows();
      break;
    }
    case "grammar-example-remove":
      target.closest("[data-grammar-example]").remove();
      renumberGrammarRows();
      break;
    case "grammar-note-add": {
      const noteList = document.querySelector("#grammar-note-list");
      noteList.insertAdjacentHTML("beforeend", renderGrammarNoteRow("", noteList.children.length));
      break;
    }
    case "grammar-note-remove":
      target.closest("[data-grammar-note]").remove();
      break;
    case "kanji-toggle":
      state.kanjiOpenId = state.kanjiOpenId === target.dataset.id ? null : target.dataset.id;
      render();
      break;
    case "kanji-enter-study":
      state.kanjiStudyMode = true;
      state.kanjiOpenId = null;
      state.kanjiDeckSignature = "";
      render();
      break;
    case "kanji-exit-study":
      state.kanjiStudyMode = false;
      state.kanjiRevealed = false;
      render();
      break;
    case "kanji-skip":
      animateKanjiResult("not-known");
      break;
    case "kanji-known":
      animateKanjiResult("known");
      break;
    case "kanji-undo":
      undoKanjiResult();
      break;
    case "kanji-shuffle": {
      if (state.kanjiQueue.length < 2) break;
      state.kanjiHistory = [];
      if (state.kanjiShuffled) {
        const remaining = new Set(state.kanjiQueue);
        state.kanjiQueue = state.kanjiOriginalQueue.filter((cardId) => remaining.has(cardId));
        state.kanjiShuffled = false;
      } else {
        for (let index = state.kanjiQueue.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [state.kanjiQueue[index], state.kanjiQueue[swapIndex]] = [state.kanjiQueue[swapIndex], state.kanjiQueue[index]];
        }
        state.kanjiShuffled = true;
      }
      state.kanjiRevealed = false;
      render();
      break;
    }
    case "kanji-reset": {
      clearResumePosition("kanji");
      const kanjiEntries = kanjiPoints();
      syncKanjiDeck(kanjiEntries);
      const kanjiCards = kanjiStudyCards(kanjiEntries);
      if (state.kanjiKnown.length && !window.confirm(t("resetKnownConfirm", { count: state.kanjiKnown.length }))) break;
      resetKnownProgressForDeck("kanji", kanjiCards, state.kanjiKnown, kanjiCardKey);
      state.kanjiQueue = kanjiCards.map((card) => card.id);
      state.kanjiOriginalQueue = state.kanjiQueue.slice();
      state.kanjiKnown = [];
      state.kanjiShuffled = false;
      state.kanjiRevealed = false;
      state.kanjiHistory = [];
      render();
      break;
    }
    case "kanji-import":
      document.querySelector("[data-kanji-json-file]")?.click();
      break;
    // Look & Learn mirrors the kanji actions against its own deck/collection
    case "resume-continue": {
      const prompt = state.resumePrompt;
      state.resumePrompt = null;
      if (!prompt) break;
      const queues = { practice: state.practiceQueue, grammar: state.grammarQueue, kanji: state.kanjiQueue, looklearn: state.looklearnQueue };
      const queue = queues[prompt.page];
      const index = queue ? queue.indexOf(prompt.cardId) : -1;
      if (index > 0) queue.unshift(...queue.splice(index, 1));
      render();
      break;
    }
    case "resume-dismiss":
      // Start over: forget the saved position for this page
      if (state.resumePrompt) clearResumePosition(state.resumePrompt.page);
      state.resumePrompt = null;
      render();
      break;
    case "set-kanji-mode": {
      const mode = target.dataset.mode === "looklearn" ? "looklearn" : "standard";
      if (mode === state.kanjiMode) break;
      // Leaving study mode so the other deck starts fresh
      state.kanjiStudyMode = false;
      state.looklearnStudyMode = false;
      setRoute(mode === "looklearn" ? "looklearn" : "kanji");
      break;
    }
    case "set-looklearn-focus": {
      // Toggle chip inside the lesson picker; data-focus = the state to switch TO
      const focusMain = target.dataset.focus === "main";
      state.looklearnFocusHighlight = focusMain;
      localStorage.setItem("haru-looklearn-focus", focusMain ? "1" : "");
      // Reset the deck signature so the queue rebuilds with the new word scope
      state.looklearnDeckSignature = "";
      state.looklearnStudyMode = false;
      render();
      // render() resets the open picker - reopen it so the admin keeps their place
      state.lessonPickerOpen = "looklearn";
      render();
      break;
    }
    case "looklearn-toggle":
      state.looklearnOpenId = state.looklearnOpenId === target.dataset.id ? null : target.dataset.id;
      render();
      break;
    case "looklearn-enter-study":
      state.looklearnStudyMode = true;
      state.looklearnOpenId = null;
      state.looklearnDeckSignature = "";
      render();
      break;
    case "looklearn-exit-study":
      state.looklearnStudyMode = false;
      state.looklearnRevealed = false;
      render();
      break;
    case "looklearn-skip":
      animateLookLearnResult("not-known");
      break;
    case "looklearn-known":
      animateLookLearnResult("known");
      break;
    case "looklearn-undo":
      undoLookLearnResult();
      break;
    case "looklearn-shuffle": {
      if (state.looklearnQueue.length < 2) break;
      state.looklearnHistory = [];
      if (state.looklearnShuffled) {
        const remaining = new Set(state.looklearnQueue);
        state.looklearnQueue = state.looklearnOriginalQueue.filter((cardId) => remaining.has(cardId));
        state.looklearnShuffled = false;
      } else {
        for (let index = state.looklearnQueue.length - 1; index > 0; index -= 1) {
          const swapIndex = Math.floor(Math.random() * (index + 1));
          [state.looklearnQueue[index], state.looklearnQueue[swapIndex]] = [state.looklearnQueue[swapIndex], state.looklearnQueue[index]];
        }
        state.looklearnShuffled = true;
      }
      state.looklearnRevealed = false;
      render();
      break;
    }
    case "looklearn-reset": {
      clearResumePosition("looklearn");
      const looklearnEntries = looklearnPoints();
      syncLookLearnDeck(looklearnEntries);
      const looklearnCards = kanjiStudyCards(looklearnEntries, { wordFilter: state.looklearnFocusHighlight ? looklearnWordIsMain : null });
      if (state.looklearnKnown.length && !window.confirm(t("resetKnownConfirm", { count: state.looklearnKnown.length }))) break;
      resetKnownProgressForDeck("looklearn", looklearnCards, state.looklearnKnown, kanjiCardKey);
      state.looklearnQueue = looklearnCards.map((card) => card.id);
      state.looklearnOriginalQueue = state.looklearnQueue.slice();
      state.looklearnKnown = [];
      state.looklearnShuffled = false;
      state.looklearnRevealed = false;
      state.looklearnHistory = [];
      render();
      break;
    }
    case "new-kanji":
      state.kanjiEditId = null;
      render();
      break;
    case "edit-kanji":
      await editKanji(target.dataset.id);
      break;
    case "delete-kanji":
      await deleteKanji(target.dataset.id);
      break;
    case "kanji-word-add": {
      const wordList = document.querySelector("#kanji-word-list");
      wordList.insertAdjacentHTML("beforeend", renderKanjiWordRow({}, wordList.children.length));
      renumberKanjiRows();
      break;
    }
    case "kanji-word-remove":
      target.closest("[data-kanji-word]").remove();
      renumberKanjiRows();
      break;
    case "looklearn-import":
      document.querySelector("[data-looklearn-json-file]")?.click();
      break;
    case "new-looklearn":
      state.looklearnEditId = null;
      render();
      break;
    case "edit-looklearn":
      await editLookLearn(target.dataset.id);
      break;
    case "delete-looklearn":
      await deleteLookLearn(target.dataset.id);
      break;
    case "looklearn-word-add": {
      const wordList = document.querySelector("#looklearn-word-list");
      wordList.insertAdjacentHTML("beforeend", renderLookLearnWordRow({}, wordList.children.length));
      renumberLookLearnRows();
      break;
    }
    case "looklearn-word-remove":
      target.closest("[data-looklearn-word]").remove();
      renumberLookLearnRows();
      break;
    case "toggle-auth-mode":
      state.authMode = state.authMode === "signin" ? "signup" : "signin";
      state.passwordResetSent = false;
      render();
      break;
    case "send-password-reset": {
      const emailInput = document.querySelector("#student-auth-form input[name=\"email\"]");
      const email = String(emailInput?.value || "").trim();
      if (!email) {
        showToast(t("resetEmailInput"), "error");
        emailInput?.focus();
        break;
      }
      try {
        await state.authSdk.sendPasswordResetEmail(state.auth, email);
        state.passwordResetSent = true;
        render();
        showToast(t("resetEmailSentTo", { email }));
      } catch (error) {
        showToast(authErrorMessage(error), "error");
      }
      break;
    }
    case "sign-out":
      closeAccountMenu();
      await signOutCurrentUser();
      break;
    case "view-student":
      state.selectedStudentId = target.dataset.id;
      render();
      break;
    case "close-student-detail":
      state.selectedStudentId = null;
      render();
      break;
    case "toggle-student-status":
      await toggleStudentStatus(target.dataset.id);
      break;
    case "refresh-students":
      await loadStudents();
      render();
      break;
    case "refresh-users":
      await loadManagedUsers();
      await loadStudents();
      render();
      break;
    case "new-lesson":
      state.editId = null;
      render();
      break;
    case "edit-lesson":
      await editLesson(target.dataset.id);
      break;
    case "delete-lesson":
      await deleteLesson(target.dataset.id);
      break;
    case "flashcard-add": {
      const list = document.querySelector("#lesson-flashcard-list");
      list.insertAdjacentHTML("beforeend", renderLessonFlashcardEditorRow({}, list.children.length));
      renumberLessonFlashcards();
      break;
    }
    case "flashcard-import":
      document.querySelector("[data-flashcard-json-file]")?.click();
      break;
    case "flashcard-remove":
      target.closest("[data-lesson-flashcard]").remove();
      renumberLessonFlashcards();
      break;
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "student-search") {
    state.studentSearch = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const nextInput = document.querySelector("#student-search");
    nextInput.focus();
    nextInput.setSelectionRange(cursor, cursor);
  }
  // Auto-fill the in-lesson order = existing items in that lesson + 1 (only until the
  // admin edits the field manually - never overwrite manual input)
  if (event.target.name === "lessonNumber") {
    const orderInput = event.target.closest("form")?.querySelector("[data-auto-order]");
    if (orderInput && !orderInput.dataset.userEdited) {
      const lessonNumber = Number(event.target.value);
      const source = orderInput.dataset.autoOrder === "kanji" ? state.kanjiLessons
        : orderInput.dataset.autoOrder === "looklearn" ? state.looklearnLessons
          : state.grammarLessons;
      const maxOrder = source
        .filter((item) => (Number(item.lessonNumber) || 0) === lessonNumber)
        .reduce((max, item) => Math.max(max, Number(item.order) || 0), 0);
      const next = maxOrder + 1;
      if (String(orderInput.value) !== String(next)) {
        orderInput.value = String(next);
      }
      orderInput.placeholder = `Tự điền: ${next}`;
    }
  }
  if (event.target.matches("[data-auto-order]")) {
    event.target.dataset.userEdited = "1";
  }
  if (event.target.id === "role-search") {
    state.roleSearch = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const nextInput = document.querySelector("#role-search");
    nextInput.focus();
    nextInput.setSelectionRange(cursor, cursor);
  }
  if (event.target.classList.contains("lesson-search")) {
    state.lessonPickerSearch = event.target.value;
    const cursor = event.target.selectionStart;
    render();
    const nextInput = document.querySelector(`#${state.lessonPickerOpen}-lesson-search`);
    nextInput?.focus();
    nextInput?.setSelectionRange(cursor, cursor);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.matches("[data-flashcard-json-file]")) {
    void importLessonFlashcards(event.target);
    return;
  }
  if (event.target.matches("[data-grammar-json-file]")) {
    void importGrammarFiles(event.target);
    return;
  }
  if (event.target.matches("[data-kanji-json-file]")) {
    void importKanjiFiles(event.target);
    return;
  }
  if (event.target.matches("[data-looklearn-json-file]")) {
    void importLookLearnFiles(event.target);
    return;
  }
});

document.addEventListener("keydown", (event) => {
  // The flashcard is a div role="button" - Enter/Space while the card (or the speaker
  // button inside) is focused must flip it like a click. The speaker keeps its own
  // toggle behavior; Enter/Space on it flips the card as requested
  if ((event.key === "Enter" || event.key === " ") && event.target.matches(".flashcard, .flashcard .flashcard-speak")) {
    event.preventDefault();
    const card = event.target.closest(".flashcard");
    if (card) card.click();
    return;
  }
  if (event.key === "Enter" && event.target.matches(".lesson-range input")) {
    event.preventDefault();
    applyLessonRange(event.target.id.split("-")[0]);
  }
  if (event.key === "Escape" && state.lessonPickerOpen) {
    state.lessonPickerOpen = null;
    render();
  }
  // Study shortcuts: Right = known, Left = not known, Up/Down or Space flips the card, A toggles the speaker.
  // Ignored while typing (input/textarea/select) or with modifier keys held.
  const arrowKey = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down" }[event.key];
  const isStudyInput = event.target.matches("input, textarea, select") || event.target.isContentEditable;
  if ((arrowKey || event.key === "a" || event.key === "A" || event.key === " ") && !isStudyInput && !event.altKey && !event.ctrlKey && !event.metaKey) {
    const studyRoute = state.route === "practice" && state.practiceQueue.length ? "practice"
      : state.route === "grammar" && state.grammarStudyMode && state.grammarQueue.length ? "grammar"
        : state.route === "kanji" && state.kanjiStudyMode && state.kanjiQueue.length ? "kanji"
          : state.route === "looklearn" && state.looklearnStudyMode && state.looklearnQueue.length ? "looklearn"
            : null;
    if (!studyRoute) return;
    event.preventDefault();
    if (event.key === "a" || event.key === "A") {
      // Update the speaker icon in place only - no render() so the card never jumps
      toggleAutoSpeak();
      updateSpeakButtons();
    } else if (arrowKey === "right") {
      if (studyRoute === "practice") animatePracticeResult("known");
      else if (studyRoute === "grammar") animateGrammarResult("known");
      else if (studyRoute === "looklearn") animateLookLearnResult("known");
      else animateKanjiResult("known");
    } else if (arrowKey === "left") {
      if (studyRoute === "practice") animatePracticeResult("not-known");
      else if (studyRoute === "grammar") animateGrammarResult("not-known");
      else if (studyRoute === "looklearn") animateLookLearnResult("not-known");
      else animateKanjiResult("not-known");
    } else {
      const card = document.querySelector(studyRoute === "practice" ? "#flashcard" : studyRoute === "grammar" ? "#grammar-flashcard" : studyRoute === "looklearn" ? "#looklearn-flashcard" : "#kanji-flashcard");
      if (card) card.click();
    }
    return;
  }
  if (!arrowKey || isStudyInput || event.altKey || event.ctrlKey || event.metaKey) return;
  if (state.route === "practice" && state.practiceQueue.length) {
    event.preventDefault();
    if (arrowKey === "right") animatePracticeResult("known");
    else if (arrowKey === "left") animatePracticeResult("not-known");
    else {
      const card = document.querySelector("#flashcard");
      if (card) card.click();
    }
  } else if (state.route === "grammar" && state.grammarStudyMode && state.grammarQueue.length) {
    event.preventDefault();
    if (arrowKey === "right") animateGrammarResult("known");
    else if (arrowKey === "left") animateGrammarResult("not-known");
    else {
      const card = document.querySelector("#grammar-flashcard");
      if (card) card.click();
    }
  } else if (state.route === "kanji" && state.kanjiStudyMode && state.kanjiQueue.length) {
    event.preventDefault();
    if (arrowKey === "right") animateKanjiResult("known");
    else if (arrowKey === "left") animateKanjiResult("not-known");
    else {
      const card = document.querySelector("#kanji-flashcard");
      if (card) card.click();
    }
  } else if (state.route === "looklearn" && state.looklearnStudyMode && state.looklearnQueue.length) {
    event.preventDefault();
    if (arrowKey === "right") animateLookLearnResult("known");
    else if (arrowKey === "left") animateLookLearnResult("not-known");
    else {
      const card = document.querySelector("#looklearn-flashcard");
      if (card) card.click();
    }
  }
});

document.addEventListener("submit", async (event) => {
  if (event.target.id === "student-auth-form") {
    event.preventDefault();
    const form = new FormData(event.target);
    const email = String(form.get("email") || "").trim();
    const password = String(form.get("password") || "");
    try {
      if (state.authMode === "signup") {
        const displayName = String(form.get("displayName") || "").trim();
        if (!displayName) {
          showToast(t("enterName"), "error");
          return;
        }
        state.studentSignupInProgress = true;
        const credential = await state.authSdk.createUserWithEmailAndPassword(state.auth, email, password);
        await state.authSdk.updateProfile(credential.user, { displayName });
        const { doc, serverTimestamp, setDoc } = state.firestore;
        const accountEmail = credential.user.email || email;
        await setDoc(doc(state.db, "users", credential.user.uid), { email: accountEmail, role: "student" });
        const profile = {
          uid: credential.user.uid,
          displayName,
          email: accountEmail,
          status: "pending",
          maxLevel: null,
          createdAt: serverTimestamp(),
          lastActiveAt: serverTimestamp()
        };
        await setDoc(doc(state.db, "students", credential.user.uid), profile);
        state.user = credential.user;
        state.isAdmin = false;
        state.studentProfile = { ...profile, uid: credential.user.uid };
        state.studentSignupInProgress = false;
        state.authMode = "signin";
        await savePreferencesToAccount();
        await loadLessons();
        render();
        showToast(t("signupDone"));
      } else {
        await state.authSdk.signInWithEmailAndPassword(state.auth, email, password);
        showToast(t("loginSuccess"));
      }
    } catch (error) {
      state.studentSignupInProgress = false;
      if (state.user) render();
      showToast(authErrorMessage(error), "error");
    }
  }
  if (event.target.matches("form#lesson-form")) {
    event.preventDefault();
    await saveLesson(event.target);
  }
  if (event.target.matches("form#grammar-form")) {
    event.preventDefault();
    await saveGrammar(event.target);
  }
  if (event.target.matches("form#kanji-form")) {
    event.preventDefault();
    await saveKanji(event.target);
  }
  if (event.target.matches("form#looklearn-form")) {
    event.preventDefault();
    await saveLookLearn(event.target);
  }
  if (event.target.matches("form#student-level-form")) {
    event.preventDefault();
    await saveStudentLevel(event.target);
  }
  if (event.target.matches("form#profile-name-form")) {
    event.preventDefault();
    await saveProfileDisplayName(event.target);
  }
  if (event.target.matches("form.account-role-form")) {
    event.preventDefault();
    await saveAccountRole(event.target);
  }
  if (event.target.id === "dictionary-form") {
    event.preventDefault();
    await searchDictionary(String(new FormData(event.target).get("keyword") || ""));
  }
});

window.addEventListener("hashchange", () => {
  closeAccountMenu();
  const previousRoute = state.route;
  state.route = routeFromHash();
  if (previousRoute !== state.route && state.learningSession) {
    void finishLearningSession(false).catch((error) => {
      console.error("Could not finish learning session.", error);
      showToast(t("studyTimeSaveFail"), "error");
    });
  }
  render();
});

document.addEventListener("keydown", (event) => {
  const menu = document.querySelector("#account-menu");
  if (event.key === "Escape" && menu && !menu.hidden) closeAccountMenu(true);
});

document.addEventListener("visibilitychange", () => {
  if (!state.learningSession) return;
  if (document.visibilityState === "hidden") {
    syncLearningSessionElapsed(false);
    state.learningSession.active = false;
  } else {
    state.learningSession.active = learningPageIsActive();
    state.learningSession.lastTickAt = performance.now();
  }
});

window.addEventListener("focus", () => {
  if (!state.learningSession) return;
  state.learningSession.active = document.visibilityState === "visible";
  state.learningSession.lastTickAt = performance.now();
});

window.addEventListener("blur", () => {
  if (!state.learningSession) return;
  syncLearningSessionElapsed(false);
  state.learningSession.active = false;
});

window.addEventListener("pagehide", () => {
  if (!state.learningSession) return;
  // Last-chance save on exit - best effort; the 30s cycle + finish write cover normal paths
  try {
    const durationSeconds = Math.round(state.learningSession.elapsedSeconds);
    state.firestore.updateDoc(state.learningSession.ref, {
      durationSeconds,
      completedCards: state.learningSession.completedCards,
      knownCards: state.learningSession.knownCards
    }).catch(() => {});
  } catch (error) {
    console.error("Could not save learning time on page exit.", error);
  }
  void finishLearningSession(false).catch((error) => {
    console.error("Could not save learning time on page exit.", error);
  });
});

document.documentElement.dataset.theme = themeOrder.includes(localStorage.getItem("haru-theme"))
  ? localStorage.getItem("haru-theme")
  : "dark";
if (localStorage.getItem("haru-lang") === "en" || localStorage.getItem("haru-lang") === "vi") state.lang = localStorage.getItem("haru-lang");
if (localStorage.getItem("haru-kanji-reading-side") === "back") state.kanjiReadingSide = "back";
if (localStorage.getItem("haru-looklearn-focus") === "1") state.looklearnFocusHighlight = true;
if (localStorage.getItem("haru-auto-speak") === "") state.autoSpeak = false;
if (localStorage.getItem("haru-meaning-first") === "1") state.meaningFirst = true;
// Restore the text scale on boot (clamped to the 0.8-1.6 range)
{
  const storedScale = Number(localStorage.getItem("haru-text-scale"));
  if (Number.isFinite(storedScale) && storedScale >= 0.8 && storedScale <= 1.6) {
    state.textScale = storedScale;
    document.documentElement.style.setProperty("--ui-scale", String(storedScale));
  }
}
const todayLocale = state.lang === "en" ? "en-US" : "vi-VN";
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat(todayLocale, { weekday: "long", day: "numeric", month: "long" }).format(new Date());
render();
initializeFirebase();
