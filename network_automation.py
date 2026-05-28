#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Módulo de automatización de redes para AlphaRed
Proporciona comandos y scripts para configuración de equipos de red
"""

import subprocess
import paramiko
import time
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional, Tuple
from database import db_manager, config_manager, log_manager, equipment_manager

# Configuración de logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class NetworkDevice:
    """Clase base para representar dispositivos de red"""
    
    def __init__(self, ip: str, username: str = "admin", password: str = "admin", 
                 port: int = 22, device_type: str = "generic"):
        self.ip = ip
        self.username = username
        self.password = password
        self.port = port
        self.device_type = device_type
        self.ssh_client = None
        self.connected = False
    
    def connect(self) -> bool:
        """Establece conexión SSH con el dispositivo"""
        try:
            self.ssh_client = paramiko.SSHClient()
            self.ssh_client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
            self.ssh_client.connect(self.ip, port=self.port, 
                                   username=self.username, 
                                   password=self.password,
                                   timeout=10)
            self.connected = True
            logger.info(f"Conectado exitosamente a {self.ip}")
            return True
        except Exception as e:
            logger.error(f"Error al conectar a {self.ip}: {e}")
            return False
    
    def disconnect(self):
        """Cierra la conexión SSH"""
        if self.ssh_client:
            self.ssh_client.close()
            self.connected = False
            logger.info(f"Desconectado de {self.ip}")
    
    def execute_command(self, command: str) -> Tuple[bool, str]:
        """Ejecuta un comando en el dispositivo"""
        if not self.connected:
            return False, "No conectado al dispositivo"
        
        try:
            stdin, stdout, stderr = self.ssh_client.exec_command(command)
            output = stdout.read().decode('utf-8')
            error = stderr.read().decode('utf-8')
            
            if error:
                logger.warning(f"Error en comando '{command}': {error}")
                return False, error
            
            logger.info(f"Comando ejecutado: {command}")
            return True, output
        except Exception as e:
            logger.error(f"Error ejecutando comando '{command}': {e}")
            return False, str(e)

class Router(NetworkDevice):
    """Clase específica para routers"""
    
    def __init__(self, ip: str, username: str = "admin", password: str = "admin"):
        super().__init__(ip, username, password, device_type="router")
    
    def get_interface_status(self) -> Dict:
        """Obtiene el estado de las interfaces"""
        commands = {
            'cisco': 'show ip interface brief',
            'mikrotik': '/interface print',
            'generic': 'ip addr show'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }
    
    def restart_interface(self, interface_name: str) -> Dict:
        """Reinicia una interfaz específica"""
        commands = {
            'cisco': f'interface {interface_name}\nshutdown\nno shutdown',
            'mikrotik': f'/interface disable {interface_name}; /interface enable {interface_name}',
            'generic': f'ip link set {interface_name} down && ip link set {interface_name} up'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'interface': interface_name,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }
    
    def backup_configuration(self, user_id: int) -> Dict:
        """Realiza backup de la configuración"""
        commands = {
            'cisco': 'show running-config',
            'mikrotik': '/export',
            'generic': 'cat /etc/network/interfaces'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        if success:
            # Guardar backup en base de datos
            backup_filename = f"backup_{self.ip}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt"
            backup_path = f"/backups/{backup_filename}"
            
            # Aquí podrías guardar el archivo físicamente
            with open(backup_path, 'w') as f:
                f.write(output)
            
            # Registrar en base de datos
            equipment = equipment_manager.get_equipment_by_ip(self.ip)
            if equipment:
                from database import backup_manager
                backup_manager.save_backup(equipment['id_equipo'], backup_filename, backup_path)
            
            # Registrar configuración
            config_manager.save_configuration(
                equipment['id_equipo'] if equipment else 0,
                user_id,
                f"BACKUP_CONFIG: {command}",
                output
            )
        
        return {
            'success': success,
            'backup_file': backup_filename if success else None,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }

class Switch(NetworkDevice):
    """Clase específica para switches"""
    
    def __init__(self, ip: str, username: str = "admin", password: str = "admin"):
        super().__init__(ip, username, password, device_type="switch")
    
    def get_vlan_info(self) -> Dict:
        """Obtiene información de VLANs"""
        commands = {
            'cisco': 'show vlan brief',
            'mikrotik': '/interface vlan print',
            'generic': 'cat /proc/net/vlan/config'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }
    
    def get_mac_address_table(self) -> Dict:
        """Obtiene la tabla de direcciones MAC"""
        commands = {
            'cisco': 'show mac address-table',
            'mikrotik': '/interface bridge host print',
            'generic': 'brctl showmacs'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }
    
    def restart_port(self, port: str) -> Dict:
        """Reinicia un puerto específico"""
        commands = {
            'cisco': f'interface {port}\nshutdown\nno shutdown',
            'mikrotik': f'/interface ethernet disable {port}; /interface ethernet enable {port}',
            'generic': f'echo "Restarting port {port}"'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'port': port,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }

class ONT(NetworkDevice):
    """Clase específica para ONTs (Optical Network Terminals)"""
    
    def __init__(self, ip: str, username: str = "admin", password: str = "admin"):
        super().__init__(ip, username, password, device_type="ont")
    
    def get_optical_info(self) -> Dict:
        """Obtiene información óptica"""
        commands = {
            'generic': 'show optical-info',
            'huawei': 'display optical-module 0',
            'zte': 'show pon optical-info'
        }
        
        command = commands.get(self.device_type, commands['generic'])
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }
    
    def reset_ont(self) -> Dict:
        """Reinicia la ONT"""
        command = 'reboot'
        success, output = self.execute_command(command)
        
        return {
            'success': success,
            'output': output,
            'timestamp': datetime.now().isoformat()
        }

class NetworkAutomation:
    """Clase principal de automatización de red"""
    
    def __init__(self):
        self.devices = {}
    
    def add_device(self, device_name: str, device: NetworkDevice):
        """Agrega un dispositivo a la gestión"""
        self.devices[device_name] = device
    
    def remove_device(self, device_name: str):
        """Elimina un dispositivo de la gestión"""
        if device_name in self.devices:
            self.devices[device_name].disconnect()
            del self.devices[device_name]
    
    def get_device(self, ip: str, device_type: str = "generic") -> NetworkDevice:
        """Obtiene o crea un dispositivo según su tipo"""
        device_key = f"{ip}_{device_type}"
        
        if device_key not in self.devices:
            if device_type == "router":
                device = Router(ip)
            elif device_type == "switch":
                device = Switch(ip)
            elif device_type == "ont":
                device = ONT(ip)
            else:
                device = NetworkDevice(ip, device_type=device_type)
            
            self.add_device(device_key, device)
        
        return self.devices[device_key]
    
    def execute_network_command(self, ip: str, device_type: str, command: str, 
                              user_id: int) -> Dict:
        """Ejecuta un comando de red y registra en la base de datos"""
        device = self.get_device(ip, device_type)
        
        if not device.connect():
            result = {
                'success': False,
                'error': 'No se pudo conectar al dispositivo',
                'ip': ip,
                'command': command,
                'timestamp': datetime.now().isoformat()
            }
            
            # Registrar intento fallido
            log_manager.log_action(user_id, f"INTENTO_FALLIDO: {command} en {ip}")
            return result
        
        try:
            success, output = device.execute_command(command)
            
            result = {
                'success': success,
                'ip': ip,
                'command': command,
                'output': output,
                'timestamp': datetime.now().isoformat()
            }
            
            # Registrar en base de datos
            equipment = equipment_manager.get_equipment_by_ip(ip)
            if equipment:
                config_manager.save_configuration(
                    equipment['id_equipo'],
                    user_id,
                    command,
                    output if success else f"ERROR: {output}"
                )
            
            log_manager.log_action(user_id, f"COMANDO_EJECUTADO: {command} en {ip}")
            
            return result
            
        finally:
            device.disconnect()
    
    def batch_restart_services(self, ip_list: List[str], device_type: str, 
                             user_id: int) -> Dict:
        """Reinicia servicios en múltiples dispositivos"""
        results = []
        
        for ip in ip_list:
            device = self.get_device(ip, device_type)
            
            if device.connect():
                try:
                    # Comando genérico de reinicio de servicios
                    success, output = device.execute_command('service network restart')
                    
                    result = {
                        'ip': ip,
                        'success': success,
                        'output': output,
                        'timestamp': datetime.now().isoformat()
                    }
                    
                    results.append(result)
                    
                    # Registrar en base de datos
                    equipment = equipment_manager.get_equipment_by_ip(ip)
                    if equipment:
                        config_manager.save_configuration(
                            equipment['id_equipo'],
                            user_id,
                            'RESTART_SERVICES',
                            output if success else f"ERROR: {output}"
                        )
                    
                finally:
                    device.disconnect()
            else:
                results.append({
                    'ip': ip,
                    'success': False,
                    'error': 'No se pudo conectar',
                    'timestamp': datetime.now().isoformat()
                })
        
        return {
            'total_devices': len(ip_list),
            'successful': sum(1 for r in results if r['success']),
            'failed': sum(1 for r in results if not r['success']),
            'results': results,
            'timestamp': datetime.now().isoformat()
        }

# Funciones de utilidad
def create_device_from_database(equipment_data: Dict) -> NetworkDevice:
    """Crea un objeto de dispositivo desde datos de la base de datos"""
    device_type = equipment_data['tipo_equipo'].lower()
    ip = equipment_data['direccion_ip']
    
    if device_type == 'router':
        return Router(ip)
    elif device_type == 'switch':
        return Switch(ip)
    elif device_type == 'ont':
        return ONT(ip)
    else:
        return NetworkDevice(ip, device_type='generic')

def get_network_status_report() -> Dict:
    """Genera un reporte del estado de la red"""
    if not db_manager.connect():
        return {'error': 'No se pudo conectar a la base de datos'}
    
    try:
        # Obtener todos los equipos
        equipment_list = equipment_manager.get_all_equipment()
        
        report = {
            'total_equipment': len(equipment_list),
            'by_type': {},
            'by_status': {},
            'equipment': [],
            'timestamp': datetime.now().isoformat()
        }
        
        # Agrupar por tipo y estado
        for equipment in equipment_list:
            equipment_type = equipment['tipo_equipo']
            equipment_status = equipment['estado']
            
            if equipment_type not in report['by_type']:
                report['by_type'][equipment_type] = 0
            report['by_type'][equipment_type] += 1
            
            if equipment_status not in report['by_status']:
                report['by_status'][equipment_status] = 0
            report['by_status'][equipment_status] += 1
            
            report['equipment'].append({
                'id': equipment['id_equipo'],
                'name': equipment['nombre_equipo'],
                'type': equipment['tipo_equipo'],
                'ip': equipment['direccion_ip'],
                'status': equipment['estado'],
                'location': equipment.get('ubicacion', 'N/A')
            })
        
        return report
        
    finally:
        db_manager.disconnect()

# Instancia global para uso en la aplicación
network_automation = NetworkAutomation()

if __name__ == "__main__":
    # Prueba del sistema de automatización
    print("🔧 Sistema de Automatización de Red - AlphaRed")
    
    # Inicializar base de datos
    if db_manager.connect():
        print("✅ Base de datos conectada")
        
        # Generar reporte de estado
        report = get_network_status_report()
        print(f"📊 Equipos registrados: {report.get('total_equipment', 0)}")
        
        for equipment_type, count in report.get('by_type', {}).items():
            print(f"  - {equipment_type}: {count}")
        
        db_manager.disconnect()
    else:
        print("❌ Error al conectar a la base de datos")
