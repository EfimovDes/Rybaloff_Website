// Entry point: split modules by functionality; no scaffolding unrelated to the task
console.log("[app] ready");

document.querySelectorAll(".accordion__button").forEach((button) => {
  button.addEventListener("click", () => {
    const content = document.getElementById(button.getAttribute("aria-controls"));
    if (!content) return;

    const isOpen = button.getAttribute("aria-expanded") === "true";

    // закрыть все остальные открытые элементы
    document.querySelectorAll('.accordion__button[aria-expanded="true"]').forEach((other) => {
      if (other === button) return;
      other.setAttribute("aria-expanded", "false");
      const otherContent = document.getElementById(other.getAttribute("aria-controls"));
      if (otherContent) otherContent.style.maxHeight = "0px";
    });

    button.setAttribute("aria-expanded", String(!isOpen));
    content.style.maxHeight = isOpen ? "0px" : `${content.scrollHeight}px`;
  });
});

/* ===== Промо: плавающая картинка за курсором ===== */
(function () {
  const promo = document.querySelector(".promo");
  if (!promo) return;
  // На смартфонах (≤640px) плавающая картинка отключена
  if (window.matchMedia("(max-width: 640px)").matches) return;

  const sources = [
    "./assets/images/hover-1.jpg",
    "./assets/images/hover-2.jpg",
    "./assets/images/hover-3.jpg",
    "./assets/images/hover-4.jpg",
    "./assets/images/hover-5.jpg",
  ];

  const floatImg = document.createElement("img");
  floatImg.className = "promo__hover-img";
  floatImg.alt = "";
  promo.appendChild(floatImg);

  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let rafId = null;

  function tick() {
    currentX += (targetX - currentX) * 0.18;
    currentY += (targetY - currentY) * 0.18;
    floatImg.style.transform = `translate(${currentX}px, ${currentY}px)`;
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId === null) rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) cancelAnimationFrame(rafId);
    rafId = null;
  }

  promo.querySelectorAll(".promo__title").forEach((title, index) => {
    title.addEventListener("mouseenter", (event) => {
      floatImg.src = sources[index];
      const rect = promo.getBoundingClientRect();
      targetX = event.clientX - rect.left + 24;
      targetY = event.clientY - rect.top - floatImg.offsetHeight - 24;
      currentX = targetX;
      currentY = targetY;
      floatImg.style.transform = `translate(${currentX}px, ${currentY}px)`;
      floatImg.style.opacity = "1";
      start();
    });

    title.addEventListener("mousemove", (event) => {
      const rect = promo.getBoundingClientRect();
      targetX = event.clientX - rect.left + 24;
      targetY = event.clientY - rect.top - floatImg.offsetHeight - 24;
    });

    title.addEventListener("mouseleave", () => {
      floatImg.style.opacity = "0";
      stop();
    });
  });
})();

