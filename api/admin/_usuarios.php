<?php
// Usuarios del panel. La cuenta principal está en config (admin_user) y no
// vive en la base de datos; el resto, en la tabla web_usuarios.
// No se abre desde el navegador (lo bloquea el .htaccess: empieza por _).

function usuariosInstalar(): void {
    static $hecho = false;
    if ($hecho) return;
    $sql = preg_replace('/^\s*--.*$/m', '', file_get_contents(__DIR__ . '/../sql/web-usuarios.sql'));
    foreach (array_filter(array_map('trim', explode(';', $sql))) as $sentencia) {
        db()->exec($sentencia);
    }
    $hecho = true;
}

function usuarioPrincipal(): string {
    return (string)(config()['admin_user'] ?? '');
}

/** Usuario de la tabla por nombre de acceso (solo si está activo), o null. */
function usuarioActivo(string $usuario): ?array {
    usuariosInstalar();
    $stmt = db()->prepare('SELECT id, usuario, nombre, hash FROM web_usuarios WHERE usuario = ? AND activo = 1');
    $stmt->execute([$usuario]);
    $fila = $stmt->fetch();
    return $fila ?: null;
}

function usuariosListar(): array {
    usuariosInstalar();
    $filas = db()->query('SELECT id, usuario, nombre, activo, creado_en, creado_por, ultimo_acceso FROM web_usuarios ORDER BY nombre')->fetchAll();
    return array_map(function ($f) {
        return [
            'id'            => (int)$f['id'],
            'usuario'       => $f['usuario'],
            'nombre'        => $f['nombre'],
            'activo'        => (bool)$f['activo'],
            'creado_en'     => $f['creado_en'],
            'creado_por'    => $f['creado_por'],
            'ultimo_acceso' => $f['ultimo_acceso'],
        ];
    }, $filas);
}
