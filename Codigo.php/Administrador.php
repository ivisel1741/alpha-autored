<?php
session_start();
if (!isset($_SESSION['usuario']) || $_SESSION['rol'] !== 'Administrador') {
    header("Location: ../Html/Index.html");
    exit;
}
?>

<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Panel de RedCorp</title>
  <link rel="stylesheet" href="../Estilos.Css/Adm.css" />
</head>
<body>
  <div class="sidebar">
    <h2>RedCorp</h2>
    <ul>
      <li class="active">Dashboard</li>
      <li>Técnicos</li>
      <li>Tickets</li>
      <li>Reportes</li>
      <li>Configuración</li>
    </ul>
  </div>

  <div class="main">
    <header>
      <h1>Panel de Administración</h1>
      <p> Usuario: <strong><?php echo $_SESSION['usuario']; ?></strong></p>
      <button onclick="window.location.href='cerrar_sesion.php'">Cerrar sesión</button>
    </header>

    <section class="cards">
      <div class="card">
        <h3>Técnicos activos</h3>
        <p id="activeTechs">0</p>
      </div>
      <div class="card">
        <h3>Tickets abiertos</h3>
        <p id="openTickets">0</p>
      </div>
      <div class="card">
        <h3>Redes instaladas</h3>
        <p id="networksInstalled">0</p>
      </div>
    </section>

    <section class="table-section">
      <h2>Lista de Técnicos</h2>

      <!-- Formulario para agregar técnico -->
      <form action="crear_tecnico.php" method="POST" class="crud-form">
        <input type="text" name="nombre" placeholder="Nombre" required />
        <input type="email" name="email" placeholder="Email" required />
        <input type="text" name="zona" placeholder="Zona" required />
        <select name="estado">
          <option value="Activo">Activo</option>
          <option value="Inactivo">Inactivo</option>
        </select>
        <button type="submit">Agregar Técnico</button>
      </form>

      <!-- Tabla de técnicos -->
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Email</th>
            <th>Zona</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          <?php
          require 'conexion.php';
          $sql = "SELECT * FROM tecnicos";
          $resultado = $conn->query($sql);
          while ($row = $resultado->fetch_assoc()) {
              echo "<tr>
                      <td>{$row['nombre']}</td>
                      <td>{$row['email']}</td>
                      <td>{$row['zona']}</td>
                      <td>{$row['estado']}</td>
                      <td>
                        <a href='editar_tecnico.php?id={$row['id']}'>Editar</a> |
                        <a href='eliminar_tecnico.php?id={$row['id']}' onclick='return confirm(\"¿Eliminar técnico?\")'>Eliminar</a>
                      </td>
                    </tr>";
          }
          ?>
        </tbody>
      </table>
    </section>
  </div>

  <script src="../Codigo.js/Adm.js"></script>
</body>
</html>

