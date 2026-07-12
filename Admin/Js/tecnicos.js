document.addEventListener("DOMContentLoaded", () => {
    cargarTecnicos();
});

// --- Carga principal de la tabla ---
function cargarTecnicos() {
    // Simulación de datos cruzados de PHP (SELECT * FROM USUARIOS WHERE rol='Técnico' JOIN SESIONES)
    const tecnicos = [
        { id_usuario: 2, nombre: "Roberto Gómez", usuario: "rgomez", online: true, ultima_sesion: "Hoy, 09:15 AM" },
        { id_usuario: 3, nombre: "Ana Silva", usuario: "asilva", online: false, ultima_sesion: "Ayer, 06:30 PM" },
        { id_usuario: 4, nombre: "Luis Pérez", usuario: "lperez", online: true, ultima_sesion: "Hoy, 11:05 AM" }
    ];

    const tbody = document.getElementById('tabla-tecnicos');
    tbody.innerHTML = '';

    tecnicos.forEach(tec => {
        const statusHtml = tec.online 
            ? `<span class="status-indicator"><div class="dot online"></div> En Turno</span>`
            : `<span class="status-indicator"><div class="dot offline"></div> Desconectado</span>`;

        const fila = `
            <tr>
                <td style="font-weight: 600;">${tec.nombre}</td>
                <td style="color: var(--texto-gris); font-family: monospace;">@${tec.usuario}</td>
                <td>${statusHtml}</td>
                <td style="font-size: 13px;">${tec.ultima_sesion}</td>
                <td>
                    <button class="btn-ver" onclick="verHistorial(${tec.id_usuario}, '${tec.nombre}')">Ver Historial</button>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', fila);
    });
}

// --- Lógica del Modal y Línea de Tiempo ---
function verHistorial(id_usuario, nombre) {
    document.getElementById('nombre-tecnico-modal').textContent = nombre;
    
    // Aquí harías el fetch a tu API: fetch(`api/get_logs_tecnico.php?id=${id_usuario}`)
    // Simularemos la respuesta de la base de datos (Tabla LOGS y CONFIGURACIONES)
    
    const logsSimulados = [
        { fecha: "Hoy, 11:30 AM", accion: "Ejecutó comando en", objetivo: "Switch Core P1" },
        { fecha: "Hoy, 10:15 AM", accion: "Cambió estado a Mantenimiento de", objetivo: "Router Borde 1" },
        { fecha: "Ayer, 05:45 PM", accion: "Inició respaldo manual de", objetivo: "ONT Cliente 405" },
        { fecha: "Ayer, 09:00 AM", accion: "Inicio de sesión en el sistema", objetivo: "IP 192.168.1.55" }
    ];

    const timelineContainer = document.getElementById('timeline-actividad');
    timelineContainer.innerHTML = ''; // Limpiar anterior

    if (logsSimulados.length === 0) {
        timelineContainer.innerHTML = '<p style="color: #94A3B8; font-size: 13px; text-align: center;">No hay actividad reciente.</p>';
    } else {
        logsSimulados.forEach(log => {
            const item = `
                <div class="timeline-item">
                    <div class="timeline-date">${log.fecha}</div>
                    <div class="timeline-action">
                        ${log.accion} <span>${log.objetivo}</span>
                    </div>
                </div>
            `;
            timelineContainer.insertAdjacentHTML('beforeend', item);
        });
    }

    // Mostrar el modal
    document.getElementById('modal-historial').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modal-historial').classList.remove('active');
}