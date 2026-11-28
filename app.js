/*
 * Bolo - speak a meal, hear whether it was heavy.
 *
 * Runs entirely in the browser. No API key, no server, no network call.
 * Speech in via the Web Speech API, speech out via speechSynthesis, and the
 * parsing in between is plain string matching over dishes.js.
 *
 * That is a deliberate choice, not a shortcut. The user this is built for is
 * on a cheap Android phone on a patchy connection, standing in his shop after
 * lunch. A four-second round trip to a language model is the difference
 * between a habit that survives and one that does not.
 */

/* ---------- carbohydrate load ----------
 * Arbitrary units, not grams, and deliberately so - see the note at the top
 * of dishes.js. What matters is the ORDERING and the thresholds: two staple
 * starches in one meal should land as "heavy", a normal roti-dal-sabzi meal
 * should not. Calibrated against ordinary North Indian meals. */
const LOAD = { high: 2.5, medium: 1.2, low: 0.3 };
const HEAVY_ABOVE = 7.0;
const LIGHT_BELOW  = 4.0;

const VERDICTS = {
  heavy: { hi: 'भारी', en: 'Heavy',  cls: 'heavy' },
  fine:  { hi: 'ठीक',  en: 'Fine',   cls: 'fine'  },
  light: { hi: 'हल्का', en: 'Light',  cls: 'light' },
};

/* ---------- matching ---------- */

/* Speech recognition punctuates unpredictably and varies the spacing around
 * Devanagari. Flatten all of that before matching. */
