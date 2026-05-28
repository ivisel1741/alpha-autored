// Verificar autenticación
window.onload = function() {
    const currentUser = sessionStorage.getItem('currentUser');
    if (!currentUser) {
        window.location.href = 'Login.html';
        return;
    }
    
    const user = JSON.parse(currentUser);
    document.getElementById('nombre-usuario').textContent = user.nombre;
    
    // Actualizar estadísticas
    actualizarEstadisticas();
};

// Función de búsqueda para scripts
document.getElementById('search-scripts').addEventListener('input', function(e) {
    const searchTerm = e.target.value.toLowerCase();
    const scriptItems = document.querySelectorAll('.script-item');
    
    scriptItems.forEach(item => {
        const scriptName = item.textContent.toLowerCase();
        if (scriptName.includes(searchTerm)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
});

function crearReporte(event) {
    event.preventDefault();
    
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const reportes = JSON.parse(localStorage.getItem('reportes')) || [];
    
    const reporte = {
        id: reportes.length + 1,
        tecnico: currentUser.nombre,
        tipo: document.getElementById('tipo-reporte').value,
        descripcion: document.getElementById('descripcion').value,
        ubicacion: document.getElementById('ubicacion-reporte').value,
        fecha: new Date().toLocaleString('es-ES'),
        estado: 'pendiente'
    };
    
    reportes.push(reporte);
    localStorage.setItem('reportes', JSON.stringify(reportes));
    
    // Limpiar formulario
    document.getElementById('reporte-form').reset();
    
    // Mostrar mensaje
    mostrarFlash('✅ Reporte creado exitosamente');
    
    // Actualizar estadísticas
    actualizarEstadisticas();
}

function registrarUbicacion(event) {
    event.preventDefault();
    
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const tecnicosActivos = JSON.parse(localStorage.getItem('tecnicosActivos')) || [];
    
    const direccion = document.getElementById('direccion').value;
    const poblado = document.getElementById('poblado').value;
    
    // Actualizar o agregar ubicación del técnico
    const tecnicoExistente = tecnicosActivos.find(t => t.nombre === currentUser.nombre);
    
    if (tecnicoExistente) {
        tecnicoExistente.direccion = direccion;
        tecnicoExistente.poblado = poblado;
        tecnicoExistente.ultima_actualizacion = new Date().toLocaleString('es-ES');
    } else {
        tecnicosActivos.push({
            nombre: currentUser.nombre,
            direccion: direccion,
            poblado: poblado,
            ultima_actualizacion: new Date().toLocaleString('es-ES'),
            estado: 'activo'
        });
    }
    
    localStorage.setItem('tecnicosActivos', JSON.stringify(tecnicosActivos));
    
    // Limpiar formulario
    document.getElementById('ubicacion-form').reset();
    
    // Mostrar mensaje
    mostrarFlash('✅ Ubicación registrada exitosamente');
}

function descargarScript(scriptNombre) {
    // Simular descarga
    mostrarFlash(`✅ Script "${scriptNombre}" descargado`);
    
    // Actualizar contador de scripts descargados
    let scriptsCount = parseInt(localStorage.getItem('scriptsDescargados') || '0');
    scriptsCount++;
    localStorage.setItem('scriptsDescargados', scriptsCount.toString());
    
    actualizarEstadisticas();
}

function mostrarFlash(message) {
    const flashDiv = document.getElementById('flash-message');
    flashDiv.textContent = message;
    flashDiv.style.display = 'block';
    flashDiv.style.animation = 'slideIn 0.3s ease';
    
    setTimeout(() => {
        flashDiv.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            flashDiv.style.display = 'none';
        }, 300);
    }, 3000);
}

function actualizarEstadisticas() {
    const currentUser = JSON.parse(sessionStorage.getItem('currentUser'));
    const reportes = JSON.parse(localStorage.getItem('reportes')) || [];
    
    // Contar reportes del técnico actual
    const reportesHoy = reportes.filter(r => 
        r.tecnico === currentUser.nombre && 
        new Date(r.fecha).toDateString() === new Date().toDateString()
    ).length;
    
    // Actualizar estadísticas en la vista
    const statNumbers = document.querySelectorAll('.stat-number');
    if (statNumbers.length >= 3) {
        statNumbers[0].textContent = reportesHoy;
        statNumbers[1].textContent = localStorage.getItem('scriptsDescargados') || '0';
    }
}
