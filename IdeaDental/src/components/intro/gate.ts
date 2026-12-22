// Not a client module: SiteDocument.tsx (server) writes this script into the page.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const MODEL = `${base}/models/molar.bin`;

/** The windows the scene is made for. play.ts takes it away if the window is made smaller. */
export const ROOM = "(min-width:900px) and (min-height:560px) and (hover:hover) and (pointer:fine)";

/**
 * Runs first thing on every page (SiteDocument.tsx). window.__opens() decides whether the homepage
 * has the 3D scene at its top, marks <html> for the stylesheet, and gets the 3D model on its way.
 * It runs here, before anything is painted, and again when the visitor comes to the homepage from
 * another page (Opening.tsx).
 *
 * data-seen: not the first page of the visit, or a reload, so without the entrance: the headline is
 * there at once, with the tooth beside it.
 */
export const OPENING = `(function(){try{var w=window,d=document.documentElement,b=${JSON.stringify(base)},k="idea-dental-visit",s=sessionStorage,
n=performance.getEntriesByType("navigation")[0],first=!s.getItem(k)&&!(n&&n.type!=="navigate");s.setItem(k,"1");
w.__opens=function(){var p=location.pathname.replace(/\\/$/,""),m=function(q){return matchMedia(q).matches},c=navigator.connection,
again=/[?&]opening\\b/.test(location.search);
if(p!==b&&p!==b+"/es"||location.hash||!m("${ROOM}")||m("(prefers-reduced-motion:reduce)")||c&&c.saveData||/bot|crawl|spider/i.test(navigator.userAgent))return;
if(!first&&!again)d.dataset.seen="";first=false;d.dataset.opening="wait";
if(!w.__molar){w.__molar=fetch(${JSON.stringify(MODEL)}).then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()});w.__molar.catch(function(){})}};
w.__opens();first=false}catch(e){}})()`;
