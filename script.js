// ============================================
// Medidor de Saudade — lógica do app
// ============================================

(function () {
  "use strict";

  // ----- referências dos elementos -----
  const screens = {
    start: document.getElementById("screen-start"),
    retry: document.getElementById("screen-retry"),
    complete: document.getElementById("screen-complete"),
  };

  const meterStart = document.getElementById("meter-start");
  const btnStart = document.getElementById("btnStart");
  const btnRetry = document.getElementById("btnRetry");
  const btnReset = document.getElementById("btnReset");

  const retryPercentEl = document.getElementById("retryPercent");
  const retryMsgEl = document.getElementById("retryMsg");
  const ringProgressRetry = document.getElementById("ringProgressRetry");
  const ringProgressComplete = document.getElementById("ringProgressComplete");
  const heartsBurst = document.getElementById("heartsBurst");

  // circunferência do círculo (r=60) -> 2 * PI * r
  const CIRCUMFERENCE = 2 * Math.PI * 60;

  // mensagens variadas para a tentativa incompleta
  const RETRY_MESSAGES = [
    "só isso? tenta mais uma vez — a saudade dela é maior que isso.",
    "hmm, o medidor não convenceu. vamos tentar de novo?",
    "isso não é nem metade do que você sente. tenta outra vez.",
    "quase lá... mas ainda falta muita saudade pra contar.",
  ];

  let firstAttemptDone = false;

  // ----- utilidades -----
  function showScreen(name) {
    Object.values(screens).forEach((s) => s.classList.remove("is-active"));
    screens[name].classList.add("is-active");
  }

  function randomBetween(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function setRing(circleEl, percent) {
    const offset = CIRCUMFERENCE - (percent / 100) * CIRCUMFERENCE;
    // reseta para permitir reanimar a transição
    circleEl.style.transition = "none";
    circleEl.style.strokeDasharray = `${CIRCUMFERENCE}`;
    circleEl.style.strokeDashoffset = `${CIRCUMFERENCE}`;
    // força reflow antes de reativar a transição
    // eslint-disable-next-line no-unused-expressions
    circleEl.getBoundingClientRect();
    circleEl.style.transition = "stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1)";
    requestAnimationFrame(() => {
      circleEl.style.strokeDashoffset = `${offset}`;
    });
  }

  function animateCountUp(el, from, to, duration) {
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(from + (to - from) * eased);
      el.textContent = `${value}%`;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function spawnHearts(count) {
    heartsBurst.innerHTML = "";
    const symbols = ["♥", "♡"];
    for (let i = 0; i < count; i++) {
      const span = document.createElement("span");
      span.className = "heart-particle";
      span.textContent = symbols[i % 2];
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const distance = 90 + Math.random() * 60;
      const dx = Math.cos(angle) * distance;
      const dy = Math.sin(angle) * distance - 40;
      span.style.setProperty("--dx", `${dx}px`);
      span.style.setProperty("--dy", `${dy}px`);
      span.style.setProperty("--rot", `${randomBetween(-40, 40)}deg`);
      span.style.left = "50%";
      span.style.top = "50%";
      span.style.animationDelay = `${Math.random() * 0.3}s`;
      heartsBurst.appendChild(span);
    }
  }

  function retriggerBarAnimation() {
    const bars = meterStart.querySelectorAll(".bar");
    bars.forEach((bar) => {
      bar.style.animation = "none";
      // força reflow
      void bar.offsetWidth;
      bar.style.animation = "";
    });
  }

  // ----- fluxo principal -----

  // Tela 1 -> "medir" (sempre incompleto na primeira vez)
  btnStart.addEventListener("click", () => {
    btnStart.disabled = true;
    meterStart.classList.add("is-measuring");

    setTimeout(() => {
      meterStart.classList.remove("is-measuring");
      btnStart.disabled = false;

      const percent = firstAttemptDone
        ? randomBetween(35, 55)
        : randomBetween(14, 42);

      retryMsgEl.textContent =
        RETRY_MESSAGES[randomBetween(0, RETRY_MESSAGES.length - 1)];

      showScreen("retry");
      retryPercentEl.textContent = "0%";
      setRing(ringProgressRetry, percent);
      animateCountUp(retryPercentEl, 0, percent, 1200);

      firstAttemptDone = true;
    }, 900);
  });

  // Tela 2 -> tentar novamente (sempre completa 100%)
  btnRetry.addEventListener("click", () => {
    btnRetry.disabled = true;

    showScreen("complete");
    setRing(ringProgressComplete, 100);

    setTimeout(() => spawnHearts(10), 300);

    setTimeout(() => {
      btnRetry.disabled = false;
    }, 600);
  });

  // Tela 3 -> medir de novo (reinicia o fluxo)
  btnReset.addEventListener("click", () => {
    firstAttemptDone = false;
    showScreen("start");
    retriggerBarAnimation();
  });
})();
