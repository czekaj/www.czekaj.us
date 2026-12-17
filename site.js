const hero = document.querySelector(".hero");
const city = document.querySelector("#city");
const controls = document.querySelector("#switcher");
const rotation = document.querySelector("#rotation");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const cityDuration = 8000;
let playing = false;
let timer;

function scheduleRotation() {
  clearTimeout(timer);
  if (playing && !document.hidden) {
    timer = setTimeout(switchCity, cityDuration);
  }
}

function switchCity() {
  const vegas = hero.classList.toggle("vegas");
  city.textContent = vegas ? "Las Vegas, NV" : "San Francisco, CA";
  scheduleRotation();
}

function setPlaying(enabled) {
  playing = enabled;
  rotation.setAttribute(
    "aria-label",
    playing ? "Pause city rotation" : "Play city rotation",
  );
  rotation.classList.toggle("paused", !playing);
  city.setAttribute("aria-live", playing ? "off" : "polite");
  scheduleRotation();
}

// Keep the bridge in view if the second image can't load.
function enableSwitcher() {
  controls.hidden = false;
  setPlaying(!reducedMotion.matches);
  rotation.addEventListener("click", () => setPlaying(!playing));
  for (const button of controls.querySelectorAll("[data-city-switch]")) {
    button.addEventListener("click", switchCity);
  }
  document.addEventListener("visibilitychange", scheduleRotation);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) setPlaying(false);
  });
}

hero
  .querySelector(".vegas-view img")
  .decode()
  .then(enableSwitcher, () => {});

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
