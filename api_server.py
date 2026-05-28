#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
API Server para AlphaRed - Sistema de Automatización de Redes
Proporciona endpoints REST para gestión de usuarios, equipos y automatización
"""

from flask import Flask, request, jsonify, session
from flask_cors import CORS
import json
import logging
from datetime import datetime
from database import initialize_database, user_manager, equipment_manager, config_manager, log_manager
from network_automation import network_automation, get_network_status_report

app = Flask(__name__)
app.secret_key = 'alpha_red_secret_key_2024'
CORS(app)

# Configurar logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Inicializar base de datos
if not initialize_database():
    logger.error("No se pudo inicializar la base de datos")
else:
    logger.info("Base de datos inicializada correctamente")

@app.route('/api/login', methods=['POST'])
def login():
    """Endpoint de autenticación"""
    try:
        data = request.get_json()
        username = data.get('username')
        password = data.get('password')
        user_type = data.get('user_type')  # 'admin' o 'tecnico'
        
        # Autenticar usuario
        user = user_manager.authenticate_user(username, password)
        
        if user:
            # Verificar que el rol coincida
            role_mapping = {'admin': 'Administrador', 'tecnico': 'Técnico'}
            expected_role = role_mapping.get(user_type)
            
            if user['rol'] == expected_role:
                session['user_id'] = user['id_usuario']
                session['username'] = user['usuario']
                session['nombre'] = user['nombre']
                session['rol'] = user['rol']
                
                # Registrar acción
                log_manager.log_action(user['id_usuario'], f"LOGIN_EXITOSO: {username}")
                
                return jsonify({
                    'success': True,
                    'user': {
                        'id': user['id_usuario'],
                        'nombre': user['nombre'],
                        'rol': user['rol']
                    }
                })
            else:
                return jsonify({'success': False, 'message': 'Tipo de usuario incorrecto'})
        else:
            return jsonify({'success': False, 'message': 'Credenciales incorrectas'})
            
    except Exception as e:
        logger.error(f"Error en login: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/logout', methods=['POST'])
def logout():
    """Endpoint de cierre de sesión"""
    try:
        if 'user_id' in session:
            log_manager.log_action(session['user_id'], f"LOGOUT: {session['username']}")
        
        session.clear()
        return jsonify({'success': True})
        
    except Exception as e:
        logger.error(f"Error en logout: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/equipment', methods=['GET'])
def get_equipment():
    """Obtener todos los equipos"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        equipment_list = equipment_manager.get_all_equipment()
        return jsonify({'success': True, 'equipment': equipment_list})
        
    except Exception as e:
        logger.error(f"Error obteniendo equipos: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/equipment', methods=['POST'])
def create_equipment():
    """Crear nuevo equipo"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        data = request.get_json()
        
        success = equipment_manager.create_equipment(
            data['nombre_equipo'],
            data['tipo_equipo'],
            data['direccion_ip'],
            data.get('mac_address'),
            data.get('ubicacion')
        )
        
        if success:
            log_manager.log_action(session['user_id'], f"CREAR_EQUIPO: {data['nombre_equipo']}")
            return jsonify({'success': True})
        else:
            return jsonify({'success': False, 'message': 'Error creando equipo'})
            
    except Exception as e:
        logger.error(f"Error creando equipo: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/network/command', methods=['POST'])
def execute_network_command():
    """Ejecutar comando de red"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        data = request.get_json()
        ip = data['ip']
        device_type = data['device_type']
        command = data['command']
        
        result = network_automation.execute_network_command(
            ip, device_type, command, session['user_id']
        )
        
        return jsonify(result)
        
    except Exception as e:
        logger.error(f"Error ejecutando comando: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/network/backup', methods=['POST'])
def backup_configuration():
    """Realizar backup de configuración"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        data = request.get_json()
        ip = data['ip']
        device_type = data['device_type']
        
        device = network_automation.get_device(ip, device_type)
        
        if device.connect():
            try:
                result = device.backup_configuration(session['user_id'])
                return jsonify(result)
            finally:
                device.disconnect()
        else:
            return jsonify({'success': False, 'message': 'No se pudo conectar al dispositivo'})
            
    except Exception as e:
        logger.error(f"Error en backup: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/reports', methods=['GET'])
def get_reports():
    """Obtener reportes"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        # Obtener configuraciones recientes
        query = """
        SELECT c.id_configuracion, c.comando, c.resultado, c.fecha_configuracion,
               e.nombre_equipo, e.direccion_ip, u.nombre as nombre_usuario
        FROM configuraciones c
        JOIN equipos e ON c.id_equipo = e.id_equipo
        JOIN usuarios u ON c.id_usuario = u.id_usuario
        ORDER BY c.fecha_configuracion DESC
        LIMIT 50
        """
        
        if not db_manager.connect():
            return jsonify({'success': False, 'message': 'Error de base de datos'})
        
        try:
            reports = db_manager.execute_query(query)
            return jsonify({'success': True, 'reports': reports})
        finally:
            db_manager.disconnect()
            
    except Exception as e:
        logger.error(f"Error obteniendo reportes: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard_data():
    """Obtener datos del dashboard"""
    try:
        if 'user_id' not in session:
            return jsonify({'success': False, 'message': 'No autenticado'})
        
        # Obtener reporte de estado de red
        network_report = get_network_status_report()
        
        # Obtener logs recientes
        recent_logs = log_manager.get_recent_logs(20)
        
        # Obtener configuraciones recientes
        if not db_manager.connect():
            return jsonify({'success': False, 'message': 'Error de base de datos'})
        
        try:
            query = """
            SELECT COUNT(*) as total,
                   SUM(CASE WHEN fecha_configuracion >= CURDATE() THEN 1 ELSE 0 END) as today
            FROM configuraciones
            """
            config_stats = db_manager.execute_query(query)[0]
        finally:
            db_manager.disconnect()
        
        return jsonify({
            'success': True,
            'network_status': network_report,
            'recent_logs': recent_logs,
            'config_stats': config_stats
        })
        
    except Exception as e:
        logger.error(f"Error en dashboard: {e}")
        return jsonify({'success': False, 'message': 'Error del servidor'})

if __name__ == '__main__':
    print("🚀 Iniciando API Server - AlphaRed")
    print("📡 Servidor disponible en: http://localhost:5000")
    print("🔧 Endpoints disponibles:")
    print("  POST /api/login - Autenticación")
    print("  GET  /api/equipment - Lista de equipos")
    print("  POST /api/equipment - Crear equipo")
    print("  POST /api/network/command - Ejecutar comando")
    print("  POST /api/network/backup - Backup configuración")
    print("  GET  /api/reports - Reportes")
    print("  GET  /api/dashboard - Dashboard")
    
    app.run(host='0.0.0.0', port=5000, debug=True)
