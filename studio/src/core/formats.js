/* Output formats. The artboard is always 1000 units wide; height follows the
   aspect ratio. `px` is the delivered pixel size. */
export const FORMATS = {
  post45: { label: 'Post 4:5', px: [1080, 1350], video: true },
  post34: { label: 'Post 3:4', px: [1080, 1440], video: true },
  square: { label: 'Square', px: [1080, 1080], video: true },
  story:  { label: 'Story', px: [1080, 1920], video: true,
            guides: [{ label: 'UI', y0: 0, y1: 0.13 }, { label: 'UI', y0: 0.82, y1: 1 }] },
  reel:   { label: 'Reel cover', px: [1080, 1920], video: true,
            crops: [{ label: 'Grid 3:4', aspect: 4 / 3 }, { label: 'Profile 1:1', aspect: 1 }] },
  a2:     { label: 'A2 poster', px: [4960, 7016], mm: [420, 594], video: false,
            /* rendered at 2480 x 3508 with scale 2 = 300 dpi */
            render: { px: [2480, 3508], scale: 2 } }
};

export const ART_W = 1000;
export const artHeight = (format) => {
  const [w, h] = FORMATS[format].px;
  return Math.round((ART_W * h) / w);
};
