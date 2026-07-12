document.addEventListener("DOMContentLoaded", () => {
    const formFiltros = document.getElementById('form-filtros');
    
    formFiltros.addEventListener('submit', async (e) => {
        e.preventDefault(); // Evita que la página se recargue

        // Capturar los valores de los filtros
        const tipoReporte = document.getElementById('tipo_reporte').value;
        const fechaInicio = document.getElementById('fecha_inicio').value;
        const fechaFin = document.getElementById('fecha_fin').value;

        // Construir la URL con parámetros GET para PHP
        const params = new URLSearchParams({
            tipo: tipoReporte,
            inicio: fechaInicio,
            fin: fechaFin
        });

        // Simulación de Fetch a tu API de PHP pura
        // URL Real: fetch(`api/get_reportes.php?${params.toString()}`)
        try {
            // Reemplazamos la llamada real por datos de prueba para visualizar el diseño
            const data = simularRespuestaPHP(tipoReporte);
            
            renderizarTabla(tipoReporte, data);
            
            // Actualizar el título
            const textosTitulos = {
                'logs': 'Resultados: Logs de Actividad',
                'configuraciones': 'Resultados: Historial de Configuraciones',
                'respaldos': 'Resultados: Historial de Respaldos'
            };
            document.getElementById('titulo-resultados').textContent = textosTitulos[tipoReporte];

        } catch (error) {
            console.error("Error al obtener el reporte:", error);
        }
    });
});

function renderizarTabla(tipo, datos) {
    const thead = document.getElementById('cabecera-tabla');
    const tbody = document.getElementById('cuerpo-tabla');
    
    thead.innerHTML = '';
    tbody.innerHTML = '';

    if (datos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No se encontraron registros en estas fechas.</td></tr>`;
        return;
    }

    // Configurar cabeceras y filas según el tipo de reporte
    if (tipo === 'logs') {
        thead.innerHTML = `<th>ID Log</th> <th>Fecha/Hora</th> <th>Usuario (Técnico)</th> <th>Acción Realizada</th>`;
        datos.forEach(row => {
            tbody.innerHTML += `
                <tr>
                    <td style="color: var(--texto-gris);">#${row.id_log}</td>
                    <td>${row.fecha_hora}</td>
                    <td style="font-weight: 600;">${row.nombre_usuario}</td>
                    <td><span class="badge-accion">${row.accion}</span></td>
                </tr>`;
        });
    } 
    else if (tipo === 'configuraciones') {
        thead.innerHTML = `<th>Fecha</th> <th>Equipo</th> <th>Usuario</th> <th>Comando Enviado</th>`;
        datos.forEach(row => {
            tbody.innerHTML += `
                <tr>
                    <td>${row.fecha_configuracion}</td>
                    <td style="font-weight: 600;">${row.nombre_equipo}</td>
                    <td>${row.nombre_usuario}</td>
                    <td style="font-family: monospace; font-size: 12px; color: #0066FF;">${row.comando}</td>
                </tr>`;
        });
    }
}

// ---- MOCK DATA (Simula lo que devolvería json_encode() en PHP) ----
function simularRespuestaPHP(tipo) {
    if (tipo === 'logs') {
        return [
            { id_log: 1042, fecha_hora: "2026-07-12 10:15:00", nombre_usuario: "Carlos Técnico", accion: "Reinicio de Router Borde 1" },
            { id_log: 1043, fecha_hora: "2026-07-12 11:30:22", nombre_usuario: "Admin", accion: "Creación de nuevo usuario" }
        ];
    } else if (tipo === 'configuraciones') {
        return [
            { fecha_configuracion: "2026-07-11 09:00:00", nombre_equipo: "Switch Core P1", nombre_usuario: "Carlos Técnico", comando: "interface gigabitethernet 0/1; shutdown" }
        ];
    }
    return [];
}