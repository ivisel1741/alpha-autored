import paramiko
import csv
import datetime

def ejecutar_comandos(ip, usuario, contraseña, comandos):
    try:
        ssh = paramiko.SSHClient()
        ssh.set_missing_host_key_policy(paramiko.AutoAddPolicy())
        ssh.connect(ip, username=usuario, password=contraseña, timeout=10)

        shell = ssh.invoke_shell()
        output = ""

        for cmd in comandos:
            shell.send(cmd + "\n")
            shell.recv(1000)
            output += f"Ejecutado: {cmd}\n"

        ssh.close()
        guardar_log(ip, output)
        print(f"[✔] Configuración completada en {ip}")

    except Exception as e:
        print(f"[✖] Error con {ip}: {e}")

def guardar_log(ip, contenido):
    fecha = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M-%S")
    with open(f"logs/log_{ip}_{fecha}.txt", "w") as f:
        f.write(contenido)

if __name__ == "__main__":
    with open("config/devices.csv") as file:
        reader = csv.DictReader(file)
        with open("config/comandos.txt") as cmd_file:
            comandos = [line.strip() for line in cmd_file.readlines()]

        for row in reader:
            ejecutar_comandos(row["ip"], row["usuario"], row["contraseña"], comandos)
