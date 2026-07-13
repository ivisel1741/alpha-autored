document.addEventListener("DOMContentLoaded", () => {
    cargarDatosDashboard();
});

async function cargarDatosDashboard() {
    try {
        // 1. Llamada real a tu API en PHP
        const response = await fetch('api/get_dashboard_data.php');
        
        // 2. Verificamos que la petición fue exitosa
        if (!response.ok) {
            throw new Error(`Error en la conexión HTTP: ${response.status}`);
        }

        // 3. Convertimos la respuesta del servidor a un objeto JSON
        const data = await response.json();

        // Si el backend devuelve un error controlado, lo capturamos
        if (data.error) {
            throw new Error(data.error);
        }

        // 4. Llenar KPIs
        // Nota: Asegúrate de que los IDs coincidan exactamente con tu HTML
        document.getElementById('kpi-equipos').textContent = data.kpis.totalEquipos;
        document.getElementById('kpi-tecnicos').textContent = data.kpis.totalTecnicos;
        document.getElementById('kpi-respaldos').textContent = data.kpis.totalRespaldos;
        document.getElementById('kpi-sesiones').textContent = data.kpis.sesionesActivas;

        // 5. Llenar Tabla de Equipos
        const tbody = document.getElementById('tabla-equipos');
        tbody.innerHTML = ''; 

        // Verificamos si hay equipos antes de iterar
        if (data.equipos && data.equipos.length > 0) {
            data.equipos.forEach(equipo => {
                let claseEstado = '';
                if (equipo.estado === 'Activo') claseEstado = 'estado-activo';
                else if (equipo.estado === 'Inactivo') claseEstado = 'estado-inactivo';
                else claseEstado = 'estado-mantenimiento';

                const fila = `
                    <tr>
                        <td style="font-weight: 600;">${equipo.nombre_equipo}</td>
                        <td>${equipo.tipo_equipo}</td>
                        <td style="font-family: monospace; color: #64748b;">${equipo.direccion_ip}</td>
                        <td><span class="estado-badge ${claseEstado}">${equipo.estado}</span></td>
                    </tr>
                `;
                tbody.insertAdjacentHTML('beforeend', fila);
            });
        } else {
            // Mensaje en caso de que la tabla esté vacía
            tbody.innerHTML = `<tr><td colspan="4" style="text-align: center; color: #64748b;">No hay equipos registrados recientes.</td></tr>`;
        }

    } catch (error) {
        console.error("Error al cargar los datos del dashboard:", error);
        // Opcional: Podrías inyectar un mensaje de error en el HTML aquí si falla la BD
    }
}