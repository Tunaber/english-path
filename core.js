/* Shared, dependency-free learning rules. Also executable in Node for tests. */
(function (root) {
  'use strict';
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  const DAY = 86400000;
  const INTERVALS = [1, 3, 7, 14, 30];
  const normalize = value => String(value).normalize('NFKC').toLowerCase()
    .replace(/[’‘]/g, "'").replace(/\b(can't)\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not').replace(/\bshan't\b/g, 'shall not')
    .replace(/\bi'm\b/g, 'i am').replace(/\bit's\b/g, 'it is')
    .replace(/\b([a-z]+)n't\b/g, '$1 not').replace(/\b([a-z]+)'re\b/g, '$1 are')
    .replace(/\b([a-z]+)'ve\b/g, '$1 have').replace(/\b([a-z]+)'ll\b/g, '$1 will')
    .replace(/[.,!?;:“”"—–]/g, ' ').replace(/\s+/g, ' ').trim();
  const accepts = (question, answer) => [question.answer, ...(question.alternatives || [])]
    .some(value => normalize(value) === normalize(answer));
  function localDay(time = Date.now()) {
    const d = new Date(time);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function blank() {
    return { version: 1, name: '', level: null, theme: 'system', sound: false,
      records: {}, lessons: {}, chats: {}, assistantConsent: false, history: [], activity: {}, seconds: 0, exams: {}, session: null,
      created: Date.now(), placement: null, avatar:'initial', vocabulary:{mastered:{},seen:{},days:{}} };
  }
  function recordAnswer(previous, correct, hints, now = Date.now()) {
    const p = previous || { credit: 0, stage: -1, attempts: 0, helped: 0, errors: 0, reviews: 0 };
    const clean = correct && hints === 0;
    const stage = clean ? Math.min((p.weak ? -1 : p.stage) + 1, 4) : -1;
    return { ...p, credit: correct ? (hints ? 0.5 : 1) : Math.min(p.credit, 0.5),
      stage, attempts: p.attempts + 1, helped: p.helped + (hints > 0 ? 1 : 0),
      errors: p.errors + (correct ? 0 : 1), reviews: p.reviews + (p.attempts > 0 && clean ? 1 : 0),
      weak: !clean, last: now, due: now + (clean ? INTERVALS[stage] : 1) * DAY };
  }
  function progress(questions, records) {
    return questions.length ? Math.round(100 * questions.reduce((n, q) => n + (records[q.id]?.credit || 0), 0) / questions.length) : 0;
  }
  function streak(activity, now = Date.now()) {
    const d = new Date(now); d.setHours(12, 0, 0, 0);
    if (!activity[localDay(d)]) d.setDate(d.getDate() - 1);
    let count = 0;
    while (activity[localDay(d)]) { count++; d.setDate(d.getDate() - 1); }
    return count;
  }
  function longestStreak(activity) {
    let best = 0, count = 0, previous = null;
    for (const day of Object.keys(activity).filter(d => activity[d] > 0).sort()) {
      const expected = previous ? new Date(previous + 'T12:00:00') : null;
      if (expected) expected.setDate(expected.getDate() + 1);
      count = expected && localDay(expected) === day ? count + 1 : 1;
      best = Math.max(best, count); previous = day;
    }
    return best;
  }
  function placementStep(state, correct) {
    const s = { ...state };
    s.answered++;
    if (!s.recovery && correct) { s.level++; s.misses = 0; }
    else {
      if (!s.recovery) { s.recovery = true; s.extra = 0; s.hits = 0; }
      else { s.extra++; if (correct) s.hits++; }
      if (s.extra === 3) {
        if (s.hits >= 2) { s.level++; s.recovery = false; s.extra = 0; s.hits = 0; }
        else return { ...s, done: true, result: LEVELS[s.level] };
      }
    }
    if (s.level >= LEVELS.length) return { ...s, done: true, result: 'C2' };
    return s;
  }
  function migrate(s) {
    // Additive migration: retain every legacy answer, draft and score.
    return { ...s, lessons: s.lessons || {}, chats: s.chats || {}, assistantConsent: s.assistantConsent || false,
      avatar:s.avatar||'initial', vocabulary:s.vocabulary||{mastered:{},seen:{},days:{}} };
  }
  function learnedQuestions(questions, lessons, state) {
    const completed = new Set(lessons.filter(l => state.lessons?.[l.id]?.completedAt).map(l => l.id));
    return questions.filter(q => completed.has(q.lessonId));
  }
  function finishLesson(state, lesson, now = Date.now()) {
    const old = state.lessons[lesson.id] || {};
    state.lessons[lesson.id] = { ...old, readAt: old.readAt || now, completedAt: now, runs: (old.runs || 0) + 1 };
  }
  function answerDifference(question, answer) {
    if (question.type === 'choice') return null;
    const expected = normalize(question.answer).split(' '), actual = normalize(answer).split(' ');
    let i = 0;
    while (i < expected.length && expected[i] === actual[i]) i++;
    if (i === expected.length && i === actual.length) return null;
    return { position: i + 1, expected: expected[i] || null, actual: actual[i] || null };
  }
  function validateState(s, questions, lessons) {
    if (!s || s.version !== 1 || typeof s.name !== 'string' || s.name.length > 60 ||
      !(s.level === null || LEVELS.includes(s.level)) || !['system', 'dark', 'light'].includes(s.theme) ||
      !Number.isFinite(s.seconds) || s.seconds < 0 || !Number.isFinite(s.created) ||
      typeof s.sound !== 'boolean' || !s.records || typeof s.records !== 'object' || Array.isArray(s.records) || !Array.isArray(s.history) ||
      !s.activity || typeof s.activity !== 'object' || Array.isArray(s.activity) ||
      !s.exams || typeof s.exams !== 'object' || Array.isArray(s.exams)) return false;
    const ids = new Set(questions.map(q => q.id));
    const lessonIds = lessons ? new Set(lessons.map(l => l.id)) : null;
    if(s.avatar!==undefined&&(typeof s.avatar!=='string'||!(/^(initial|leaf|sun|moon|fox|owl|cat|whale|mountain|flower|planet|compass|book)$/.test(s.avatar)||s.avatar.length<=160000&&/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(s.avatar))))return false;
    if(s.vocabulary!==undefined){const V=typeof module!=='undefined'&&module.exports?require('./vocabulary.js'):root.EnglishVocabulary;if(!V||!V.validate(s.vocabulary))return false;}
    if (s.assistantConsent !== undefined && typeof s.assistantConsent !== 'boolean') return false;
    if (s.chats !== undefined) {
      if (!s.chats || typeof s.chats !== 'object' || Array.isArray(s.chats) || Object.keys(s.chats).length > 217) return false;
      for (const [id, chat] of Object.entries(s.chats)) {
        if ((id !== 'oduvan-general' && lessonIds && !lessonIds.has(id)) || !chat || typeof chat.draft !== 'string' || chat.draft.length > 1500 ||
          !Array.isArray(chat.messages) || chat.messages.length > 20 || !chat.messages.every(m => m &&
            ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.length > 0 &&
            m.content.length <= 6000 && Number.isFinite(m.at) && m.at > 0)) return false;
      }
    }
    if (s.lessons !== undefined) {
      if (!s.lessons || typeof s.lessons !== 'object' || Array.isArray(s.lessons)) return false;
      for (const [id, l] of Object.entries(s.lessons)) {
        if ((lessonIds && !lessonIds.has(id)) || !l || !Number.isFinite(l.readAt) || l.readAt <= 0 ||
          (l.completedAt !== undefined && (!Number.isFinite(l.completedAt) || l.completedAt < l.readAt)) ||
          (l.runs !== undefined && (!Number.isInteger(l.runs) || l.runs < 1))) return false;
      }
    }
    for (const [id, r] of Object.entries(s.records)) {
      if (!ids.has(id) || !r || ![0, 0.5, 1].includes(r.credit) ||
        !Number.isInteger(r.stage) || r.stage < -1 || r.stage > 4 || typeof r.weak !== 'boolean' ||
        !['attempts', 'helped', 'errors', 'reviews'].every(k => Number.isInteger(r[k]) && r[k] >= 0) ||
        !Number.isFinite(r.due) || !Number.isFinite(r.last)) return false;
    }
    if (!s.history.every(h => h && ids.has(h.id) && typeof h.correct === 'boolean' &&
      typeof h.answer === 'string' && h.answer.length <= 2000 && Number.isFinite(h.at) &&
      Number.isInteger(h.hints) && h.hints >= 0 && h.hints <= 3 &&
      ['lesson', 'daily', 'review', 'placement', 'exam'].includes(h.mode))) return false;
    if (!Object.entries(s.activity).every(([d, n]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isInteger(n) && n >= 0)) return false;
    if (!Object.entries(s.exams).every(([l, e]) => LEVELS.includes(l) && e && Number.isFinite(e.at) && Number.isFinite(e.score) && e.score >= 0 && e.score <= 100 &&
      (e.best === undefined || (Number.isFinite(e.best) && e.best >= e.score && e.best <= 100)))) return false;
    if (s.placement !== null && (!s.placement || !LEVELS.includes(s.placement.level) || !Number.isFinite(s.placement.at))) return false;
    if (s.session) {
      const a = s.session;
      if (!['lesson', 'daily', 'review', 'placement', 'exam'].includes(a.mode) || !Array.isArray(a.ids) ||
        !a.ids.length || a.ids.length > 100 || !a.ids.every(id => ids.has(id)) || new Set(a.ids).size !== a.ids.length ||
        !Number.isInteger(a.index) || a.index < 0 || a.index >= a.ids.length ||
        !Number.isInteger(a.correct) || a.correct < 0 || a.correct > a.index + (a.result ? 1 : 0) ||
        !Number.isInteger(a.hints) || a.hints < 0 || a.hints > 3 ||
        typeof a.answer !== 'string' || a.answer.length > 2000 || !Array.isArray(a.tokens) ||
        !a.tokens.every(t => Number.isInteger(t) && t >= 0 && t < 100) ||
        !(a.choice === null || typeof a.choice === 'string') || !LEVELS.includes(a.level) ||
        !(a.result === null || (a.result && typeof a.result.correct === 'boolean' && typeof a.result.answer === 'string' && a.result.answer.length <= 2000))) return false;
      const current = questions.find(q => q.id === a.ids[a.index]);
      if (new Set(a.tokens).size !== a.tokens.length || a.tokens.some(t => t >= current.answer.split(' ').length) ||
        (a.choice !== null && !current.options?.includes(a.choice)) ||
        (['exam', 'placement'].includes(a.mode) && a.hints !== 0)) return false;
       if (a.mode === 'placement' && (!a.adaptive || !Number.isInteger(a.adaptive.level) || a.adaptive.level < 0 || a.adaptive.level > 6 ||
        !Number.isInteger(a.adaptive.answered) || typeof a.adaptive.recovery !== 'boolean' ||
        !Number.isInteger(a.adaptive.extra) || a.adaptive.extra < 0 || a.adaptive.extra > 3 ||
        !Number.isInteger(a.adaptive.hits) || a.adaptive.hits < 0 || a.adaptive.hits > a.adaptive.extra ||
        a.adaptive.answered !== a.index + (a.result ? 1 : 0) ||
        (a.adaptive.level === 6 && (!a.adaptive.done || a.adaptive.result !== 'C2')) ||
         (a.adaptive.done && (!a.result || !LEVELS.includes(a.adaptive.result))))) return false;
      if (a.lessonId !== undefined && (a.mode !== 'lesson' || !lessonIds?.has(a.lessonId) ||
        !lessons.find(l => l.id === a.lessonId).questionIds.every((id, i) => a.ids[i] === id) || a.ids.length !== 5)) return false;
      if (a.theoryFor !== undefined && a.theoryFor !== null && !lessonIds?.has(a.theoryFor)) return false;
      if (a.showTheory !== undefined && typeof a.showTheory !== 'boolean') return false;
      if (a.practiceFor !== undefined && (a.mode !== 'review' || !lessonIds?.has(a.practiceFor) ||
        !a.ids.every(id => questions.some(q => q.id === id && q.extra === true && q.lessonId === a.practiceFor)))) return false;
    }
    return true;
  }
  const api = { LEVELS, DAY, INTERVALS, normalize, accepts, localDay, blank, migrate, learnedQuestions, finishLesson, answerDifference, recordAnswer, progress, streak, longestStreak, placementStep, validateState };
  if (typeof module !== 'undefined') module.exports = api;
  root.EnglishCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
