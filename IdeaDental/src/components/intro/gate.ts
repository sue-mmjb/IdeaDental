// Not a client module: SiteDocument.tsx (server) writes this script into the page.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const MODEL = `${base}/models/molar.bin`;

/** The screens the scene is for: computers, with a mouse. */
export const SCREEN = "(min-width:900px) and (min-height:560px) and (hover:hover) and (pointer:fine)";

/** Where the visitor was on the homepage when they left it (sessionStorage), for the Back button. */
export const PLACE = "idea-dental-place";

/**
 * Runs first thing on every page (SiteDocument.tsx): when the homepage opens, it opens with the scene
 * (Sue, 2026-12-23: every time, a refresh too), and the 3D model is on its way. Coming home from another
 * page of the site is Opening.tsx's part. Back to a place further down the page returns there instead.
 * After a refresh the browser returns to where the visitor had been, just after loading: under the
 * cover, the page goes back to its top, where the scene ends. The visitor's first move ends that.
 */
export const OPENING = `(function(){try{var d=document.documentElement,p=location.pathname.replace(/\\/$/,""),b=${JSON.stringify(base)},
again=/[?&]opening\\b/.test(location.search),m=function(q){return matchMedia(q).matches},
n=performance.getEntriesByType("navigation")[0],t=n?n.type:"navigate",c=navigator.connection;
if(p!==b&&p!==b+"/es"||location.hash||!m(${JSON.stringify(SCREEN)})||m("(prefers-reduced-motion:reduce)"))return;
if(!again&&(t==="back_forward"&&sessionStorage.getItem(${JSON.stringify(PLACE)})>innerHeight/2||c&&c.saveData||/bot|crawl|spider/i.test(navigator.userAgent)))return;
if(t!=="navigate"){var h=new AbortController(),o={signal:h.signal,capture:true,passive:true},f=function(){h.abort()};
addEventListener("scroll",function(){if(d.dataset.opening&&scrollY)scrollTo({top:0,behavior:"instant"})},o);
["wheel","keydown","pointerdown"].forEach(function(e){addEventListener(e,f,o)});addEventListener("load",function(){setTimeout(f,2000)})}
d.dataset.opening="wait";window.__molar=fetch(${JSON.stringify(MODEL)}).then(function(r){if(!r.ok)throw r.status;return r.arrayBuffer()});window.__molar.catch(function(){})}catch(e){}})()`;
