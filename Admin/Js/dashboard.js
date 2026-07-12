document.addEventListener("DOMContentLoaded", () => {
    cargarDatosDashboard();
});

async function cargarDatosDashboard() {
    try {
        // En producción: fetch('api/get_dashboard_data.php')
        // Aquí uso datos simulados para que veas el resultado visual inmediatamente
        const data = {
            kpis: { totalEquipos: 142, totalTecnicos: 8, totalRespaldos: 356, sesionesActivas: 5 },
            equipos: [
                { nombre_equipo: "Router Borde 1", tipo_equipo: "Router", direccion_ip: "10.0.0.1", estado: "Activo" },
                { nombre_equipo: "Switch Core P1", tipo_equipo: "Switch", direccion_ip: "10.0.0.2", estado: "Mantenimiento" },
                { nombre_equipo: "ONT Cliente 405", tipo_equipo: "ONT", direccion_ip: "192.168.100.5", estado: "Inactivo" },
                { nombre_equipo: "AP Central", tipo_equipo: "Otro", direccion_ip: "10.0.1.15", estado: "Activo" }
            ]
        };

        // 1. Llenar KPIs
        document.getElementById('kpi-equipos').textContent = data.kpis.totalEquipos;
        document.getElementById('kpi-tecnicos').textContent = data.kpis.totalTecnicos;
        document.getElementById('kpi-respaldos').textContent = data.kpis.totalRespaldos;
        document.getElementById('kpi-sesiones').textContent = data.kpis.sesionesActivas;

        // 2. Llenar Tabla
        const tbody = document.getElementById('tabla-equipos');
        tbody.innerHTML = ''; 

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

    } catch (error) {
        console.error("Error al cargar los datos:", error);
    }
}