-- ─────────────────────────────────────────────────────────────
-- GESTIÓN DE CONTENIDOS DE LA WEB
-- Tablas nuevas: no toca ninguna de las que ya existen
-- (eventos, noticias, musicos, secciones, login_intentos).
-- Se puede ejecutar varias veces sin problema (IF NOT EXISTS).
-- El PHP del panel también las crea solo si faltan.
--
-- Modelo:
--   web_contenidos  Un documento por cada parte editable de la web,
--                   identificado por una clave con forma de ruta:
--                     global/cabecera, global/pie, global/redes,
--                     pagina/inicio, pagina/transparencia,
--                     formulario/contacto…
--                   El contenido va en JSON y su forma la define el
--                   registro de esquemas del front (lib/cms/registro.ts).
--                   Si una clave no tiene fila, la web usa el contenido
--                   original del código: borrar una fila = restablecer.
--   web_revisiones  Cada vez que se guarda, se copia la versión
--                   anterior aquí: historial para deshacer.
--
-- Escala sin cambiar el esquema: una página, un bloque o un formulario
-- nuevos son solo documentos y esquemas nuevos.
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS web_contenidos (
  clave          VARCHAR(100)  NOT NULL,
  tipo           VARCHAR(20)   NOT NULL,                 -- global | pagina | formulario
  datos          LONGTEXT      NOT NULL,
  version        INT UNSIGNED  NOT NULL DEFAULT 1,       -- para no pisar cambios de otra persona
  actualizado_en DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  actualizado_por VARCHAR(60)  NULL,
  PRIMARY KEY (clave),
  KEY idx_tipo (tipo),
  CONSTRAINT chk_web_contenidos_json CHECK (JSON_VALID(datos))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS web_revisiones (
  id         BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  clave      VARCHAR(100)    NOT NULL,
  version    INT UNSIGNED    NOT NULL,
  datos      LONGTEXT        NOT NULL,
  creado_en  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  autor      VARCHAR(60)     NULL,
  motivo     VARCHAR(30)     NOT NULL DEFAULT 'guardar',  -- guardar | restaurar | restablecer
  PRIMARY KEY (id),
  KEY idx_clave_fecha (clave, creado_en),
  CONSTRAINT chk_web_revisiones_json CHECK (JSON_VALID(datos))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
