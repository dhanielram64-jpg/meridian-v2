// Site-wide copy, routes and navigation (V2.1). All copy is English.
export const SITE = {
  name: 'MERIDIAN',
  routes: {
    showcase: {
      path: '/',
      label: 'Showcase',
      theme: 'origin',
      title: 'MERIDIAN — Five Ways to Keep Time',
      desc: 'Five mechanical watches, one scroll. Move between Origin, Depth, Orbit, Split and Veil as each one dissolves into particles and becomes the next. No battery. No app. No notifications.',
    },
    studio: {
      path: '/studio',
      label: 'Studio',
      theme: 'studio',
      title: 'The Studio — MERIDIAN',
      desc: 'Turn any MERIDIAN through 360 degrees, change its case, dial and strap in real time, open the hotspots, then reserve it in the tray.',
    },
    maison: {
      path: '/maison',
      label: 'Maison',
      theme: 'origin',
      title: 'La Maison — MERIDIAN',
      desc: 'Five pieces, five calibres, one room in the mountains. How a fictional maison draws, cuts and assembles its watches — and why nothing here can be bought.',
    },
    atelier: {
      path: '/atelier',
      label: 'Atelier',
      theme: 'atelier',
      title: 'The Bench — MERIDIAN',
      desc: 'Six chapters on how a MERIDIAN is made: a sketch, a billet of steel, enamel fired three times, two hundred and fourteen parts, and one pair of hands. Then fifty years on the wrist. Scroll to assemble it.',
    },
    lost: {
      path: '/lost-time',
      label: 'Lost time',
      theme: 'lost',
      title: 'Lost time — MERIDIAN',
      desc: 'This page does not exist. Even stopped watches are right twice a day.',
    },
  },
  nav: ['showcase', 'studio', 'atelier', 'maison'],
  models: [
    { id: 'origin', label: '01 Origin' },
    { id: 'depth', label: '02 Depth' },
    { id: 'orbit', label: '03 Orbit' },
    { id: 'split', label: '04 Split' },
    { id: 'veil', label: '05 Veil' },
  ],
  footer: {
    tagline: 'Time, without the noise.',
    colophon:
      'MERIDIAN is a fictional house. Every calibre, watch, price and name on this site is invented for a design and engineering study. No external models, textures, images, audio, or trackers.',
    legal: '© 2026 MERIDIAN — a fictional object',
  },
};
