// Js/tecnicos.js
const API = "../../Api/";

document.addEventListener("DOMContentLoaded", () => {
    cargarEquiposParaAsignar();
    cargarListaTecnicos();

    const formAsignar = document.getElementById('form-asignar');
    if (formAsignar) {
        formAsignar.addEventListener('submit', enviarAsignacion);
    }
});

//============================================
// CARGAR EQUIPOS (Reutilizamos la API existente)
//============================================
async function cargarEquiposParaAsignar() {
    try {
        const response = await fetch(API + 'get_equipos.php');
        const data = await response.json();

        const tbody = document.getElementById('tabla-asignaciones');
        if(!tbody) return;
        tbody.innerHTML = '';

        if (data.error) throw new Error(data.error);

        if (data.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #64748b;">No hay equipos registrados.</td></tr>`;
            return;
        }

        const iconSend = `<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>`;

        data.forEach(equipo => {
            let claseEstado = '';
            if (equipo.estado === 'Activo') claseEstado = 'estado-activo';
            else if (equipo.estado === 'Inactivo') claseEstado = 'estado-inactivo';
            else claseEstado = 'estado-mantenimiento';

            // Convertimos los datos del equipo a JSON para pasarlos fácilmente a la función
            const equipoData = JSON.stringify({
                id: equipo.id_equipo,
                nombre: equipo.nombre_equipo,
                ip: equipo.direccion_ip,
                ubicacion: equipo.ubicacion || 'No definida'
            }).replace(/'/g, "&apos;").replace(/"/g, "&quot;");

            const fila = `
                <tr>
                    <td style="font-weight: 600; color: var(--texto-oscuro);">${equipo.nombre_equipo}</td>
                    <td style="color: var(--texto-gris);">${equipo.ubicacion || 'No definida'}</td>
                    <td style="font-family: monospace; color: var(--azul-barra);">${equipo.direccion_ip}</td>
                    <td><span class="estado-badge ${claseEstado}">${equipo.estado}</span></td>
                    <td>
                        <button class="btn-asignar" onclick="abrirModalAsignar('${equipoData}')">
                            ${iconSend} Asignar
                        </button>
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', fila);
        });

    } catch (error) {
        console.error("Error al cargar equipos:", error);
    }
}

//============================================
// CARGAR LISTA DE TÉCNICOS PARA EL SELECT
//============================================
async function cargarListaTecnicos() {
    try {
        const response = await fetch(API + 'get_tecnicos.php');
        const data = await response.json();

        const select = document.getElementById('select_tecnico');
        if(!select) return;
        select.innerHTML = '<option value="" disabled selected>Seleccione un técnico...</option>';

        if (data.length > 0) {
            data.forEach(tecnico => {
                select.innerHTML += `<option value="${tecnico.id_usuario}">${tecnico.nombre} (@${tecnico.usuario})</option>`;
            });
        } else {
            select.innerHTML = '<option value="" disabled>No hay técnicos registrados</option>';
        }

    } catch (error) {
        console.error("Error al cargar técnicos:", error);
    }
}

//============================================
// ENVIAR ASIGNACIÓN AL BACKEND
//============================================
async function enviarAsignacion(e) {
    e.preventDefault();

    const idEquipo = document.getElementById('id_equipo_asignar').value;
    const nombreEquipo = document.getElementById('resumen_nombre').textContent;
    const idTecnico = document.getElementById('select_tecnico').value;
    const instrucciones = document.getElementById('instrucciones').value;

    try {
        const response = await fetch(API + 'asignar_tarea.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id_equipo: idEquipo,
                nombre_equipo: nombreEquipo,
                id_tecnico: idTecnico, 
                instrucciones: instrucciones 
            })
        });

        const data = await response.json();

        if (data.status === 'success') {
            alert("✅ ¡Tarea asignada y notificada al técnico exitosamente!");
            cerrarModalAsignar();
        } else {
            alert("❌ Error: " + data.message);
        }

    } catch (error) {
        console.error("Error al asignar tarea:", error);
        alert("Hubo un problema de conexión con el servidor.");
    }
}

//============================================
// CONTROL DEL MODAL
//============================================
function abrirModalAsignar(equipoDataStr) {
    const equipo = JSON.parse(equipoDataStr);
    
    // Llenar el resumen visual
    document.getElementById('resumen_nombre').textContent = equipo.nombre;
    document.getElementById('resumen_ip').textContent = equipo.ip;
    document.getElementById('resumen_ubicacion').textContent = equipo.ubicacion;
    
    // Guardar el ID oculto para enviarlo al PHP
    document.getElementById('id_equipo_asignar').value = equipo.id;
    
    // Limpiar campos previos
    document.getElementById('select_tecnico').value = "";
    document.getElementById('instrucciones').value = "";

    document.getElementById('modal-asignar').classList.add('active');
}

function cerrarModalAsignar() {
    document.getElementById('modal-asignar').classList.remove('active');
}