// The picture shown while the files arrive. PoWBoT is as far along his road as the files are; the name over his head is
// painted that far too. The last stretch is the market being built. It runs before every other script, needs none of them, and takes itself away when the title is up.
// It also fetches the game's scripts: all at once, and it runs them one after another in the order of index.html. One that gets lost on the way is fetched
// again by itself while the ones after it wait, so nothing ever runs with a hole before it, and the page never has to start over.
(() => {
  const box = document.getElementById("loading"), list = [...document.querySelectorAll('script[type="later"]')].map(s => s.src);
  const HEAVY = "js/world-models.js", WAITS = [300, 800, 2000, 4000, 8000], here = new Set();   // how long it waits before each new try, in ms
  let far = 0, over = false;
  const go = to => { if (to > far) { far = to; box.style.setProperty("--far", far.toFixed(3)); } };
  // The models are three quarters of all there is to fetch, in one file: until they are here he slows down, but never stops.
  const tick = () => {
    if (over) return;
    const heavy = [...here].some(u => u.endsWith(HEAVY)), light = (here.size - heavy) / Math.max(1, list.length - 1);
    const least = .05 + .3 * light + (heavy ? .5 : 0), most = least + (heavy ? .1 : .42);
    go(Math.max(least, far + (most - far) * .022));
  };
  const clock = setInterval(tick, 400); tick();

  const words = box.querySelector(".load-words"), more = box.querySelector(".load-more"), said = words?.textContent;
  // Somebody without a connection: he is told so, and the button goes on from here with everything that did arrive.
  const asks = () => new Promise(yes => {
    const button = document.createElement("button"), on = () => { removeEventListener("online", on); box.classList.remove("stuck"); words.textContent = said; button.replaceWith(more); yes(); };
    button.className = "btn"; button.textContent = "Try again"; button.onclick = on; addEventListener("online", on);
    box.classList.add("stuck"); words.textContent = "Part of the market didn’t arrive."; more.replaceWith(button);
  });
  const once = make => new Promise(yes => { const e = make(); e.onload = () => yes(true); e.onerror = () => { e.remove(); yes(false); }; document.head.append(e); });
  // Fetched ahead and kept by the page, not run yet.
  const fetched = src => once(() => Object.assign(document.createElement("link"), { rel: "preload", as: "script", href: src }));
  const run = src => once(() => Object.assign(document.createElement("script"), { src, async: false }));
  // Each new try goes by an address of its own, or the browser hands back its failed copy. `ahead` gives the address that worked, if any did.
  const pause = k => new Promise(r => setTimeout(r, WAITS[k])); let tries = 0; const anew = src => `${src}?again=${++tries}`;
  const ahead = async src => { for (let k = 0, at = src; ; k++, at = anew(src)) { if (await fetched(at)) { here.add(src); tick(); return at; } if (k === WAITS.length) return null; await pause(k); } };

  const up = () => { // every script has run by now, so the title (or a message about what went wrong) stands behind this picture
    over = true; clearInterval(clock); box.classList.add("last"); go(1); // quickly now: the last of the paint, then the title takes the name over
    setTimeout(() => { box.classList.add("done"); setTimeout(() => box.remove(), 470); }, 560);
  };
  (async () => {
    const coming = list.map(ahead);
    for (let i = 0; i < list.length; i++) {
      let at = await coming[i]; if (!at) { await asks(); at = anew(list[i]); }
      for (let k = 0; !await run(at); k++, at = anew(list[i])) if (k < WAITS.length) await pause(k); else { await asks(); k = -1; }
    }
    if (!list.length && document.readyState !== "complete") await new Promise(r => addEventListener("DOMContentLoaded", r)); // packed in one file (tools/pack.mjs), or an older index.html
    up();
  })();
})();
