/* ==================================================================
   THE ABSTRACT. — NEXT EVENT
   ------------------------------------------------------------------
   This is the only file you need to edit for a new gathering.
   Change the text between the quotes, save, commit, push.

   Rules:
   - Every line has English (en) and Japanese (jp).
   - Artist / DJ / VJ names: write them once, as the artist writes
     them. Leave jp empty ('') — no katakana copy.
   - Japanese line breaks: separate natural phrases with " / ".
     The site only breaks the line at those points.
       e.g. jp: '同じ街、 / ちがう世界。'
   ================================================================== */

window.THE_ABSTRACT_EVENT = {

  /* ---------- Date, time, location ---------- */
  date:     { en: 'TBA', jp: '近日公開' },   // e.g. { en: 'SAT 13 MAR 2027', jp: '2027年3月13日（土）' }
  time:     { en: 'TBA', jp: '近日公開' },   // e.g. { en: '18:00 — LATE', jp: '18時から' }
  location: { en: 'TBD', jp: '調整中' },     // e.g. { en: 'Shibuya, Tokyo', jp: '東京・渋谷' }

  /* Google Maps search for the "FIND US" button.
     Venue name and/or address, e.g. 'WWW X, Shibuya, Tokyo'.
     Leave empty ('') and the FIND US button is hidden. */
  mapsQuery: '',

  /* ---------- Flyer ----------
     Put the image in public/assets/flyers/.
     Portrait 3:4, about 900 × 1200 px, JPEG ~72% quality, under 250 KB.
     Use a new file name for each event (e.g. 2027-03.jpg) so phones
     never show an old cached flyer. */
  flyer: {
    src: '/assets/flyers/next-gathering.jpg',
    alt: 'Contemporary neo-expressionist Tokyo art poster in flat bold vermilion red, deep indigo, golden ochre, and warm ivory on charcoal black, expressive abstract geometric forms and gestural marks, no text'
  },

  /* ---------- DJs / selectors (shown in this order) ---------- */
  lineup: [
    { name: 'Special Guest', jp: '特別ゲスト' },
    { name: 'DayWalk',         jp: '' },
    { name: 'Redog',           jp: '' },
    { name: 'Yutaka Ushiro',   jp: '' },
    { name: 'Takumi Watanabe', jp: '' }
  ],

  /* ---------- VJ ----------
     Once announced: { name: 'Their Name', jp: '' } */
  vj: { name: 'TBD', jp: '調整中' },

  /* ---------- Food ----------
     Once announced: { name: 'Vendor Name', note: 'TACOS & MEZCAL', jp: 'タコスとメスカル' } */
  food: { name: 'TBD', note: 'TO BE ANNOUNCED', jp: '近日発表' },

  /* ---------- Blue scrolling banner ---------- */
  bannerPhrases: [
    { en: 'Everybody is somebody. Nobody has to be anybody.', jp: '誰もが何者かで、誰も何者かにならなくていい。' },
    { en: 'It’s deep, but not that deep.',                    jp: '深いようで、そこまで深くない。' }
  ]
};
