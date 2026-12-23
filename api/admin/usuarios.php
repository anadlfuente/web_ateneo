<?php
// Usuarios del panel.
//
// GET                                            → lista (la ve cualquiera que haya entrado)
// POST { accion: "crear", usuario, nombre, contrasena }     ┐
// POST { accion: "activar", id, activo }                     │ solo la cuenta
// POST { accion: "contrasena", id, contrasena }              │ principal (ateneo)
// POST { accion: "borrar", id }                              ┘

require __DIR__ . '/_sesion.php';

exigirSesion();

const MIN_CONTRASENA = 10;

try {
    usuariosInstalar();

    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'GET') {
        responder(200, [
            'principal' => ['usuario' => usuarioPrincipal(), 'nombre' => 'Cuenta principal del Ateneo'],
            'usuarios'  => usuariosListar(),
            'puedeGestionar' => esPrincipal(),
            'yo'        => usuarioSesion(),
        ]);
    }

    exigirMetodo('POST');
    exigirCsrf();
    exigirPrincipal();
    $p  = leerJson();
    $id = (int)($p['id'] ?? 0);

    switch ($p['accion'] ?? '') {
        case 'crear':
            $usuario = strtolower(trim((string)($p['usuario'] ?? '')));
            $nombre  = trim(preg_replace('/\s+/u', ' ', (string)($p['nombre'] ?? '')));
            $clave   = (string)($p['contrasena'] ?? '');
            $campos  = [];
            if (!preg_match('/^[a-z0-9._-]{3,40}$/', $usuario)) $campos['usuario'] = 'Entre 3 y 40 letras sin tildes, números, puntos o guiones.';
            elseif (hash_equals(usuarioPrincipal(), $usuario)) $campos['usuario'] = 'Ese nombre es el de la cuenta principal.';
            if ($nombre === '' || mb_strlen($nombre) > 100) $campos['nombre'] = 'Escribe el nombre de la persona.';
            if (mb_strlen($clave) < MIN_CONTRASENA) $campos['contrasena'] = 'Al menos ' . MIN_CONTRASENA . ' caracteres.';
            if ($campos) responder(422, ['error' => 'Revisa los datos del usuario.', 'campos' => $campos]);

            $existe = db()->prepare('SELECT COUNT(*) FROM web_usuarios WHERE usuario = ?');
            $existe->execute([$usuario]);
            if ((int)$existe->fetchColumn() > 0) {
                responder(422, ['error' => 'Revisa los datos del usuario.', 'campos' => ['usuario' => 'Ya hay un usuario con ese nombre.']]);
            }
            db()->prepare('INSERT INTO web_usuarios (usuario, nombre, hash, creado_por) VALUES (?, ?, ?, ?)')
                ->execute([$usuario, $nombre, password_hash($clave, PASSWORD_DEFAULT), usuarioSesion()]);
            responder(200, ['ok' => true, 'usuarios' => usuariosListar()]);

        case 'activar':
            db()->prepare('UPDATE web_usuarios SET activo = ? WHERE id = ?')->execute([!empty($p['activo']) ? 1 : 0, $id]);
            responder(200, ['ok' => true, 'usuarios' => usuariosListar()]);

        case 'contrasena':
            $clave = (string)($p['contrasena'] ?? '');
            if (mb_strlen($clave) < MIN_CONTRASENA) {
                responder(422, ['error' => 'La contraseña es demasiado corta.', 'campos' => ['contrasena' => 'Al menos ' . MIN_CONTRASENA . ' caracteres.']]);
            }
            db()->prepare('UPDATE web_usuarios SET hash = ? WHERE id = ?')->execute([password_hash($clave, PASSWORD_DEFAULT), $id]);
            responder(200, ['ok' => true, 'usuarios' => usuariosListar()]);

        case 'borrar':
            db()->prepare('DELETE FROM web_usuarios WHERE id = ?')->execute([$id]);
            responder(200, ['ok' => true, 'usuarios' => usuariosListar()]);

        default:
            responder(400, ['error' => 'Acción no válida.']);
    }
} catch (Throwable $e) {
    error_log('admin/usuarios.php: ' . $e->getMessage());
    responder(500, ['error' => 'No se ha podido completar la acción. Inténtalo de nuevo.']);
}