function normalise(text) {
  return ' ' + String(text)
    /* Devanagari has more than one byte sequence for the same visible
     * syllable, and nothing guarantees speech recognition returns the same
     * form this file is written in. Without this, a transcript that looks
     * identical to a vocabulary entry can still fail to match, invisibly. */
    .normalize('NFC')
    .toLowerCase()
    .replace(/[.,;!?|।"'()\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim() + ' ';
}

/*
 * Vowel length is the thing Hindi speech recognition gets wrong.
 *
 * Tested on a real phone: "दाल" comes back as "दाल" when the speaker leans on
 * it and "दल" when they don't. The same word, the same speaker, a different
 * transcript. The consonants are stable. The vowel signs are not.
 *
 * Chasing individual spellings does not converge - there is always another
 * one. So a word also gets a skeleton: vowel signs, virama and nukta removed,
 * independent vowels folded to their short forms. दाल and दल share a skeleton.
 * So do रोटी and रोटि.
 */
function skeleton(word) {
  return word
    .replace(/[़ा-्ॢॣ]/g, '')
    .replace(/आ/g, 'अ')   // आ -> अ
    .replace(/ई/g, 'इ')   // ई -> इ
    .replace(/ऊ/g, 'उ')   // ऊ -> उ
    .replace(/ऐ/g, 'ए')   // ऐ -> ए
    .replace(/औ/g, 'ओ');  // औ -> ओ
}

/* Ordinary Hindi words a fuzzy match must never swallow. Skeletons are short,
 * and पूरी reduces to पर - which is also the postposition "on". Without this
 * guard, saying "रोटी पर सब्ज़ी" would log a puri nobody ate. */
const FUNCTION_WORDS = new Set([
  'पर','से','को','की','का','के','में','और','है','हैं','था','थी','थे','ही','भी','तो',
  'या','जो','वो','यह','वह','कुछ','बस','अब','फिर','सब','मैं','मैंने','आज','कल','लिए',
]);

/* Phrases are matched as word sequences, longest first, so "बाजरे की रोटी"
 * wins over "रोटी" and "aloo paratha" over "aloo". */
function tableRows(table) {
  const rows = [];
  for (const entry of table) {
    for (const phrase of entry.say) {
      const words = phrase.normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
      if (words.length) rows.push({ words, skel: words.map(skeleton), entry });
    }
  }
  return rows.sort((a, b) =>
    b.words.length - a.words.length ||
    b.words.join('').length - a.words.join('').length);
}
const DISH_ROWS      = tableRows(DISHES);
const QUANTITY_ROWS  = tableRows(QUANTITIES);
const CONTAINER_ROWS = tableRows(CONTAINERS);

/* Does `row` sit at position i of these words? `loose` compares skeletons. */
function rowAt(row, words, skels, i, loose) {
  const n = row.words.length;
  if (i + n > words.length) return false;
  for (let k = 0; k < n; k++) {
    const a = loose ? skels[i + k] : words[i + k];
    const b = loose ? row.skel[k] : row.words[k];
    if (a !== b) return false;
  }
  /* A loose match is never allowed to consume an ordinary Hindi word. */
  if (loose) for (let k = 0; k < n; k++) if (FUNCTION_WORDS.has(words[i + k])) return false;
  return true;
}

/* First matching row anywhere in this short span. Exact pass, then loose. */
function findIn(rows, words) {
  const skels = words.map(skeleton);
  for (const loose of [false, true]) {
    for (const row of rows) {
      for (let i = 0; i < words.length; i++) if (rowAt(row, words, skels, i, loose)) return row;
    }
  }
  return null;
}

/* Connectors and filler. Anything left once dishes, quantities, containers
 * and these are accounted for is something genuinely not understood. */
const FILLER = new Set([
  'और','aur','and','plus','भी','bhi','की','का','के','ki','ka','ke','में','me','mein',
  'था','थी','थे','tha','thi','the','खाया','खाई','खायी','पिया','लिया','khaya','piya','liya',
  'साथ','sath','with','बस','bas','थोड़ा','thoda','सिर्फ़','सिर्फ','sirf','आज','aaj','maine','मैंने',
]);

/*
 * Parse one spoken meal.
 *
 * Returns the dishes understood and, separately, the fragments that were not.
 * The unknown ones are kept rather than discarded: throwing away a whole entry
 * because one word was unclear is the behaviour that makes people stop using
 * a logging app.
 */
function parseMeal(text) {
  const words = normalise(text).trim().split(/\s+/).filter(Boolean);
  const skels = words.map(skeleton);
  const owner = new Array(words.length).fill(null);

  /* Every dish claims its words exactly first. Only then does the loose,
   * skeleton-based pass run, over whatever is still unclaimed - so a precise
   * transcript is never degraded by the fallback that rescues a sloppy one. */
  for (const loose of [false, true]) {
    for (const row of DISH_ROWS) {
      const n = row.words.length;
      for (let i = 0; i + n <= words.length; i++) {
        let free = true;
        for (let k = 0; k < n; k++) if (owner[i + k]) { free = false; break; }
        if (!free || !rowAt(row, words, skels, i, loose)) continue;
        for (let k = 0; k < n; k++) owner[i + k] = { dish: row.entry, head: k === 0 };
      }
    }
  }

  /* A dish takes its quantity from the unclaimed words since the previous
   * dish ended, so "दो रोटी" and "एक कटोरी दही" read correctly whether or not
   * the recogniser produced any punctuation. */
  const items = [];
  let cursor = 0;

  for (let i = 0; i < words.length; i++) {
    if (!owner[i] || !owner[i].head) continue;
    const dish = owner[i].dish;

    const before = [];
    for (let j = cursor; j < i; j++) if (!owner[j]) before.push(words[j]);

    const qtyRow  = findIn(QUANTITY_ROWS, before);
    const contRow = findIn(CONTAINER_ROWS, before);
    const qty     = qtyRow ? qtyRow.entry.n : 1;

    const existing = items.find(x => x.dish.id === dish.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        dish,
        qty,
        /* No quantity spoken: assume one standard serving and show that
         * assumption, rather than quietly inventing it. */
        assumed: !qtyRow,
        unit: contRow ? contRow.entry.unit : dish.unit,
      });
    }

    let j = i;
    while (j < words.length && owner[j] && owner[j].dish === dish) j++;
    cursor = j;
  }

  /* Whatever is left once dishes, quantities, containers and filler are
   * removed is genuinely unrecognised. It is kept and shown, not thrown away
   * with the rest of the meal. */
  const unknown = [];
  for (let i = 0; i < words.length; i++) {
    if (owner[i]) continue;
    const w = words[i];
    if (w.length < 2 || FILLER.has(w) || FUNCTION_WORDS.has(w)) continue;
    if (findIn(QUANTITY_ROWS, [w]) || findIn(CONTAINER_ROWS, [w])) continue;
    unknown.push(w);
  }

  return { items, unknown };
}

