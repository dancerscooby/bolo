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

/* Longest phrases first, so "aloo paratha" beats "aloo" and
 * "बाजरे की रोटी" beats "रोटी". */
function matchTable(table) {
  const rows = [];
  for (const entry of table) {
    for (const phrase of entry.say) rows.push({ phrase: phrase.normalize('NFC').toLowerCase(), entry });
  }
  return rows.sort((a, b) => b.phrase.length - a.phrase.length);
}
const DISH_ROWS      = matchTable(DISHES);
const QUANTITY_ROWS  = matchTable(QUANTITIES);
const CONTAINER_ROWS = matchTable(CONTAINERS);

function findIn(rows, haystack) {
  const padded = ' ' + String(haystack).trim() + ' ';
  for (const row of rows) {
    if (padded.includes(' ' + row.phrase + ' ')) return row;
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
  const hay = normalise(text);

  /* 1. Let each dish claim its own span of the sentence, longest phrase
   *    first, so "बाजरे की रोटी" wins and plain "रोटी" cannot then re-claim
   *    the same characters. */
  const taken = new Array(hay.length).fill(false);
  const found = [];

  for (const row of DISH_ROWS) {
    const needle = ' ' + row.phrase + ' ';
    let from = 0;
    for (;;) {
      const at = hay.indexOf(needle, from);
      if (at === -1) break;
      const start = at + 1, end = start + row.phrase.length;
      let free = true;
      for (let i = start; i < end; i++) if (taken[i]) { free = false; break; }
      if (free) {
        for (let i = start; i < end; i++) taken[i] = true;
        found.push({ start, end, dish: row.entry });
      }
      from = at + 1;
    }
  }
  found.sort((a, b) => a.start - b.start);

  /* 2. A dish takes its quantity from the words spoken since the previous
   *    dish ended - "दो रोटी" and "एक कटोरी दही" read correctly without
   *    depending on the recogniser having produced a comma. */
  const items = [];
  let cursor = 0;

  for (const hit of found) {
    const before  = hay.slice(cursor, hit.start);
    const qtyRow  = findIn(QUANTITY_ROWS, before);
    const contRow = findIn(CONTAINER_ROWS, before);
    const qty     = qtyRow ? qtyRow.entry.n : 1;

    const existing = items.find(i => i.dish.id === hit.dish.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({
        dish: hit.dish,
        qty,
        /* No quantity spoken: assume one standard serving and show that
         * assumption, rather than quietly inventing it. */
        assumed: !qtyRow,
        unit: contRow ? contRow.entry.unit : hit.dish.unit,
      });
    }
    cursor = hit.end;
  }

  /* 3. Whatever is left once dishes, quantities, containers and filler are
   *    removed is genuinely unrecognised. It is kept and shown, not thrown
   *    away with the rest of the meal. */
  let rest = '', at = 0;
  for (const hit of found) { rest += hay.slice(at, hit.start) + ' '; at = hit.end; }
  rest += hay.slice(at);

  const unknown = [];
  for (const word of rest.split(/\s+/)) {
    const w = word.trim();
    if (w.length < 2 || FILLER.has(w)) continue;
    if (findIn(QUANTITY_ROWS, w) || findIn(CONTAINER_ROWS, w)) continue;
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
    /* Low confidence on the whole utterance: do not guess at it. Ask again.
     * Silently saving a bad transcript is worse than asking twice. */
    if (bestConfidence > 0 && bestConfidence < 0.45) {
      showNoise('थोड़ा शोर है, फिर से बोलिए।', text);
      return;
    }
    handleText(text);
  };

  try { recogniser.start(); } catch (_) { /* already running */ }
}

/* ---------- plumbing ---------- */

function handleText(text) {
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
  render(items, unknown, result);
  speak(sentence(result));
}
