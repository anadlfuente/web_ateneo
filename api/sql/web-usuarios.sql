-- Personas que pueden entrar en el panel, además de la cuenta principal
-- (la de config: admin_user / admin_password_hash), que es la única que
-- puede crear, desactivar o borrar usuarios.
-- Tabla nueva: no modifica ninguna de las existentes.

CREATE TABLE IF NOT EXISTS web_usuarios (
  id             INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario        VARCHAR(40)  NOT NULL,
  nombre         VARCHAR(100) NOT NULL,
  hash           VARCHAR(255) NOT NULL,
  activo         TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  creado_por     VARCHAR(40)  NOT NULL,
  ultimo_acceso  DATETIME     NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuario (usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
