<?php
// ─────────────────────────────────────────────────────────────
// ACUSE DE RECIBO
// Cuando alguien escribe por la web (Contacto o Hazte socio), le llega a su
// correo un mensaje diciendo que lo hemos recibido y que le contestaremos.
//
// - HTML sencillo, a prueba de bandejas (Gmail, Outlook, Apple Mail…):
//   tablas, estilos en línea, 600 px de ancho, fuentes del sistema y sin
//   imágenes externas: el logo va incrustado (api/correo/logo-ateneo.png).
//   Lleva también versión en texto.
// - No repite el mensaje que escribió la persona: así nadie puede usar el
//   formulario para mandar textos a direcciones ajenas.
// - Si la persona responde al acuse, la respuesta llega al Ateneo.
// - Si falla, no pasa nada: el mensaje al Ateneo ya se envió. Solo se anota.
//
// Uso: enviarAcuse($config, $email, $nombre, 'contacto', 'Contratar servicios', 'contratar');
//      (con la clave 'socio' añade que es una consulta, no una solicitud de alta)
//      enviarAcuse($config, $email, $nombre, 'socio');
// ─────────────────────────────────────────────────────────────

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

const ACUSE_WEB = 'https://ateneomusicalmieres.es';

function acuseEsc(string $texto): string {
    return htmlspecialchars($texto, ENT_QUOTES, 'UTF-8');
}

function enviarAcuse(array $config, string $para, string $nombre, string $tipo, string $asuntoTexto = '', string $claveAsunto = ''): void {
    // Saludo con el nombre de pila
    $pila = trim(preg_split('/\s+/', trim($nombre))[0] ?? '');
    $pila = mb_substr($pila, 0, 40);

    if ($tipo === 'socio') {
        $asunto   = 'Hemos recibido tu solicitud de socio';
        $previa   = 'Gracias por querer formar parte del Ateneo. Te escribiremos pronto para completar el alta.';
        $titulo   = "¡Gracias, $pila!";
        $parrafos = [
            'Hemos recibido tu solicitud para hacerte socio o socia del Ateneo Musical de Mieres.',
            'En los próximos días te escribiremos a este correo para completar el alta y explicarte cómo pagar la cuota: <strong>20 € al año</strong>.',
        ];
        $responderA = $config['socios_email'] ?? $config['to_email'];
    } else {
        $asunto   = 'Hemos recibido tu mensaje';
        $previa   = 'Gracias por escribirnos. Te responderemos lo antes posible.';
        $titulo   = "¡Gracias, $pila!";
        $sobre    = $asuntoTexto !== '' && $asuntoTexto !== 'Otro' && $asuntoTexto !== 'Mensaje de contacto'
            ? ' sobre <strong>' . acuseEsc($asuntoTexto) . '</strong>'
            : '';
        $parrafos = [
            "Hemos recibido tu mensaje$sobre.",
            'Lo leeremos con calma y te responderemos lo antes posible a este correo.',
        ];
        // Dudas sobre ser socio: dejar claro que NO es una solicitud de alta
        if ($claveAsunto === 'socio') {
            $parrafos[] = 'Recuerda que este mensaje es una consulta y <strong>no una solicitud de alta</strong>. '
                . 'Si quieres hacerte socio o socia, pídelo en '
                . '<a href="' . ACUSE_WEB . '/join/" style="color:#1f5f99;text-decoration:underline;">ateneomusicalmieres.es/join</a>.';
        }
        $responderA = $config['to_email'];
    }

    $html  = acuseHtml(acuseEsc($titulo), $parrafos, acuseEsc($previa));
    $texto = acuseTexto($titulo, $parrafos);

    $mail = new PHPMailer(true);
    try {
        $mail->isSMTP();
        $mail->Host = $config['smtp_host'];
        $mail->Port = $config['smtp_port'];
        if ($config['smtp_user'] !== '') {
            $mail->SMTPAuth   = true;
            $mail->Username   = $config['smtp_user'];
            $mail->Password   = $config['smtp_pass'];
            $mail->SMTPSecure = $config['smtp_secure'];
        } else {
            $mail->SMTPAuth    = false;
            $mail->SMTPAutoTLS = false;
        }

        $mail->CharSet  = 'UTF-8';
        $mail->Encoding = 'base64';
        $mail->setFrom($config['from_email'], 'Ateneo Musical de Mieres');
        $mail->addAddress($para, $nombre);
        $mail->addReplyTo($responderA, 'Ateneo Musical de Mieres');
        // Es un mensaje automático: que las bandejas no contesten con otro automático
        $mail->addCustomHeader('Auto-Submitted', 'auto-replied');
        $mail->addCustomHeader('X-Auto-Response-Suppress', 'All');

        // Logo incrustado en el propio correo (no se descarga de la web:
        // así se ve aunque la bandeja bloquee las imágenes externas)
        $logo = __DIR__ . '/correo/logo-ateneo.png';
        if (is_file($logo)) {
            $mail->addEmbeddedImage($logo, 'logo-ateneo', 'logo-ateneo.png', 'base64', 'image/png');
        }

        $mail->isHTML(true);
        $mail->Subject = $asunto;
        $mail->Body    = $html;
        $mail->AltBody = $texto;
        $mail->send();
    } catch (Exception $e) {
        error_log('Error al enviar el acuse de recibo: ' . $mail->ErrorInfo);
    }
}

