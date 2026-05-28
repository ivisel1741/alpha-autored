#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Módulo de conexión a base de datos MySQL para AlphaRed
Gestiona la conexión y operaciones con la base de datos alphareddb
"""

import mysql.connector
from mysql.connector import Error
import hashlib
import logging
from datetime import datetime
from typing import List, Dict, Optional, Tuple

# Configuración de logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class DatabaseManager:
    """Clase para gestionar la conexión y operaciones con la base de datos MySQL"""
    
    def __init__(self):
        self.connection = None
        self.config = {
            'host': 'localhost',
            'database': 'alphareddb',
            'user': 'root',
            'password': '',
            'port': 3306,
            'charset': 'utf8mb4',
            'collation': 'utf8mb4_general_ci'
        }
    
    def connect(self) -> bool:
        """Establece conexión con la base de datos"""
        try:
            self.connection = mysql.connector.connect(**self.config)
            if self.connection.is_connected():
                logger.info("Conexión exitosa a la base de datos MySQL")
                return True
        except Error as e:
            logger.error(f"Error al conectar a MySQL: {e}")
            return False
        return False
    
    def disconnect(self):
        """Cierra la conexión con la base de datos"""
        if self.connection and self.connection.is_connected():
            self.connection.close()
            logger.info("Conexión cerrada")
    
    def execute_query(self, query: str, params: tuple = None) -> List[Dict]:
        """Ejecuta una consulta SELECT y devuelve los resultados"""
        if not self.connection or not self.connection.is_connected():
            if not self.connect():
                return []
        
        try:
            cursor = self.connection.cursor(dictionary=True)
            cursor.execute(query, params)
            result = cursor.fetchall()
            cursor.close()
            return result
        except Error as e:
            logger.error(f"Error en consulta SELECT: {e}")
            return []
    
    def execute_update(self, query: str, params: tuple = None) -> bool:
        """Ejecuta una consulta INSERT/UPDATE/DELETE"""
        if not self.connection or not self.connection.is_connected():
            if not self.connect():
                return False
        
        try:
            cursor = self.connection.cursor()
            cursor.execute(query, params)
            self.connection.commit()
            affected_rows = cursor.rowcount
            cursor.close()
            return affected_rows > 0
        except Error as e:
            logger.error(f"Error en consulta UPDATE: {e}")
            return False
    
    def execute_insert(self, query: str, params: tuple = None) -> Optional[int]:
        """Ejecuta una consulta INSERT y devuelve el ID generado"""
        if not self.connection or not self.connection.is_connected():
            if not self.connect():
                return None
        
        try:
            cursor = self.connection.cursor()
            cursor.execute(query, params)
            self.connection.commit()
            last_id = cursor.lastrowid
            cursor.close()
            return last_id
        except Error as e:
            logger.error(f"Error en consulta INSERT: {e}")
            return None

class UserManager:
    """Gestiona las operaciones de usuarios"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def authenticate_user(self, username: str, password: str) -> Optional[Dict]:
        """Autentica un usuario y devuelve sus datos"""
        query = """
        SELECT id_usuario, nombre, usuario, contraseña, rol, fecha_registro
        FROM usuarios 
        WHERE usuario = %s AND contraseña = %s
        """
        result = self.db.execute_query(query, (username, password))
        
        if result:
            user = result[0]
            # Registrar sesión
            self.log_session(user['id_usuario'])
            return user
        return None
    
    def log_session(self, user_id: int) -> bool:
        """Registra una nueva sesión de usuario"""
        query = "INSERT INTO sesiones (id_usuario, fecha) VALUES (%s, %s)"
        return self.db.execute_insert(query, (user_id, datetime.now())) is not None
    
    def get_all_users(self) -> List[Dict]:
        """Obtiene todos los usuarios"""
        query = """
        SELECT id_usuario, nombre, usuario, rol, fecha_registro
        FROM usuarios 
        ORDER BY nombre
        """
        return self.db.execute_query(query)
    
    def create_user(self, nombre: str, usuario: str, contraseña: str, rol: str) -> bool:
        """Crea un nuevo usuario"""
        query = """
        INSERT INTO usuarios (nombre, usuario, contraseña, rol, fecha_registro)
        VALUES (%s, %s, %s, %s, %s)
        """
        return self.db.execute_insert(query, (nombre, usuario, contraseña, rol, datetime.now())) is not None

