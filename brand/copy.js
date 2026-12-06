/* ==================================================================
   THE ABSTRACT. COPY LIBRARY (machine-readable)
   Human-readable version with voice rules: docs/copy-library.md
   Keep both in sync.

   status:
     live      on the website now (website is source of truth)
     library   approved line, not currently on the website
     draft     new or draft Japanese; needs native-speaker review
   jp: use " / " between natural phrases (line-break points)
   No em dashes. No Oxford commas.
   ================================================================== */

window.THE_ABSTRACT_COPY = {
  experiment: {
    en: 'THE ABSTRACT. is an experiment in getting people together.',
    jp: '人が集まること、 / そのものの実験。',
    status: 'live',
    note: 'Website JP currently repeats the brand name (THE ABSTRACT. は、). See docs/decisions.md D-019.'
  },
  imagination: {
    en: 'A little more imagination. A little less convention.',
    jp: '想像力はもう少し、 / 常識はもう少し控えめに。',
    status: 'live'
  },
  everybody: {
    en: 'Everybody is somebody. Nobody has to be anybody.',
    jp: '誰もが何者かで、 / 誰も何者かにならなくていい。',
    status: 'live',
    note: 'Lives in the blue banner. Do not repeat it in the red sections.'
  },
  deep: {
    en: 'It’s deep, but not that deep.',
    jp: '深いようで、 / そこまで深くない。',
    status: 'live'
  },
  familiar: {
    en: 'Familiar faces. Unfamiliar sounds.',
    jp: '見慣れた顔、 / 聴き慣れない音。',
    status: 'live'
  },
  friends: {
    en: 'Old friends. New friends.',
    jp: '昔からの仲間も、 / はじめましても。',
    status: 'live'
  },
  somewhere: {
    en: 'Somewhere you’ve never been before.',
    jp: 'まだ誰も知らない、 / どこかの夜へ。',
    status: 'live'
  },
  sameRoom: {
    en: 'Different people. Same room.',
    jp: 'ちがう人たち、 / 同じ部屋。',
    status: 'library',
    note: 'JP drafted by Claude; native check done (D-085).'
  },
  sameCity: {
    en: 'Same city. Different world.',
    jp: '同じ街、 / ちがう世界。',
    status: 'live',
    note: 'Hero only. Removed from the banner: do not reintroduce it there.'
  },
  taste: {
    en: 'Good taste. No taste tests.',
    jp: 'センスはある。 / でも、試される場所じゃない。',
    status: 'live',
    note: 'About section only. Removed from the banner: do not reintroduce it there.'
  }
};