/* ---------- verdict ---------- */

/* A starchy dish served as a whole plate - biryani, chole bhature, a plate of
 * poha - IS the meal, not a side sitting next to one. Without this, naming a
 * single such dish scores as though the person ate one small thing, and the
 * app calls an obviously heavy plate "ठीक". Counted as two staples. */
const plateFactor = i => (i.dish.unit === 'plate' && i.dish.carb === 'high') ? 2 : 1;

function assess(items) {
  const total = items.reduce((sum, i) => sum + LOAD[i.dish.carb] * i.qty * plateFactor(i), 0);

  /* Stacked staples. Rice with potato, or roti with rice, is the single most
   * common way an otherwise modest-looking plate turns heavy, and a scalar
   * total under-reads it: one serving each sums to little, but it is two
   * starches in one meal. Treated as heavy on its own terms. */
  const staples = items
    .filter(i => i.dish.carb === 'high' && i.qty >= 1)
    .reduce((n, i) => n + plateFactor(i), 0);

  let level = 'fine';
  if (total > HEAVY_ABOVE || staples >= 2) level = 'heavy';
  else if (total < LIGHT_BELOW && staples === 0) level = 'light';

  /* Suggest a swap for the single heaviest thing on the plate that has one.
   * One suggestion, never a list - a list is something you skim and ignore. */
  let swap = null;
  if (level === 'heavy') {
    const culprits = items
      .filter(i => i.dish.swap)
      .sort((a, b) => LOAD[b.dish.carb] * b.qty - LOAD[a.dish.carb] * a.qty);
    if (culprits.length) swap = culprits[0].dish.swap;
  }
  return { total, level, swap };
}

/* One sentence. Verdict, then at most one concrete change. */
function sentence({ level, swap }) {
  const base = {
    heavy: 'यह खाना थोड़ा भारी था',
    fine:  'यह खाना ठीक था',
    light: 'यह खाना हल्का था',
  }[level];
  if (level === 'heavy' && swap) return base + ' - ' + swap + '।';
  if (level === 'light') return base + ' - ठीक है, बस इतना कम न हो जाए।';
  return base + '।';
}

/* ---------- speech ---------- */

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let recogniser = null;
let listening = false;

/* Confidence of the last utterance, kept so the debug panel can show it.
 * null when the input was typed rather than spoken. */
let lastConfidence = null;

function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'hi-IN';
  u.rate = 0.95;
  const hindi = window.speechSynthesis.getVoices().find(v => v.lang && v.lang.startsWith('hi'));
  if (hindi) u.voice = hindi;
  window.speechSynthesis.speak(u);
}

