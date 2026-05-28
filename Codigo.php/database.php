<?php
/**
 * Conexión a Base de Datos MySQL - AlphaRed
 * Gestiona la conexión y operaciones con la base de datos alphareddb
 */

class Database {
    private $host = 'localhost';
    private $database = 'alphareddb';
    private $username = 'root';
    private $password = '';
    private $connection;
    
    public function __construct() {
        $this->connect();
    }
    
    private function connect() {
        try {
            $this->connection = new mysqli(
                $this->host, 
                $this->username, 
                $this->password, 
                $this->database
            );
            
            if ($this->connection->connect_error) {
                throw new Exception("Error de conexión: " . $this->connection->connect_error);
            }
            
            $this->connection->set_charset("utf8mb4");
            
        } catch (Exception $e) {
            error_log("Error conectando a la base de datos: " . $e->getMessage());
            throw $e;
        }
    }
    
    public function getConnection() {
        return $this->connection;
    }
    
    public function query($sql, $params = []) {
        try {
            $stmt = $this->connection->prepare($sql);
            
            if ($stmt === false) {
                throw new Exception("Error preparando consulta: " . $this->connection->error);
            }
            
            if (!empty($params)) {
                $types = str_repeat('s', count($params));
                $stmt->bind_param($types, ...$params);
            }
            
            $stmt->execute();
            return $stmt;
            
        } catch (Exception $e) {
            error_log("Error en consulta: " . $e->getMessage());
            throw $e;
        }
    }
    
    public function fetchAll($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        $result = $stmt->get_result();
        return $result->fetch_all(MYSQLI_ASSOC);
    }
    
    public function fetchOne($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        $result = $stmt->get_result();
        return $result->fetch_assoc();
    }
    
    public function insert($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt->insert_id;
    }
    
    public function update($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt->affected_rows;
    }
    
    public function delete($sql, $params = []) {
        $stmt = $this->query($sql, $params);
        return $stmt->affected_rows;
    }
    
    public function __destruct() {
        if ($this->connection) {
            $this->connection->close();
        }
    }
}

/**
 * Gestor de Usuarios
 */
class UserManager {
    private $db;
    
    public function __construct($database) {
        $this->db = $database;
    }
    
    public function authenticate($username, $password) {
        $sql = "SELECT id_usuario, nombre, usuario, rol, fecha_registro 
                FROM usuarios 
                WHERE usuario = ? AND contraseña = ?";
        
        return $this->db->fetchOne($sql, [$username, $password]);
    }
    
    public function logSession($userId) {
        $sql = "INSERT INTO sesiones (id_usuario, fecha) VALUES (?, NOW())";
        return $this->db->insert($sql, [$userId]);
    }
    
    public function getAllUsers() {
        $sql = "SELECT id_usuario, nombre, usuario, rol, fecha_registro 
                FROM usuarios 
                ORDER BY nombre";
        
        return $this->db->fetchAll($sql);
    }
    
    public function createUser($nombre, $usuario, $contraseña, $rol) {
        $sql = "INSERT INTO usuarios (nombre, usuario, contraseña, rol, fecha_registro) 
                VALUES (?, ?, ?, ?, NOW())";
        
        return $this->db->insert($sql, [$nombre, $usuario, $contraseña, $rol]);
    }
}

/**
 * Gestor de Equipos
 */
class EquipmentManager {
    private $db;
    
    public function __construct($database) {
        $this->db = $database;
    }
    
    public function getAllEquipment() {
        $sql = "SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, 
                       mac_address, ubicacion, estado, fecha_registro
                FROM equipos 
                ORDER BY nombre_equipo";
        
        return $this->db->fetchAll($sql);
    }
    
    public function getEquipmentById($equipmentId) {
        $sql = "SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, 
                       mac_address, ubicacion, estado, fecha_registro
                FROM equipos 
                WHERE id_equipo = ?";
        
        return $this->db->fetchOne($sql, [$equipmentId]);
    }
    
    public function createEquipment($nombreEquipo, $tipoEquipo, $direccionIp, 
                                   $macAddress = null, $ubicacion = null) {
        $sql = "INSERT INTO equipos (nombre_equipo, tipo_equipo, direccion_ip, 
                                   mac_address, ubicacion, estado, fecha_registro)
                VALUES (?, ?, ?, ?, ?, 'Activo', NOW())";
        
        return $this->db->insert($sql, [$nombreEquipo, $tipoEquipo, $direccionIp, 
                                       $macAddress, $ubicacion]);
    }
    
    public function updateEquipmentStatus($equipmentId, $estado) {
        $sql = "UPDATE equipos SET estado = ? WHERE id_equipo = ?";
        return $this->db->update($sql, [$estado, $equipmentId]);
    }
    
    public function getEquipmentByIp($ip) {
        $sql = "SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, 
                       mac_address, ubicacion, estado, fecha_registro
                FROM equipos 
                WHERE direccion_ip = ?";
        
        return $this->db->fetchOne($sql, [$ip]);
    }
}

