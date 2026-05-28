document.addEventListener("DOMContentLoaded", () => {
  const technicians = [
    { name: "Luis Martínez", email: "luis@redcorp.mx", zone: "Centro", status: "Activo" },
    { name: "Sofía Gómez", email: "sofia@redcorp.mx", zone: "Norte", status: "Suspendido" },
    { name: "Pedro Ramírez", email: "pedro@redcorp.mx", zone: "Sur", status: "Activo" },
  ];

  const table = document.getElementById("techTable");
  const activeCount = technicians.filter(t => t.status === "Activo").length;
  const openTickets = 12;
  const networksInstalled = 37;

  document.getElementById("activeTechs").textContent = activeCount;
  document.getElementById("openTickets").textContent = openTickets;
  document.getElementById("networksInstalled").textContent = networksInstalled;

  technicians.forEach((tech, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${tech.name}</td>
      <td>${tech.email}</td>
      <td>${tech.zone}</td>
      <td>${tech.status}</td>
      <td>
        <button class="action view" onclick="viewProfile(${index})">Ver</button>
        <button class="action ${tech.status === 'Activo' ? 'suspend' : 'activate'}" onclick="toggleStatus(${index})">
          ${tech.status === 'Activo' ? 'Suspender' : 'Activar'}
        </button>
      </td>
    `;
    table.appendChild(row);
  });

  document.getElementById("logoutBtn").addEventListener("click", () => {
    alert("Sesión cerrada.");
    // Redirigir a login.php si lo deseas
  });

  window.viewProfile = (i) => {
    const tech = technicians[i];
    alert(`Perfil de ${tech.name}\nEmail: ${tech.email}\nZona: ${tech.zone}\nEstado: ${tech.status}`);
  };

  window.toggleStatus = (i) => {
    technicians[i].status = technicians[i].status === "Activo" ? "Suspendido" : "Activo";
    location.reload(); // Para actualizar la tabla
  };
});
