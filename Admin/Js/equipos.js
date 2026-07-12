document.addEventListener("DOMContentLoaded", () => {
    cargarEquipos();

    // Manejar el envío del formulario del Modal
    document.getElementById('form-equipo').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Recolectar datos del formulario
        const nuevoEquipo = {
            nombre_equipo: document.getElementById('nombre_equipo').value,
            tipo_equipo: document.getElementById('tipo_equipo').value,
            direccion_ip: document.getElementById('direccion_ip').value,
            mac_address: document.getElementById('mac_address').value,
            ubicacion: document.getElementById('ubicacion').value,
            estado: document.getElementById('estado').value
        };

        // Simulación de envío a PHP
        // URL Real: fetch('api/guardar_equipo.php', { method: 'POST', body: JSON.stringify(nuevoEquipo) ... })
        console.log("Enviando al backend:", nuevoEquipo);
        
        alert("Equipo guardado correctamente (Simulación)");
        cerrarModal();
        
        // En la vida real, aquí volverías a llamar a cargarEquipos() para refrescar la tabla
    });
});

// --- Funciones para el Modal ---
function abrirModal() {
    document.getElementById('form-equipo').reset();
    document.getElementById('modal-titulo').textContent = "Registrar Nuevo Equipo";
    document.getElementById('modal-equipo').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modal-equipo').classList.remove('active');
}

// --- Carga de Datos en la Tabla ---
async function cargarEquipos() {
    try {
        // En producción: const response = await fetch('api/get_equipos.php');
        const data = simularDatosBD(); 
        
        const tbody = document.getElementById('tabla-equipos');
        tbody.innerHTML = ''; 

        data.forEach(equipo => {
            let claseEstado = '';
            if (equipo.estado === 'Activo') claseEstado = 'estado-activo';
            else if (equipo.estado === 'Inactivo') claseEstado = 'estado-inactivo';
            else claseEstado = 'estado-mantenimiento';

            // Iconos SVG para Editar y Eliminar
            const iconEdit = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>`;
            const iconDelete = `<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>`;

            const fila = `
                <tr>
                    <td style="font-weight: 600;">${equipo.nombre_equipo}</td>
                    <td>${equipo.tipo_equipo}</td>
                    <td style="font-family: monospace; color: var(--azul-barra);">${equipo.direccion_ip}</td>
                    <td style="font-family: monospace; font-size: 12px; color: var(--texto-gris);">${equipo.mac_address}</td>
                    <td>${equipo.ubicacion}</td>
                    <td><span class="estado-badge ${claseEstado}">${equipo.estado}</span></td>
                    <td>
                        <button class="btn-accion edit" title="Editar Equipo">${iconEdit}</button>
                        <button class="btn-accion delete" title="Eliminar Equipo">${iconDelete}</button>
                    </td>
                </tr>
            `;
            tbody.insertAdjacentHTML('beforeend', fila);
        });

    } catch (error) {
        console.error("Error al cargar los equipos:", error);
    }
}

// Mock de la base de datos (basado en los campos de tu diagrama)
function simularDatosBD() {
    return [
        { id_equipo: 1, nombre_equipo: "Router Borde 1", tipo_equipo: "Router", direccion_ip: "10.0.0.1", mac_address: "AA:BB:CC:11:22:33", ubicacion: "Site Principal", estado: "Activo" },
        { id_equipo: 2, nombre_equipo: "Switch Core P1", tipo_equipo: "Switch", direccion_ip: "10.0.0.2", mac_address: "AA:BB:CC:44:55:66", ubicacion: "Rack 2, Piso 1", estado: "Mantenimiento" },
        { id_equipo: 3, nombre_equipo: "ONT Cliente 405", tipo_equipo: "ONT", direccion_ip: "192.168.100.5", mac_address: "11:22:33:AA:BB:CC", ubicacion: "Edificio Norte", estado: "Inactivo" },
        { id_equipo: 4, nombre_equipo: "AP Central", tipo_equipo: "Otro", direccion_ip: "10.0.1.15", mac_address: "FF:EE:DD:CC:BB:AA", ubicacion: "Recepción", estado: "Activo" }
    ];
}