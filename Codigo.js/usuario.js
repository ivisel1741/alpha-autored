document.addEventListener("DOMContentLoaded", () => {
  const forms = ["formConfig", "formRespaldo", "formEstado", "formReporte"];

  forms.forEach(id => {
    const form = document.getElementById(id);
    if (form) {
      form.addEventListener("submit", e => {
        e.preventDefault();
        alert(`Simulación: "${form.querySelector("button").textContent}" ejecutado.`);
      });
    }
  });
});
