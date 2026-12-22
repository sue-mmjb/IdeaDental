// Not a client module: SiteDocument.tsx (server) writes this script into the page.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const MODEL = `${base}/models/molar.bin`;

/** The screens the scene is for: computers, with a mouse. */
export const SCREEN = "(min-width:900px) and (min-height:560px) and (hover:hover) and (pointer:fine)";

/**
 * Runs first thing on every page (SiteDocument.tsx): decides whether this visit opens with the
 * scene, marks the visit as started, and gets the 3D model on its way.
 */
export const OPENING = `(function(){try{var d=document.documentElement,p=location.pathname.replace(/\\/$/,""),b=${JSON.stringify(base)},
again=/[?&]opening\\b/.test(location.search),k="idea-dental-visit",seen=sessionStorage.getItem(k),m=function(q){return matchMedia(q).matches},
n=performance.getEntriesByType("navigation")[0],c=navigator.connection;sessionStorage.setItem(k,"1");
if(p!==b&&p!==b+"/es"||location.hash||!m(${JSON.stringify(SCREEN)})||m("(prefers-reduced-motion:reduce)"))return;
if(!again&&(seen||n&&n.type!=="navigate"||c&&c.saveData||/bot|crawl|spider/i.test(navigator.userAgent)))return;
d.dataset.opening="wait";window.__molar=fetch(${JSON.stringify(MODEL)}).then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()});window.__molar.catch(function(){})}catch(e){}})()`;
