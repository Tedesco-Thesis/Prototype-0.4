/* =====================================================================
   fresh.js: every visit starts as a new person (0.11d)
   Runs before anything else reads storage. Each time the page loads (a normal
   refresh, a hard refresh, a new tab), the previous visitor's session is
   wiped, so the next person gets the whole thing from the start: the boot-up,
   the welcome card, mote asking what they remember, an unnamed pet, empty
   shelves, nothing carried, nothing lost.

   What survives, on purpose, is only what a visitor chose to leave for the
   next person:
     thirdspace.shelf.v1   the one thing they left, unsigned ("left by someone before you")
     thirdspace.left.v1    the note from the human web that can be read once
     whimsy: the note hidden in 1996, and the visitor counter
   Add #keep to the address to keep everything (for troubleshooting).
   Tests run with #quick and are not touched.
   ===================================================================== */
(function () {
  'use strict';
  if (/quick|keep/.test(location.hash)) return;
  try {
    const ls = window.localStorage;
    const KEEP = ['thirdspace.shelf.v1', 'thirdspace.left.v1'];
    const keys = [];
    for (let i = 0; i < ls.length; i++) keys.push(ls.key(i));
    keys.forEach((k) => {
      if (!k || k.indexOf('thirdspace.') !== 0 || KEEP.indexOf(k) >= 0) return;
      if (k === 'thirdspace.whimsy.v1') {
        let w = {}; try { w = JSON.parse(ls.getItem(k)) || {}; } catch (e) { w = {}; }
        const keep = {}; if (w.left) keep.left = w.left; if (w.count) keep.count = w.count + 1;
        ls.setItem(k, JSON.stringify(keep)); return;
      }
      ls.removeItem(k);
    });
    // the human web's note moved out of the journey record so it can outlive the visitor who wrote it
    try { sessionStorage.clear(); } catch (e) { /* fine */ }
    window.TS_FRESH = true;
  } catch (e) { /* storage blocked: every visit is fresh anyway */ }
})();
