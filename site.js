const hero = document.querySelector(".hero");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let rotation;

function updateRotation() {
  clearInterval(rotation);
  if (!document.hidden && !reducedMotion.matches) {
    rotation = setInterval(() => hero.classList.toggle("vegas"), 8000);
  }
}

function startRotation() {
  updateRotation();
  document.addEventListener("visibilitychange", updateRotation);
  reducedMotion.addEventListener("change", updateRotation);
}

// Keep the bridge in view if the second image can't load.
hero
  .querySelector(".vegas-view img")
  .decode()
  .then(startRotation, () => {});

// Keep the direct audio link as a fallback when inline playback is unavailable.
const pronunciation = document.querySelector(".pronunciation");
const clip = new Audio();
if (clip.canPlayType("audio/mpeg")) {
  const play = document.createElement("button");
  play.type = "button";
  play.className = pronunciation.className;
  play.setAttribute("aria-label", pronunciation.getAttribute("aria-label"));
  play.append(...pronunciation.childNodes);
  pronunciation.replaceWith(play);

  play.addEventListener("click", async () => {
    try {
      if (!clip.src) clip.src = pronunciation.href;
      else clip.currentTime = 0;
      await clip.play();
    } catch {
      const focused = document.activeElement === play;
      pronunciation.append(...play.childNodes);
      play.replaceWith(pronunciation);
      if (focused) pronunciation.focus();
    }
  });
  clip.addEventListener("playing", () => play.classList.add("playing"));
  clip.addEventListener("pause", () => play.classList.remove("playing"));
}

// Local reviews and staging visits must stay out of production analytics.
if (location.hostname === "www.czekaj.us") {
  function loadScript(url) {
    const script = document.createElement("script");
    script.src = url;
    script.async = true;
    document.head.append(script);
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  gtag("js", new Date());
  gtag("config", "UA-18517506-1");
  loadScript("https://www.googletagmanager.com/gtag/js?id=UA-18517506-1");

  window.sc_project = 3602025;
  window.sc_invisible = 1;
  window.sc_security = "c89163cb";
  loadScript("https://www.statcounter.com/counter/counter.js");
}
