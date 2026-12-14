// Kapufa ikonkészlet (Ádám: egyetlen, visszafogott készlet, ne emojik): 24-es rács, 1,75-ös vonal, kerek végek,
// kitöltés nélkül, mindig az aktuális szövegszínnel. A zászlók maradnak emojik.
/* eslint-disable */
const P = {
  chat: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.6A7.5 7.5 0 1 1 20 11.5z"/>',
  hint: '<path d="M9.5 17.5h5M10.5 20.5h3"/><path d="M12 3.5a5.5 5.5 0 0 0-3.3 9.9c.5.4.8 1 .8 1.6v.5h5V15c0-.6.3-1.2.8-1.6A5.5 5.5 0 0 0 12 3.5z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bell: '<path d="M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 1.5H5L6.5 16z"/><path d="M10 20.5h4"/>',
  group: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M17 14c2.4 0 4 1.6 4 4"/>',
  flame: '<path d="M12 3.5c.8 2.8 5 4.8 5 9.5a5 5 0 0 1-10 0c0-2.3 1.2-3.8 2.3-4.8.3 1.4 1 2.3 2.2 2.8-.3-2.6-.5-5.1.5-7.5z"/>',
  card: '<rect x="5.5" y="3.5" width="13" height="17" rx="1.5"/><path d="M12 8.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z"/>',
  shuffle: '<path d="M3.5 7h2.8c4 0 5.4 10 9.4 10h4.8"/><path d="M18 14.5l2.5 2.5-2.5 2.5"/><path d="M3.5 17h2.8c1.5 0 2.6-1.4 3.6-3.2M14 10.2C15 8.3 16.2 7 17.7 7h2.8"/><path d="M18 4.5L20.5 7 18 9.5"/>',
  ball: '<circle cx="12" cy="12" r="8.5"/><path d="M12 8l3.3 2.4-1.3 3.9h-4l-1.3-3.9z"/><path d="M12 3.5V8M15.3 10.4l4.6-1.4M14 14.3l2.7 3.8M10 14.3l-2.7 3.8M8.7 10.4L4.1 9"/>',
  user: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c0-4.1 3.4-6.5 7.5-6.5s7.5 2.4 7.5 6.5"/>',
  back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  more: '<circle cx="5.5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18.5" cy="12" r="1.2"/>',
  send: '<path d="M4 12l16-7.5-5.5 15-2.8-6.2L4 12z"/><path d="M11.7 13.3L20 4.5"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.4"/><path d="M12 16.8v.2"/>',
  home: '<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5v10h11v-10"/><path d="M10 19.5v-5h4v5"/>',
  chev: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  down: '<path d="M6 9.5l6 6 6-6"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  medal: '<circle cx="12" cy="14.5" r="5"/><path d="M9 10.2L6.5 3.5h3.8L12 7.5l1.7-4h3.8L15 10.2"/>',
  bolt: '<path d="M13 3.5L5.5 13.5H12l-1 7 7.5-10H12l1-7z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  share: '<path d="M12 4v11"/><path d="M8 7.5L12 3.5l4 4"/><path d="M8.5 10.5H6.5a1 1 0 0 0-1 1v7.5a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-7.5a1 1 0 0 0-1-1h-2"/>',
};
export const ic = (n, size = 20) => `<svg class="ic" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${P[n] || ''}</svg>`;
