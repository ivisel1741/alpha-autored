const contenedorParticulas =
    document.getElementById("particulas");

const wifiIcon =
    document.getElementById("wifi-icon");

const mensajeWifi =
    document.getElementById("mensaje-wifi");


function crearParticula() {

    const particula =
        document.createElement("span");

    particula.classList.add("particula");

    if (Math.random() > 0.8) {
        particula.classList.add("roja");
    }

    const tamaño =
        Math.random() * 5 + 3;

    const duracion =
        Math.random() * 5 + 5;

    particula.style.width =
        `${tamaño}px`;

    particula.style.height =
        `${tamaño}px`;

    particula.style.left =
        `${Math.random() * window.innerWidth}px`;

    particula.style.animationDuration =
        `${duracion}s`;

    contenedorParticulas.appendChild(particula);

    setTimeout(() => {
        particula.remove();
    }, duracion * 1000);

}


setInterval(crearParticula, 250);


const mensajes = [
    "Conectividad estable",
    "Señal excelente",
    "Red disponible",
    "Sistemas conectados"
];

let indiceMensaje = 0;


wifiIcon.addEventListener("click", () => {

    indiceMensaje++;

    if (indiceMensaje >= mensajes.length) {
        indiceMensaje = 0;
    }

    mensajeWifi.textContent =
        mensajes[indiceMensaje];

    wifiIcon.animate(
        [
            {
                transform:
                    "rotate(-45deg) scale(1)"
            },
            {
                transform:
                    "rotate(-45deg) scale(1.22)"
            },
            {
                transform:
                    "rotate(-45deg) scale(1)"
            }
        ],
        {
            duration: 500,
            easing: "ease"
        }
    );

});