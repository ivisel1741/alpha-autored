document.addEventListener("DOMContentLoaded", () => {
    cargarUsuarios();

    // 1. Manejar actualización de Mi Perfil
    document.getElementById('form-perfil').addEventListener('submit', (e) => {
        e.preventDefault();
        const nombre = document.getElementById('mi_nombre').value;
        const usuario = document.getElementById('mi_usuario').value;
        const password = document.getElementById('mi_password').value;

        // Aquí harías fetch('api/actualizar_perfil.php', { method: 'POST', body: ... })
        console.log("Actualizando perfil:", { nombre, usuario, password });
        alert("Tu perfil ha sido actualizado correctamente.");
        document.getElementById('mi_password').value = ''; // Limpiar campo de password
    });

    // 2. Manejar creación de Nuevo Usuario
    document.getElementById('form-nuevo-usuario').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const nuevoUser = {
            nombre: document.getElementById('nuevo_nombre').value,
            usuario: document.getElementById('nuevo_usuario').value,
            contrasena: document.getElementById('nuevo_password').value,
            rol: document.getElementById('nuevo_rol').value
        };

        // Aquí harías fetch('api/guardar_usuario.php', { method: 'POST', body: ... })
        console.log("Registrando nuevo usuario en BD:", nuevoUser);
        alert(`Usuario ${nuevoUser.usuario} creado como ${nuevoUser.rol}.`);
        cerrarModal();
        // cargarUsuarios(); // Recargar la tabla en la vida real
    });
});

// --- Carga de Tabla de Usuarios ---
function cargarUsuarios() {
    // Mock de datos basado en tu tabla USUARIOS (id_usuario, nombre, usuario, rol, fecha_registro)
    const usuarios = [
        { id_usuario: 1, nombre: "Ing. Juan Carlos", usuario: "admin_jc", rol: "Administrador", fecha_registro: "2026-01-10" },
        { id_usuario: 2, nombre: "Roberto Gómez", usuario: "rgomez", rol: "Técnico", fecha_registro: "2026-03-15" },
        { id_usuario: 3, nombre: "Ana Silva", usuario: "asilva", rol: "Técnico", fecha_registro: "2026-06-22" }
    ];

    const tbody = document.getElementById('tabla-usuarios');
    tbody.innerHTML = '';

    usuarios.forEach(user => {
        const claseRol = user.rol === 'Administrador' ? 'rol-admin' : 'rol-tecnico';
        
        // Evitar que el admin activo se elimine a sí mismo
        const btnEliminar = user.id_usuario !== 1 
            ? `<button class="btn-accion delete" title="Eliminar Usuario" onclick="eliminarUsuario(${user.id_usuario})">
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
               </button>` 
            : `<span style="font-size: 11px; color: var(--texto-gris);">Tu cuenta</span>`;

        const fila = `
            <tr>
                <td style="font-weight: 600; color: var(--texto-oscuro);">${user.nombre}</td>
                <td>${user.usuario}</td>
                <td><span class="badge-rol ${claseRol}">${user.rol}</span></td>
                <td style="color: var(--texto-gris); font-size: 13px;">${user.fecha_registro}</td>
                <td>${btnEliminar}</td>
            </tr>
        `;
        tbody.insertAdjacentHTML('beforeend', fila);
    });
}

function eliminarUsuario(id) {
    if(confirm("¿Estás seguro de que deseas revocar el acceso a este usuario?")) {
        console.log("Eliminando id_usuario:", id);
        // fetch(`api/eliminar_usuario.php?id=${id}`, { method: 'POST' })
    }
}

// --- Control del Modal ---
function abrirModal() {
    document.getElementById('form-nuevo-usuario').reset();
    document.getElementById('modal-usuario').classList.add('active');
}

function cerrarModal() {
    document.getElementById('modal-usuario').classList.remove('active');
}