function lines() {
  let sizew = Math.random() * 22;
  let duration = Math.random() * 3;
  let e = document.createElement("div");
  e.setAttribute("class", "circle");

  document.querySelector(".Fondo").appendChild(e);

  e.style.width = 12 + sizew + "px";
  e.style.height = 12 + sizew + "px";
  e.style.left = Math.random() * window.innerWidth + "px";
  e.style.animationDuration = duration + "s";

  setTimeout(() => {
    e.remove();
  }, duration * 1000);
}

setInterval(lines, 200);
