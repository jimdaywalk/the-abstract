# Copy library & voice

The **live website is the source of truth** for approved copy (brief §11).
This page is the reference library; `brand/copy.js` is the same list in a
form the templates can read. Keep both in sync.

---

## Voice in one breath

An independent artist collective talking to its friends. Short, human,
playful, poetic, slightly irreverent, occasionally absurd. Smart without
showing off. Serious about the gathering, not about ourselves.

**Moves that work:** small contradictions ("deep, but not that deep"),
pairs ("Old friends. New friends."), plain observations, a wink.

**Never:** corporate or luxury language, nightlife slogans, inspirational
filler, slang put on for effect, underground posturing, explaining the
references, describing the audience by demographics, describing the venue's
interior, New York, records, art on walls, exclusivity.

## Mechanics

- **THE ABSTRACT.** is always in capitals and always carries its full stop,
  mid-sentence included (D-081). The full stop is vermilion in the wordmark.
- **No em dashes.** Use a full stop, a comma or a line break.
- **No Oxford commas.** "Music, ideas and a reminder…"
- Curly apostrophes in published copy (’).
- Event details are facts: TBA / TBD until confirmed (`近日公開`, `調整中`,
  `近日発表`). Never a guess.
- Don't say "quarterly" (or any schedule) in public.
- **The first gathering is called LP1** in all marketing from 10 December 2026
  (D-102): "THE ABSTRACT. LP1", or just "LP1" once the brand is named. Not
  "first gathering" or "01" in new public copy. No Japanese version of the name.

## Japanese

- Japanese sits beneath meaningful English copy: secondary, but readable.
- Write it for Japanese readers. Keep the rhythm, humour and intention
  rather than the literal words.
- Don't duplicate brand or artist names in Japanese. Names stay as the artist
  writes them. Translate roles (Special Guest / 特別ゲスト), not names.
- Break lines between phrases only. In `event.js` and `copy.js`, mark break
  points with ` / `. On the site use `<span class="jp-chunk">`.
- Not every English line needs Japanese: labels like DJ need none.
- Anything Claude drafts is marked `draft` and needs a native speaker
  (D-027).

---

## Lines

| Key | English | Japanese | Status | Where |
|---|---|---|---|---|
| experiment | THE ABSTRACT. is an experiment in getting people together. | 人が集まること、そのものの実験。 | live | About lead (site JP currently repeats the brand, D-019) |
| imagination | A little more imagination. A little less convention. | 想像力はもう少し、常識はもう少し控えめに。 | live | About; share image |
| everybody | Everybody is somebody. Nobody has to be anybody. | 誰もが何者かで、誰も何者かにならなくていい。 | live | **Banner only** |
| deep | It’s deep, but not that deep. | 深いようで、そこまで深くない。 | live | Banner |
| familiar | Familiar faces. Unfamiliar sounds. | 見慣れた顔、聴き慣れない音。 | live | Hero |
| friends | Old friends. New friends. | 昔からの仲間も、はじめましても。 | live | Hero |
| somewhere | Somewhere you’ve never been before. | まだ誰も知らない、どこかの夜へ。 | live | Hero |
| room | A LITTLE MORE ROOM. | もう少し、余白を。 | owner line, **not yet published** | Study 08 editorial post (D-048). Caps, like a kicker; the full stop takes the wordmark's vermilion on the image |
| comeAsYouAre | COME AS YOU ARE. | そのままの自分で。 | owner line, **not yet published** | Study 02 editorial post and the first-gathering invitation (D-060) |
| nonsense | MAKES PERFECT NONSENSE. | 意味があるようで、ない。 | owner line, **not yet published** | Study 04 brand philosophy editorial (D-066) |
| table | GOOD THINGS HAPPEN AROUND A TABLE. | テーブルを囲めば、何かが始まる。 | owner line, **not yet published** | Supplementary S01 editorial post; food and hospitality content (D-056). Caps, like a kicker |
| sameRoom | Different people. Same room. | ちがう人たち、同じ部屋。 | library (JP native-checked, D-085) | Library |
| sameCity | Same city. Different world. | 同じ街、ちがう世界。 | live | Hero lead. **Not in the banner** (X-001) |
| taste | Good taste. No taste tests. | センスはある。でも、試される場所じゃない。 | live | About. **Not in the banner** (X-002) |
| genre | Genre not included. | ジャンルは、付いてきません。 (draft) | owner line, **not yet published** (D-111) | LP1 captions, Stories and posters. Use instead of describing the music. Dry, like small print on a box |

