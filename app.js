import firebaseConfig from "./firebase-config.js";

const themeNames = {
  dark: "Tối",
  light: "Sáng",
  blue: "Xanh dương",
  pink: "Hồng",
  red: "Đỏ"
};
const themeOrder = ["dark", "light", "blue", "pink", "red"];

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
  kanjiReadingSide: "front",
  autoSpeak: true,
  meaningFirst: false,
  lastPracticeResult: null,
  lastGrammarResult: null,
  lastKanjiResult: null,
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
const labels = { practice: "Flashcards", kanji: "Kanji", grammar: "Ngữ pháp", dictionary: "Từ điển", profile: "Hồ sơ", settings: "Cài đặt", admin: "Quản trị" };
const levelOrder = ["N5", "N4", "N3", "N2", "N1"];
const allowedLevels = (maxLevel) => {
  const maxLevelIndex = levelOrder.indexOf(maxLevel);
  return maxLevelIndex < 0 ? [] : levelOrder.slice(0, maxLevelIndex + 1);
};
const hasManagementAccess = () => state.isAdmin;
const studentStatusLabel = (status) => status === "active" ? "Hoạt động" : status === "pending" ? "Chờ duyệt" : "Tạm dừng";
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
  kanji: { level: "kanjiLevel", selected: "kanjiSelectedNumbers", multi: "kanjiMultiSelect", signature: "kanjiDeckSignature" }
};
const practiceLevels = () => {
  const levels = [...new Set(practiceLessonOptions().map((lesson) => lesson.level || "N5"))];
  return levelOrder.filter((level) => levels.includes(level));
};
const selectedPracticeLevel = () => practiceLevels().includes(state.practiceLevel) ? state.practiceLevel : practiceLevels()[0] || "N5";
const practiceLessonsForLevel = (level) => practiceLessonOptions().filter((lesson) => (lesson.level || "N5") === level);
const practicePickerLessons = () => practiceLessonsForLevel(selectedPracticeLevel())
  .map((lesson, index) => ({ key: lesson.id, number: lesson.order || index + 1, label: lesson.title || "Bài học", title: lesson.title }));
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
const grammarPickerLessons = () => grammarLessonNumbers().map((number) => ({ key: String(number), number, label: "", title: `Bài ${number}` }));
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
const kanjiStudyCards = (points) => points.flatMap((point) => {
  const words = (Array.isArray(point.words) ? point.words : [])
    .filter((word) => word && String(word.word || "").trim())
    .map((word, index) => ({
      id: `${point.id}:w${index}`,
      pointId: point.id,
      word: String(word.word).trim(),
      reading: String(word.reading || "").trim(),
      meaning: String(word.meaning || "").trim(),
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
const kanjiPickerLessons = () => kanjiLessonNumbers().map((number) => ({ key: String(number), number, label: "", title: `Bài ${number}` }));
const selectedKanjiNumbers = () => {
  const valid = new Set(kanjiLessonNumbers());
  return state.kanjiSelectedNumbers.map(Number).filter((number) => valid.has(number));
};
const kanjiPoints = () => {
  const selected = new Set(selectedKanjiNumbers());
  const level = selectedKanjiLevel();
  return accessibleKanji().filter((item) => kanjiItemLevel(item) === level && (!selected.size || selected.has(Number(item.lessonNumber) || 0)));
};
const escapeHtml = (value = "") => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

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
      return "Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.";
    case "auth/invalid-email":
      return "Email không hợp lệ. Hãy kiểm tra lại địa chỉ email.";
    case "auth/weak-password":
      return "Mật khẩu chưa đủ mạnh. Hãy chọn mật khẩu khác.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Email hoặc mật khẩu không đúng.";
    case "auth/too-many-requests":
      return "Bạn đã thử quá nhiều lần. Hãy đợi một lúc rồi thử lại.";
    case "auth/network-request-failed":
      return "Không thể kết nối lúc này. Hãy kiểm tra mạng và thử lại.";
    default:
      return "Không thể hoàn tất yêu cầu. Vui lòng thử lại sau.";
  }
}

function adjustTextScale(change) {
  state.textScale = Math.min(1.3, Math.max(0.8, Number((state.textScale + change).toFixed(2))));
  document.documentElement.style.setProperty("--ui-scale", String(state.textScale));
  localStorage.setItem("haru-text-scale", String(state.textScale));
}

function applyStoredPreferences(preferences) {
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
  if (!themeOrder.includes(preferences?.theme) || !Number.isFinite(textScale) || textScale < 0.8 || textScale > 1.3) return false;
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
    showToast("Không thể lưu cài đặt vào tài khoản. Hãy thử lại sau.", "error");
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
  const displayName = state.user?.displayName || state.user?.email || "Khách học";
  document.querySelector("#sidebar-user-name").textContent = displayName;
  document.querySelector("#top-user-name").textContent = displayName;
  document.querySelector("#sidebar-user-sub").textContent = state.isAdmin ? "Quản trị viên" : (state.user ? "Học viên" : "Chào mừng bạn");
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
}

function render() {
  if (!labels[state.route]) state.route = "practice";
  if (["admin", "settings", "dictionary", "grammar", "kanji"].includes(state.route) && !state.authReady) {
    document.querySelector("#page-label").textContent = "Đang tải";
    updateUserChrome();
    view.innerHTML = `<div class="setup-notice"><span class="notice-symbol">i</span><div><strong>Đang xác minh tài khoản</strong><p>Vui lòng đợi trong giây lát.</p></div></div>`;
    return;
  }
  if (["dictionary", "settings", "grammar", "kanji"].includes(state.route) && !state.user) {
    setRoute("profile");
    return;
  }
  if (state.route === "admin" && !hasManagementAccess()) {
    state.adminRequested = !state.user;
    setRoute(state.user ? "practice" : "profile");
    return;
  }
  // Study pages show the Japanese subtitle in the topbar instead of a duplicated in-page heading
  const pageEm = { practice: "練習", grammar: "文法", kanji: "漢字" }[state.route];
  const pageLabel = document.querySelector("#page-label");
  if (state.route === "profile" && !state.user) pageLabel.textContent = "Đăng nhập";
  else pageLabel.innerHTML = `${escapeHtml(labels[state.route])}${pageEm ? ` <em lang="ja">${pageEm}</em>` : ""}`;
  document.querySelectorAll("[data-nav]").forEach((item) => item.classList.toggle("active", item.dataset.nav === state.route));
  updateUserChrome();
  if (state.route === "practice") view.innerHTML = renderPractice();
  if (state.route === "grammar") view.innerHTML = renderGrammar();
  if (state.route === "kanji") view.innerHTML = renderKanji();
  if (state.route === "dictionary") view.innerHTML = renderDictionary();
  if (state.route === "profile") view.innerHTML = renderProfile();
  if (state.route === "settings") view.innerHTML = renderSettings();
  if (state.route === "admin") view.innerHTML = renderAdmin();
  const greetingDay = view.querySelector(".welcome-row .eyebrow");
  if (greetingDay) greetingDay.innerHTML = `<span class="eyebrow-line"></span>${new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toLocaleUpperCase("vi-VN")}`;
}

function renderSetupNotice() {
  const notice = state.dataError
    ? `<strong>Dữ liệu chưa sẵn sàng</strong><p>${escapeHtml(state.dataError)} Hãy thử tải lại trang hoặc liên hệ quản trị viên.</p>`
    : `<strong>Đang tải dữ liệu</strong><p>Vui lòng đợi trong giây lát.</p>`;
  return `<div class="setup-notice"><span class="notice-symbol">i</span><div>${notice}</div></div>`;
}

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
  state.lastPracticeResult = null;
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
  state.lastGrammarResult = null;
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
  state.lastKanjiResult = null;
}

const lessonPickerSummary = (lessons, selectedKeys) => {
  if (!selectedKeys.length) return "Tất cả bài";
  if (selectedKeys.length === 1) {
    const lesson = lessons.find((item) => item.key === selectedKeys[0]);
    if (lesson?.title) return lesson.title.length > 30 ? `${lesson.title.slice(0, 29)}…` : lesson.title;
  }
  const byKey = new Map(lessons.map((lesson) => [lesson.key, lesson.number]));
  const numbers = selectedKeys.map((key) => byKey.get(key)).filter((number) => Number.isFinite(number)).sort((left, right) => left - right);
  if (!numbers.length) return "Tất cả bài";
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
  const text = `Bài ${runs.join(", ")}`;
  return text.length > 34 ? `Bài ${numbers[0]}–${numbers[numbers.length - 1]}…` : text;
};

function renderLessonPicker(page, { levels, level, lessons, selectedKeys, multiSelect, ariaLabel }) {
  const selectedSet = new Set(selectedKeys);
  const summary = lessonPickerSummary(lessons, selectedKeys);
  const trigger = `<button type="button" class="lesson-picker-trigger" data-action="${page}-picker-open" aria-haspopup="dialog" aria-expanded="${state.lessonPickerOpen === page}"><span aria-hidden="true">📖</span><strong>${escapeHtml(level)}</strong><span aria-hidden="true">·</span><span>${escapeHtml(summary)}</span><span class="lesson-picker-caret" aria-hidden="true">▾</span></button>`;
  if (state.lessonPickerOpen !== page) return `<div class="lesson-picker">${trigger}</div>`;
  const query = state.lessonPickerSearch.trim().toLocaleLowerCase();
  const visibleLessons = query
    ? lessons.filter((lesson) => String(lesson.number).includes(query) || (lesson.title || `Bài ${lesson.number}`).toLocaleLowerCase().includes(query))
    : lessons;
  const numbers = lessons.map((lesson) => lesson.number);
  const minNumber = Math.min(...numbers);
  const maxNumber = Math.max(...numbers);
  const levelChips = levels.map((item) => `<button type="button" class="lesson-chip lesson-chip-level${item === level ? " is-selected" : ""}" data-action="${page}-level" data-level="${item}" aria-pressed="${item === level}">${item}</button>`).join("");
  const lessonChips = visibleLessons.length ? visibleLessons.map((lesson) => {
    const isSelected = selectedSet.has(lesson.key);
    const name = lesson.title || `Bài ${lesson.number}`;
    return `<button type="button" class="lesson-chip lesson-chip-lesson${isSelected ? " is-selected" : ""}" data-action="${page}-lesson" data-lesson="${escapeHtml(lesson.key)}" aria-pressed="${isSelected}" aria-label="${escapeHtml(name)}" title="${escapeHtml(name)}"><i>${lesson.number}</i>${lesson.label ? `<span>${escapeHtml(lesson.label)}</span>` : ""}</button>`;
  }).join("") : `<p class="lesson-picker-empty">Không tìm thấy bài nào</p>`;
  const clearChip = selectedKeys.length ? `<button type="button" class="lesson-chip lesson-chip-clear" data-action="${page}-clear" aria-label="Bỏ chọn hết" title="Bỏ chọn hết (học cả cấp độ)">✕</button>` : "";
  return `<div class="lesson-picker">
    ${trigger}
    <div class="lesson-modal" data-action="${page}-picker-backdrop">
      <div class="lesson-modal-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(ariaLabel)}" data-action="${page}-picker-card">
        <header class="lesson-modal-head"><strong>Chọn bài học</strong><button type="button" class="lesson-modal-close" data-action="${page}-picker-close" aria-label="Đóng">✕</button></header>
        <div class="lesson-picker-bar">
          <span class="lesson-picker-caption">Cấp độ</span>${levelChips}
          <span class="lesson-picker-sep" aria-hidden="true"></span>
          <button type="button" class="lesson-chip lesson-chip-mode${multiSelect ? " is-selected" : ""}" data-action="${page}-multi" aria-pressed="${multiSelect}">Chọn nhiều</button>
          <span class="lesson-range"><input type="number" inputmode="numeric" id="${page}-range-from" min="${minNumber}" max="${maxNumber}" placeholder="Từ bài" aria-label="Từ bài số"><span class="lesson-range-arrow" aria-hidden="true">→</span><input type="number" inputmode="numeric" id="${page}-range-to" min="${minNumber}" max="${maxNumber}" placeholder="Đến bài" aria-label="Đến bài số"><button type="button" class="lesson-chip lesson-chip-apply" data-action="${page}-range">Áp dụng</button></span>
        </div>
        <input type="search" id="${page}-lesson-search" class="lesson-search" placeholder="🔍 Tìm bài..." value="${escapeHtml(state.lessonPickerSearch)}" aria-label="Tìm bài học">
        <div class="lesson-picker-chips" role="group" aria-label="${escapeHtml(ariaLabel)}">${lessonChips}${clearChip}</div>
        <footer class="lesson-modal-foot"><span class="lesson-picker-count">${selectedKeys.length ? `${selectedKeys.length} bài đã chọn` : "Chưa chọn bài — học cả cấp độ"}</span><button type="button" class="button button-primary" data-action="${page}-picker-close">Xong</button></footer>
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
    ariaLabel: "Chọn bài học để luyện tập"
  });
}

function renderPractice() {
  const cards = practiceFlashcards();
  void ensurePracticeLearningSession(cards);
  const lessonSelector = renderPracticeLessonSelector();
  syncPracticeDeck(cards);
  if (!cards.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>練</span><strong>${guest ? "Đăng nhập để luyện tập" : accessPending ? "Chưa được cấp quyền học" : "Chưa có thẻ ghi nhớ"}</strong><p>${guest ? `<a href="#/profile">Đăng nhập hoặc tạo tài khoản</a> để bắt đầu sau khi được cấp quyền học.` : accessPending ? "Quản trị viên cần cấp cấp độ học và kích hoạt tài khoản." : "Quản trị viên cần thêm thẻ từ/cụm từ và nghĩa trong phần quản trị bài học."}</p></div>`;
  }
  if (!state.practiceQueue.length) {
    return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>Hoàn thành lượt học</h2><p>Bạn đã thuộc ${state.practiceKnown.length} / ${cards.length} thẻ. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.</p><div class="practice-complete-actions"><button class="button button-primary" data-action="practice-reset">↻ Đặt lại lượt học</button>${state.lastPracticeResult ? `<button class="button button-quiet" data-action="practice-undo">↩ Hoàn tác thẻ vừa rồi</button>` : ""}</div></section>`;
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
    ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.practiceRevealed}"><span class="flashcard-label">NGHĨA TIẾNG VIỆT</span><strong lang="vi">${escapeHtml(card.back)}</strong><small>Nhấn vào thẻ để lật</small><span class="card-watermark" aria-hidden="true">春</span></span>`
    : `<span class="flashcard-face flashcard-front" aria-hidden="${state.practiceRevealed}"><span class="flashcard-label">TỪ / CỤM TỪ TIẾNG NHẬT</span><strong>${front}</strong><small>Nhấn vào thẻ để lật</small><span class="card-watermark" aria-hidden="true">春</span></span>`;
  const backFace = meaningFirst
    ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.practiceRevealed}"><span class="flashcard-label">TỪ / CỤM TỪ TIẾNG NHẬT</span><strong>${front}</strong>${readingOnBack ? "" : (card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : "")}<small>${escapeHtml(`${card.lessonTitle}${card.level ? ` · ${card.level}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">知</span></span>`
    : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.practiceRevealed}"><span class="flashcard-label">NGHĨA TIẾNG VIỆT</span><strong lang="vi">${escapeHtml(card.back)}</strong>${readingOnBack ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`${card.lessonTitle}${card.level ? ` · ${card.level}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">知</span></span>`;
  const speakButton = `<button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="speak-card" aria-label="${state.autoSpeak === false ? "Bật loa" : "Tắt loa"}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? "Loa đang tắt — bấm để bật (A)" : "Bấm để tắt loa (A)"}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>`;
  return `<section class="practice-wrap">${lessonSelector}<div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${notKnown}</i>Chưa thuộc</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${cards.length}" aria-valuenow="${known}" aria-label="Tiến độ lượt học"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>Đã thuộc</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.practiceRevealed ? "is-flipped" : ""}" id="flashcard" role="button" tabindex="0" aria-label="Lật thẻ để xem mặt sau" aria-pressed="${state.practiceRevealed}">
          ${speakButton}
          <span class="flashcard-inner">
            ${frontFace}
            ${backFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">✓ ĐÃ THUỘC</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">× CHƯA THUỘC</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="practice-skip" aria-label="Chưa thuộc"><span aria-hidden="true">×</span><span class="review-text">Chưa thuộc</span></button>
        <button class="practice-review-button practice-known" data-action="practice-known" aria-label="Đã thuộc"><span aria-hidden="true">✓</span><span class="review-text">Đã thuộc</span></button>
      </div><div class="practice-deck-actions">
        <button class="button button-quiet" data-action="practice-undo" ${state.lastPracticeResult ? "" : "disabled"} title="Hoàn tác lần trả thẻ gần nhất">↩ Hoàn tác</button>
        <button class="button button-quiet ${state.practiceShuffled ? "is-selected" : ""}" data-action="practice-shuffle" aria-pressed="${state.practiceShuffled}" ${remaining < 2 ? "disabled" : ""}><span aria-hidden="true">${state.practiceShuffled ? "✓" : "⇄"}</span>Xáo trộn</button>
        <button class="button button-quiet" data-action="practice-reset">↻ Đặt lại</button>
      </div></div>
      <p class="practice-hint">← → : chưa/đã thuộc · ↑ ↓ hoặc Space: lật thẻ · A: loa</p>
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
    button.setAttribute("aria-label", muted ? "Bật loa" : "Tắt loa");
    button.setAttribute("aria-pressed", String(!muted));
    button.title = muted ? "Loa đang tắt — bấm để bật (A)" : "Bấm để tắt loa (A)";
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
    ariaLabel: "Chọn bài ngữ pháp"
  });
}

function renderGrammarDetail(point) {
  const usage = String(point.usage || "").trim();
  const meaning = String(point.meaning || "").trim();
  const notes = (Array.isArray(point.notes) ? point.notes : []).filter((note) => String(note || "").trim());
  const examples = (Array.isArray(point.examples) ? point.examples : []).filter((example) => example && (String(example.ja || "").trim() || String(example.vi || "").trim()));
  return `<div class="grammar-detail">
    ${meaning ? `<div class="grammar-zone grammar-meaning"><span class="grammar-zone-label">Nghĩa</span><p lang="vi">${escapeHtml(meaning)}</p></div>` : ""}
    ${usage ? `<div class="grammar-zone grammar-usage"><span class="grammar-zone-label">Cách dùng</span><p lang="vi">${escapeHtml(usage)}</p></div>` : ""}
    ${examples.length ? `<div class="grammar-zone grammar-examples"><span class="grammar-zone-label">Ví dụ</span>${examples.map((example) => `<div class="grammar-example">${String(example.ja || "").trim() ? `<p lang="ja">${escapeHtml(example.ja)}</p>` : ""}${String(example.vi || "").trim() ? `<small lang="vi">${escapeHtml(example.vi)}</small>` : ""}</div>`).join("")}</div>` : ""}
    ${notes.length ? `<div class="grammar-zone grammar-notes"><span class="grammar-zone-label">⚠ Lưu ý</span>${notes.map((note) => `<p lang="vi">${escapeHtml(note)}</p>`).join("")}</div>` : ""}
  </div>`;
}

function renderGrammar() {
  const points = grammarPoints();
  const lessonSelector = renderGrammarLessonSelector();
  if (!points.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>文</span><strong>${guest ? "Đăng nhập để học ngữ pháp" : accessPending ? "Chưa được cấp quyền học" : "Chưa có ngữ pháp"}</strong><p>${guest ? `<a href="#/profile">Đăng nhập hoặc tạo tài khoản</a> để bắt đầu sau khi được cấp quyền học.` : accessPending ? "Quản trị viên cần cấp cấp độ học và kích hoạt tài khoản." : "Quản trị viên cần thêm ngữ pháp trong phần quản trị."}</p></div>`;
  }
  if (state.grammarStudyMode) {
    syncGrammarDeck(points);
    if (!state.grammarQueue.length) {
      return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>Hoàn thành lượt luyện thẻ</h2><p>Bạn đã thuộc ${state.grammarKnown.length} / ${points.length} mẫu câu. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.</p><div class="practice-complete-actions"><button class="button button-primary" data-action="grammar-reset">↻ Đặt lại lượt học</button>${state.lastGrammarResult ? `<button class="button button-quiet" data-action="grammar-undo">↩ Hoàn tác thẻ vừa rồi</button>` : ""}</div></section>`;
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
      ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.grammarRevealed}"><span class="flashcard-label">NGHĨA</span><strong lang="vi">${escapeHtml(meaning)}</strong><small>Nhấn vào thẻ để xem mẫu câu</small><span class="card-watermark" aria-hidden="true">文</span></span>`
      : `<span class="flashcard-face flashcard-front" aria-hidden="${state.grammarRevealed}"><span class="flashcard-label">MẪU CÂU</span><strong lang="ja">${escapeHtml(pattern)}</strong><small>Nhấn vào thẻ để xem nghĩa</small><span class="card-watermark" aria-hidden="true">文</span></span>`;
    const grammarBackFace = meaningFirst
      ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.grammarRevealed}"><span class="flashcard-label">MẪU CÂU</span><strong lang="ja">${escapeHtml(pattern)}</strong><small>${escapeHtml(`Bài ${point.lessonNumber} · ${point.title || ""}`)}</small><span class="card-watermark" aria-hidden="true">意</span></span>`
      : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.grammarRevealed}"><span class="flashcard-label">NGHĨA</span><strong lang="vi">${escapeHtml(meaning)}</strong><small>${escapeHtml(`Bài ${point.lessonNumber} · ${point.title || ""}`)}</small><span class="card-watermark" aria-hidden="true">意</span></span>`;
    return `${lessonSelector}
      <section class="practice-wrap"><div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${points.length - known}</i>Chưa thuộc</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${points.length}" aria-valuenow="${known}" aria-label="Tiến độ luyện thẻ ngữ pháp"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>Đã thuộc</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.grammarRevealed ? "is-flipped" : ""}" id="grammar-flashcard" role="button" tabindex="0" aria-label="Lật thẻ để xem nghĩa" aria-pressed="${state.grammarRevealed}">
          <button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="grammar-speak-card" aria-label="${state.autoSpeak === false ? "Bật loa" : "Tắt loa"}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? "Loa đang tắt — bấm để bật (A)" : "Bấm để tắt loa (A)"}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>
          <span class="flashcard-inner">
            ${grammarFrontFace}
            ${grammarBackFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">✓ ĐÃ THUỘC</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">× CHƯA THUỘC</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="grammar-skip" aria-label="Chưa thuộc"><span aria-hidden="true">×</span><span class="review-text">Chưa thuộc</span></button>
        <button class="practice-review-button practice-known" data-action="grammar-known" aria-label="Đã thuộc"><span aria-hidden="true">✓</span><span class="review-text">Đã thuộc</span></button>
      </div><div class="practice-deck-actions">
        <button class="button button-quiet" data-action="grammar-undo" ${state.lastGrammarResult ? "" : "disabled"} title="Hoàn tác lần trả thẻ gần nhất">↩ Hoàn tác</button>
        <button class="button button-quiet ${state.grammarShuffled ? "is-selected" : ""}" data-action="grammar-shuffle" aria-pressed="${state.grammarShuffled}" ${state.grammarQueue.length < 2 ? "disabled" : ""}><span aria-hidden="true">${state.grammarShuffled ? "✓" : "⇄"}</span>Xáo trộn</button>
        <button class="button button-quiet" data-action="grammar-reset">↻ Đặt lại</button>
        <button class="button button-quiet" data-action="grammar-exit-study">✕ Thoát luyện thẻ</button>
      </div></div>
      <p class="practice-hint">← → : chưa/đã thuộc · ↑ ↓ hoặc Space: lật thẻ · A: loa</p>
    </section>`;
  }
  const list = points.map((point) => {
    const isOpen = state.grammarOpenId === point.id;
    const pattern = String(point.pattern || "").trim();
    return `<article class="grammar-card ${isOpen ? "open" : ""}">
      <button type="button" class="grammar-card-head" data-action="grammar-toggle" data-id="${escapeHtml(point.id)}" aria-expanded="${isOpen}">
        <span class="grammar-number">${point.order}</span>
        <span class="grammar-head-main"><strong lang="vi">${escapeHtml(point.title || "")}</strong>${pattern ? `<span class="grammar-pattern" lang="ja">${escapeHtml(pattern)}</span>` : ""}</span>
        <span class="grammar-chevron" aria-hidden="true">⌄</span>
      </button>
      ${isOpen ? renderGrammarDetail(point) : ""}
    </article>`;
  }).join("");
  return `${lessonSelector}
    <section class="grammar-wrap">
      <div class="grammar-toolbar"><button class="button button-primary" data-action="grammar-enter-study">🎴 Luyện thẻ</button><span class="grammar-count">${points.length} mẫu câu</span></div>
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
    ariaLabel: "Chọn bài kanji"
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
  render();
}

function applyLessonRange(page) {
  const fields = pickerFields[page];
  const lessons = page === "practice" ? practicePickerLessons() : page === "grammar" ? grammarPickerLessons() : kanjiPickerLessons();
  const from = Number(document.querySelector(`#${page}-range-from`)?.value);
  const to = Number(document.querySelector(`#${page}-range-to`)?.value);
  if (!lessons.length || !Number.isFinite(from) || !Number.isFinite(to)) return;
  const keys = lessons.filter((lesson) => lesson.number >= Math.min(from, to) && lesson.number <= Math.max(from, to)).map((lesson) => lesson.key);
  state[fields.selected] = [...new Set([...state[fields.selected], ...keys])];
  state[fields.signature] = "";
  if (page === "grammar") state.grammarOpenId = null;
  if (page === "kanji") state.kanjiOpenId = null;
  render();
}

