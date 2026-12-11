// Scout offline support, through the shared service worker engine
// (shared/mini-sw.X.Y.Z.js, from the mini-apps template; see its README,
// "Offline"). The home page and the site's files are saved on install; each
// guide page is kept once it has been opened, so guides you have read stay
// readable offline. A page never opened shows a short "You're offline" notice
// instead of the home page. The search index is kept after the first search.
// Pages are network-first; versioned files (/assets/name.<hash>.ext, /shared/,
// /icons/) are cache-first. The live shared stylesheet is network-first with
// the last copy offline; the app switcher's list is never cached.
self.MINI_SW = {
  name: 'scout',
  version: 'v1',
  pages: ['/'],
  fallback: () => null,
};
importScripts('/shared/mini-sw.1.0.0.js');