class EquipmentManager:
    """Gestiona las operaciones de equipos"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def get_all_equipment(self) -> List[Dict]:
        """Obtiene todos los equipos"""
        query = """
        SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, 
               mac_address, ubicacion, estado, fecha_registro
        FROM equipos 
        ORDER BY nombre_equipo
        """
        return self.db.execute_query(query)
    
    def get_equipment_by_id(self, equipment_id: int) -> Optional[Dict]:
        """Obtiene un equipo por su ID"""
        query = """
        SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, 
               mac_address, ubicacion, estado, fecha_registro
        FROM equipos 
        WHERE id_equipo = %s
        """
        result = self.db.execute_query(query, (equipment_id,))
        return result[0] if result else None
    
    def create_equipment(self, nombre_equipo: str, tipo_equipo: str, 
                        direccion_ip: str, mac_address: str = None, 
                        ubicacion: str = None) -> bool:
        """Crea un nuevo equipo"""
        query = """
        INSERT INTO equipos (nombre_equipo, tipo_equipo, direccion_ip, 
                             mac_address, ubicacion, estado, fecha_registro)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        return self.db.execute_insert(query, (nombre_equipo, tipo_equipo, 
                                              direccion_ip, mac_address, 
                                              ubicacion, 'Activo', 
                                              datetime.now())) is not None
    
    def update_equipment_status(self, equipment_id: int, estado: str) -> bool:
        """Actualiza el estado de un equipo"""
        query = "UPDATE equipos SET estado = %s WHERE id_equipo = %s"
        return self.db.execute_update(query, (estado, equipment_id))

class ConfigurationManager:
    """Gestiona las configuraciones de equipos"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def save_configuration(self, equipment_id: int, user_id: int, 
                         comando: str, resultado: str = None) -> bool:
        """Guarda una configuración de equipo"""
        query = """
        INSERT INTO configuraciones (id_equipo, id_usuario, comando, 
                                   resultado, fecha_configuracion)
        VALUES (%s, %s, %s, %s, %s)
        """
        return self.db.execute_insert(query, (equipment_id, user_id, comando, 
                                              resultado, datetime.now())) is not None
    
    def get_configurations_by_equipment(self, equipment_id: int) -> List[Dict]:
        """Obtiene las configuraciones de un equipo"""
        query = """
        SELECT c.id_configuracion, c.comando, c.resultado, c.fecha_configuracion,
               u.nombre as nombre_usuario
        FROM configuraciones c
        JOIN usuarios u ON c.id_usuario = u.id_usuario
        WHERE c.id_equipo = %s
        ORDER BY c.fecha_configuracion DESC
        """
        return self.db.execute_query(query, (equipment_id,))

class BackupManager:
    """Gestiona los respaldos de configuraciones"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def save_backup(self, equipment_id: int, nombre_archivo: str, 
                   ruta_archivo: str) -> bool:
        """Guarda un registro de respaldo"""
        query = """
        INSERT INTO respaldos (id_equipo, nombre_archivo, ruta_archivo, fecha_respaldo)
        VALUES (%s, %s, %s, %s)
        """
        return self.db.execute_insert(query, (equipment_id, nombre_archivo, 
                                              ruta_archivo, datetime.now())) is not None
    
    def get_backups_by_equipment(self, equipment_id: int) -> List[Dict]:
        """Obtiene los respaldos de un equipo"""
        query = """
        SELECT id_respaldo, nombre_archivo, ruta_archivo, fecha_respaldo
        FROM respaldos 
        WHERE id_equipo = %s
        ORDER BY fecha_respaldo DESC
        """
        return self.db.execute_query(query, (equipment_id,))

class LogManager:
    """Gestiona los logs del sistema"""
    
    def __init__(self, db_manager: DatabaseManager):
        self.db = db_manager
    
    def log_action(self, user_id: int, accion: str) -> bool:
        """Registra una acción en el log"""
        query = "INSERT INTO logs (id_usuario, accion, fecha_hora) VALUES (%s, %s, %s)"
        return self.db.execute_insert(query, (user_id, accion, datetime.now())) is not None
    
    def get_recent_logs(self, limit: int = 50) -> List[Dict]:
        """Obtiene los logs más recientes"""
        query = """
        SELECT l.id_log, l.accion, l.fecha_hora, u.nombre as nombre_usuario
        FROM logs l
        LEFT JOIN usuarios u ON l.id_usuario = u.id_usuario
        ORDER BY l.fecha_hora DESC
        LIMIT %s
        """
        return self.db.execute_query(query, (limit,))

# Instancias globales para fácil acceso
db_manager = DatabaseManager()
user_manager = UserManager(db_manager)
equipment_manager = EquipmentManager(db_manager)
config_manager = ConfigurationManager(db_manager)
backup_manager = BackupManager(db_manager)
log_manager = LogManager(db_manager)

def initialize_database():
    """Inicializa la conexión a la base de datos"""
    return db_manager.connect()

if __name__ == "__main__":
    # Prueba de conexión
    if initialize_database():
        print("✅ Conexión exitosa a la base de datos")
        
        # Prueba de consulta
        users = user_manager.get_all_users()
        print(f"📊 Usuarios encontrados: {len(users)}")
        
        for user in users:
            print(f"  - {user['nombre']} ({user['rol']})")
        
        db_manager.disconnect()
    else:
        print("❌ Error al conectar a la base de datos")
