# बोलो / Bolo

**Speak what you ate. Hear whether it was heavy.**

A voice-first meal log in Hindi, for people managing diabetes through diet.

Built for the Scaler × Wispr Flow hackathon — *India Runs on Voice* — under the
healthcare access theme.

**Live: <https://dancerscooby.github.io/bolo/>** — open it in Chrome and press
the microphone.

---

## Run it

```
git clone https://github.com/dancerscooby/bolo.git
cd bolo
docker compose up
```

Open <http://localhost:3000> in Chrome and press the microphone.

Or without Docker — it is only static files, so any web server will do:

```
python -m http.server 3000
```

**There is no build step, no backend, no `.env`, and no API key.** Nothing is
fetched or compiled when the image builds. The whole application is three
static files. This is the point, not a shortcut — see below.

> Open it on `localhost`, not the container's IP address. Speech recognition
> is only available in a secure context, which means HTTPS or localhost.

Chrome or Edge is required: speech recognition is a Chromium API. A typed
fallback is built into the page for any browser, and for demos where the
microphone is unavailable.

### Seeing what recognition actually heard

Add `?debug=1` to the URL. The page then shows the raw transcript verbatim,
the confidence score, and which dishes matched and which fragments did not.

This exists for widening the vocabulary: `hi-IN` recognition returns spellings
that cannot be predicted from a desk, and a phone has no console. Every
mismatch is a one-line addition to that dish's `say` array in `dishes.js` —
nothing structural has to change. The panel is absent without the parameter.

---

## The problem

For a lot of people in India living with diabetes, diet *is* the treatment —
what you eat each day is effectively the medicine. But there is no usable way
to keep track of it.

Every food logging app is built around packaged food and an English search box.
Indian home food does not fit in there. You cannot enter two rotis, aloo sabzi
and a katori of dahi, because the app does not know those foods and does not
understand those portions.

So the person who most needs the feedback loop gets it once every three months,
at a blood test.

## Who it is for

People in India managing type 2 diabetes through diet, where what you eat each
day is the treatment rather than a habit alongside it. More precisely, those
who:

- were told to "control your diet" and given nothing concrete to follow
- speak an Indian language all day, read it slowly, and type it rarely or
  never
- eat home-cooked food measured in katoris and rotis, not grams and packets
- own a smartphone but have no patience for an app that must be learned

India has tens of millions of diagnosed diabetics, and the subset who fit all
four of those lines — rather than the English-reading, app-comfortable
minority every existing tracker is built for — still runs to millions. The
same constraints apply either side of the diagnosis: to pre-diabetes, to
gestational diabetes, and to anyone told to watch what they eat who cannot
comfortably type.

**One of them, by way of example.** A shopkeeper in his fifties in Indore,
diagnosed last year, told by his doctor to control his diet and given nothing
more specific than that. He faces it three or four times a day, every day. He
speaks Hindi all day, reads it slowly, and does not type it at all.

He is an illustration, not the whole audience. Every design decision below was
made against constraints he shares with millions of people — low typing
literacy, home-cooked food, and a feedback loop that currently arrives once a
quarter.

## Why voice comes first

Typing is what kills food logging — most people quit inside the first week. For
this user it is not tedium, it is a wall: Devanagari input is slow and English
is not his language. Speaking a meal takes four seconds and requires no reading
at all.

Voice is not a convenience layer added on top here. It is the only input under
which daily logging survives past day three.

---

## How it works

```
speech  →  Web Speech API (hi-IN)  →  phrase matching  →  carb class  →  verdict  →  speechSynthesis
```

| File | What it holds |
|---|---|
| `dishes.js` | ~60 everyday dishes, the spellings recognition produces, portion words |
| `app.js` | matching, scoring, speech in and out |
| `index.html` | the single screen, and the typed fallback |

### Why no model call

The user is on a cheap Android phone on a patchy connection, standing in his
shop after lunch. A four-second round trip to a hosted model — which may also
time out — is the difference between a habit that survives and one that does
not. Phrase matching over a fixed vocabulary returns in microseconds, works
with no network at all, and cannot fail in a way that loses his entry.

It also means the repository runs for anyone who clones it, with no key.

### Why classes and not grams

There is no authoritative gram-level carbohydrate figure for a cooked,
home-made Indian dish. IFCT 2017 catalogues raw ingredients. A katori of aloo
sabzi is a different food in two kitchens — different oil, different potato,
different katori.

Printing a precise-looking number would mean inventing it, and **a diabetic
acting on an invented number is worse off than one acting on none.** So each
dish carries a coarse class — `high`, `medium`, `low` — and the interface
reports a verdict (भारी / ठीक / हल्का), never a gram count.

Two staples in one meal (rice with potato, roti with rice) is scored as heavy
on its own terms, independently of the total, because that is the most common
way a modest-looking plate turns heavy.

### When things go wrong

| Situation | What happens |
|---|---|
| Nothing heard | Asks again out loud. Nothing is saved. |
| Low confidence | Refuses to guess — asks the user to repeat. |
| One dish unrecognised | **Keeps the rest of the meal**, shows only the unknown fragment, asks about that alone. |
| Hindi and English mixed | Parses normally. Both spellings are in the vocabulary. |
| No portion spoken | Assumes one standard serving and labels it `(माना)` — shown, not hidden. |
| No microphone | Typed input, always present on the page. |

---

## What this is not

One core flow, built end to end. Not a product.

The day's meals are kept, because one meal judged alone manages nothing — the
pattern across a day is the point. They live in the phone's own storage and go
nowhere else: no account to create, no server, nothing to sign into before the
first meal can be logged. What somebody eats is health information, and it
stays on their device.

Beyond that, nothing. No login, no history past today, no weekly summary, no
doctor's report, no syncing between devices. Those are deliberately cut — the
brief asks for one core flow that works end to end, and the full version is
built at the finale.

It gives no medical advice, and says so on the screen. If a user mentions a
symptom, the correct response is to see a doctor, not to consult this.

## The honest limitation

A carbohydrate class is coarse by design, and coarse advice may be too blunt to
change what someone actually eats. The open question is not whether the parsing
works — it does — but whether a verdict alone is enough to shift a habit. That
is a question for a pilot with real users, not for a demo.
