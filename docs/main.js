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

// The live answers demo: a question is heard, then an answer writes itself word by word, like Telly's Live answers page.
(() => {
  const demo = document.querySelector(".answer-demo");
  const heard = document.getElementById("ans-heard");
  const answer = document.getElementById("ans-text");
  if (!demo || !heard || !answer || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return; // No motion: the finished answer is already in the page.
  }

  const examples = [
    [heard.textContent, answer.textContent],
    ["“How did the support numbers change this quarter?”",
      "They fell by about thirty percent. Most of that came from the new onboarding flow, which cut the setup questions people used to ask. I can send the breakdown after the call."],
    ["“¿Cuál fue el mayor reto del proyecto?”",
      "El mayor reto fue el plazo: teníamos seis semanas. Lo dividimos en entregas semanales y así llegamos a tiempo."],
  ];
  let example = 0;
  let timer = 0;
  let visible = true;

  function play() {
    window.clearTimeout(timer);
    const [question, text] = examples[example];
    const words = text.split(" ");
    heard.textContent = question;
    answer.innerHTML = "";
    const typing = document.createElement("span");
    typing.className = "typing";
    answer.append(typing);
    demo.classList.add("writing");
    let i = 0;
    const next = () => {
      if (!visible) {
        timer = window.setTimeout(next, 500);
        return;
      }
      if (i < words.length) {
        typing.textContent += (i ? " " : "") + words[i++];
        timer = window.setTimeout(next, 70 + Math.random() * 60);
      } else {
        typing.className = "";
        demo.classList.remove("writing");
        example = (example + 1) % examples.length;
        timer = window.setTimeout(play, 5200);
      }
    };
    timer = window.setTimeout(next, 900); // a moment of "listening" first
  }

  if ("IntersectionObserver" in window) {
    let started = false;
    new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !started) {
        started = true;
        play();
      }
    }).observe(demo);
  } else {
    play();
  }
})();

// Contact: the address is put together here, not written in the page, to keep it away from spam bots. The form only opens the
// visitor's own email app with the message filled in; this site sends nothing.
(() => {
  const links = document.querySelectorAll("a.email");
  const address = links.length ? `${links[0].dataset.u}@${links[0].dataset.d}` : "";
  for (const link of links) {
    link.href = `mailto:${address}`;
    link.textContent = address;
  }

  const form = document.getElementById("contact");
  if (!form || !address) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const topic = String(data.get("topic") || "");
    const message = String(data.get("message") || "").trim();
    const subject = `Telly invite${name ? ` for ${name}` : ""} (${topic})`;
    const body = `${message || "I'd like to try Telly."}\n\n${name ? `${name}\n` : ""}Use: ${topic}`;
    window.location.href = `mailto:${address}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();
