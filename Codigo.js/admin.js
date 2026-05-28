// Verificar autenticación
window.onload = function() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser || JSON.parse(currentUser).role !== 'admin') {
        window.location.href = 'Login.html';
        return;
    }
    
    const user = JSON.parse(currentUser);
    document.getElementById('nombre-admin').textContent = user.nombre;
    
    // Cargar datos iniciales
    cargarDatos();
    
    // Auto-refresh cada 30 segundos
    setInterval(cargarDatos, 30000);
};

function cargarDatos() {
    const reportes = JSON.parse(localStorage.getItem('reportes')) || [];
    const tecnicosActivos = JSON.parse(localStorage.getItem('tecnicosActivos')) || [];
    
    // Actualizar dashboard
    actualizarDashboard(reportes, tecnicosActivos);
    
    // Actualizar reportes
    actualizarReportes(reportes);
    
    // Actualizar técnicos
    actualizarTecnicos(tecnicosActivos);
    
    // Actualizar análisis
    actualizarAnalisis(reportes);
}

function actualizarDashboard(reportes, tecnicosActivos) {
    // Estadísticas generales
    document.getElementById('total-reportes').textContent = reportes.length;
    document.getElementById('reportes-pendientes').textContent = reportes.filter(r => r.estado === 'pendiente').length;
    document.getElementById('total-tecnicos').textContent = tecnicosActivos.length;
    document.getElementById('tecnicos-activos').textContent = tecnicosActivos.filter(t => t.estado === 'activo').length;
    
    // Actividad reciente
    const actividadDiv = document.getElementById('actividad-reciente');
    if (reportes.length > 0) {
        const recientes = reportes.slice(-5).reverse();
        actividadDiv.innerHTML = recientes.map(reporte => `
            <div style="padding: 10px; border-left: 3px solid #00eaff; margin-bottom: 10px; background: rgba(255,255,255,0.05);">
                <strong>${reporte.tecnico}</strong> - ${reporte.tipo.replace('_', ' ').charAt(0).toUpperCase() + reporte.tipo.slice(1)}
                <br><small style="opacity: 0.7;">${reporte.fecha} - ${reporte.ubicacion}</small>
            </div>
        `).join('');
    }
}

function actualizarReportes(reportes) {
    const container = document.getElementById('reports-container');
    
    if (reportes.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📋</div>
                <p>No hay reportes registrados</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <table class="reports-table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Técnico</th>
                    <th>Tipo</th>
                    <th>Descripción</th>
                    <th>Ubicación</th>
                    <th>Fecha</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                ${reportes.map(reporte => `
                    <tr>
                        <td>#${reporte.id}</td>
                        <td>${reporte.tecnico}</td>
                        <td>${reporte.tipo.replace('_', ' ').charAt(0).toUpperCase() + reporte.tipo.slice(1)}</td>
                        <td>${reporte.descripcion.length > 50 ? reporte.descripcion.substring(0, 50) + '...' : reporte.descripcion}</td>
                        <td>${reporte.ubicacion}</td>
                        <td>${reporte.fecha}</td>
                        <td>
                            <span class="status-badge status-${reporte.estado}">
                                ${reporte.estado.charAt(0).toUpperCase() + reporte.estado.slice(1)}
                            </span>
                        </td>
                        <td>
                            <button onclick="viewReport(${reporte.id})" style="background: #00eaff; color: #000; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer;">
                                👁️ Ver
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

function actualizarTecnicos(tecnicosActivos) {
    const container = document.getElementById('technicians-container');
    
    // Actualizar estadísticas
    document.getElementById('total-tecnicos-2').textContent = tecnicosActivos.length;
    document.getElementById('tecnicos-activos-2').textContent = tecnicosActivos.filter(t => t.estado === 'activo').length;
    document.getElementById('tecnicos-inactivos').textContent = tecnicosActivos.filter(t => t.estado === 'inactivo').length;
    
    if (tecnicosActivos.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">👥</div>
                <p>No hay técnicos activos registrados</p>
            </div>
        `;
        return;
    }
    
    container.innerHTML = tecnicosActivos.map(tecnico => `
        <div class="tecnico-card">
            <div class="tecnico-info">
                <h4>${tecnico.nombre}</h4>
                <p>📍 ${tecnico.direccion}, ${tecnico.poblado}</p>
                <small style="opacity: 0.6;">Última actualización: ${tecnico.ultima_actualizacion}</small>
            </div>
            <div class="tecnico-status">
                <span class="status-indicator status-${tecnico.estado}"></span>
                <span>${tecnico.estado.charAt(0).toUpperCase() + tecnico.estado.slice(1)}</span>
            </div>
        </div>
    `).join('');
}

function actualizarAnalisis(reportes) {
    // Distribución de incidentes
    const danosFisicos = reportes.filter(r => r.tipo === 'danos_fisicos').length;
    const quemaEquipo = reportes.filter(r => r.tipo === 'quema_equipo').length;
    const corteFibra = reportes.filter(r => r.tipo === 'corte_fibra').length;
    const otro = reportes.filter(r => r.tipo === 'otro').length;
    
    document.getElementById('danos-fisicos').textContent = danosFisicos;
    document.getElementById('quema-equipo').textContent = quemaEquipo;
    document.getElementById('corte-fibra').textContent = corteFibra;
    document.getElementById('otro').textContent = otro;
    
    // Técnicos más activos
    const reportesPorTecnico = {};
    reportes.forEach(reporte => {
        if (!reportesPorTecnico[reporte.tecnico]) {
            reportesPorTecnico[reporte.tecnico] = 0;
        }
        reportesPorTecnico[reporte.tecnico]++;
    });
    
    const tecnicosListDiv = document.getElementById('tecnicos-activos-list');
    if (Object.keys(reportesPorTecnico).length === 0) {
        tecnicosListDiv.innerHTML = '<p style="opacity: 0.6;">No hay datos disponibles</p>';
    } else {
        tecnicosListDiv.innerHTML = Object.entries(reportesPorTecnico)
            .sort((a, b) => b[1] - a[1])
            .map(([tecnico, count]) => `
                <div style="display: flex; justify-content: space-between; padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.1);">
                    <span>${tecnico}</span>
                    <span style="color: #00eaff; font-weight: bold;">${count} reportes</span>
                </div>
            `).join('');
    }
}

function showSection(section) {
    // Hide all sections
    document.querySelectorAll('main section').forEach(sec => {
        sec.style.display = 'none';
    });
    
    // Show selected section
    document.getElementById(section + '-section').style.display = 'block';
    
    // Update nav active state
    document.querySelectorAll('nav li').forEach(li => {
        li.style.background = 'transparent';
    });
    event.target.style.background = 'rgba(255, 255, 255, 0.15)';
}

function viewReport(reportId) {
    const reportes = JSON.parse(localStorage.getItem('reportes')) || [];
    const reporte = reportes.find(r => r.id === reportId);
    
    if (reporte) {
        alert(`Detalles del Reporte #${reporte.id}\n\n` +
              `Técnico: ${reporte.tecnico}\n` +
              `Tipo: ${reporte.tipo.replace('_', ' ').charAt(0).toUpperCase() + reporte.tipo.slice(1)}\n` +
              `Descripción: ${reporte.descripcion}\n` +
              `Ubicación: ${reporte.ubicacion}\n` +
              `Fecha: ${reporte.fecha}\n` +
              `Estado: ${reporte.estado.charAt(0).toUpperCase() + reporte.estado.slice(1)}`);
    }
}
