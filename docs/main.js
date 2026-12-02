// The hero's teleprompter demo: words light up as if someone were reading aloud, and the text glides up so the line
// being read stays on the reading mark, the way Telly's overlay follows a presenter.
"use strict";

(() => {
  const text = document.getElementById("demo-text");
  const view = text && text.parentElement;
  const mark = view && view.querySelector(".reading-mark");
  const progress = document.getElementById("demo-progress");
  if (!text || !view || !mark) {
    return;
  }

  // Split each paragraph into sentences and words, keeping spaces and punctuation as they are.
  const words = [];
  const sentences = [];
  for (const paragraph of text.querySelectorAll("p")) {
    const parts = paragraph.textContent.match(/[^.!?]+[.!?]+\s*/g) || [paragraph.textContent];
    paragraph.textContent = "";
    for (const part of parts) {
      const sentence = document.createElement("span");
      sentence.className = "s";
      for (const token of part.split(/(\s+)/)) {
        if (!token) {
          continue;
        }
        if (/^\s+$/.test(token)) {
          sentence.append(token);
          continue;
        }
        const word = document.createElement("span");
        word.className = "w";
        word.textContent = token;
        word.dataset.sentence = String(sentences.length);
        sentence.append(word);
        words.push(word);
      }
      paragraph.append(sentence);
      sentences.push(sentence);
    }
  }

  let index = 0;
  let timer = 0;
  let visible = true;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  function markCenter() {
    return mark.offsetTop + mark.offsetHeight / 2;
  }

  function show(i) {
    const current = words[i];
    const sentenceIndex = Number(current.dataset.sentence);
    sentences.forEach((s, n) => s.classList.toggle("now-sentence", n === sentenceIndex));
    words.forEach((w, n) => {
      w.classList.toggle("said", n < i && Number(w.dataset.sentence) < sentenceIndex);
      w.classList.toggle("now", n === i);
      if (n < i && Number(w.dataset.sentence) === sentenceIndex) {
        w.classList.add("said");
      }
    });

    // Keep the current line on the reading mark (offsets measured inside the text, so the transform doesn't matter).
    const top = current.getBoundingClientRect().top - text.getBoundingClientRect().top;
    const offset = markCenter() - (top + current.offsetHeight / 2);
    text.style.transform = `translateY(${Math.round(offset)}px)`;
    if (progress) {
      progress.style.width = `${((i + 1) / words.length) * 100}%`;
    }
  }

  function delayAfter(word) {
    // About 150 words a minute, a little longer for long words, and a breath at the end of a sentence.
    const base = 260 + word.textContent.length * 18;
    return /[.!?]$/.test(word.textContent) ? base + 520 : /[,:;]$/.test(word.textContent) ? base + 220 : base;
  }

  function step() {
    if (!visible) {
      timer = 0;
      return;
    }
    show(index);
    const wait = delayAfter(words[index]);
    index += 1;
    if (index >= words.length) {
      index = 0;
      timer = window.setTimeout(step, wait + 1800);
    } else {
      timer = window.setTimeout(step, wait);
    }
  }

  function start() {
    if (!timer) {
      timer = window.setTimeout(step, 400);
    }
  }

  if (reduced.matches) {
    // No motion: show a still frame partway through the second sentence.
    show(Math.min(14, words.length - 1));
    return;
  }

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        start();
      }
    }).observe(view);
  }
  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible) {
      start();
    }
  });
  window.addEventListener("resize", () => show(Math.max(0, index - 1)));

  show(0);
  start();
})();