function startListening() {
  if (!SR) { showUnsupported(); return; }
  if (listening) { recogniser && recogniser.stop(); return; }

  recogniser = new SR();
  recogniser.lang = 'hi-IN';
  recogniser.interimResults = true;
  recogniser.continuous = false;
  recogniser.maxAlternatives = 3;

  let finalText = '';
  let bestConfidence = 1;

  recogniser.onstart = () => { listening = true; setMicState('listening'); };

  recogniser.onresult = (event) => {
    let interim = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        finalText += result[0].transcript + ' ';
        if (typeof result[0].confidence === 'number' && result[0].confidence > 0) {
          bestConfidence = Math.min(bestConfidence, result[0].confidence);
        }
      } else {
        interim += result[0].transcript;
      }
    }
    showTranscript((finalText + interim).trim(), !finalText);
  };

  recogniser.onerror = (e) => {
    listening = false; setMicState('idle');
    if (e.error === 'no-speech')      showNoise('कुछ सुनाई नहीं दिया। दोबारा बोलिए।');
    else if (e.error === 'not-allowed') showNoise('माइक की अनुमति नहीं मिली। ब्राउज़र में माइक चालू कीजिए।');
    else                               showNoise('थोड़ा शोर है, फिर से बोलिए।');
  };

  recogniser.onend = () => {
    listening = false; setMicState('idle');
    const text = finalText.trim();
    lastConfidence = bestConfidence;
    if (!text) return;

    /* This used to refuse anything under 0.45 confidence and ask the user to
     * repeat themselves. On a real phone that was wrong twice over: hi-IN
     * reports low confidence on perfectly clear Hindi, and the refusal threw
     * away a transcript the parser would have read correctly - so the app sat
     * there showing the words it had just heard and did nothing with them.
     *
     * Refusing to guess is still right when there is nothing to work with.
     * But the honest place to express doubt is next to the result, not
     * instead of it: parse the meal, show it, and say we are unsure. Same
     * rule as an unrecognised dish - keep what we have, flag what we doubt. */
    handleText(text, bestConfidence > 0 && bestConfidence < 0.45);
  };

  try { recogniser.start(); } catch (_) { /* already running */ }
}

/* ---------- today's log ----------
 *
 * One meal judged alone does not manage anything. The pattern across a day is
 * the point, so the meals stay on the screen.
 *
 * They are kept in the phone's own storage and go nowhere else. What somebody
 * eats is health information, and it belongs on their device until they choose
 * otherwise. It also means there is no account to create and nothing to sign
 * into before the first meal can be logged - which matters a great deal for a
 * user who will abandon anything that asks him to register.
 *
 * Storage can throw outright in a private window, so every access is guarded
 * and the app works, minus the history, when it fails.
 */
const DAY_KEY = 'bolo.day';

const todayStamp = () => new Date().toISOString().slice(0, 10);

function loadDay() {
  try {
    const raw = localStorage.getItem(DAY_KEY);
    if (!raw) return [];
    const saved = JSON.parse(raw);
    /* Yesterday's meals are not today's. The log resets with the date. */
    return saved && saved.date === todayStamp() && Array.isArray(saved.meals) ? saved.meals : [];
  } catch (_) { return []; }
}

function saveMeal(entry) {
  const meals = loadDay().concat([entry]);
  try {
    localStorage.setItem(DAY_KEY, JSON.stringify({ date: todayStamp(), meals }));
  } catch (_) { /* private window, or storage full - show it anyway */ }
  return meals;
}

function clearDay() {
  try { localStorage.removeItem(DAY_KEY); } catch (_) {}
  return [];
}

/* ---------- plumbing ---------- */

function handleText(text, unsure) {
  if (!text || !text.trim()) return;
  showTranscript(text, false);
  const { items, unknown } = parseMeal(text);

  /* With ?debug=1, show exactly what recognition returned and what matched.
   * A phone has no console, and the only way to widen the vocabulary is to
   * see the spellings real speech actually produces. */
  if (window.debugDump) window.debugDump({ text, items, unknown, confidence: lastConfidence });

  if (!items.length) {
    showNoise('यह समझ नहीं आया। जैसे कहिए: दो रोटी, दाल और एक कटोरी दही।', text);
    return;
  }
  const result = assess(items);
  render(items, unknown, result, unsure);

  const meals = saveMeal({
    at: new Date().toTimeString().slice(0, 5),
    level: result.level,
    dishes: items.map(i => i.dish.hi),
  });
  if (window.renderDay) window.renderDay(meals);

  speak(sentence(result));
}
