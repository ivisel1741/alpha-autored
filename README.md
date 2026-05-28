# Sistema de Automatización de Redes

Aplicación web Flask para gestión de reportes técnicos y automatización de procesos de configuración de equipos de redes.

## 🚀 Características

### 🔐 Sistema de Autenticación
- **Login diferenciado**: Acceso separado para Administradores y Técnicos
- **Gestión de sesiones**: Control de acceso seguro por roles

### 👨‍💻 Panel del Técnico (Usuario)
- 📋 **Creación de Reportes**: Registro de incidentes (daños físicos, quema de equipo, corte de fibra)
- ⚙️ **Buscador de Scripts**: Descarga de scripts de automatización
- 📍 **Registro de Ubicación**: Actualización de posición en tiempo real
- 📊 **Resumen de Actividad**: Estadísticas personales

### 👨‍💼 Panel del Administrador (Supervisor)
- 📊 **Dashboard Principal**: Vista general con estadísticas en tiempo real
- 📋 **Gestión de Reportes**: Visualización y seguimiento de todos los reportes
- 👥 **Monitoreo de Técnicos**: Lista de técnicos activos con ubicación
- 📈 **Análisis y Estadísticas**: Distribución de incidentes y métricas

## 🛠️ Instalación

### Prerrequisitos
- Python 3.7+
- pip (gestor de paquetes de Python)

### Pasos de Instalación

1. **Clonar o descargar el proyecto**
   ```bash
   cd c:/servidor_xampp/htdocs/Alphared
   ```

2. **Crear entorno virtual (recomendado)**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

3. **Instalar dependencias**
   ```bash
   pip install -r requirements.txt
   ```

4. **Iniciar la aplicación**
   ```bash
   python app.py
   ```

5. **Acceder a la aplicación**
   - Abre tu navegador web
   - Navega a `http://localhost:5000`

## 🔑 Credenciales de Demostración

### Administrador
- **Usuario**: `admin`
- **Contraseña**: `admin123`

### Técnicos
- **Usuario**: `tecnico1`
- **Contraseña**: `tec123`

- **Usuario**: `tecnico2`
- **Contraseña**: `tec456`

## 📁 Estructura del Proyecto

```
Alphared/
├── app.py                 # Aplicación principal Flask
├── requirements.txt       # Dependencias del proyecto
├── README.md             # Documentación
├── templates/            # Plantillas HTML
│   ├── index.html        # Página principal
│   ├── login.html        # Formulario de login
│   ├── usuario.html      # Panel del técnico
│   └── admin.html        # Panel del administrador
├── static/               # Archivos estáticos
├── Estilos.Css/          # Hojas de estilo CSS
│   ├── index.css         # Estilos página principal
│   ├── LoginAdm.css     # Estilos login
│   ├── usuario.css       # Estilos panel técnico
│   └── admin_panel.css   # Estilos panel admin
├── Html/                 # Archivos HTML originales
├── Codigo.js/            # Scripts JavaScript
└── DbAlphared/           # Base de datos (si aplica)
```

## 🎨 Estilos y Diseño

La aplicación mantiene la consistencia visual con los estilos existentes:

- **index.css**: Estilos para la página principal con animaciones WiFi
- **LoginAdm.css**: Diseño moderno para formulario de login
- **usuario.css**: Interfaz para técnicos con fondo animado
- **admin_panel.css**: Layout tipo dashboard para administradores

## 🔧 Funcionalidades Técnicas

### Rutas de la Aplicación
- `/` - Página principal
- `/login` - Formulario de autenticación
- `/usuario` - Panel del técnico (protegido)
- `/admin` - Panel del administrador (protegido)
- `/crear_reporte` - API para crear reportes
- `/registrar_ubicacion` - API para actualizar ubicación
- `/descargar_script/<script_nombre>` - Descarga de scripts
- `/logout` - Cierre de sesión

### Gestión de Datos
- **Sesiones**: Manejo de autenticación y roles
- **Reportes**: Almacenamiento en memoria (para producción usar base de datos)
- **Técnicos**: Registro de ubicación y estado

## 🚀 Para Producción

### Consideraciones de Seguridad
1. **Cambiar clave secreta**: Modificar `app.secret_key` en `app.py`
2. **Base de datos**: Implementar persistencia con MySQL/PostgreSQL
3. **HTTPS**: Configurar SSL/TLS
4. **Validación**: Implementar validación de entrada más robusta

### Mejoras Futuras
- Integración con base de datos real
- Sistema de notificaciones en tiempo real (WebSocket)
- Mapas interactivos para ubicación de técnicos
- Sistema de asignación automática de tareas
- Reportes PDF y exportación de datos

## 📞 Soporte

Para soporte técnico o reportar problemas:
- Revisar la consola de la aplicación para errores
- Verificar que todos los archivos CSS estén accesibles
- Confirmar que las dependencias estén instaladas correctamente

---

**Desarrollado con Flask, HTML5, CSS3 y JavaScript**