/* ===== Слайдер «Одобренно рыболовами» ===== */
(function () {
  const grid = document.querySelector(".hits__grid");
  if (!grid) return;

  const cards = grid.children.length;
  const fill = document.querySelector(".hits__progress-fill");
  let index = 0;

  function metrics() {
    const w = window.innerWidth;
    const visible = w > 1440 ? 5 : w > 992 ? 4 : w > 640 ? 3 : 2;
    const first = grid.children[0];
    const gap = parseFloat(getComputedStyle(grid).gap) || 12;
    const step = first.getBoundingClientRect().width + gap;
    const maxIndex = Math.max(0, cards - visible);
    return { visible, step, maxIndex };
  }

  function render(animate, fast) {
    const { visible, step, maxIndex } = metrics();
    index = Math.min(index, maxIndex);
    grid.style.transition = animate ? (fast ? "transform 0.8s ease" : "transform 0.4s ease") : "none";
    grid.style.transform = `translateX(${-index * step}px)`;
    if (fill) {
      const thumb = (visible / cards) * 100;
      fill.style.width = `${thumb}%`;
      fill.style.marginLeft = maxIndex === 0 ? "0%" : `${(index / maxIndex) * (100 - thumb)}%`;
    }
  }

  const prev = document.querySelector('.hits__arrow[aria-label="Назад"]');
  const next = document.querySelector('.hits__arrow[aria-label="Вперёд"]');

  if (prev) {
    prev.addEventListener("click", () => {
      const { maxIndex } = metrics();
      const wrapped = index === 0;
      index = index <= 0 ? maxIndex : index - 1;
      render(true, wrapped);
    });
  }

  if (next) {
    next.addEventListener("click", () => {
      const { maxIndex } = metrics();
      const wrapped = index === maxIndex;
      index = index >= maxIndex ? 0 : index + 1;
      render(true, wrapped);
    });
  }

  // Свайп
  const viewport = document.querySelector(".hits__viewport");
  if (viewport) {
    let startX = 0, dx = 0, dragging = false;
    viewport.addEventListener("pointerdown", (e) => {
      dragging = true; startX = e.clientX; dx = 0;
      grid.style.transition = "none";
    });
    viewport.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      dx = e.clientX - startX;
      const { step, maxIndex } = metrics();
      grid.style.transform = `translateX(${-index * step + dx}px)`;
    });
    const endSwipe = () => {
      if (!dragging) return;
      dragging = false;
      const { maxIndex } = metrics();
      if (dx < -50) index = index >= maxIndex ? 0 : index + 1;
      else if (dx > 50) index = index <= 0 ? maxIndex : index - 1;
      render(true);
    };
    viewport.addEventListener("pointerup", endSwipe);
    viewport.addEventListener("pointercancel", endSwipe);
    viewport.addEventListener("pointerleave", endSwipe);
  }

  window.addEventListener("resize", () => render(false));

  render(false);
})();


/* ===== Мобильные фильтры: шторка снизу ===== */
(function () {
  const filters = document.querySelector(".filters");
  const toggle = document.querySelector(".filters-toggle");
  const overlay = document.querySelector(".filters-overlay");
  const closeBtn = document.querySelector(".filters__close");
  if (!filters || !toggle || !overlay) return;

  function open() {
    filters.classList.add("filters--open");
    overlay.classList.add("filters-overlay--open");
    document.body.style.overflow = "hidden";
  }

  function close() {
    filters.classList.remove("filters--open");
    overlay.classList.remove("filters-overlay--open");
    document.body.style.overflow = "";
  }

  toggle.addEventListener("click", open);
  overlay.addEventListener("click", close);
  if (closeBtn) closeBtn.addEventListener("click", close);
})();

/* ===== Фильтры каталога ===== */
(function () {
  const panel = document.querySelector(".filters");
  if (!panel) return;

  // --- Разделы: активный пункт ---
  document.querySelectorAll(".filters__item").forEach((item) => {
    item.addEventListener("click", () => {
      document.querySelectorAll(".filters__item--active").forEach((i) => i.classList.remove("filters__item--active"));
      item.classList.add("filters__item--active");
    });
  });

  // --- Ползунок цены ---
  const slider = document.querySelector(".filters__slider");
  if (!slider) return;
  const knobMin = slider.querySelector(".filters__knob--min");
  const knobMax = slider.querySelector(".filters__knob--max");
  const range = slider.querySelector(".filters__range");
  const inputMin = document.getElementById("filter-price-min");
  const inputMax = document.getElementById("filter-price-max");
  const PRICE_MAX = 100000;
  const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const parseVal = (s) => {
    const n = parseInt(String(s).replace(/[^\d]/g, ""), 10);
    return isNaN(n) ? 0 : Math.min(n, PRICE_MAX);
  };

  let min = 0, max = PRICE_MAX;

  function render() {
    const pMin = (min / PRICE_MAX) * 100;
    const pMax = (max / PRICE_MAX) * 100;
    knobMin.style.left = `calc(${pMin}% - 8px)`;
    knobMax.style.left = `calc(${pMax}% - 8px)`;
    range.style.left = pMin + "%";
    range.style.width = (pMax - pMin) + "%";
    inputMin.value = fmt(min);
    inputMax.value = fmt(max);
  }

  function drag(knob, isMin) {
    knob.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      knob.setPointerCapture(e.pointerId);
      const rect = slider.getBoundingClientRect();
      const onMove = (ev) => {
        let p = ((ev.clientX - rect.left) / rect.width) * 100;
        p = Math.max(0, Math.min(100, p));
        const v = Math.round((p / 100) * PRICE_MAX);
        if (isMin) min = Math.min(v, max);
        else max = Math.max(v, min);
        render();
        (isMin ? inputMin : inputMax).classList.add("filters__value--medium");
      };
      const onUp = () => {
        knob.removeEventListener("pointermove", onMove);
        knob.removeEventListener("pointerup", onUp);
      };
      knob.addEventListener("pointermove", onMove);
      knob.addEventListener("pointerup", onUp);
    });
  }
  drag(knobMin, true);
  drag(knobMax, false);

  [inputMin, inputMax].forEach((input, idx) => {
    input.addEventListener("input", () => {
      const v = parseVal(input.value);
      input.value = fmt(v);
      input.classList.add("filters__value--medium");
      if (idx === 0) min = Math.min(v, max);
      else max = Math.max(v, min);
      render();
      input.classList.add("filters__value--medium");
    });
  });

  render();
})();