### Site labels (live)

| English | Japanese |
|---|---|
| TOKYO AFTER DARK. (pending D-024) | 夜の東京、その先へ。 |
| NEXT GATHERING | 次回の開催 |
| THE NEXT HAPPENING. | 次回の開催 |
| SOUND & SELECTORS. | 音楽とセレクター |
| ABOUT | この場所について |
| FIND US | アクセス |
| RESERVE | 予約 |
| CONTACT | お問い合わせ |
| MADE IN TOKYO. HEADING SOMEWHERE. | 東京発、どこか行き。 (draft) |
| Date / Time / Location / Venue / Admission | 日程 / 時間 / 場所 / 会場 / 料金 |
| TBA | 近日公開 |
| TBD (place) | 調整中 |
| TBD + TO BE ANNOUNCED (people) | 近日発表 |
| VJ / FOOD | 映像 / フード |
| Special Guest | 特別ゲスト |

---

## Study captions (expressive artwork)

Format: `Study NN. Title.` then one line from the library, then the
Japanese beneath. No hashtag walls, no explanation of the references, no
New York. Captions live in each `studies/NN-*/study.json` and are edited
in the Studies dashboard. The Japanese titles and captions are native-checked (D-085).

| Study | Title | Japanese | Caption line |
|---|---|---|---|
| 01 | Human Connection | 人と人 | A LITTLE MORE IMAGINATION. A LITTLE LESS CONVENTION. / 想像力はもう少し。/ 常識はもう少し控えめに。 (approved wording D-082; native-checked, D-085) |
| 02 | An Invitation to Come Together | どうぞ、ご一緒に。 | COME AS YOU ARE. / そのままの自分で。 (owner's lines, unpublished; overlaps the 07 proposal, D-061) |
| 03 | Musical Rhythm and Improvisation | リズムと即興 | OFFBEAT. ON PURPOSE. / わざと、拍をずらして。 (owner's line, approved 2026-12-06, D-079; JP native-checked, D-085) |
| 04 | Playfulness and Absurdity | 遊びとナンセンス | MAKES PERFECT NONSENSE. / 意味があるようで、ない。 (owner's lines, unpublished) |
| 05 | Individuality Within a Collective | みんなの中の、ひとり | **Pending** (D-079). Different people. Same room. is a library draft, not approved |
| 06 | Familiarity and Discovery | なじみと発見 | FAMILIAR FACES. UNFAMILIAR SOUNDS. / 見慣れた顔。/ 聴き慣れない音。 (approved wording D-082; native-checked, D-085; the website hero keeps its comma) |
| 07 | Movement Between Spaces | 空間から空間へ | GOING SOMEWHERE. SORT OF. / どこかへ。たぶん。 (owner's line, approved 2026-12-06, D-079; JP native-checked, D-085) |
| 08 | Japanese Negative Space | 間 | A LITTLE MORE ROOM. / もう少し、余白を。 (owner's lines, unpublished) |
| 09 | The Joy of Not Taking Everything Seriously | 真剣になりすぎない、楽しさ | IT’S DEEP, BUT NOT THAT DEEP. / 深いけど、そこまで深くない。 (owner's preferred direction 2026-12-06; final confirmation and Japanese review pending, D-051; the live banner still reads 深いようで) |

| S01 | A Seat at the Table (supplementary) | テーブルを囲んで | GOOD THINGS HAPPEN AROUND A TABLE. / テーブルを囲めば、何かが始まる。 (owner's lines, unpublished) |

"Everybody is somebody. Nobody has to be anybody." stays banner only.

---

## Proposed lines (not approved)

Ideas only: they are not used anywhere until the owner approves them.

| English | Japanese (draft) | Thinking |
|---|---|---|
| TOKYO, SOMETIMES. | 東京、ときどき。 | Replacement kicker (O-07). Honest about no schedule |
| A ROOM IN TOKYO. | 東京の、ある部屋で。 | Replacement kicker |
| Come as you are. Leave as someone else. | そのままで来て、少しちがう自分で帰る。 | Slightly absurd; about the experience, not the people. No longer 07's caption: 07 has its own line (D-079) |
| No dress code. Some code. | ドレスコードなし。気分のコードはあり。 | Wordplay; possibly too cute. Test it |
| Bring a friend. Leave with two. | 友だちと来て、もう一人と帰る。 | The social experiment in six words |
| Now online. Still better in person. | オンラインにも、います。でも、会えたらもっといい。 | Website Reel end card (D-102). A small contradiction: the site exists, the room is the point |
