-- ─────────────────────────────────────────────────────────────
-- TRADUCCIONES AL INGLÉS DE NOTICIAS Y EVENTOS
-- Tabla nueva: no toca las de noticias ni eventos (ni ninguna otra).
-- Se puede ejecutar varias veces sin problema (IF NOT EXISTS).
-- El PHP del panel también la crea sola si falta.
--
-- Una fila por noticia o evento traducido:
--   tipo    'noticia' | 'evento'
--   ref_id  el id de la noticia o del evento
--   idioma  'en'
--   datos   JSON con los textos traducidos:
--             noticia → titulo, resumen, imagenAlt, pieImagen, contenido (bloques)
--             evento  → titulo, descripcion
-- Lo que no esté traducido se ve en español. Si se borra la noticia
-- o el evento, su traducción deja de usarse (no hace falta borrarla).
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS web_traducciones (
  tipo            VARCHAR(20)   NOT NULL,
  ref_id          INT UNSIGNED  NOT NULL,
  idioma          CHAR(2)       NOT NULL,
  datos           LONGTEXT      NOT NULL,
  actualizado_en  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  actualizado_por VARCHAR(60)   NULL,
  PRIMARY KEY (tipo, ref_id, idioma),
  CONSTRAINT chk_web_traducciones_json CHECK (JSON_VALID(datos))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