// --- Product gallery: thumb click switches main image ---
(function () {
  const main = document.querySelector(".product__image");
  const thumbs = document.querySelectorAll(".product__thumb");
  if (!main || !thumbs.length) return;
  thumbs.forEach((thumb) => {
    thumb.addEventListener("click", () => {
      const img = thumb.querySelector("img");
      if (!img) return;
      main.src = img.src;
      thumbs.forEach((t) => t.classList.remove("product__thumb--active"));
      thumb.classList.add("product__thumb--active");
    });
  });
})();

// --- Фиксированная шапка: показ после 400px скролла, скрытие при возврате к началу ---
(function () {
  var el = document.querySelector(".sticky-header");
  if (!el) return;
  var ticking = false;
  function update() {
    el.classList.toggle("sticky-header--visible", window.scrollY > 400);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();


// --- Главный экран: слайдер (2 слайда, маска + последовательный текст) ---
(function () {
  var hero = document.querySelector(".hero");
  if (!hero) return;
  var slide2 = hero.querySelector(".hero__slide");
  var card = hero.querySelector(".hero__card");
  var title = card && card.querySelector(".hero__title");
  var text = card && card.querySelector(".hero__text");
  var btns = hero.querySelectorAll(".hero__slider-btn");
  if (!slide2 || !card || !title || !text || btns.length < 2) return;

  var slides = [
    {
      title: "Мы работаем,<br>вы — рабачите",
      text: "Удилища, катушки, рыболовные снасти,<br>лески и рыболовные принадлежности"
    },
    {
      title: "Лучшее качество",
      text: "Проверенные снасти и экипировка<br>от мировых брендов для любого улова"
    }
  ];
  var current = 0;
  var busy = false;

  function goTo(next, dir) {
    if (busy || next === current) return;
    busy = true;
    var forward = dir > 0;
    // фон: картинка стоит на месте, проявляется сдвигом маски (0.8 с)
    slide2.style.transition = "none";
    if (next === 1) {
      // показываем слайд 2: старт — скрыта, потом маска едет (вперёд — вправо, назад — влево)
      slide2.style.clipPath = forward ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)";
    } else {
      // прячем слайд 2: старт — полностью видна, потом маска уезжает в том же направлении
      slide2.style.clipPath = "inset(0 0 0 0)";
    }
    void slide2.offsetWidth; // пересчёт перед анимацией
    slide2.style.transition = "clip-path 0.8s ease";
    if (next === 1) {
      slide2.style.clipPath = "inset(0 0 0 0)";
    } else {
      slide2.style.clipPath = forward ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
    }
    // текст: исчезает 0.4 с → смена → появляется 0.4 с
    card.classList.add("hero__card--fade");
    setTimeout(function () {
      title.innerHTML = slides[next].title;
      text.innerHTML = slides[next].text;
      card.classList.remove("hero__card--fade");
    }, 400);
    setTimeout(function () {
      current = next;
      busy = false;
    }, 800);
  }

  btns[0].addEventListener("click", function () { goTo(current === 0 ? 1 : 0, -1); });
  btns[1].addEventListener("click", function () { goTo(current === 0 ? 1 : 0, 1); });
})();