function renderKanjiDetail(point) {
  const meaning = String(point.meaning || "").trim();
  const kunReading = String(point.kunReading || "").trim();
  const onReading = String(point.onReading || "").trim();
  const words = (Array.isArray(point.words) ? point.words : []).filter((word) => word && (String(word.word || "").trim() || String(word.reading || "").trim()));
  return `<div class="kanji-detail">
    ${meaning ? `<div class="grammar-zone grammar-meaning"><span class="grammar-zone-label">Nghĩa</span><p lang="vi">${escapeHtml(meaning)}</p></div>` : ""}
    ${kunReading || onReading ? `<div class="grammar-zone kanji-readings"><span class="grammar-zone-label">Cách đọc</span>${kunReading ? `<p class="kanji-kun" lang="ja"><strong>Kun</strong>${escapeHtml(kunReading)}</p>` : ""}${onReading ? `<p class="kanji-on" lang="ja"><strong>On</strong>${escapeHtml(onReading)}</p>` : ""}</div>` : ""}
    ${words.length ? `<div class="grammar-zone grammar-examples"><span class="grammar-zone-label">Từ vựng</span>${words.map((word) => `<div class="kanji-word"><p lang="ja"><strong>${escapeHtml(word.word || "")}</strong>${String(word.reading || "").trim() ? `<span lang="ja">${escapeHtml(word.reading)}</span>` : ""}</p>${String(word.meaning || "").trim() ? `<small lang="vi">${escapeHtml(word.meaning)}</small>` : ""}</div>`).join("")}</div>` : ""}
  </div>`;
}

