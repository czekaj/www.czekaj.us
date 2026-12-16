const hero = document.querySelector(".hero");
const city = document.querySelector("#city");
const controls = document.querySelector("#switcher");

function switchCity() {
  const vegas = hero.classList.toggle("vegas");
  city.textContent = vegas ? "Las Vegas, NV" : "San Francisco, CA";
}

for (const button of controls.querySelectorAll("button")) {
  button.addEventListener("click", switchCity);
}
controls.hidden = false;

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
