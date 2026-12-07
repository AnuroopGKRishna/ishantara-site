const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector(".primary-nav");
const heroVisual = document.querySelector(".hero-visual, .vajra-art");
const soundToggle = document.querySelector("[data-sound-toggle]");
const soundLabel = document.querySelector("[data-sound-label]");
let soundContext;
let soundEnabled = false;
let soundBed;

const startSoundBed = () => {
  if (!soundContext || soundBed) return;

  const now = soundContext.currentTime;
  const output = soundContext.createGain();
  const filter = soundContext.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  output.gain.setValueAtTime(0.0001, now);
  output.gain.linearRampToValueAtTime(0.11, now + 1.2);
  filter.connect(output);
  output.connect(soundContext.destination);

  const notes = [73.42, 110, 146.83, 220];
  const levels = [0.36, 0.18, 0.1, 0.035];
  const oscillators = notes.map((frequency, index) => {
    const oscillator = soundContext.createOscillator();
    const noteGain = soundContext.createGain();
    oscillator.type = index === 0 ? "sine" : "triangle";
    oscillator.frequency.value = frequency;
    noteGain.gain.value = levels[index];
    oscillator.connect(noteGain);
    noteGain.connect(filter);
    oscillator.start(now);
    return oscillator;
  });

  soundBed = { filter, output, oscillators };
};

const stopSoundBed = () => {
  if (!soundContext || !soundBed) return;

  const bed = soundBed;
  soundBed = undefined;
  const now = soundContext.currentTime;
  bed.output.gain.cancelScheduledValues(now);
  bed.output.gain.setTargetAtTime(0.0001, now, 0.12);
  bed.oscillators.forEach((oscillator) => oscillator.stop(now + 0.55));
  window.setTimeout(() => {
    bed.oscillators.forEach((oscillator) => oscillator.disconnect());
    bed.filter.disconnect();
    bed.output.disconnect();
  }, 650);
};

const playSoundCue = () => {
  if (!soundEnabled || !soundContext) return;

  const now = soundContext.currentTime;
  const tone = soundContext.createOscillator();
  const toneGain = soundContext.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(220, now);
  tone.frequency.exponentialRampToValueAtTime(82, now + 0.19);
  toneGain.gain.setValueAtTime(0.0001, now);
  toneGain.gain.exponentialRampToValueAtTime(0.24, now + 0.012);
  toneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
  tone.connect(toneGain);
  toneGain.connect(soundContext.destination);
  tone.start(now);
  tone.stop(now + 0.31);

  const noiseBuffer = soundContext.createBuffer(1, soundContext.sampleRate * 0.07, soundContext.sampleRate);
  const noiseData = noiseBuffer.getChannelData(0);
  for (let index = 0; index < noiseData.length; index += 1) {
    noiseData[index] = (Math.random() * 2 - 1) * (1 - index / noiseData.length);
  }
  const noise = soundContext.createBufferSource();
  const noiseFilter = soundContext.createBiquadFilter();
  const noiseGain = soundContext.createGain();
  noise.buffer = noiseBuffer;
  noiseFilter.type = "lowpass";
  noiseFilter.frequency.value = 1900;
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.075, now + 0.008);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
  noise.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(soundContext.destination);
  noise.start(now);
  noise.stop(now + 0.085);
};

window.addEventListener("vajra:impact", () => {
  playSoundCue();
});

if (soundToggle instanceof HTMLButtonElement) {
  soundToggle.addEventListener("click", async () => {
    if (!soundEnabled) {
      const AudioContextConstructor = window.AudioContext;
      if (!AudioContextConstructor) {
        if (soundLabel) soundLabel.textContent = "Sound unavailable";
        soundToggle.setAttribute("aria-label", "Sound effects are unavailable in this browser");
        return;
      }

      try {
        soundContext ??= new AudioContextConstructor();
        if (soundContext.state === "suspended") await soundContext.resume();
        startSoundBed();
      } catch {
        if (soundLabel) soundLabel.textContent = "Sound unavailable";
        soundToggle.setAttribute("aria-label", "Sound is unavailable in this browser");
        return;
      }
      soundEnabled = true;
      soundToggle.setAttribute("aria-pressed", "true");
      soundToggle.setAttribute("aria-label", "Turn ambient sound and effects off");
      if (soundLabel) soundLabel.textContent = "Sound on";
      playSoundCue();
      return;
    }

    soundEnabled = false;
    stopSoundBed();
    soundToggle.setAttribute("aria-pressed", "false");
    soundToggle.setAttribute("aria-label", "Turn ambient sound and effects on");
    if (soundLabel) soundLabel.textContent = "Sound off";
  });
}

document.addEventListener("click", (event) => {
  if (
    event.target instanceof Element &&
    event.target.closest("a, button") &&
    !event.target.closest("[data-sound-toggle]")
  ) {
    playSoundCue();
  }
});

const progressIndicator = document.querySelector(".page-progress");
if (progressIndicator) {
  const updateScrollProgress = () => {
    const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
    progressIndicator.style.setProperty("--scroll-progress", String(progress));
  };
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  updateScrollProgress();
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(
    ".home-page .section, .home-page .manifesto, .home-page .waitlist, .game-landing .vajra-intro, .game-landing .vajra-pillar, .game-landing .vajra-outro",
  ).forEach((section) => {
    section.classList.add("reveal-section");
    revealObserver.observe(section);
  });
}

if (
  heroVisual &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  heroVisual.addEventListener("pointermove", (event) => {
    const bounds = heroVisual.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    heroVisual.style.setProperty("--spot-x", `${x * 100}%`);
    heroVisual.style.setProperty("--spot-y", `${y * 100}%`);
    heroVisual.style.setProperty("--drift-x", `${(0.5 - x) * 8}px`);
    heroVisual.style.setProperty("--drift-y", `${(0.5 - y) * 8}px`);
  });

  heroVisual.addEventListener("pointerleave", () => {
    heroVisual.style.removeProperty("--spot-x");
    heroVisual.style.removeProperty("--spot-y");
    heroVisual.style.removeProperty("--drift-x");
    heroVisual.style.removeProperty("--drift-y");
  });
}

if (menuToggle && primaryNav) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    primaryNav.classList.toggle("is-open", !expanded);
  });

  primaryNav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      menuToggle.setAttribute("aria-expanded", "false");
      primaryNav.classList.remove("is-open");
    }
  });
}

document.querySelectorAll("[data-year]").forEach((year) => {
  year.textContent = String(new Date().getFullYear());
});

document.querySelectorAll("[data-mailto-form]").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;

    const name = new FormData(form).get("name")?.toString().trim() ?? "";
    const email = new FormData(form).get("email")?.toString().trim() ?? "";
    const subject = encodeURIComponent("Ishantra studio updates");
    const body = encodeURIComponent(
      `Please add me to the Ishantra studio update list.\n\nName: ${name || "Not provided"}\nEmail: ${email}`,
    );
    const status = form.querySelector(".form-status");

    if (status) {
      status.textContent = "Your email app should open with a ready-to-send message. You’ll be added after you send it.";
    }
    window.location.href = `mailto:contact@ishantara.com?subject=${subject}&body=${body}`;
  });
});