function renderKanji() {
  const points = kanjiPoints();
  const lessonSelector = renderKanjiLessonSelector();
  if (!points.length) {
    const guest = !state.user && !hasManagementAccess();
    const accessPending = state.user && !hasManagementAccess() && !studentAccessReady();
    return `${lessonSelector}<div class="empty-state"><span>漢</span><strong>${guest ? "Đăng nhập để học kanji" : accessPending ? "Chưa được cấp quyền học" : "Chưa có kanji"}</strong><p>${guest ? `<a href="#/profile">Đăng nhập hoặc tạo tài khoản</a> để bắt đầu sau khi được cấp quyền học.` : accessPending ? "Quản trị viên cần cấp cấp độ học và kích hoạt tài khoản." : "Quản trị viên cần thêm kanji trong phần quản trị."}</p></div>`;
  }
  if (state.kanjiStudyMode) {
    const points = kanjiPoints();
    syncKanjiDeck(points);
    const allCards = kanjiStudyCards(points);
    if (!state.kanjiQueue.length) {
      return `${lessonSelector}<section class="practice-complete"><span aria-hidden="true">✓</span><h2>Hoàn thành lượt luyện thẻ</h2><p>Bạn đã thuộc ${state.kanjiKnown.length} / ${allCards.length} từ vựng. Các thẻ đã thuộc sẽ không xuất hiện lại cho đến khi bạn nhấn Đặt lại.</p><div class="practice-complete-actions"><button class="button button-primary" data-action="kanji-reset">↻ Đặt lại lượt học</button>${state.lastKanjiResult ? `<button class="button button-quiet" data-action="kanji-undo">↩ Hoàn tác thẻ vừa rồi</button>` : ""}</div></section>`;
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
      ? `<span class="flashcard-face flashcard-front" aria-hidden="${state.kanjiRevealed}"><span class="flashcard-label">NGHĨA TIẾNG VIỆT</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong><small>Nhấn vào thẻ để lật</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-front" aria-hidden="${state.kanjiRevealed}"><span class="flashcard-label">TỪ VỰNG</span><strong>${wordFront}</strong><small>Nhấn vào thẻ để lật</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    const kanjiBackFace = meaningFirst
      ? `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.kanjiRevealed}"><span class="flashcard-label">TỪ VỰNG</span><strong>${wordFront}</strong><small>${escapeHtml(`Bài ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}${card.meaning ? ` · ${card.meaning}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`
      : `<span class="flashcard-face flashcard-back-face" aria-hidden="${!state.kanjiRevealed}"><span class="flashcard-label">NGHĨA TIẾNG VIỆT</span><strong lang="vi">${escapeHtml(card.meaning || card.hanViet)}</strong>${!readingOnBack && card.reading ? `<small class="flashcard-back-reading" lang="ja">${escapeHtml(card.reading)}</small>` : ""}<small>${escapeHtml(`Bài ${card.lessonNumber}${card.hanViet ? ` · ${card.hanViet}` : ""}`)}</small><span class="card-watermark" aria-hidden="true">${escapeHtml(watermark)}</span></span>`;
    return `${lessonSelector}
      <section class="practice-wrap"><div class="practice-topline">
        <span class="practice-badge practice-badge-learning"><i>${allCards.length - known}</i>Chưa thuộc</span>
        <div class="practice-progress" role="progressbar" aria-valuemin="0" aria-valuemax="${allCards.length}" aria-valuenow="${known}" aria-label="Tiến độ luyện thẻ kanji"><span class="practice-progress-fill" style="width:${progressPercent}%"></span></div>
        <span class="practice-badge practice-badge-known"><i>${known}</i>Đã thuộc</span>
      </div>
      <div class="practice-deck${state.meaningFirst ? " meaning-first" : ""}">
        <div class="flashcard ${state.kanjiRevealed ? "is-flipped" : ""}" id="kanji-flashcard" role="button" tabindex="0" aria-label="Lật thẻ để xem nghĩa" aria-pressed="${state.kanjiRevealed}">
          <button type="button" class="flashcard-speak${state.autoSpeak === false ? " is-muted" : ""}" data-action="kanji-speak-card" aria-label="${state.autoSpeak === false ? "Bật loa" : "Tắt loa"}" aria-pressed="${state.autoSpeak !== false}" title="${state.autoSpeak === false ? "Loa đang tắt — bấm để bật (A)" : "Bấm để tắt loa (A)"}">${state.autoSpeak === false ? "🔇" : "🔊"}</button>
          <span class="flashcard-inner">
            ${kanjiFrontFace}
            ${kanjiBackFace}
          </span>
          <span class="flashcard-swipe-mark flashcard-swipe-known" aria-hidden="true">✓ ĐÃ THUỘC</span>
          <span class="flashcard-swipe-mark flashcard-swipe-not-known" aria-hidden="true">× CHƯA THUỘC</span>
        </div>
      </div>
      <div class="practice-controls"><div class="practice-review-actions">
        <button class="practice-review-button practice-skip" data-action="kanji-skip" aria-label="Chưa thuộc"><span aria-hidden="true">×</span><span class="review-text">Chưa thuộc</span></button>
        <button class="practice-review-button practice-known" data-action="kanji-known" aria-label="Đã thuộc"><span aria-hidden="true">✓</span><span class="review-text">Đã thuộc</span></button>
      </div><div class="practice-deck-actions">
        <button class="button button-quiet" data-action="kanji-undo" ${state.lastKanjiResult ? "" : "disabled"} title="Hoàn tác lần trả thẻ gần nhất">↩ Hoàn tác</button>
        <button class="button button-quiet ${state.kanjiShuffled ? "is-selected" : ""}" data-action="kanji-shuffle" aria-pressed="${state.kanjiShuffled}" ${state.kanjiQueue.length < 2 ? "disabled" : ""}><span aria-hidden="true">${state.kanjiShuffled ? "✓" : "⇄"}</span>Xáo trộn</button>
        <button class="button button-quiet" data-action="kanji-reset">↻ Đặt lại</button>
        <button class="button button-quiet" data-action="kanji-exit-study">✕ Thoát luyện thẻ</button>
      </div></div>
      <p class="practice-hint">← → : chưa/đã thuộc · ↑ ↓ hoặc Space: lật thẻ · A: loa</p>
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
      <div class="grammar-toolbar"><button class="button button-primary" data-action="kanji-enter-study">🎴 Luyện thẻ</button><span class="grammar-count">${points.length} kanji</span></div>
      <div class="grammar-list">${list}</div>
    </section>`;
}

function renderDictionary() {
  const resultRows = state.dictionaryResults.length
    ? state.dictionaryResults.map((item) => `<article class="dictionary-card"><div class="dictionary-word"><div class="dictionary-word-text"><strong lang="ja">${escapeHtml(item.japanese || "—")}</strong><span lang="ja">${escapeHtml(item.reading || "")}</span></div><button type="button" class="dictionary-speak" data-action="dictionary-speak" data-text="${escapeHtml(item.reading || item.japanese || "")}" aria-label="Đọc từ tiếng Nhật" title="Phát âm">🔊</button></div><div class="dictionary-meaning">${(item.senses || []).slice(0, 2).map((sense) => `${sense.vietnamese_definitions?.length ? `<p class="meaning-vietnamese" lang="vi">${escapeHtml(sense.vietnamese_definitions.join("; "))}</p>` : ""}${sense.english_definitions?.length ? `<small class="meaning-english" lang="en">${escapeHtml(sense.english_definitions.join("; "))}</small>` : ""}`).join("")}</div></article>`).join("")
    : `<div class="dictionary-empty"><span class="dictionary-mark">辞</span><strong>${state.dictionaryQuery ? "Không tìm thấy kết quả" : "Bạn muốn tra từ nào?"}</strong><p>${state.dictionaryQuery ? "Thử từ khóa khác nhé." : "Tìm bằng tiếng Nhật, romaji hoặc tiếng Việt."}</p></div>`;
  const appResultRows = state.dictionaryAppResults.map((lesson) => `<article class="dictionary-card dictionary-app-card"><span class="dictionary-word"><strong>${escapeHtml(lesson.title)}</strong><span>${escapeHtml(lesson.level || "")} · ${escapeHtml(lesson.japanese || "")}</span></span><span class="dictionary-meaning"><span>${escapeHtml(lesson.description || "")}</span></span></article>`).join("");
  const showAppResults = state.dictionaryAppSearchActive || state.dictionarySource === "n4";
  return `<section class="dictionary-search-card"><h1>Từ điển</h1>
      <form class="dictionary-form" id="dictionary-form" role="search"><span aria-hidden="true">⌕</span><input id="dictionary-input" name="keyword" value="${escapeHtml(state.dictionaryQuery)}" aria-label="Tra từ Nhật, romaji hoặc tiếng Việt" placeholder="Tiếng Nhật, romaji, tiếng Việt" autocomplete="off" required><button class="button button-primary" type="submit">Tra</button></form>
    </section>
    <details class="dictionary-options" open><summary>Tùy chọn tra cứu</summary><div class="dictionary-options-body"><fieldset class="dictionary-source-options"><legend>Nguồn kết quả</legend><label><input type="radio" name="dictionary-source" value="all" ${state.dictionarySource === "all" ? "checked" : ""}> Tất cả</label></fieldset><button class="text-button dictionary-app-search" type="button" data-action="dictionary-app-search">Tìm kiếm trong ứng dụng</button></div></details>
    ${state.dictionaryTranslationWarning ? `<p class="dictionary-translation-warning" role="status">${escapeHtml(state.dictionaryTranslationWarning)}</p>` : ""}
    ${state.dictionaryQuery && state.dictionarySource === "all" && !state.dictionaryAppSearchActive ? `<div class="dictionary-result-heading"><span>Kết quả cho “${escapeHtml(state.dictionaryQuery)}”</span><strong>${state.dictionaryResults.length} kết quả</strong></div>` : ""}
    ${state.dictionarySource === "all" && !state.dictionaryAppSearchActive ? `<div class="dictionary-results">${resultRows}</div>` : ""}
    ${state.dictionaryExternalUrl ? `<p class="dictionary-external-link"><a href="${escapeHtml(state.dictionaryExternalUrl)}" target="_blank" rel="noopener noreferrer">Tra trên Jisho.org ↗</a></p>` : ""}
    ${showAppResults ? `<section class="dictionary-app-results"><h2>${state.dictionarySource === "n4" ? "Dữ liệu N4" : "Tìm kiếm trong ứng dụng"} <span>${state.dictionaryAppResults.length}</span></h2><div class="dictionary-results">${appResultRows || `<div class="dictionary-empty"><strong>Không tìm thấy bài học phù hợp</strong><p>Thử từ khóa khác nhé.</p></div>`}</div></section>` : ""}
    <p class="source-note">Nghĩa tiếng Việt được hiển thị kèm nghĩa gốc tiếng Anh.</p>`;
}

function renderSettings() {
  const currentTheme = themeOrder.includes(document.documentElement.dataset.theme)
    ? document.documentElement.dataset.theme
    : "dark";
  return `<section class="page-intro"><p class="eyebrow">TÙY CHỈNH KHÔNG GIAN HỌC</p><h1>Cài đặt <em>設定</em></h1><p>Giao diện và cỡ chữ được lưu trong tài khoản của bạn.</p></section>
    <section class="settings-panel">
      <div class="settings-row"><div><strong>Giao diện</strong><small>Hiện tại: ${themeNames[currentTheme]}</small></div><div class="theme-options" role="radiogroup" aria-label="Chọn giao diện">${themeOrder.map((theme) => `<button type="button" class="theme-option theme-${theme} ${currentTheme === theme ? "selected" : ""}" data-action="set-theme" data-theme="${theme}" role="radio" aria-checked="${currentTheme === theme}" aria-label="${themeNames[theme]}"><span></span>${themeNames[theme]}</button>`).join("")}</div></div>
      <div class="settings-row"><div><strong>Cỡ chữ</strong><small>Hiện tại: ${Math.round(state.textScale * 100)}%</small></div><div class="text-size-controls" role="group" aria-label="Điều chỉnh cỡ chữ"><button class="text-size-button" data-action="text-smaller" aria-label="Giảm cỡ chữ">A−</button><button class="text-size-button" data-action="text-larger" aria-label="Tăng cỡ chữ">A+</button></div></div>
      <div class="settings-row"><div><strong>Cách đọc Kanji</strong><small>Hiện tại: ${state.kanjiReadingSide === "back" ? "Mặt sau" : "Mặt trước"} · Áp dụng cho từ có kanji; từ không có kanji vẫn hiện cách đọc ở mặt trước</small></div><div class="reading-side-options" role="radiogroup" aria-label="Vị trí hiển thị cách đọc">${[["front", "Mặt trước"], ["back", "Mặt sau"]].map(([side, sideLabel]) => `<button type="button" class="reading-side-option${state.kanjiReadingSide === side ? " selected" : ""}" data-action="set-kanji-reading-side" data-side="${side}" role="radio" aria-checked="${state.kanjiReadingSide === side}">${sideLabel}</button>`).join("")}</div></div>
      <div class="settings-row"><div><strong>Học ngược</strong><small>Hiện tại: ${state.meaningFirst ? "Nghĩa trước" : "Tiếng Nhật trước"} · Hiện mặt nghĩa tiếng Việt ra trước khi lật thẻ — áp dụng cho Flashcard, Ngữ pháp và Kanji</small></div><div class="reading-side-options" role="radiogroup" aria-label="Chế độ học ngược">${[["off", "Tiếng Nhật trước"], ["on", "Nghĩa trước"]].map(([value, label]) => `<button type="button" class="reading-side-option${(state.meaningFirst ? "on" : "off") === value ? " selected" : ""}" data-action="set-meaning-first" data-value="${value}" role="radio" aria-checked="${(state.meaningFirst ? "on" : "off") === value}">${label}</button>`).join("")}</div></div>
      ${hasManagementAccess() ? `<div class="settings-row"><div><strong>Quản trị</strong><small>Quản lý bài học, kanji, ngữ pháp và học viên</small></div><button class="button button-quiet" data-action="account-admin">Mở Quản trị →</button></div>` : ""}
    </section>`;
}

function renderProfile() {
  if (!state.firebaseReady) return `<section class="page-intro"><p class="eyebrow">TÀI KHOẢN</p><h1>Đăng nhập <em>ログイン</em></h1></section>${renderSetupNotice()}`;
  if (state.firebaseReady && !state.user) {
    const signingUp = state.authMode === "signup";
    return `<section class="page-intro"><p class="eyebrow">TÀI KHOẢN</p><h1>${signingUp ? "Tạo tài khoản" : "Đăng nhập"} <em>${signingUp ? "登録" : "ログイン"}</em></h1><p>${signingUp ? "Tạo tài khoản học viên để bắt đầu hành trình học tiếng Nhật." : "Đăng nhập để tiếp tục học tập."}</p></section>
      <form class="auth-card" id="student-auth-form"><div class="auth-icon">春</div><h2>${signingUp ? "Tạo tài khoản học viên" : "Đăng nhập"}</h2><p>${signingUp ? "Sau khi đăng ký, quản trị viên cần cấp cấp độ và kích hoạt tài khoản." : "Sử dụng email và mật khẩu tài khoản của bạn."}</p>
        ${signingUp ? `<label>Họ tên<input name="displayName" required maxlength="80" autocomplete="name" placeholder="Tên của bạn"></label>` : ""}
        <label>Email<input name="email" type="email" required autocomplete="email" placeholder="you@example.com"></label>
        <label>Mật khẩu<input name="password" type="password" required minlength="6" autocomplete="${signingUp ? "new-password" : "current-password"}" placeholder="Ít nhất 6 ký tự"></label>
        <button class="button button-primary full-button" type="submit">${signingUp ? "Tạo tài khoản" : "Đăng nhập"} <span>→</span></button>
        <button class="text-button auth-switch" type="button" data-action="toggle-auth-mode">${signingUp ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Tạo tài khoản học viên"}</button>
        ${!signingUp ? `<button class="text-button auth-switch" type="button" data-action="send-password-reset">Quên mật khẩu?</button>` : ""}
        ${!signingUp && state.passwordResetSent ? `<div class="setup-notice auth-reset-notice"><span class="notice-symbol">✉</span><div><strong>Đã gửi email đặt lại mật khẩu</strong><p>Kiểm tra hộp thư (kể cả mục Spam) và làm theo hướng dẫn để đặt mật khẩu mới.</p></div></div>` : ""}
      </form>`;
  }
  const name = state.studentProfile?.displayName || state.user?.displayName || "Người học tiếng Nhật";
  const email = state.user?.email || "Tài khoản học tập trên thiết bị này";
  const studentLevel = state.studentProfile?.maxLevel
    ? `${escapeHtml(state.studentProfile.maxLevel)} · ĐANG HỌC`
    : state.studentProfile?.status === "pending"
      ? "CHỜ DUYỆT"
      : state.studentProfile?.status === "suspended"
        ? "TẠM KHÓA"
        : "CHƯA ĐƯỢC CẤP QUYỀN";
  const accessNotice = state.user && !hasManagementAccess() && !studentAccessReady()
    ? `<div class="setup-notice"><span class="notice-symbol">i</span><div><strong>Chưa được cấp quyền học</strong><p>${state.studentProfile?.status === "pending" ? "Tài khoản đang chờ quản trị viên duyệt." : state.studentProfile?.status === "suspended" ? "Tài khoản đang tạm khóa. Hãy liên hệ quản trị viên." : "Quản trị viên cần cấp cấp độ học và kích hoạt tài khoản."}</p></div></div>`
    : "";
  const profileTip = !state.user
    ? ["Tiếp tục giữ nhịp nhé", "Chỉ cần 10 phút mỗi ngày là đủ để tiến bộ đều đặn."]
    : hasManagementAccess()
      ? ["Bạn đang ở chế độ quản lý", "Dùng khu vực Quản trị để quản lý bài học và học viên."]
      : studentAccessReady()
        ? ["Tiến độ đã được đồng bộ", "Bạn có thể luyện flashcards trên các thiết bị khác."]
        : ["Tài khoản đang chờ cấp quyền", "Flashcards sẽ sẵn sàng sau khi được cấp quyền học."];
  return `<section class="page-intro"><p class="eyebrow">HÀNH TRÌNH CỦA BẠN</p><h1>Hồ sơ <em>プロフィール</em></h1><p>Những bước nhỏ hôm nay sẽ tạo nên tiến bộ ngày mai.</p></section>
    <section class="profile-panel"><div class="profile-cover"></div><div class="profile-main"><div class="profile-avatar">${escapeHtml(name.slice(0, 1).toLocaleUpperCase())}</div><div>${state.profileNameEditing
      ? `<form class="profile-name-inline-form" id="profile-name-form"><h2><input class="profile-name-inline-input" name="displayName" required maxlength="80" value="${escapeHtml(name)}" aria-label="Tên hiển thị" autocomplete="name"><button class="profile-name-save" type="submit" aria-label="Lưu tên">✓</button><button class="profile-name-cancel" type="button" data-action="cancel-profile-name" aria-label="Hủy">×</button></h2></form>`
      : `<h2>${escapeHtml(name)}${!hasManagementAccess() ? `<button class="profile-name-edit" type="button" data-action="edit-profile-name" aria-label="Sửa tên hiển thị">✎</button>` : ""}</h2>`}<p>${escapeHtml(email)}</p></div><span class="level-pill">${state.isAdmin ? "QUẢN TRỊ VIÊN" : studentLevel}</span></div></section>
    ${accessNotice}
    <div class="profile-tip"><span>✦</span><div><strong>${profileTip[0]}</strong><p>${profileTip[1]}</p></div><a href="#/practice">Luyện flashcards →</a></div>
    ${state.user ? `<button class="button button-quiet profile-signout" data-action="sign-out">Đăng xuất ↗</button>` : ""}`;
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
    <legend>Thẻ <span data-flashcard-number>${index + 1}</span></legend>
    <div class="form-grid flashcard-editor-grid"><label>Từ / cụm từ tiếng Nhật<input data-flashcard-front maxlength="100" value="${escapeHtml(card.front || "")}" placeholder="例: 辞書"></label><label>Cách đọc (không bắt buộc)<input data-flashcard-reading maxlength="100" value="${escapeHtml(card.reading || "")}" placeholder="例: じしょ"></label><label>Nghĩa tiếng Việt<textarea data-flashcard-back rows="2" maxlength="500" placeholder="Ví dụ: từ điển">${escapeHtml(card.back || "")}</textarea></label></div>
    <button type="button" class="text-button danger-text" data-action="flashcard-remove">Xóa thẻ</button>
  </fieldset>`;
}

function renderLessonFlashcardEditor(lesson) {
  const cards = lessonFlashcardsForEditor(lesson);
  return `<section class="flashcard-editor">
    <div><strong>Thẻ ghi nhớ</strong><p>Thêm từ/cụm từ tiếng Nhật, cách đọc tùy chọn và nghĩa tiếng Việt. Nếu có cách đọc, thẻ sẽ hiển thị cách đọc phía trên kanji.</p></div>
    <div id="lesson-flashcard-list">${cards.map((card, index) => renderLessonFlashcardEditorRow(card, index)).join("")}</div>
    <div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="flashcard-add">＋ Thêm từ / cụm từ</button></div>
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
  const tabs = `<div class="admin-tabs"><button class="admin-tab ${state.adminTab === "lessons" ? "selected" : ""}" data-admin-tab="lessons">Flashcards</button><button class="admin-tab ${state.adminTab === "kanji" ? "selected" : ""}" data-admin-tab="kanji">Kanji <span>${state.kanjiLessons.length}</span></button><button class="admin-tab ${state.adminTab === "grammar" ? "selected" : ""}" data-admin-tab="grammar">Ngữ pháp <span>${state.grammarLessons.length}</span></button><button class="admin-tab ${state.adminTab === "students" ? "selected" : ""}" data-admin-tab="students">Học viên <span>${state.students.length}</span></button>${state.isAdmin ? `<button class="admin-tab ${state.adminTab === "roles" ? "selected" : ""}" data-admin-tab="roles">Vai trò</button>` : ""}</div>`;
  if (state.adminTab === "kanji") return `<section class="page-intro admin-heading"><div><p class="eyebrow">QUẢN LÝ KANJI</p><h1>Kanji <em>漢字</em></h1><p>Quản lý kanji và từ vựng liên quan theo bài học.</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="kanji-import">⇪ Nhập JSON</button><input type="file" data-kanji-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-kanji">＋ Kanji mới</button></div></section>${tabs}${renderAdminKanji()}`;
  if (state.adminTab === "grammar") return `<section class="page-intro admin-heading"><div><p class="eyebrow">QUẢN LÝ NGỮ PHÁP</p><h1>Ngữ pháp <em>文法</em></h1><p>Quản lý các mẫu câu ngữ pháp theo bài học.</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="grammar-import">⇪ Nhập JSON</button><input type="file" data-grammar-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-grammar">＋ Mẫu câu mới</button></div></section>${tabs}${renderAdminGrammar()}`;
  if (state.adminTab === "roles" && state.isAdmin) return `<section class="page-intro admin-heading"><div><p class="eyebrow">QUẢN LÝ TÀI KHOẢN</p><h1>Vai trò <em>権限</em></h1><p>Hệ thống chỉ có hai vai trò: quản trị viên và học viên.</p></div><button class="button button-quiet" data-action="refresh-users">↻ Làm mới</button></section>${tabs}${renderAdminRoles()}`;
  if (state.adminTab === "students") return `<section class="page-intro admin-heading"><div><p class="eyebrow">QUẢN LÝ HỌC VIÊN VÀ TIẾN ĐỘ</p><h1>Học viên <em>学習者</em></h1><p>Xem tiến độ, thời gian học và quản lý quyền truy cập.</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="refresh-students">↻ Làm mới</button></div></section>${state.studentError ? `<div class="error-banner" role="alert">${escapeHtml(state.studentError)}</div>` : ""}${tabs}${renderAdminStudents()}`;
  const current = state.editId ? state.lessons.find((item) => item.id === state.editId) : null;
  return `<section class="page-intro admin-heading"><div><p class="eyebrow">QUẢN LÝ NỘI DUNG</p><h1>Quản trị <em>管理</em></h1><p>Tạo, cập nhật và xuất bản bộ thẻ flashcards cho người học.</p></div><div class="admin-heading-actions"><button class="button button-quiet" data-action="flashcard-import">⇪ Nhập JSON</button><input type="file" data-flashcard-json-file accept=".json,application/json" multiple hidden><button class="button button-primary" data-action="new-lesson">＋ Flashcards mới</button></div></section>${tabs}
    <div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>Danh sách flashcards</strong><small>${state.lessons.length} mục</small></div></div>
    <div class="admin-lesson-list">${state.lessons.length ? state.lessons.map((lesson) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="status-dot ${lesson.published ? "online" : ""}"></span><div><strong>${escapeHtml(lesson.title)}</strong><small>${escapeHtml(lesson.japanese || "")} · ${escapeHtml(lesson.level || "N4")} · ${(lesson.flashcards || []).length} thẻ</small></div></div><div class="admin-row-actions"><span class="publish-label ${lesson.published ? "published" : ""}">${lesson.published ? "Đã đăng" : "Bản nháp"}</span><button class="icon-button compact" data-action="edit-lesson" data-id="${escapeHtml(lesson.id)}" aria-label="Sửa flashcards">✎</button><button class="icon-button compact danger-icon" data-action="delete-lesson" data-id="${escapeHtml(lesson.id)}" aria-label="Xóa flashcards">×</button></div></article>`).join("") : `<div class="empty-state compact-empty"><strong>Chưa có flashcards</strong><p>Dùng “Nhập JSON” để nhập cả tệp bài học cùng lúc, hoặc “Flashcards mới” để thêm thủ công.</p></div>`}</div></section>
    <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? "Chỉnh sửa flashcards" : "Tạo flashcards mới"}</strong><small>Các trường có dấu * là bắt buộc</small></div>${current ? `<button class="text-button" data-action="new-lesson">Hủy sửa</button>` : ""}</div>
    <form id="lesson-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
      <label>Tên bài học *<input name="title" required maxlength="100" value="${escapeHtml(current?.title || "")}" placeholder="Ví dụ: Từ vựng bài 1"></label>
      <label>Cấp độ<select name="level"><option ${current?.level === "N5" ? "selected" : ""}>N5</option><option ${!current || current.level === "N4" ? "selected" : ""}>N4</option><option ${current?.level === "N3" ? "selected" : ""}>N3</option><option ${current?.level === "N2" ? "selected" : ""}>N2</option><option ${current?.level === "N1" ? "selected" : ""}>N1</option></select></label>
      <label>Mô tả ngắn<input name="description" maxlength="180" value="${escapeHtml(current?.description || "")}" placeholder="Mục tiêu của bài học"></label>
      ${renderLessonFlashcardEditor(current)}
      <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> Xuất bản công khai</label>
      <button class="button button-primary full-button" type="submit">${current ? "Lưu thay đổi" : "Tạo flashcards"} <span>→</span></button>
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
  const listHtml = groups.length ? groups.map(([lessonNumber, items]) => `<div class="grammar-admin-group"><div class="grammar-admin-group-head"><strong>Bài ${lessonNumber}</strong><small>${items.length} mẫu câu</small></div>${items.map((item) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="grammar-number small">${item.order}</span><div><strong>${escapeHtml(item.title || "")}</strong><small lang="ja">${escapeHtml(item.pattern || "")}</small></div></div><div class="admin-row-actions"><span class="publish-label ${item.published ? "published" : ""}">${item.published ? "Đã đăng" : "Bản nháp"}</span><button class="icon-button compact" data-action="edit-grammar" data-id="${escapeHtml(item.id)}" aria-label="Sửa mẫu câu">✎</button><button class="icon-button compact danger-icon" data-action="delete-grammar" data-id="${escapeHtml(item.id)}" aria-label="Xóa mẫu câu">×</button></div></article>`).join("")}</div>`).join("") : `<div class="empty-state compact-empty"><strong>Chưa có ngữ pháp</strong><p>Dùng “Nhập JSON” để nhập 25 tệp bài học cùng lúc, hoặc “Mẫu câu mới” để thêm thủ công.</p></div>`;
  const examples = current?.examples || [];
  const notes = current?.notes || [];
  return `<div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>Danh sách ngữ pháp</strong><small>${state.grammarLessons.length} mẫu câu · ${groups.length} bài</small></div></div><div class="admin-lesson-list">${listHtml}</div></section>
  <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? "Chỉnh sửa mẫu câu" : "Tạo mẫu câu mới"}</strong><small>Các trường có dấu * là bắt buộc</small></div>${current ? `<button class="text-button" data-action="new-grammar">Hủy sửa</button>` : ""}</div>
  <form id="grammar-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
    <div class="form-grid"><label>Bài số *<input name="lessonNumber" type="number" min="1" max="154" required value="${escapeHtml(current?.lessonNumber ?? "")}" placeholder="Ví dụ: 1 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)"></label><label>Thứ tự trong bài *<input name="order" type="number" min="1" max="99" required value="${escapeHtml(current?.order ?? "")}" placeholder="Tự điền" data-auto-order="grammar"></label><label>Cấp độ<select name="level"><option value="N5" ${current?.level === "N5" || !current ? "selected" : ""}>N5 (bài 1-25)</option><option value="N4" ${current?.level === "N4" ? "selected" : ""}>N4 (bài 26-50)</option><option value="N3" ${current?.level === "N3" ? "selected" : ""}>N3 (bài 51-68)</option><option value="N2" ${current?.level === "N2" ? "selected" : ""}>N2 (bài 69-92)</option><option value="N1" ${current?.level === "N1" ? "selected" : ""}>N1 (bài 93-154)</option></select></label></div>
    <label>Tiêu đề *<input name="title" required maxlength="200" value="${escapeHtml(current?.title || "")}" placeholder="Ví dụ: N1 LÀ N2"></label>
    <label>Mẫu câu (tiếng Nhật)<input name="pattern" maxlength="300" value="${escapeHtml(current?.pattern || "")}" placeholder="Ví dụ: N1はN2です。"></label>
    <label>Nghĩa tiếng Việt<textarea name="meaning" rows="2" maxlength="1000" placeholder="N1 là N2">${escapeHtml(current?.meaning || "")}</textarea></label>
    <label>Cách dùng<textarea name="usage" rows="3" maxlength="2000" placeholder="Giải thích cách dùng mẫu câu">${escapeHtml(current?.usage || "")}</textarea></label>
    <section class="flashcard-editor"><div><strong>Ví dụ</strong><p>Mỗi ví dụ gồm câu tiếng Nhật và nghĩa tiếng Việt.</p></div><div id="grammar-example-list">${examples.map((example, index) => renderGrammarExampleRow(example, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="grammar-example-add">＋ Thêm ví dụ</button></div></section>
    <section class="flashcard-editor"><div><strong>Lưu ý</strong><p>Mỗi dòng là một lưu ý riêng.</p></div><div id="grammar-note-list">${notes.map((note, index) => renderGrammarNoteRow(note, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="grammar-note-add">＋ Thêm lưu ý</button></div></section>
    <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> Xuất bản công khai</label>
    <button class="button button-primary full-button" type="submit">${current ? "Lưu thay đổi" : "Tạo mẫu câu"} <span>→</span></button>
  </form></section></div>`;
}

function renderGrammarExampleRow(example = {}, index = 0) {
  example = example && typeof example === "object" ? example : {};
  return `<fieldset class="flashcard-editor-row" data-grammar-example>
    <legend>Ví dụ <span data-grammar-number>${index + 1}</span></legend>
    <div class="form-grid grammar-example-grid"><label>Câu tiếng Nhật<input data-grammar-ja maxlength="300" value="${escapeHtml(example.ja || "")}" placeholder="例: わたしはけんしゅうせいです。"></label><label>Nghĩa tiếng Việt<input data-grammar-vi maxlength="300" value="${escapeHtml(example.vi || "")}" placeholder="(Tôi là thực tập sinh)"></label></div>
    <button type="button" class="text-button danger-text" data-action="grammar-example-remove">Xóa ví dụ</button>
  </fieldset>`;
}

function renderGrammarNoteRow(note = "", index = 0) {
  return `<div class="grammar-note-row" data-grammar-note><input data-grammar-note-input maxlength="500" value="${escapeHtml(note)}" placeholder="Nội dung lưu ý"><button type="button" class="icon-button compact danger-icon" data-action="grammar-note-remove" aria-label="Xóa lưu ý">×</button></div>`;
}

function renumberGrammarRows() {
  document.querySelectorAll("[data-grammar-example]").forEach((row, index) => {
    row.querySelector("[data-grammar-number]").textContent = String(index + 1);
  });
}

function readGrammarExamples(form) {
  const rows = [...form.querySelectorAll("[data-grammar-example]")];
  if (rows.length > 30) return { examples: [], error: "Mỗi mẫu câu có thể có tối đa 30 ví dụ." };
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
  if (rows.length > 30) return { notes: [], error: "Mỗi mẫu câu có thể có tối đa 30 lưu ý." };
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
  if (!Number.isFinite(lessonNumber) || lessonNumber < 1 || !Number.isFinite(order) || order < 1 || !point.title) {
    showToast("Vui lòng kiểm tra các trường bắt buộc.", "error");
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
    showToast(id ? "Đã cập nhật mẫu câu." : "Đã tạo mẫu câu.");
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save grammar point.", error);
    showToast(errorCode === "permission-denied"
      ? "Server từ chối lưu (permission-denied). Kiểm tra vai trò admin và quyền quản lý trên Server."
      : `Không thể lưu mẫu câu (${errorCode}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.`,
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
  if (!point || !window.confirm(`Xóa mẫu câu “${point.title || point.pattern || id}”?`)) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "grammar", id));
    bumpContentVersion();
    await loadGrammar();
    render();
    showToast("Đã xóa mẫu câu.");
  } catch (error) {
    showToast("Không thể xóa mẫu câu. Hãy thử lại sau.", "error");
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
      } catch {
        failed += 1;
      }
    }
    if (imported) bumpContentVersion();
    await loadGrammar();
    render();
    if (imported) showToast(`Đã nhập ${imported} mẫu câu${failed ? ` · ${failed} tệp lỗi` : ""}.`);
    else showToast("Không nhập được tệp nào. Hãy kiểm tra định dạng JSON.", "error");
  } catch (error) {
    console.error("Could not import grammar files.", error);
    showToast(`Đã nhập ${imported} mẫu câu trước khi lỗi xảy ra.`, "error");
  } finally {
    input.value = "";
  }
}

function renderKanjiWordRow(word = {}, index = 0) {
  word = word && typeof word === "object" ? word : {};
  return `<fieldset class="flashcard-editor-row" data-kanji-word>
    <legend>Từ vựng <span data-kanji-number>${index + 1}</span></legend>
    <div class="form-grid kanji-word-grid"><label>Từ<input data-kanji-word-input maxlength="100" value="${escapeHtml(word.word || "")}" placeholder="例: 会社"></label><label>Cách đọc<input data-kanji-reading-input maxlength="100" value="${escapeHtml(word.reading || "")}" placeholder="かいしゃ"></label><label>Nghĩa<input data-kanji-meaning-input maxlength="300" value="${escapeHtml(word.meaning || "")}" placeholder="Công ty"></label></div>
    <button type="button" class="text-button danger-text" data-action="kanji-word-remove">Xóa từ</button>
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
  const listHtml = groups.length ? groups.map(([lessonNumber, items]) => `<div class="grammar-admin-group"><div class="grammar-admin-group-head"><strong>Bài ${lessonNumber}</strong><small>${items.length} kanji</small></div>${items.map((item) => `<article class="admin-lesson"><div class="admin-lesson-title"><span class="grammar-number small">${item.order}</span><div><strong lang="ja">${escapeHtml(item.kanji || "")}</strong><small lang="vi">${escapeHtml(item.hanViet || "")}${item.meaning ? ` · ${escapeHtml(item.meaning)}` : ""}</small></div></div><div class="admin-row-actions"><span class="publish-label ${item.published ? "published" : ""}">${item.published ? "Đã đăng" : "Bản nháp"}</span><button class="icon-button compact" data-action="edit-kanji" data-id="${escapeHtml(item.id)}" aria-label="Sửa kanji">✎</button><button class="icon-button compact danger-icon" data-action="delete-kanji" data-id="${escapeHtml(item.id)}" aria-label="Xóa kanji">×</button></div></article>`).join("")}</div>`).join("") : `<div class="empty-state compact-empty"><strong>Chưa có kanji</strong><p>Dùng “Nhập JSON” để nhập các tệp bài học cùng lúc, hoặc “Kanji mới” để thêm thủ công.</p></div>`;
  const words = current?.words || [];
  return `<div class="admin-layout"><section class="admin-list-panel"><div class="admin-panel-heading"><div><strong>Danh sách kanji</strong><small>${state.kanjiLessons.length} kanji · ${groups.length} bài</small></div></div><div class="admin-lesson-list">${listHtml}</div></section>
  <section class="admin-form-panel"><div class="admin-panel-heading"><div><strong>${current ? "Chỉnh sửa kanji" : "Tạo kanji mới"}</strong><small>Các trường có dấu * là bắt buộc</small></div>${current ? `<button class="text-button" data-action="new-kanji">Hủy sửa</button>` : ""}</div>
  <form id="kanji-form" class="lesson-form"><input type="hidden" name="id" value="${escapeHtml(current?.id || "")}">
    <div class="form-grid"><label>Bài số *<input name="lessonNumber" type="number" min="1" max="154" required value="${escapeHtml(current?.lessonNumber ?? "")}" placeholder="Ví dụ: 7 (N5), 26 (N4), 51 (N3), 69 (N2), 93 (N1)"></label><label>Thứ tự trong bài *<input name="order" type="number" min="1" max="99" required value="${escapeHtml(current?.order ?? "")}" placeholder="Tự điền" data-auto-order="kanji"></label><label>Cấp độ<select name="level"><option value="N5" ${current?.level === "N5" || !current ? "selected" : ""}>N5 (bài 1-25)</option><option value="N4" ${current?.level === "N4" ? "selected" : ""}>N4 (bài 26-50)</option><option value="N3" ${current?.level === "N3" ? "selected" : ""}>N3 (bài 51-68)</option><option value="N2" ${current?.level === "N2" ? "selected" : ""}>N2 (bài 69-92)</option><option value="N1" ${current?.level === "N1" ? "selected" : ""}>N1 (bài 93-154)</option></select></label></div>
    <div class="form-grid"><label>Chữ Kanji *<input name="kanji" required maxlength="10" lang="ja" value="${escapeHtml(current?.kanji || "")}" placeholder="例: 会"></label><label>Hán Việt<input name="hanViet" maxlength="50" value="${escapeHtml(current?.hanViet || "")}" placeholder="HỘI"></label></div>
    <label>Nghĩa tiếng Việt<textarea name="meaning" rows="2" maxlength="1000" placeholder="Gặp gỡ, Hội họp">${escapeHtml(current?.meaning || "")}</textarea></label>
    <div class="form-grid"><label>Âm Kun<input name="kunReading" maxlength="200" lang="ja" value="${escapeHtml(current?.kunReading || "")}" placeholder="あ・う"></label><label>Âm On<input name="onReading" maxlength="200" lang="ja" value="${escapeHtml(current?.onReading || "")}" placeholder="カイ、エ"></label></div>
    <section class="flashcard-editor"><div><strong>Từ vựng liên quan</strong><p>Mỗi từ gồm chữ kanji, cách đọc và nghĩa tiếng Việt.</p></div><div id="kanji-word-list">${words.map((word, index) => renderKanjiWordRow(word, index)).join("")}</div><div class="flashcard-editor-actions"><button type="button" class="button button-quiet" data-action="kanji-word-add">＋ Thêm từ vựng</button></div></section>
    <label class="checkbox-label"><input name="published" type="checkbox" ${current?.published !== false ? "checked" : ""}> Xuất bản công khai</label>
    <button class="button button-primary full-button" type="submit">${current ? "Lưu thay đổi" : "Tạo kanji"} <span>→</span></button>
  </form></section></div>`;
}

function renumberKanjiRows() {
  document.querySelectorAll("[data-kanji-word]").forEach((row, index) => {
    row.querySelector("[data-kanji-number]").textContent = String(index + 1);
  });
}

function readKanjiWords(form) {
  const rows = [...form.querySelectorAll("[data-kanji-word]")];
  if (rows.length > 50) return { words: [], error: "Mỗi kanji có thể có tối đa 50 từ vựng." };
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
    showToast("Vui lòng kiểm tra các trường bắt buộc.", "error");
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
    showToast(id ? "Đã cập nhật kanji." : "Đã tạo kanji.");
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save kanji entry.", error);
    showToast(errorCode === "permission-denied"
      ? "Server từ chối lưu (permission-denied). Kiểm tra vai trò admin và quyền quản lý trên Server."
      : `Không thể lưu kanji (${errorCode}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.`,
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
  if (!point || !window.confirm(`Xóa kanji “${point.kanji || id}”?`)) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "kanji", id));
    bumpContentVersion();
    await loadKanji();
    render();
    showToast("Đã xóa kanji.");
  } catch (error) {
    showToast("Không thể xóa kanji. Hãy thử lại sau.", "error");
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
      } catch {
        failed += 1;
      }
    }
    if (imported) bumpContentVersion();
    await loadKanji();
    render();
    if (imported) showToast(`Đã nhập ${imported} kanji${failed ? ` · ${failed} tệp lỗi` : ""}.`);
    else showToast("Không nhập được tệp nào. Hãy kiểm tra định dạng JSON.", "error");
  } catch (error) {
    console.error("Could not import kanji files.", error);
    showToast(`Đã nhập ${imported} kanji trước khi lỗi xảy ra.`, "error");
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
      const modeLabel = session.mode === "flashcard" ? "Flashcard" : "Bài học";
      const statusLabel = session.endedAt ? session.completed ? "Hoàn thành" : "Đã kết thúc" : "Đang học";
      const cardProgress = session.mode === "flashcard"
        ? ` · ${Number(session.completedCards) || 0} thẻ đã học · ${Number(session.knownCards) || 0} đã thuộc`
        : "";
      return `<div class="student-learning-session"><span><strong>${escapeHtml(session.lessonTitle || "Bài học")}</strong><small>${modeLabel} · ${statusLabel} · ${escapeHtml(formatDate(session.startedAt))}</small><small>${escapeHtml(formatLearningDuration(session.durationSeconds))}${cardProgress}</small></span></div>`;
    }).join("")
    : `<div class="empty-state compact-empty"><strong>Chưa có thời gian học</strong><p>Thời gian sẽ xuất hiện khi học viên luyện flashcard.</p></div>`;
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
        <label>Cấp độ tối đa được học<select name="maxLevel"><option value="" disabled ${selected.maxLevel ? "" : "selected"}>Chọn cấp độ...</option><option value="N5" ${selected.maxLevel === "N5" ? "selected" : ""}>N5 · Chỉ N5</option><option value="N4" ${selected.maxLevel === "N4" ? "selected" : ""}>N4 · N5 + N4</option><option value="N3" ${selected.maxLevel === "N3" ? "selected" : ""}>N3 · N5 + N4 + N3</option><option value="N2" ${selected.maxLevel === "N2" ? "selected" : ""}>N2 · N5 + N4 + N3 + N2</option><option value="N1" ${selected.maxLevel === "N1" ? "selected" : ""}>N1 · N5 + N4 + N3 + N2 + N1</option></select></label>
        <small>Học viên chỉ được học sau khi đã chọn cấp độ và được kích hoạt.</small>
        <button class="button button-primary full-button" type="submit">Lưu cấp độ</button>
      </form>`
    : `<div class="student-level-form"><strong>Cấp độ tối đa: ${escapeHtml(selected.maxLevel || "Chưa cấp")}</strong><small>Chỉ quản trị viên mới có thể thay đổi cấp độ học.</small></div>`);
  return `<div class="student-stats">
      <article><span>HỌC VIÊN</span><strong>${total}</strong><small>Tài khoản đã đăng ký</small></article>
      <article><span>ĐANG HOẠT ĐỘNG</span><strong>${active}</strong><small>${pending} chờ duyệt · ${suspended} tạm dừng</small></article>
      <article><span>TIẾN ĐỘ TRUNG BÌNH</span><strong>${average}%</strong><small>Theo cấp độ được giao</small></article>
      <article><span>TỔNG THỜI GIAN HỌC</span><strong>${escapeHtml(formatLearningDuration(totalLearningSeconds))}</strong><small>Chỉ tính khi trang đang mở và được xem</small></article>
    </div>
    ${state.studentError ? `<div class="error-banner" role="alert">${escapeHtml(state.studentError)}</div>` : ""}
    <div class="student-admin-layout"><section class="admin-list-panel student-roster">
      <div class="admin-panel-heading student-list-heading"><div><strong>Danh sách học viên</strong><small>Đăng ký qua mục Hồ sơ</small></div><label class="search-field"><span>⌕</span><input id="student-search" type="search" value="${escapeHtml(state.studentSearch)}" placeholder="Tìm học viên..." aria-label="Tìm học viên"></label></div>
      <div class="student-list">${filtered.length ? filtered.map((student) => `<article class="student-row ${student.id === state.selectedStudentId ? "selected" : ""}">
        <button class="student-open" data-action="view-student" data-id="${escapeHtml(student.id)}"><span class="student-avatar">${escapeHtml((student.displayName || student.email || "H").slice(0, 1).toLocaleUpperCase())}</span><span class="student-identity"><strong>${escapeHtml(student.displayName || "Học viên")}</strong><small>${escapeHtml(student.email || "")} · ${escapeHtml(student.maxLevel || "Chưa cấp")}</small></span><span class="student-progress-cell"><span class="student-progress-value">${student.completedCount}/${student.levelLessonCount}</span><span class="progress-track"><span style="width:${student.progressPercent}%"></span></span></span><span class="student-status ${student.status === "active" ? "is-active" : student.status === "pending" ? "is-pending" : "is-suspended"}">${escapeHtml(studentStatusLabel(student.status))}</span></button>
        <button class="text-button student-status-action" data-action="toggle-student-status" data-id="${escapeHtml(student.id)}">${student.status === "active" ? "Tạm dừng" : "Kích hoạt"}</button>
      </article>`).join("") : `<div class="empty-state"><span>◉</span><strong>${total ? "Không tìm thấy học viên" : "Chưa có học viên"}</strong><p>${total ? "Thử tìm theo tên hoặc email khác." : "Học viên có thể tạo tài khoản tại mục Hồ sơ trên trang học."}</p></div>`}</div>
    </section>
    <section class="admin-form-panel student-detail-panel">${selected ? `<div class="admin-panel-heading"><div><strong>Tiến độ học tập</strong><small>${escapeHtml(selected.displayName || selected.email)}</small></div><button class="icon-button compact" data-action="close-student-detail" aria-label="Đóng chi tiết">×</button></div>
      <div class="student-detail-summary"><span class="student-avatar large">${escapeHtml((selected.displayName || selected.email || "H").slice(0, 1).toLocaleUpperCase())}</span><div><strong>${escapeHtml(selected.displayName || "Học viên")}</strong><small>${escapeHtml(selected.email || "")}</small><small>Hoạt động gần nhất: ${escapeHtml(formatDate(selected.lastActiveAt))}</small></div></div>
      <div class="student-detail-metrics"><span><strong>${selected.completedCount}</strong>Bài hoàn thành</span><span><strong>${selected.progressPercent}%</strong>Tiến độ</span><span><strong>${escapeHtml(formatLearningDuration(selected.learningTimeSeconds))}</strong>Thời gian học</span><span><strong>${escapeHtml(studentStatusLabel(selected.status))}</strong>Trạng thái</span></div>
      ${studentLevelControl}
      <div class="student-progress-list">${completedLessons.length ? completedLessons.map((lesson) => {
        const lastSession = learningSessionsByLesson.get(lesson.id);
        return `<div class="student-completion"><span class="completed-check">✓</span><span><strong>${escapeHtml(lesson.title || "Bài học")}</strong><small>Hoàn thành lần cuối ${escapeHtml(formatDate(lastSession?.endedAt || lastSession?.startedAt))}</small></span></div>`;
      }).join("") : `<div class="empty-state compact-empty"><strong>Chưa hoàn thành bài học</strong><p>Tiến độ sẽ xuất hiện khi học viên hoàn thành lượt luyện flashcard.</p></div>`}</div>
      <section class="student-learning-sessions"><div class="admin-panel-heading"><div><strong>Thời gian học</strong><small>${selected.learningSessionCount || 0} phiên · chỉ tính khi trang đang được xem</small></div></div>${learningSessionRows}</section>
    ` : `<div class="student-detail-empty"><span>進</span><strong>Chọn học viên để xem tiến độ</strong><p>Chi tiết bài đã hoàn thành sẽ hiển thị tại đây.</p></div>`}</section></div>`;
}

function renderAdminRoles() {
  const search = state.roleSearch.toLocaleLowerCase();
  const filtered = state.managedUsers.filter((user) => {
    const profile = state.students.find((student) => student.id === user.id);
    return `${user.email || ""} ${profile?.displayName || ""}`.toLocaleLowerCase().includes(search);
  });
  return `<section class="admin-list-panel role-management-panel">
    <div class="admin-panel-heading student-list-heading"><div><strong>Tài khoản đã đăng ký</strong><small>Chỉ có thể đổi vai trò giữa học viên và quản trị viên</small></div><label class="search-field"><span>⌕</span><input id="role-search" type="search" value="${escapeHtml(state.roleSearch)}" placeholder="Tìm tài khoản..." aria-label="Tìm tài khoản"></label></div>
    ${state.roleError ? `<div class="error-banner" role="alert">${escapeHtml(state.roleError)}</div>` : ""}
    <div class="role-account-list">${filtered.length ? filtered.map((user) => {
      const profile = state.students.find((student) => student.id === user.id);
      const role = user.role === "admin" ? "admin" : "student";
      const protectedAccount = user.id === state.user?.uid;
      const displayName = profile?.displayName || user.email || "Tài khoản";
      return `<article class="role-account-row">
        <span class="student-avatar">${escapeHtml(displayName.slice(0, 1).toLocaleUpperCase())}</span>
        <span class="role-account-identity"><strong>${escapeHtml(displayName)}</strong><small>${escapeHtml(user.email || "")}</small></span>
        <span class="publish-label ${role === "admin" ? "published" : ""}">${role === "admin" ? "Quản trị viên" : "Học viên"}</span>
        <form class="account-role-form" data-user-id="${escapeHtml(user.id)}">
          <select name="role" aria-label="Vai trò của ${escapeHtml(user.email || displayName)}" ${protectedAccount ? "disabled" : ""}>
            <option value="student" ${role === "student" ? "selected" : ""}>Học viên</option>
            <option value="admin" ${role === "admin" ? "selected" : ""}>Quản trị viên</option>
          </select>
          <button class="button button-quiet" type="submit" ${protectedAccount ? "disabled" : ""}>Lưu</button>
        </form>
      </article>`;
    }).join("") : `<div class="empty-state compact-empty"><strong>${state.managedUsers.length ? "Không tìm thấy tài khoản" : "Chưa có tài khoản"}</strong><p>${state.managedUsers.length ? "Thử tìm theo tên hoặc email khác." : "Tài khoản học viên sẽ xuất hiện sau khi đăng ký."}</p></div>`}</div>
  </section>`;
}

function timestampValue(value) {
  if (value && typeof value.toDate === "function") return value.toDate().getTime();
  const parsed = new Date(value || 0).getTime();
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatDate(value) {
  const timestamp = timestampValue(value);
  return timestamp ? new Intl.DateTimeFormat("vi-VN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(timestamp)) : "chưa rõ thời gian";
}

function formatLearningDuration(seconds) {
  const totalSeconds = Math.max(0, Math.round(Number(seconds) || 0));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const remainingSeconds = totalSeconds % 60;
  if (hours) return `${hours} giờ ${minutes} phút`;
  if (minutes) return `${minutes} phút ${remainingSeconds} giây`;
  return `${remainingSeconds} giây`;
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
    state.dataError = "Chưa cấu hình Firebase. Hãy điền cấu hình của dự án mới vào firebase-config.js.";
    state.authReady = true;
    setConnection(false, "Chưa cấu hình");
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
    setConnection(true, "Đã kết nối");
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
      state.knownProgress = { flashcards: new Set(), grammar: new Set(), kanji: new Set() };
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
          state.dataError = "Không thể tải tài khoản lúc này. Hãy thử lại sau.";
          showToast(state.dataError, "error");
        }
      }
      await loadKnownProgress();
      await refreshContentVersion();
      await loadLessons();
      await loadGrammar();
      await loadKanji();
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
    state.dataError = "Không thể kết nối lúc này. Hãy thử lại sau.";
    state.authReady = true;
    setConnection(false, "Không thể kết nối");
    render();
  }
}

// Content cache: students keep lessons/grammar/kanji in localStorage and only refetch the
// collections when the admin-bumped version doc (meta/content) changes. Admins always read live.
const CONTENT_CACHE_KEYS = {
  lessons: "haru-cache-lessons",
  grammar: "haru-cache-grammar",
  kanji: "haru-cache-kanji"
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
    setConnection(true, "Đăng nhập để học");
    return;
  }
  if (!hasManagementAccess() && state.user && !studentAccessReady()) {
    state.lessons = [];
    setConnection(true, "Đã kết nối Server");
    return;
  }
  // Students: reuse the cached lessons while the content version is unchanged
  if (!hasManagementAccess() && state.contentCacheValid) {
    const cached = readContentCache("lessons");
    if (cached) {
      state.lessons = cached;
      state.dataError = "";
      setConnection(true, "Đã kết nối Server");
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
    setConnection(true, "Đã kết nối Server");
  } catch (error) {
    state.dataError = "Không thể tải bài học lúc này. Hãy thử lại sau.";
    setConnection(false, "Không thể tải dữ liệu");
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

// Persistent "known" tracking: students/{uid}/progress/{page} stores knownIds[] of stable card keys.
// Known cards stay hidden across sessions until the deck's reset button clears them.
async function loadKnownProgress() {
  const emptySets = { flashcards: new Set(), grammar: new Set(), kanji: new Set() };
  if (!state.user || hasManagementAccess() || !state.firestore) {
    state.knownProgress = emptySets;
    return;
  }
  const { collection, getDocs } = state.firestore;
  try {
    const snapshot = await getDocs(collection(state.db, "students", state.user.uid, "progress"));
    const sets = { flashcards: new Set(), grammar: new Set(), kanji: new Set() };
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
    showToast("Không thể lưu tiến độ thẻ đã thuộc. Hãy thử lại sau.", "error");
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
    showToast("Không thể đặt lại tiến độ thẻ đã thuộc. Hãy thử lại sau.", "error");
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
  const title = chosen.length === 1 ? chosen[0].title : chosen.length ? (numberList.length <= 40 ? `Bài ${numberList}` : "Nhiều bài học") : "Tất cả bài học";
  try {
    await startLearningSession("flashcard", lessonId, title, cards.length);
  } catch (error) {
    console.error("Could not start flashcard learning session.", error);
    showToast("Không thể ghi nhận thời gian luyện thẻ. Hãy thử lại.", "error");
  }
}

async function loadStudents() {
  if (!hasManagementAccess()) return;
  if (state.roleError) {
    state.students = [];
    state.selectedStudentId = null;
    state.studentError = "Không thể xác minh vai trò tài khoản; chưa thể tải danh sách học viên.";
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
    if (learningSessionLoadFailed) warnings.push("Thời gian học chưa thể tải.");
    state.studentError = warnings.length ? warnings.join(" ") : "";
    if (learningSessionLoadFailed) showToast(state.studentError, "error");
  } catch (error) {
    state.students = [];
    state.studentError = "Không tải được danh sách học viên. Hãy kiểm tra quyền quản lý rồi thử lại.";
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
    state.roleError = "Không tải được danh sách tài khoản. Hãy kiểm tra quyền quản lý rồi thử lại.";
  }
}

async function toggleStudentStatus(uid) {
  const student = state.students.find((item) => item.id === uid);
  if (!student) return;
  const status = student.status === "active" ? "suspended" : "active";
  const verb = status === "active" ? "kích hoạt" : "tạm dừng";
  if (!window.confirm(`Bạn muốn ${verb} tài khoản ${student.displayName || student.email}?`)) return;
  try {
    await state.firestore.updateDoc(state.firestore.doc(state.db, "students", uid), {
      status,
      updatedAt: state.firestore.serverTimestamp()
    });
    await loadStudents();
    render();
    showToast(`Đã ${verb} tài khoản học viên.`);
  } catch (error) {
    showToast("Không thể cập nhật trạng thái tài khoản. Hãy thử lại sau.", "error");
  }
}

async function saveStudentLevel(form) {
  if (!state.isAdmin) {
    showToast("Chỉ quản trị viên mới có thể thay đổi cấp độ học.", "error");
    return;
  }
  const uid = form.dataset.studentId;
  const maxLevel = String(new FormData(form).get("maxLevel") || "");
  if (!uid || !levelOrder.includes(maxLevel)) {
    showToast("Chọn cấp độ học hợp lệ.", "error");
    return;
  }
  try {
    await state.firestore.updateDoc(state.firestore.doc(state.db, "students", uid), {
      maxLevel,
      updatedAt: state.firestore.serverTimestamp()
    });
    await loadStudents();
    render();
    showToast(`Đã đặt cấp độ học tối đa: ${maxLevel}.`);
  } catch (error) {
    showToast("Không thể cập nhật cấp độ học. Hãy thử lại sau.", "error");
  }
}

async function saveProfileDisplayName(form) {
  const displayName = String(new FormData(form).get("displayName") || "").trim();
  if (!displayName || displayName.length > 80) {
    showToast("Tên hiển thị phải có từ 1 đến 80 ký tự.", "error");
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
    showToast("Đã cập nhật tên hiển thị.");
  } catch (error) {
    console.error("Could not update profile display name.", error);
    showToast("Không thể cập nhật tên. Hãy thử lại.", "error");
  }
}

async function saveAccountRole(form) {
  if (!state.isAdmin) {
    showToast("Chỉ quản trị viên mới có thể thay đổi vai trò.", "error");
    return;
  }
  const uid = form.dataset.userId;
  const targetRole = String(new FormData(form).get("role") || "");
  const account = state.managedUsers.find((item) => item.id === uid);
  if (!uid || !account || !["student", "admin"].includes(targetRole) || uid === state.user?.uid) {
    showToast("Không thể thay đổi vai trò của tài khoản này.", "error");
    return;
  }
  if (account.role === targetRole) {
    showToast("Vai trò này đã được thiết lập.");
    return;
  }
  const displayName = state.students.find((student) => student.id === uid)?.displayName || account.email?.split("@")[0] || "Học viên";
  const confirmation = targetRole === "admin"
    ? `Cấp quyền quản trị viên cho ${account.email || displayName}?`
    : `Chuyển ${account.email || displayName} về học viên? Họ sẽ cần được cấp cấp độ và kích hoạt lại.`;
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
    showToast(targetRole === "admin"
      ? "Đã cấp quyền quản trị viên. Tài khoản cần tải lại trang để áp dụng."
      : "Đã chuyển tài khoản về học viên. Tài khoản cần tải lại trang để áp dụng.");
  } catch (error) {
    showToast("Không thể cập nhật vai trò. Hãy thử lại sau.", "error");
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
  if (!response.ok) throw new Error(`Dịch vụ dịch trả về lỗi ${response.status}`);
  const result = await response.json();
  const translatedText = result.responseStatus === 200 ? String(result.responseData?.translatedText || "").trim() : "";
  if (!translatedText) throw new Error("Dịch vụ dịch không trả về kết quả");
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
    if (!response.ok) throw new Error(`Jotoba trả về lỗi ${response.status}`);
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
    if (translatedResults.translationFailed) state.dictionaryTranslationWarning = "Một số nghĩa chưa dịch được; các nghĩa tiếng Anh vẫn được hiển thị.";
    render();
    if (!state.dictionaryResults.length) showToast("Không tìm thấy từ phù hợp.");
  } catch (error) {
    if (requestId !== state.dictionaryRequestId) return;
    state.dictionaryTranslationWarning = vietnameseInput
      ? "Không thể dịch từ khóa tiếng Việt lúc này. Hãy thử lại sau."
      : "Không thể kết nối từ điển lúc này. Hãy thử lại sau.";
    render();
  }
}

function readLessonFlashcards(form) {
  const rows = [...form.querySelectorAll("[data-lesson-flashcard]")];
  if (rows.length > 100) return { flashcards: [], error: "Mỗi bài học có thể có tối đa 100 thẻ ghi nhớ." };
  const flashcards = [];
  for (const [index, row] of rows.entries()) {
    const front = row.querySelector("[data-flashcard-front]").value.trim();
    const reading = row.querySelector("[data-flashcard-reading]").value.trim();
    const back = row.querySelector("[data-flashcard-back]").value.trim();
    if (!front && !reading && !back) continue;
    if (!front || !back) return { flashcards: [], error: `Thẻ ${index + 1}: nhập cả từ/cụm từ tiếng Nhật và nghĩa tiếng Việt.` };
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
              title: (typeof entry.title === "string" && entry.title.trim() ? entry.title.trim() : `Bài ${order}`).slice(0, 100),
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
            await state.firestore.setDoc(doc(collection(state.db, "lessons")), lesson);
            importedLessons += 1;
            importedCards += cards.length;
          }
          continue;
        }
        // Plain card array: ask for the lesson title, then create the lesson directly
        const entries = Array.isArray(parsed) ? parsed : parsed?.flashcards;
        if (!Array.isArray(entries) || !entries.length) throw new Error("JSON phải là danh sách thẻ hoặc danh sách bài học (title + flashcards).");
        const cards = entries.map((entry, index) => {
          if (!entry || typeof entry !== "object" || Array.isArray(entry)) throw new Error(`Thẻ ${index + 1}: dữ liệu không hợp lệ.`);
          const front = typeof entry.front === "string" ? entry.front.trim() : "";
          const reading = typeof entry.reading === "string" ? entry.reading.trim() : "";
          const back = typeof entry.back === "string" ? entry.back.trim() : "";
          if (!front || !back) throw new Error(`Thẻ ${index + 1}: cần có front và back.`);
          if (front.length > 100 || reading.length > 100 || back.length > 500) throw new Error(`Thẻ ${index + 1}: nội dung vượt giới hạn cho phép.`);
          return { front, reading, back };
        });
        const suggestedTitle = file.name.replace(/\.json$/i, "").replace(/^n\d-/, "").replace(/-/g, " ").trim();
        const title = window.prompt(`Tên bài học cho "${file.name}":`, suggestedTitle || `Từ vựng bài ${state.lessons.length + 1}`);
        if (title === null) continue; // user cancelled this file
        if (!title.trim()) throw new Error("Chưa nhập tên bài học.");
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
        await state.firestore.setDoc(doc(collection(state.db, "lessons")), lesson);
        importedLessons += 1;
        importedCards += cards.length;
      } catch (error) {
        failed += 1;
        console.error(`Could not import "${file.name}".`, error);
        showToast(error instanceof SyntaxError
          ? `Tệp ${file.name}: JSON không hợp lệ.`
          : error.message && error.message !== "bad-lesson" ? `Tệp ${file.name}: ${error.message}` : `Tệp ${file.name}: không nhập được (thiếu flashcards hợp lệ).`, "error");
      }
    }
    if (importedLessons) {
      bumpContentVersion();
      await loadLessons();
      render();
      showToast(`Đã nhập ${importedLessons} bài học · ${importedCards} thẻ${failed ? ` · ${failed} tệp lỗi` : ""}.`);
    } else if (!failed) {
      showToast("Không có bài học nào được nhập.", "error");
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
    showToast("Vui lòng kiểm tra các trường bắt buộc.", "error");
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
    showToast(id ? "Đã cập nhật flashcards." : "Đã tạo flashcards.");
  } catch (error) {
    const errorCode = error?.code || "unknown";
    console.error("Could not save lesson to server.", error);
    showToast(errorCode === "permission-denied"
      ? "Server từ chối lưu (permission-denied). Kiểm tra vai trò admin và quyền quản lý trên Server."
      : `Không thể lưu flashcards (${errorCode}). Xem lỗi chi tiết trong bảng điều khiển trình duyệt.`,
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
  if (!lesson || !window.confirm(`Xóa bài học “${lesson.title}”?`)) return;
  try {
    await state.firestore.deleteDoc(state.firestore.doc(state.db, "lessons", id));
    bumpContentVersion();
    await loadLessons();
    render();
    showToast("Đã xóa flashcards.");
  } catch (error) {
    showToast("Không thể xóa bài học. Hãy thử lại sau.", "error");
  }
}

let practiceSwipe = null;
let suppressPracticeFlipCard = null;
let grammarSwipe = null;
let suppressGrammarFlipCard = null;
let kanjiSwipe = null;
let suppressKanjiFlipCard = null;

let practiceAnimating = false;

function commitPracticeResult(result) {
  if (state.route !== "practice" || !state.practiceQueue.length) return;
  const cardId = state.practiceQueue.shift();
  const known = result === "known";
  state.lastPracticeResult = { cardId, cardKey: cardId, result: known ? "known" : "not-known" };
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
      showToast("Không thể lưu thời gian luyện thẻ. Hãy thử lại.", "error");
    });
  }
  render();
  const nextCard = document.querySelector("#flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
  window.setTimeout(() => speakPracticeCard(), 350);
}

function recordPracticeResult(result) {
  commitPracticeResult(result);
}

// Undo the last answer: "known" -> card returns to the front of the queue and is removed
// from the known list; "not-known" -> pull the card from the queue tail back to the front
function undoPracticeResult() {
  const last = state.lastPracticeResult;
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
  state.lastPracticeResult = null;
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
  state.lastGrammarResult = { cardId, cardKey, result: known ? "known" : "not-known" };
  if (known) {
    if (!state.grammarKnown.includes(cardId)) state.grammarKnown.push(cardId);
    markKnownProgress("grammar", cardKey, true);
  } else {
    state.grammarQueue.push(cardId);
    markKnownProgress("grammar", cardKey, false);
  }
  state.grammarRevealed = false;
  render();
  const nextCard = document.querySelector("#grammar-flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
}

function undoGrammarResult() {
  const last = state.lastGrammarResult;
  if (!last) return;
  const index = state.grammarQueue.indexOf(last.cardId);
  if (index !== -1) state.grammarQueue.splice(index, 1);
  state.grammarQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.grammarKnown = state.grammarKnown.filter((id) => id !== last.cardId);
    markKnownProgress("grammar", last.cardKey, false);
  }
  state.lastGrammarResult = null;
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
  speakJapaneseText(String(point.pattern || point.title || ""), force);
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
  state.lastKanjiResult = { cardId, cardKey, result: known ? "known" : "not-known" };
  if (known) {
    if (!state.kanjiKnown.includes(cardId)) state.kanjiKnown.push(cardId);
    markKnownProgress("kanji", cardKey, true);
  } else {
    state.kanjiQueue.push(cardId);
    markKnownProgress("kanji", cardKey, false);
  }
  state.kanjiRevealed = false;
  render();
  const nextCard = document.querySelector("#kanji-flashcard");
  if (nextCard) nextCard.classList.add(known ? "enter-from-left" : "enter-from-right");
}

function undoKanjiResult() {
  const last = state.lastKanjiResult;
  if (!last) return;
  const index = state.kanjiQueue.indexOf(last.cardId);
  if (index !== -1) state.kanjiQueue.splice(index, 1);
  state.kanjiQueue.unshift(last.cardId);
  if (last.result === "known") {
    state.kanjiKnown = state.kanjiKnown.filter((id) => id !== last.cardId);
    markKnownProgress("kanji", last.cardKey, false);
  }
  state.lastKanjiResult = null;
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
});

document.addEventListener("pointermove", (event) => {
  const swipe = practiceSwipe && event.pointerId === practiceSwipe.pointerId
    ? practiceSwipe
    : grammarSwipe && event.pointerId === grammarSwipe.pointerId
      ? grammarSwipe
      : kanjiSwipe && event.pointerId === kanjiSwipe.pointerId
        ? kanjiSwipe
        : null;
  if (!swipe) return;
  swipe.deltaX = event.clientX - swipe.startX;
  swipe.deltaY = event.clientY - swipe.startY;
  if (!swipe.dragging) {
    if (Math.abs(swipe.deltaX) < 8 && Math.abs(swipe.deltaY) < 8) return;
    if (Math.abs(swipe.deltaY) >= Math.abs(swipe.deltaX)) {
      if (swipe === practiceSwipe) practiceSwipe = null;
      else if (swipe === grammarSwipe) grammarSwipe = null;
      else kanjiSwipe = null;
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
  if (!isPractice && !isGrammar && !isKanji) return;
  const swipe = isPractice ? practiceSwipe : isGrammar ? grammarSwipe : kanjiSwipe;
  if (isPractice) practiceSwipe = null;
  else if (isGrammar) grammarSwipe = null;
  else kanjiSwipe = null;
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
  } else {
    suppressKanjiFlipCard = swipe.card;
    window.setTimeout(() => {
      if (suppressKanjiFlipCard === swipe.card) suppressKanjiFlipCard = null;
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
  }, 260);
});

document.addEventListener("pointercancel", (event) => {
  const isPractice = practiceSwipe && event.pointerId === practiceSwipe.pointerId;
  const isGrammar = grammarSwipe && event.pointerId === grammarSwipe.pointerId;
  const isKanji = kanjiSwipe && event.pointerId === kanjiSwipe.pointerId;
  if (!isPractice && !isGrammar && !isKanji) return;
  const { card, dragging } = isPractice ? practiceSwipe : isGrammar ? grammarSwipe : kanjiSwipe;
  if (isPractice) practiceSwipe = null;
  else if (isGrammar) grammarSwipe = null;
  else kanjiSwipe = null;
  if (!dragging) return;
  card.classList.remove("is-dragging", "drag-left", "drag-right");
  card.style.removeProperty("--swipe-x");
  card.style.removeProperty("--swipe-angle");
  card.style.removeProperty("--swipe-progress");
});

document.addEventListener("click", async (event) => {
  if (!event.target.closest(".account-menu-wrap")) closeAccountMenu();
  const target = event.target.closest("[data-action], [data-admin-tab], #flashcard, #grammar-flashcard, #kanji-flashcard, #theme-button, #profile-shortcut, #signout-button");
  if (!target) return;
  if (target.dataset.nav) return;
  const pickerMatch = typeof target.dataset.action === "string" ? target.dataset.action.match(/^(practice|grammar|kanji)-(level|multi|lesson|clear|range|picker-open|picker-close|picker-backdrop|picker-card)$/) : null;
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
  if (target.dataset.action === "kanji-speak-card") {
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
    target.setAttribute("aria-label", state.practiceRevealed ? "Thẻ đã lật. Bấm để xem lại từ tiếng Nhật." : "Lật thẻ để xem mặt sau");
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
    target.setAttribute("aria-label", state.grammarRevealed ? "Thẻ đã lật. Bấm để xem lại mẫu câu." : "Lật thẻ để xem nghĩa");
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
    target.setAttribute("aria-label", state.kanjiRevealed ? "Thẻ đã lật. Bấm để xem lại kanji." : "Lật thẻ để xem nghĩa");
    target.querySelector(".flashcard-front").setAttribute("aria-hidden", String(state.kanjiRevealed));
    target.querySelector(".flashcard-back-face").setAttribute("aria-hidden", String(!state.kanjiRevealed));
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
      state.lastPracticeResult = null;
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
      const cards = practiceFlashcards();
      syncPracticeDeck(cards);
      if (state.practiceKnown.length && !window.confirm(`Bỏ dấu "đã thuộc" của ${state.practiceKnown.length} thẻ trong bài này? Các thẻ sẽ xuất hiện lại từ đầu.`)) break;
      resetKnownProgressForDeck("flashcards", cards, state.practiceKnown, (card) => card.id);
      state.practiceQueue = cards.map((card) => card.id);
      state.practiceOriginalQueue = state.practiceQueue.slice();
      state.practiceKnown = [];
      state.practiceShuffled = false;
      state.practiceRevealed = false;
      state.lastPracticeResult = null;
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
      state.lastGrammarResult = null;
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
      const points = grammarPoints();
      syncGrammarDeck(points);
      if (state.grammarKnown.length && !window.confirm(`Bỏ dấu "đã thuộc" của ${state.grammarKnown.length} mẫu câu trong bài này? Các thẻ sẽ xuất hiện lại từ đầu.`)) break;
      resetKnownProgressForDeck("grammar", points, state.grammarKnown, knownItemKey);
      state.grammarQueue = points.map((point) => point.id);
      state.grammarOriginalQueue = state.grammarQueue.slice();
      state.grammarKnown = [];
      state.grammarShuffled = false;
      state.grammarRevealed = false;
      state.lastGrammarResult = null;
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
      state.lastKanjiResult = null;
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
      const kanjiEntries = kanjiPoints();
      syncKanjiDeck(kanjiEntries);
      const kanjiCards = kanjiStudyCards(kanjiEntries);
      if (state.kanjiKnown.length && !window.confirm(`Bỏ dấu "đã thuộc" của ${state.kanjiKnown.length} thẻ trong bài này? Các thẻ sẽ xuất hiện lại từ đầu.`)) break;
      resetKnownProgressForDeck("kanji", kanjiCards, state.kanjiKnown, kanjiCardKey);
      state.kanjiQueue = kanjiCards.map((card) => card.id);
      state.kanjiOriginalQueue = state.kanjiQueue.slice();
      state.kanjiKnown = [];
      state.kanjiShuffled = false;
      state.kanjiRevealed = false;
      state.lastKanjiResult = null;
      render();
      break;
    }
    case "kanji-import":
      document.querySelector("[data-kanji-json-file]")?.click();
      break;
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
    case "toggle-auth-mode":
      state.authMode = state.authMode === "signin" ? "signup" : "signin";
      state.passwordResetSent = false;
      render();
      break;
    case "send-password-reset": {
      const emailInput = document.querySelector("#student-auth-form input[name=\"email\"]");
      const email = String(emailInput?.value || "").trim();
      if (!email) {
        showToast("Nhập email của bạn vào ô Email trước, sau đó bấm Quên mật khẩu.", "error");
        emailInput?.focus();
        break;
      }
      try {
        await state.authSdk.sendPasswordResetEmail(state.auth, email);
        state.passwordResetSent = true;
        render();
        showToast(`Đã gửi email đặt lại mật khẩu tới ${email}.`);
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
      const source = orderInput.dataset.autoOrder === "kanji" ? state.kanjiLessons : state.grammarLessons;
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
      else animateKanjiResult("known");
    } else if (arrowKey === "left") {
      if (studyRoute === "practice") animatePracticeResult("not-known");
      else if (studyRoute === "grammar") animateGrammarResult("not-known");
      else animateKanjiResult("not-known");
    } else {
      const card = document.querySelector(studyRoute === "practice" ? "#flashcard" : studyRoute === "grammar" ? "#grammar-flashcard" : "#kanji-flashcard");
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
          showToast("Vui lòng nhập họ tên.", "error");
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
        showToast("Tài khoản đã tạo và đang chờ duyệt.");
      } else {
        await state.authSdk.signInWithEmailAndPassword(state.auth, email, password);
        showToast("Đăng nhập thành công.");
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
      showToast("Không thể lưu thời gian học. Hãy thử lại.", "error");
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
if (localStorage.getItem("haru-kanji-reading-side") === "back") state.kanjiReadingSide = "back";
if (localStorage.getItem("haru-auto-speak") === "") state.autoSpeak = false;
if (localStorage.getItem("haru-meaning-first") === "1") state.meaningFirst = true;
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(new Date());
render();
initializeFirebase();
