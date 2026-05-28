# AlphaRed - Sistema de Automatización de Redes con Base de Datos

Sistema completo de gestión y automatización de redes con conexión a base de datos MySQL, autenticación de usuarios y comandos de configuración de equipos.

## 🚀 Características Principales

### 🔐 **Sistema de Autenticación**
- Login diferenciado para Administradores y Técnicos
- Conexión directa a base de datos MySQL
- Gestión de sesiones y logs de acceso

### 🌐 **Gestión de Equipos**
- Registro de Routers, Switches, ONTs
- Monitorización de estado y ubicación
- Configuración remota via SSH

### ⚙️ **Automatización de Red**
- Ejecución de comandos remotos
- Backup automático de configuraciones
- Reinicio de servicios y interfaces
- Diagnóstico de red

### 📊 **Panel de Control**
- Dashboard en tiempo real
- Reportes y estadísticas
- Logs del sistema
- Gestión de respaldos

## 📁 Estructura del Proyecto

```
Alphared/
├── 🐍 Scripts Python
│   ├── database.py           # Conexión y gestión MySQL
│   ├── network_automation.py # Automatización de red
│   └── api_server.py         # Servidor API Flask
├── 🌐 Interfaces Web
│   ├── Html/
│   │   ├── Login_DB.html     # Login con BD
│   │   ├── Usuario_DB.html   # Panel técnico (pendiente)
│   │   └── Admin_DB.html     # Panel admin (pendiente)
├── 🎨 Estilos CSS
│   └── Estilos.Css/
│       ├── LoginAdm.css      # Estilos login
│       ├── usuario.css       # Estilos técnico
│       └── admin_panel.css   # Estilos admin
├── 📱 JavaScript
│   └── Codigo.js/
│       └── api_client.js     # Cliente API
├── 🗄️ Base de Datos
│   └── DbAlphared/
│       └── alphareddb (1).sql # Script SQL
└── 📋 Configuración
    └── requirements.txt       # Dependencias Python
```

## 🛠️ Instalación y Configuración

### 1. **Prerrequisitos**
- Python 3.7+
- MySQL/MariaDB Server
- XAMPP (opcional, para MySQL)

### 2. **Configurar Base de Datos**

```bash
# Importar la base de datos
mysql -u root -p < DbAlphared/alphareddb\ \(1\).sql
```

**Usuarios predefinidos:**
- **Admin**: Usuario `1`, Contraseña `Linda1741`
- **Técnico**: Usuario `2`, Contraseña `Holamundo`

### 3. **Instalar Dependencias Python**

```bash
pip install -r requirements.txt
```

### 4. **Iniciar el Servidor API**

```bash
python api_server.py
```

El servidor se iniciará en: `http://localhost:5000`

### 5. **Acceder al Sistema**

Abre en tu navegador: `Html/Login_DB.html`

## 🔧 Comandos de Automatización

### **Comandos de Router**
```python
# Obtener estado de interfaces
router.get_interface_status()

# Reiniciar interfaz específica
router.restart_interface("GigabitEthernet0/1")

# Backup de configuración
router.backup_configuration(user_id)
```

### **Comandos de Switch**
```python
# Información de VLANs
switch.get_vlan_info()

# Tabla de direcciones MAC
switch.get_mac_address_table()

# Reiniciar puerto
switch.restart_port("FastEthernet0/1")
```

### **Comandos de ONT**
```python
# Información óptica
ont.get_optical_info()

# Reiniciar ONT
ont.reset_ont()
```

## 📡 API Endpoints

### **Autenticación**
- `POST /api/login` - Iniciar sesión
- `POST /api/logout` - Cerrar sesión

### **Gestión de Equipos**
- `GET /api/equipment` - Listar equipos
- `POST /api/equipment` - Crear equipo

### **Automatización**
- `POST /api/network/command` - Ejecutar comando
- `POST /api/network/backup` - Backup configuración

### **Reportes**
- `GET /api/reports` - Obtener reportes
- `GET /api/dashboard` - Datos dashboard

## 💻 Ejemplos de Uso

### **1. Conectar a un Router**
```python
from network_automation import Router

router = Router("192.168.1.1", "admin", "password")
if router.connect():
    status = router.get_interface_status()
    print(status)
    router.disconnect()
```

### **2. Ejecutar Comando via API**
```javascript
// En el frontend
const result = await alphaRedAPI.executeNetworkCommand(
    "192.168.1.1", 
    "router", 
    "show ip interface brief"
);

if (result.success) {
    console.log("Comando ejecutado:", result.output);
}
```

### **3. Backup Automático**
```python
# Backup de todos los equipos activos
equipment_list = equipment_manager.get_all_equipment()
for equipment in equipment_list:
    if equipment['estado'] == 'Activo':
        device = create_device_from_database(equipment)
        if device.connect():
            device.backup_configuration(user_id)
            device.disconnect()
```

## 🔍 Estructura de la Base de Datos

### **Tablas Principales**

**usuarios**: Gestión de usuarios y roles
- `id_usuario`, `nombre`, `usuario`, `contraseña`, `rol`

**equipos**: Inventario de equipos de red
- `id_equipo`, `nombre_equipo`, `tipo_equipo`, `direccion_ip`, `estado`

**configuraciones**: Historial de configuraciones
- `id_configuracion`, `id_equipo`, `id_usuario`, `comando`, `resultado`

**logs**: Registro de acciones del sistema
- `id_log`, `id_usuario`, `accion`, `fecha_hora`

**respaldos**: Gestión de backups
- `id_respaldo`, `id_equipo`, `nombre_archivo`, `ruta_archivo`

## 🚨 Seguridad

- **Conexiones SSH**: Usar certificados en producción
- **Contraseñas**: Encriptar en base de datos
- **API**: Implementar tokens JWT
- **Logs**: Auditoría completa de acciones

## 🔄 Flujo de Trabajo

1. **Inicio**: Usuario ingresa credenciales en `Login_DB.html`
2. **Autenticación**: API verifica en base de datos MySQL
3. **Redirección**: Según rol (Admin/Técnico)
4. **Operaciones**: Gestión de equipos y comandos
5. **Registro**: Todas las acciones se guardan en logs

## 🐛 Solución de Problemas

### **Error de Conexión MySQL**
```bash
# Verificar servicio MySQL
sudo systemctl status mysql

# Reiniciar si es necesario
sudo systemctl restart mysql
```

### **Error de Importación**
```bash
# Instalar dependencias faltantes
pip install mysql-connector-python paramiko flask-cors
```

### **Error de Conexión SSH**
- Verificar que el dispositivo esté accesible
- Confirmar credenciales SSH
- Revisar configuración de firewall

## 📈 Monitoreo y Logs

El sistema registra automáticamente:
- Intentos de login (exitosos/fallidos)
- Comandos ejecutados en equipos
- Cambios de estado
- Creación/eliminación de equipos

## 🔄 Actualizaciones Futuras

- [ ] Integración con SNMP
- [ ] Mapa de red interactivo
- [ ] Alertas automáticas
- [ ] Móviles responsive
- [ ] Reportes PDF

## 📞 Soporte

Para soporte técnico:
1. Revisar logs del servidor API
2. Verificar conexión a base de datos
3. Confirmar estado de equipos de red
4. Revisar consola del navegador para errores JavaScript

---

**Desarrollado con Python, Flask, MySQL, SSH y JavaScript**  
**Compatible con Routers, Switches y ONTs de diferentes fabricantes**