// Versión en texto plano (para bandejas que no muestran HTML)
function acuseTexto(string $titulo, array $parrafos): string {
    $cuerpo = $titulo . "\n\n";
    foreach ($parrafos as $p) {
        $cuerpo .= strip_tags($p) . "\n\n";
    }
    return $cuerpo .
        "Mientras tanto, puedes ver nuestros próximos conciertos en " . ACUSE_WEB . "/calendar/\n\n" .
        "Un saludo musical,\nAteneo Musical de Mieres\n" .
        "Pl. del Mercado, 33600 Mieres, Asturias\n" . ACUSE_WEB . "\n" .
        "Instagram: https://www.instagram.com/bandademieres/\n" .
        "YouTube: https://www.youtube.com/@BandaMusicaMieres\n" .
        "TikTok: https://www.tiktok.com/@bandademieres\n\n" .
        "Te enviamos este correo porque se usó esta dirección en un formulario de nuestra web. " .
        "Si no has sido tú, puedes ignorarlo.\n";
}

// Versión HTML. Colores del logo: negro #01020a, azul #3399fe y blanco.
function acuseHtml(string $titulo, array $parrafos, string $previa): string {
    $web = ACUSE_WEB;
    $p = '';
    foreach ($parrafos as $parrafo) {
        $p .= '<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#01020a;">' . $parrafo . '</p>';
    }

    return <<<HTML
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Ateneo Musical de Mieres</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;">
<!-- Texto de vista previa (se ve junto al asunto en la bandeja) -->
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">{$previa}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f4f4f4" style="background-color:#f4f4f4;">
  <tr>
    <td align="center" style="padding:24px 12px;">

      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;">

        <!-- Cabecera negra con notas azules, como el logo -->
        <tr>
          <td bgcolor="#01020a" style="background-color:#01020a;padding:20px 32px 20px 24px;border-radius:16px 16px 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <!-- Logo: decorativo (el nombre va en texto al lado), con fondo blanco
                     incluido para que se vea igual en modo oscuro -->
                <td width="56" valign="middle" style="width:56px;padding-right:16px;">
                  <img src="cid:logo-ateneo" width="56" height="56" alt="" style="display:block;width:56px;height:56px;border:0;outline:none;text-decoration:none;border-radius:12px;">
                </td>
                <td valign="middle" style="font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.2;color:#ffffff;">
                  Ateneo Musical de Mieres
                </td>
                <td align="right" style="font-family:Arial,Helvetica,sans-serif;font-size:26px;line-height:1;color:#3399fe;" aria-hidden="true">
                  &#9834;&#9835;
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <!-- Filo azul -->
        <tr>
          <td bgcolor="#3399fe" style="background-color:#3399fe;height:6px;line-height:6px;font-size:6px;">&nbsp;</td>
        </tr>

        <!-- Contenido -->
        <tr>
          <td bgcolor="#ffffff" style="background-color:#ffffff;padding:36px 32px 12px;">
            <h1 style="margin:0 0 20px;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;font-weight:normal;color:#01020a;">{$titulo}</h1>
            {$p}
          </td>
        </tr>

        <!-- Botón (funciona también en Outlook) -->
        <tr>
          <td bgcolor="#ffffff" style="background-color:#ffffff;padding:8px 32px 32px;">
            <p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#01020a;">Mientras tanto, te esperamos en nuestros conciertos:</p>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td bgcolor="#f6f61b" style="background-color:#f6f61b;border:1px solid #01020a;border-radius:999px;">
                  <a href="{$web}/calendar/" style="display:inline-block;padding:13px 26px;font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;line-height:1;color:#01020a;text-decoration:none;border-radius:999px;">Ver próximos conciertos</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Despedida -->
        <tr>
          <td bgcolor="#ffffff" style="background-color:#ffffff;padding:0 32px 32px;border-radius:0 0 16px 16px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="border-top:1px solid #d9e6f2;padding-top:20px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#01020a;">
                  Un saludo musical,<br>
                  <strong>Ateneo Musical de Mieres</strong>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Pie -->
        <tr>
          <td align="center" style="padding:24px 24px 8px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.6;color:#4a4a4a;">
            Pl. del Mercado, 33600 Mieres, Asturias<br>
            <a href="{$web}" style="color:#1f5f99;text-decoration:underline;">ateneomusicalmieres.es</a>
            &nbsp;&nbsp;
            <a href="https://www.instagram.com/bandademieres/" style="color:#1f5f99;text-decoration:underline;">Instagram</a>
            &nbsp;&nbsp;
            <a href="https://www.youtube.com/@BandaMusicaMieres" style="color:#1f5f99;text-decoration:underline;">YouTube</a>
            &nbsp;&nbsp;
            <a href="https://www.tiktok.com/@bandademieres" style="color:#1f5f99;text-decoration:underline;">TikTok</a>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:8px 24px 24px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#6b6b6b;">
            Te enviamos este correo porque se usó esta dirección en un formulario de nuestra web.<br>
            Si no has sido tú, puedes ignorarlo.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>
</body>
</html>
HTML;
}
