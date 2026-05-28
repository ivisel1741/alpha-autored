import paramiko
import os
import datetime

def respaldo_equipo(ip, usuario, contraseña):
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(ip, username=usuario, password=contraseña, timeout=10)
        
        stdin, stdout, stderr = ssh.exec_command("show running-config")
        configuracion = stdout.read().decode()

        fecha = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
        nombre_archivo = f"backups/{ip}_backup_{fecha}.cfg"

        os.makedirs("backups", exist_ok=True)
        with open(nombre_archivo, "w") as f:
            f.write(configuracion)

        print(f"[✔] Respaldo completado: {nombre_archivo}")
        ssh.close()

    except Exception as e:
        print(f"[✖] Error en respaldo de {ip}: {e}")

def restaurar_equipo(ip, usuario, contraseña, archivo_cfg):
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(ip, username=usuario, password=contraseña, timeout=10)

        with open(archivo_cfg, "r") as f:
            comandos = f.readlines()

        shell = ssh.invoke_shell()
        for cmd in comandos:
            shell.send(cmd.strip() + "\n")
        print(f"[✔] Configuración restaurada en {ip}")

        ssh.close()
    except Exception as e:
        print(f"[✖] Error al restaurar en {ip}: {e}")

if __name__ == "__main__":
    ip = "192.168.1.1"
    usuario = "admin"
    contraseña = "admin123"

    # Crear respaldo
    respaldo_equipo(ip, usuario, contraseña)

    # Restaurar (ejemplo)
    # restaurar_equipo(ip, usuario, contraseña, "backups/192.168.1.1_backup_2025-11-04_20-30-00.cfg")
