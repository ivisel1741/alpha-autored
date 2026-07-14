// Js/automatizacion.js
const API = "../../Api/";

document.addEventListener("DOMContentLoaded", () => {
    // 1. Cargar la tabla de logs al iniciar la página
    cargarLogs();
    
    // 2. Escuchar el evento de envío del formulario manual
    const formLog = document.getElementById('form-log');
    if (formLog) {
        formLog.addEventListener('submit', guardarLogManual);
    }
});

//============================================
// EJECUTAR ACCIONES RÁPIDAS (Agrega a BD)
//============================================
async function ejecutarAccion(tipo_accion) {
    if(!confirm(`¿Estás seguro de ejecutar la acción: ${tipo_accion}?`)) return;

    try {
        const response = await fetch(API + 'ejecutar_accion.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accion: tipo_accion })
        });

        const data = await response.json();

        if (data.status === 'success') {
            alert("✅ " + data.message);
            cargarLogs(); // Refrescar la tabla para ver el nuevo log
        } else {
            alert("❌ Error: " + data.message);
        }

    } catch (error) {
        console.error("Error al ejecutar acción:", error);
        alert("Hubo un problema de conexión con el servidor.");
    }
}

//============================================
// CARGAR LOGS DESDE LA BD
//============================================
async function cargarLogs() {
    try {
        const response = await fetch(API + 'get_logs.php');
        const data = await response.json();

        // Ahora buscamos estrictamente tabla-logs
        const tbody = document.getElementById('tabla-logs');
        if(!tbody) return; // Si no encuentra la tabla, detiene la función para evitar el error "null"
        
        tbody.innerHTML = '';

        if (data.error) throw new Error(data.error);

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b; padding: 20px;">No hay registros de actividad en el sistema.</td></tr>`;
            return;
        }

        // Icono de basura en color rojo corporativo
        const iconDelete = `<svg width="18" height="18" fill="none" stroke="var(--rojo-principal)" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>`;

        data.forEach(log => {
            const fila = `
                <tr>
                    <td style="font-weight: 600; color: #64748b;">#${log.id_log}</td>
                    <td style="font-weight: 500; color: var(--azul-barra);">${log.nombre_tecnico || 'Sistema'}</td>
                    <td>${log.accion}</td>
                    <td style="color: var(--texto-gris); font-size: 13px;">${log.fecha_hora}</td>
                    <td>
                        <button class="btn-accion delete" style="background: none; border: none; cursor: pointer; padding: 5px;" onclick="eliminarLog(${log.id_log})" title="Eliminar Log">
                            ${iconDelete}
                        </button>
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', fila);
        });

    } catch (error) {
        console.error("Error al cargar logs:", error);
        const tbody = document.getElementById('tabla-logs');
        if(tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--rojo-principal); font-weight: bold; padding: 20px;">Error al cargar datos de auditoría.</td></tr>`;
        }
    }
}

//============================================
// ELIMINAR LOG DE LA BD
//============================================
async function eliminarLog(id) {
    if(!confirm("¿Desea eliminar permanentemente este registro de auditoría?")) return;

    try {
        const response = await fetch(API + 'eliminar_log.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_log: id })
        });

        const data = await response.json();

        if (data.status === "success") {
            cargarLogs(); // Refrescar la tabla
        } else {
            alert(data.message);
        }

    } catch (error) {
        console.error("Error al eliminar log:", error);
        alert("Hubo un problema de conexión con el servidor.");
    }
}

//============================================
// GUARDAR LOG MANUAL A LA BD
//============================================
async function guardarLogManual(e) {
    e.preventDefault(); 
    
    const inputAccion = document.getElementById('accion_log');
    const accionTexto = inputAccion.value;

    try {
        const response = await fetch(API + 'guardar_log.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ accion: accionTexto })
        });

        const data = await response.json();

        if (data.status === 'success') {
            cerrarModalLog();
            cargarLogs(); // Refresca la tabla automáticamente
        } else {
            alert("Error al guardar: " + data.message);
        }

    } catch (error) {
        console.error("Error al registrar log manual:", error);
        alert("Hubo un problema de conexión con el servidor.");
    }
}

//============================================
// CONTROL DEL MODAL DE LOGS
//============================================
function abrirModalLog() {
    const form = document.getElementById('form-log');
    const modal = document.getElementById('modal-log');
    const input = document.getElementById('accion_log');

    if(form) form.reset();
    if(modal) modal.classList.add('active');
    if(input) input.focus();
}

function cerrarModalLog() {
    const modal = document.getElementById('modal-log');
    if(modal) modal.classList.remove('active');
}