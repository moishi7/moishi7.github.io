const dialog = document.querySelector("dialog");
const bigImage = dialog.querySelector("img");
const title = dialog.querySelector("span");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

let posters = [];
let current = 0;
let startX = null;

function show(index) {
  current = (index + posters.length) % posters.length;
  const image = posters[current].querySelector("img");
  bigImage.src = image.src;
  bigImage.alt = image.alt;
  title.textContent = posters[current].parentElement.querySelector("figcaption").textContent;
}

document.querySelectorAll("figure button").forEach(button => {
  button.onclick = () => {
    posters = [...button.closest("main").querySelectorAll("figure button")];
    show(posters.indexOf(button));
    dialog.showModal();
  };
});

dialog.onclick = () => dialog.close();

dialog.querySelector(".prev").onclick = event => {
  event.stopPropagation();
  show(current - 1);
};

dialog.querySelector(".nxt").onclick = event => {
  event.stopPropagation();
  show(current + 1);
};

dialog.onkeydown = event => {
  if (event.key === "ArrowLeft") show(current - 1);
  if (event.key === "ArrowRight") show(current + 1);
};

dialog.ontouchstart = event => {
  startX = event.touches.length === 1 ? event.touches[0].clientX : null;
};

dialog.ontouchend = event => {
  if (startX === null) return;
  const distance = event.changedTouches[0].clientX - startX;
  startX = null;
  if (Math.abs(distance) > 50) {
    event.preventDefault();
    show(distance < 0 ? current + 1 : current - 1);
  }
};

document.querySelectorAll("a").forEach(link => {
  if (!link.textContent.includes("back")) return;
  link.addEventListener("click", event => {
    if (history.length > 1) {
      event.preventDefault();
      history.back();
    }
  });
});

function fadeInPosters() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove("wait");
      observer.unobserve(entry.target);
    });
  });

  document.querySelectorAll(".g figure").forEach(figure => {
    figure.classList.add("wait");
    observer.observe(figure);
  });
}

function tiltPosters() {
  let tilted = null;

  function reset() {
    if (tilted) tilted.style.transform = "";
    tilted = null;
  }

  addEventListener("pointermove", event => {
    const image = event.pointerType === "mouse" && event.target.closest(".g img");
    if (image !== tilted) reset();
    if (!image) return;

    tilted = image;
    const box = image.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    image.style.transform = `perspective(800px) rotateX(${-y * 18}deg) rotateY(${x * 18}deg) scale(1.04)`;
  });

  addEventListener("scroll", reset, { passive: true });
  document.addEventListener("pointerleave", reset);
}

function tiltCover(cover) {
  let active = false;
  let targetX = 0;
  let targetY = 0;
  let x = 0;
  let y = 0;

  const clamp = value => Math.max(-0.5, Math.min(0.5, value));

  function move(event) {
    const box = cover.parentElement.getBoundingClientRect();
    active = true;
    targetX = clamp((event.clientX - box.left) / box.width - 0.5);
    targetY = clamp((event.clientY - box.top) / cover.offsetHeight - 0.5);
  }

  cover.onpointerenter = cover.onpointerdown = cover.onpointermove = move;
  cover.onpointerleave = cover.onpointerup = cover.onpointercancel = () => active = false;

  function animate() {
    x += ((active ? targetX : 0) - x) * 0.14;
    y += ((active ? targetY : 0) - y) * 0.14;
    cover.style.transform = `perspective(700px) rotateX(${-y * 24}deg) rotateY(${x * 24}deg)`;
    requestAnimationFrame(animate);
  }

  animate();
}

if (!calm && "IntersectionObserver" in window) fadeInPosters();
if (!calm && matchMedia("(hover: hover) and (pointer: fine)").matches) tiltPosters();

const cover = document.querySelector(".joker");
if (cover && !calm) tiltCover(cover);
