// Card photos, all free under the Unsplash License (free to use, no permission or credit required;
// we credit the photographers on the legal page anyway).
// scripts/photos.mjs downloads them in the sizes below at build time into public/photos/.
// To swap a photo: open it on unsplash.com, copy the "photo-…" part of the image address into `id`,
// and update `by` and `page`. `crop` picks the area kept when resizing ('entropy' = busiest part,
// null = centre). `focus` (optional) is the point kept in view when a tile is narrow.

export const photoSizes = {
  dept: [{ w: 480, h: 320 }, { w: 960, h: 640 }], // Team page, department cards (3:2)
  explore: [{ w: 700, h: 700 }, { w: 1300, h: 1300 }], // Home page, expanding tiles (square: works narrow and wide)
  hero: [{ w: 960, h: 640 }, { w: 1600, h: 1067 }, { w: 2400, h: 1600 }], // Home hero, full screen (3:2)
};

export const photos = {
  // Downloaded in black and white (sat -100): the site tints it navy.
  hero: {
    brandwall: { id: 'photo-1613759612065-d5971d32ca49', by: 'Brands&People', page: 'https://unsplash.com/photos/8ryz8T0bWx4', crop: null, params: { sat: -100 } },
  },
  dept: {
    partnerships: { id: 'photo-1638262052640-82e94d64664a', by: 'Rock Staar', page: 'https://unsplash.com/photos/NzIV4vOBA7s', crop: 'entropy' },
    communication: { id: 'photo-1690883793939-f8cca2f28ee0', by: 'Julian', page: 'https://unsplash.com/photos/0I21xHfgw0E', crop: 'entropy' },
    projects: { id: 'photo-1586936893354-362ad6ae47ba', by: 'UX Indonesia', page: 'https://unsplash.com/photos/w00FkE6e8zE', crop: 'entropy' },
    events: { id: 'photo-1527529482837-4698179dc6ce', by: 'Al Elmes', page: 'https://unsplash.com/photos/ULHxWq8reao', crop: 'entropy' },
    training: { id: 'photo-1503428593586-e225b39bddfe', by: 'The Climate Reality Project', page: 'https://unsplash.com/photos/Hb6uWq0i4MI', crop: 'entropy' },
  },
  explore: {
    team: { id: 'photo-1630068846062-3ffe78aa5049', by: 'Rineshkumar Ghirao', page: 'https://unsplash.com/photos/UdDjFekHQuk', crop: null },
    sessions: { id: 'photo-1505373877841-8d25f7d46678', by: 'Teemu Paananen', page: 'https://unsplash.com/photos/bzdhc5b3Bxs', crop: 'entropy' },
    membership: { id: 'photo-1562757062-4e81ece6b86f', by: 'Hristo Sahatchiev', page: 'https://unsplash.com/photos/x7p8Izu3rPM', crop: 'entropy' },
    work: { id: 'photo-1588856122867-363b0aa7f598', by: 'Per Lööv', page: 'https://unsplash.com/photos/oXqn2CXC_9Q', crop: 'entropy', focus: '36% 50%' },
  },
};

// File name of one size of one photo, e.g. /photos/dept-events-960.avif
export const photoFile = (group, key, w, ext) => `/photos/${group}-${key}-${w}.${ext}`;
