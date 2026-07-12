document.addEventListener("DOMContentLoaded", () => {
    cargarTareasProgramadas();

    // Guardar nueva tarea
    document.getElementById('form-tarea').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nuevaTarea = {
            nombre: document.getElementById('nombre_tarea').value,
            comando: document.getElementById('comando_tarea').value,
            cron: document.getElementById('cron_tarea').value,
            estado: true
        };

        console.log("Enviando configuración de tarea a PHP:", nuevaTarea);
        alert("Tarea programada guardada correctamente.");
        cerrarModal();
    });
});

// --- Ejecución de Acciones Rápidas ---
async function ejecutarAccion(tipo_accion) {
    // Alerta de confirmación antes de ejecutar
    if(confirm(`¿Estás seguro de ejecutar la acción: ${tipo_accion}?`)) {
        
        // Simulación de llamada al backend para ejecutar un script
        // fetch(`api/ejecutar_script.php?accion=${tipo_accion}`, { method: 'POST' })
        
        console.log(`Lanzando script de automatización: ${tipo_accion}`);
        
        // Mostrar retroalimentación al usuario
        alert(`Comando de ${tipo_accion} enviado con éxito al servidor.`);
        
        // En tu backend (PHP), esto insertaría un registro en la tabla CONFIGURACIONES o RESPALDOS 
        // indicando qué usuario lanzó el comando y la fecha.
    }
}

// --- Carga de Tabla de Tareas (Cron) ---
function cargarTareasProgramadas() {
    // Mock de datos (En la vida real vendría de una tabla de BD o de leer crontab en PHP)
    const tareas = [
        { id: 1, nombre: "Respaldo Nocturno DB", comando: "mysqldump_backup.sh", cron: "0 3 * * *", ultima_ejecucion: "Hoy, 03:00 AM", activo: true },
        { id: 2, nombre: "Reinicio Caché Routers", comando: "clear_cache.php", cron: "0 0 * * 0", ultima_ejecucion: "Dom, 00:00 AM", activo: true },
        { id: 3, nombre: "Sondeo de ONTs Caídas", comando: "ping_sweep.py", cron: "*/15 * * * *", ultima_ejecucion: "Hace 5 mins", activo: false }
    ];

    const tbody = document.getElementById('tabla-tareas');
    tbody.innerHTML = '';

    tareas.forEach(tarea => {
        const isChecked = tarea.activo ? 'checked' : '';
        
        const fila = `
            <tr>
                <td style="font-weight: 600; color: var(--texto-oscuro);">${tarea.nombre}</td>
                <td style="font-family: monospace; color: var(--azul-barra); font-size: 13px;">${tarea.comando}</td>
                <td><span class="badge-frecuencia">${tarea.cron}</span></td>
                <td style="color: var(--texto-gris); font-size: 13px;">${tarea.ultima_ejecucion}</td>
                <td>
                    <label class="toggle-switch">
                        <input type="checkbox" ${isChecked} onchange="cambiarEstadoTarea(${tarea.id}, this.checked)">
                        <span class="slider"></span>
                    </label>
                </td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', fila);
    });
}

function cambiarEstadoTarea(id, estado) {
    console.log(`Actualizando tarea ${id} a estado: ${estado}`);
    // fetch(`api/toggle_tarea.php`, { method: 'POST', body: JSON.stringify({id, estado}) })
}

// --- Modal ---
function abrirModal() {
    document.getElementById('form-tarea').reset();
    document.getElementById('modal-tarea').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modal-tarea').classList.remove('active');
}