// Cliente API para AlphaRed - Sistema de Automatización de Redes
class AlphaRedAPI {
    constructor() {
        this.baseURL = 'http://localhost:5000/api';
        this.currentUser = null;
    }

    // Métodos de autenticación
    async login(username, password, userType) {
        try {
            const response = await fetch(`${this.baseURL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    username: username,
                    password: password,
                    user_type: userType
                })
            });

            const data = await response.json();
            
            if (data.success) {
                this.currentUser = data.user;
                sessionStorage.setItem('currentUser', JSON.stringify({
                    id: data.user.id,
                    nombre: data.user.nombre,
                    rol: data.user.rol,
                    username: username
                }));
                return { success: true, user: data.user };
            } else {
                return { success: false, message: data.message };
            }
        } catch (error) {
            console.error('Error de login:', error);
            return { success: false, message: 'Error de conexión con el servidor' };
        }
    }

    async logout() {
        try {
            await fetch(`${this.baseURL}/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
        } catch (error) {
            console.error('Error de logout:', error);
        } finally {
            this.currentUser = null;
            sessionStorage.removeItem('currentUser');
        }
    }

    // Métodos de gestión de equipos
    async getEquipment() {
        try {
            const response = await fetch(`${this.baseURL}/equipment`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error obteniendo equipos:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    async createEquipment(equipmentData) {
        try {
            const response = await fetch(`${this.baseURL}/equipment`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(equipmentData)
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error creando equipo:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    // Métodos de automatización de red
    async executeNetworkCommand(ip, deviceType, command) {
        try {
            const response = await fetch(`${this.baseURL}/network/command`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ip: ip,
                    device_type: deviceType,
                    command: command
                })
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error ejecutando comando:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    async backupConfiguration(ip, deviceType) {
        try {
            const response = await fetch(`${this.baseURL}/network/backup`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ip: ip,
                    device_type: deviceType
                })
            });

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error en backup:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    // Métodos de reportes
    async getReports() {
        try {
            const response = await fetch(`${this.baseURL}/reports`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error obteniendo reportes:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    // Métodos del dashboard
    async getDashboardData() {
        try {
            const response = await fetch(`${this.baseURL}/dashboard`);
            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error obteniendo dashboard:', error);
            return { success: false, message: 'Error de conexión' };
        }
    }

    // Métodos de utilidad
    getCurrentUser() {
        if (!this.currentUser) {
            const userData = sessionStorage.getItem('currentUser');
            if (userData) {
                this.currentUser = JSON.parse(userData);
            }
        }
        return this.currentUser;
    }

    isAuthenticated() {
        return this.getCurrentUser() !== null;
    }

    isAdmin() {
        const user = this.getCurrentUser();
        return user && user.rol === 'Administrador';
    }

    isTechnician() {
        const user = this.getCurrentUser();
        return user && user.rol === 'Técnico';
    }

    // Método para verificar autenticación y redirigir si es necesario
    requireAuth() {
        if (!this.isAuthenticated()) {
            window.location.href = 'Login_DB.html';
            return false;
        }
        return true;
    }

    // Método para mostrar mensajes flash
    showFlashMessage(message, type = 'success') {
        const flashDiv = document.createElement('div');
        flashDiv.className = `flash-message flash-${type}`;
        flashDiv.textContent = message;
        flashDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px;
            border-radius: 8px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            background: ${type === 'success' ? '#28a745' : '#dc3545'};
            color: white;
        `;

        document.body.appendChild(flashDiv);

        setTimeout(() => {
            flashDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => {
                document.body.removeChild(flashDiv);
            }, 300);
        }, 3000);
    }

    // Método para formatear fechas
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString('es-ES', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Método para formatear estado de equipos
    formatEquipmentStatus(status) {
        const statusMap = {
            'Activo': { class: 'status-active', text: '🟢 Activo' },
            'Inactivo': { class: 'status-inactive', text: '🔴 Inactivo' },
            'Mantenimiento': { class: 'status-maintenance', text: '🟡 Mantenimiento' }
        };
        return statusMap[status] || { class: 'status-unknown', text: '❓ Desconocido' };
    }

    // Método para formatear tipo de equipo
    formatEquipmentType(type) {
        const typeMap = {
            'Router': '🌐 Router',
            'Switch': '🔀 Switch',
            'ONT': '💡 ONT',
            'Otro': '📦 Otro'
        };
        return typeMap[type] || type;
    }
}

// Instancia global de la API
const alphaRedAPI = new AlphaRedAPI();

// Funciones de utilidad globales
function showError(message) {
    alphaRedAPI.showFlashMessage(message, 'error');
}

function showSuccess(message) {
    alphaRedAPI.showFlashMessage(message, 'success');
}

function confirmAction(message) {
    return confirm(message);
}

// Animaciones CSS
const flashStyles = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .flash-message {
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        font-weight: 500;
    }
`;

// Agregar estilos flash si no existen
if (!document.getElementById('flash-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'flash-styles';
    styleElement.textContent = flashStyles;
    document.head.appendChild(styleElement);
}

// Exportar para uso global
window.AlphaRedAPI = AlphaRedAPI;
window.alphaRedAPI = alphaRedAPI;