/**
 * Gestor de Configuraciones
 */
class ConfigurationManager {
    private $db;
    
    public function __construct($database) {
        $this->db = $database;
    }
    
    public function saveConfiguration($equipmentId, $userId, $comando, $resultado = null) {
        $sql = "INSERT INTO configuraciones (id_equipo, id_usuario, comando, 
                                           resultado, fecha_configuracion)
                VALUES (?, ?, ?, ?, NOW())";
        
        return $this->db->insert($sql, [$equipmentId, $userId, $comando, $resultado]);
    }
    
    public function getConfigurationsByEquipment($equipmentId) {
        $sql = "SELECT c.id_configuracion, c.comando, c.resultado, c.fecha_configuracion,
                       u.nombre as nombre_usuario
                FROM configuraciones c
                JOIN usuarios u ON c.id_usuario = u.id_usuario
                WHERE c.id_equipo = ?
                ORDER BY c.fecha_configuracion DESC";
        
        return $this->db->fetchAll($sql, [$equipmentId]);
    }
    
    public function getRecentConfigurations($limit = 50) {
        $sql = "SELECT c.id_configuracion, c.comando, c.resultado, c.fecha_configuracion,
                       e.nombre_equipo, e.direccion_ip, u.nombre as nombre_usuario
                FROM configuraciones c
                JOIN equipos e ON c.id_equipo = e.id_equipo
                JOIN usuarios u ON c.id_usuario = u.id_usuario
                ORDER BY c.fecha_configuracion DESC
                LIMIT ?";
        
        return $this->db->fetchAll($sql, [$limit]);
    }
}

/**
 * Gestor de Logs
 */
class LogManager {
    private $db;
    
    public function __construct($database) {
        $this->db = $database;
    }
    
    public function logAction($userId, $accion) {
        $sql = "INSERT INTO logs (id_usuario, accion, fecha_hora) VALUES (?, ?, NOW())";
        return $this->db->insert($sql, [$userId, $accion]);
    }
    
    public function getRecentLogs($limit = 50) {
        $sql = "SELECT l.id_log, l.accion, l.fecha_hora, u.nombre as nombre_usuario
                FROM logs l
                LEFT JOIN usuarios u ON l.id_usuario = u.id_usuario
                ORDER BY l.fecha_hora DESC
                LIMIT ?";
        
        return $this->db->fetchAll($sql, [$limit]);
    }
}

/**
 * Gestor de Respaldos
 */
class BackupManager {
    private $db;
    
    public function __construct($database) {
        $this->db = $database;
    }
    
    public function saveBackup($equipmentId, $nombreArchivo, $rutaArchivo) {
        $sql = "INSERT INTO respaldos (id_equipo, nombre_archivo, ruta_archivo, fecha_respaldo)
                VALUES (?, ?, ?, NOW())";
        
        return $this->db->insert($sql, [$equipmentId, $nombreArchivo, $rutaArchivo]);
    }
    
    public function getBackupsByEquipment($equipmentId) {
        $sql = "SELECT id_respaldo, nombre_archivo, ruta_archivo, fecha_respaldo
                FROM respaldos 
                WHERE id_equipo = ?
                ORDER BY fecha_respaldo DESC";
        
        return $this->db->fetchAll($sql, [$equipmentId]);
    }
}

// Funciones de utilidad
function getDatabaseConnection() {
    static $db = null;
    if ($db === null) {
        $db = new Database();
    }
    return $db;
}

function getUserManager() {
    static $userManager = null;
    if ($userManager === null) {
        $userManager = new UserManager(getDatabaseConnection());
    }
    return $userManager;
}

function getEquipmentManager() {
    static $equipmentManager = null;
    if ($equipmentManager === null) {
        $equipmentManager = new EquipmentManager(getDatabaseConnection());
    }
    return $equipmentManager;
}

function getConfigurationManager() {
    static $configManager = null;
    if ($configManager === null) {
        $configManager = new ConfigurationManager(getDatabaseConnection());
    }
    return $configManager;
}

function getLogManager() {
    static $logManager = null;
    if ($logManager === null) {
        $logManager = new LogManager(getDatabaseConnection());
    }
    return $logManager;
}

function getBackupManager() {
    static $backupManager = null;
    if ($backupManager === null) {
        $backupManager = new BackupManager(getDatabaseConnection());
    }
    return $backupManager;
}

// Iniciar sesión si no está activa
session_start();
?>
