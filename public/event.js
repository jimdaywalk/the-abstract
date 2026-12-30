/* ==================================================================
   THE ABSTRACT. NEXT EVENT
   ------------------------------------------------------------------
   This is the only file you need to edit for a new gathering.
   Change the text between the quotes, save, commit, push.

   Rules:
   - Every line has English (en) and Japanese (jp).
   - Artist / DJ / VJ names: write them once, as the artist writes
     them. Leave jp empty (''): no katakana copy.
   - Japanese line breaks: separate natural phrases with " / ".
     The site only breaks the line at those points.
       e.g. jp: '同じ街、 / ちがう世界。'
   ================================================================== */

window.THE_ABSTRACT_EVENT = {

  /* ---------- Edition ----------
     Optional name for this gathering, e.g. { en: 'ROOM 01', jp: '' }.
     Leave en empty ('') to show the usual "Next Gathering" label. */
  edition:  { en: 'LP2', jp: '' },

  /* ---------- After the gathering ----------
     past: true once it has happened. The details stay up as a record:
     the label reads "LP1 · Last Gathering", the headline PREVIOUSLY /
     前回の開催, FIND US and RESERVE are hidden and a Next row shows
     the line below. For a new gathering set past: false and fill in
     the new details. Never guess a date: TBA until it is confirmed. */
  past: false,
  next: { en: 'TBA', jp: '近日発表' },

  /* ---------- Date, time, location ----------
     Never put a guessed or placeholder value here: use TBA / TBD. */
  date:     { en: 'FRI 29 JAN 2027', jp: '2027年1月29日（金）' },   // e.g. { en: 'SAT 13 MAR 2027', jp: '2027年3月13日（土）' }
  time:     { en: '21:00 TILL 24:00', jp: '21時から24時まで' },   // e.g. { en: '18:00 TILL LATE', jp: '18時から' }
  location: { en: 'TENCUPS', jp: '' },     // area, e.g. { en: 'Shibuya, Tokyo', jp: '東京・渋谷' }

  /* Venue name, shown as its own row once confirmed.
     e.g. { en: 'Bar Name', jp: '' }   (venue names are not translated) */
  venue:    { en: '', jp: '' },

  /* Admission or reservation details, shown only when filled in.
     e.g. { en: '¥3,000 WITH ONE DRINK', jp: '¥3,000（1ドリンク付き）' }
     reservationUrl adds a RESERVE button. */
  admission: { en: 'FREE · EVERYONE WELCOME', jp: '入場無料・どなたでも歓迎' },   // owner, 30 Dec: no fee (JP draft)
  reservationUrl: '',

  /* Google Maps search for the "FIND US" button.
     Venue name and/or address, e.g. 'WWW X, Shibuya, Tokyo'.
     Leave empty ('') and the FIND US button is hidden. */
  mapsQuery: '',

  /* Exact Google Maps link for the FIND US button (e.g. a maps.app.goo.gl
     share link). When filled in it is used instead of mapsQuery. */
  mapsUrl: 'https://maps.app.goo.gl/GWmweSSdPz4KJYdYA',   // Tencups (LP1 was S TOKYO: https://maps.app.goo.gl/3bBzKuRD9oJk9XE9A)

  /* ---------- Playlist ----------
     Shown as a button under the lineup. Leave url empty ('') to hide it. */
  playlist: {
    url: 'https://open.spotify.com/playlist/5nwtIklU1pcWx2YqKPgmbk',   // THE ABSTRACT. LP2 (LP1: 0N1jDMmSfBAyNVA0BsjmRz)
    en:  'LP2 PLAYLIST',
    jp:  'プレイリスト'
  },

  /* ---------- Flyer ----------
     Put the image in public/assets/flyers/.
     Portrait 4:5, about 900 × 1125 px, JPEG ~80% quality, under 250 KB.
     Use a new file name for each event (e.g. 2027-03.jpg) so phones
     never show an old cached flyer. */
  flyer: {
    src: '/assets/flyers/lp2-taxi-yellow.jpg',
    alt: 'THE ABSTRACT. LP2 poster: a black spinning top with a red band on thick taxi yellow paint, circled by cobalt blue strokes. OFFBEAT. ON PURPOSE. Friday 29 January 2027, 21:00 to 24:00, TenCups, Shibuya, Tokyo'
  },

  /* ---------- DJs / selectors (shown in this order) ---------- */
  lineup: [
    /* LP2 lineup so far, in the owner's order (LP1: Redog, DayWalk, Zéro, TakaoSun, Kay). */
    { name: 'Zuma.',    jp: '' },
    { name: 'DayWalk',  jp: '' },
    { name: 'Redog',    jp: '' },
    { name: 'More TBA', jp: '近日発表' }
  ],

  /* One small line under the DJ list. Leave en empty ('') to hide it. */
  lineupNote: { en: 'Genre not included.', jp: 'ジャンルは、付いてきません。' },

  /* ---------- VJ ----------
     Once announced: { name: 'Their Name', note: '', jp: '' }
     null hides the VJ row. */
  vj: null,   // hidden for now (owner, 10 Dec). Restore: { name: 'TBD', note: 'TO BE ANNOUNCED', jp: '近日発表' }

  /* ---------- Food ----------
     Once announced: { name: 'Vendor Name', note: 'TACOS & MEZCAL', jp: 'タコスとメスカル' }
     null hides the FOOD row. */
  food: null, // hidden for now (owner, 10 Dec). Restore: { name: 'TBD', note: 'TO BE ANNOUNCED', jp: '近日発表' }

  /* ---------- Blue scrolling banner ---------- */
  bannerPhrases: [
    { en: 'Everybody is somebody. Nobody has to be anybody.', jp: '誰もが何者かで、誰も何者かにならなくていい。' },
    { en: 'It’s deep, but not that deep.',                    jp: '深いようで、そこまで深くない。' }
  ]
};
