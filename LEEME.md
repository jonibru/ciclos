# Ciclos · Panel de licencias

Esta edición comienza con un calendario vacío. La app para compartir queda en la raíz del sitio y la administración en el mismo dominio, con /admin/ al final. Usá siempre el dominio estable de Pages. Cada subdominio tiene almacenamiento independiente.

## Probar en Windows sin publicar

1. Instalá Node.js 24 LTS desde https://nodejs.org/ si todavía no lo tenés. Extraé el ZIP completo en una carpeta local.
2. Abrí Probar-Windows.cmd. Se instalan las herramientas y se crea una base de prueba en tu computadora. Dejá abierta la consola.
3. Entrá en http://127.0.0.1:8788/ y elegí Configuración (engranaje) → Mi plan → Solicitar Premium. Copiá el código.
4. Abrí http://127.0.0.1:8788/admin/ en otra pestaña y usá la clave local que muestra la consola. Buscá el código, tocá Regalar y confirmá.
5. Volvé a Mi plan → Verificar acceso. Probá el catálogo y el widget. Para simular otro celular, usá un segundo perfil de navegador.
6. Cerrá la consola cuando termines. Las licencias locales no se publican.

## Publicar en tu cuenta

1. Comprobá que tu cuenta de Cloudflare esté en Workers Free. Se usa Pages con Functions y D1. No hace falta un dominio propio, API de pagos ni servidor alquilado. El asistente no contrata un plan ni puede comprobar automáticamente la facturación de tu cuenta. Si aparece un requisito de pago, no lo aceptes.
2. Abrí Publicar-Windows.cmd. El asistente instala dependencias, ejecuta las pruebas y te guía para autorizar Wrangler en Cloudflare si hace falta. Si tenés varias cuentas elegí la que usa el plan gratuito.
3. Revisá el nombre de la cuenta y confirmá la publicación. Se crea un proyecto con nombre aleatorio, una base D1 y una clave de administración. Se publican las funciones y el contenido de public. No arrastres el ZIP a Pages, porque hace falta compilar las funciones.
4. Usá la dirección estable del proyecto en Workers & Pages. Abrí la misma dirección seguida de /admin/ y pegá el valor de ADMIN_KEY de privado/acceso.json sin las comillas. Guardalo en tu gestor de contraseñas. Compartí únicamente el enlace de la app. Nunca compartas la carpeta privado, la clave o tu copia de trabajo.
5. Probá una solicitud y una activación de regalo antes de distribuir el enlace. Si actualizás, conservá la carpeta privado con sus archivos y volvé a usar el mismo asistente en la misma cuenta. El asistente cambia solo la versión de la caché cuando modificás archivos de public. Los proyectos y licencias de prueba no se copian a producción.

En macOS, Linux o PowerShell con Node.js, ejecutá desde la carpeta del proyecto:

    npm ci
    npm test
    npm run dev

Para publicar usá npm run publicar. Para cambiar la clave, reemplazá ADMIN_KEY en privado/acceso.json por una clave nueva generada localmente con el siguiente comando y ejecutá npm run publicar de nuevo.

    node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"

## Precio y contacto

Entrá a /admin/ desde tu celular y abrí Precio y contacto. Ahí cargás el precio de pago único, un precio anterior que aparece tachado (opcional), tu WhatsApp y un link de pago, por ejemplo de Mercado Pago. Los cambios se ven en la app sin volver a publicar. Un precio en dólares se muestra en pesos a la cotización de la app, redondeado hacia abajo a la centena; sin cotización, se muestra en dólares. Son datos públicos: los ve cualquiera que abra Mi plan. La app no comprueba el pago. Confirmalo en tu cuenta y después activá el código.

Cada licencia admite una nota, por ejemplo nombre y fecha de pago. Las notas quedan en D1, solo se ven con la clave de administración y también sirven para buscar. Al trasladar una licencia, la nota se copia al código nuevo.

## Avisos antes del cobro

En Avisos y widget, Premium descarga un calendario .ics con un aviso a las 9 de la mañana: 1, 3 o 7 días antes, o el mismo día. El aviso lo da el calendario del celular, no Ciclos. Google Calendar puede ignorar las alarmas de un archivo importado, por eso la guía pide configurar antes la notificación del calendario Ciclos. Si la lista cambia después de descargar, la app muestra Actualizar, porque el calendario no se entera solo.

## Estadísticas

En /admin/, Estadísticas muestra visitantes, instalaciones, uso, solicitudes, ventas y facturación, en total y en los últimos 30 días. Se cuentan navegadores con un identificador al azar, separado de la licencia. La app avisa en la primera visita y permite desactivar la medición y borrar esos datos en Privacidad. Si el navegador pide no ser rastreado, la medición empieza desactivada. Nunca se envían servicios, importes, fechas de cobro ni cantidades.

Cada venta guarda el importe que confirmás al activar, así un cambio de precio no altera lo ya facturado. Los regalos no cuentan como venta. Al revocar podés descontar la venta si devolviste el dinero. Las solicitudes incluyen los pedidos hechos para trasladar una licencia.

Los contadores son orientativos: alguien podría inflarlos. Hay un tope diario de 50 visitantes nuevos por conexión y 5.000 en total. Tu propio navegador también cuenta, salvo que lo desactives en Privacidad.

## Total en pesos y dólares

El total del mes se muestra en pesos y en dólares con una estimación del dólar que aplica Mercado Pago a los consumos del exterior con dinero en cuenta: contado con liquidación más 2 %. Mercado Pago no permite leer su valor automáticamente. Podés compararlo en https://www.mercadopago.com.ar/cards/commons/dollar-exchange y ajustar margin en public/js/rates.js. La cotización se consulta en dolarapi.com, gratis y sin clave, como máximo cada 4 horas. Sin conexión se usa la última guardada. Si nunca se obtuvo una, los totales aparecen separados por moneda. Los meses anteriores también se convierten a la cotización actual.

## Uso cotidiano

- Pedile a la persona que primero instale la app y luego abra Mi plan → Solicitar Premium desde la instalación que usará. Puede copiar o compartir su código. Consultá el panel con Actualizar.
- Identificá el código de 12 caracteres y verificá el pago fuera de Ciclos antes de activar. Regalar da los mismos permisos sin asociarlo a una venta. El programa no cobra ni fija precios. Los códigos identifican instalaciones, no prueban titularidad ni pago.
- Trasladar requiere un nuevo pedido pendiente desde el otro equipo. Verificá por tu canal habitual que el solicitante sea el titular. Desde el código anterior elegí Trasladar y pegá el nuevo. Para mover la lista, la persona exporta su copia desde Datos y respaldo y la importa en el nuevo celular después de activar.
- Revocar retira el permiso al volver a consultar. Cada usuario puede tocar Verificar acceso. Las solicitudes pendientes se consultan cada 30 segundos con la app visible. Las licencias activas se revisan al abrir, al volver al primer plano o cada hora con la app visible. Sin conexión se aceptan hasta 72 horas desde la última verificación. El usuario conserva su lista y puede editar, borrar y descargar una copia aunque supere el cupo.
- La edición gratis admite cinco registros en total, incluso pausados. Las altas en lote y las importaciones que excedan el cupo se rechazan completas. Premium permite superar el límite y descargar el calendario .ics. Los eventos importados al calendario se administran aparte.
- El panel usa la clave en memoria y cierra la sesión local tras 15 minutos de inactividad. Actualizar el navegador requiere ingresarla otra vez. En un celular compartido usá Salir.

## Datos y límites

El navegador guarda servicios, precios y fechas. Si se borran los datos del sitio, cambia la dirección o se cambia de navegador, se necesita el respaldo y puede hacer falta trasladar la licencia. Un dominio de logo manual se consulta en Google. Compartir un respaldo o importarlo a un calendario externo depende de cada usuario.

D1 guarda tus notas, el precio y el contacto, además de un identificador derivado de una credencial aleatoria, código, estado, fechas y versión para evitar actualizaciones en conflicto. No contiene el calendario ni datos bancarios. La credencial de la instalación no se incluye en los respaldos. El código visible por sí solo no sirve para activar Premium. La API verifica el secreto de administrador en el servidor. El límite de uso se aplica en el cliente y puede eludirse modificándolo. Está pensado para distribución pequeña y de confianza.

Se admiten hasta 500 instalaciones nuevas solicitantes por ventana de 24 horas. Es un límite global básico, con un máximo adicional de 20 por conexión y por día. Para contarlo se guarda un hash diario de la conexión, no la IP. El panel muestra las últimas 1.000 y admite búsqueda exacta de códigos más antiguos. Si el enlace recibe mucho tráfico revisá los contadores y las reglas contra abuso antes de ampliar la distribución.

- https://developers.cloudflare.com/pages/functions/pricing/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/pages/get-started/direct-upload/

## Trabajo con Git

El repositorio es https://github.com/jonibru/ciclos. main es lo publicado, development junta lo próximo a publicar y cada cambio se hace en una rama propia (feature/… o fix/…) que se une a development. Para publicar: unir development a main, pararse en main y abrir Publicar-Windows.cmd. privado y .dev.vars no se suben: guardá una copia aparte.

## Carpetas

- public: lo que se publica. En js hay un módulo por pantalla o tema: app.js arranca y reparte los clics, store.js guarda el estado y logic.js tiene las reglas de fechas e importes. admin es tu panel.
- functions: la API de licencias, precio y estadísticas.
- schema.sql: las tablas de la base D1.
- herramientas: los programas para probar en tu computadora y publicar.
- pruebas: las pruebas automáticas y un calendario de ejemplo.
- docs: capturas.
- privado: tu clave y los datos de tu sitio. No la compartas ni la borres.

Si agregás un módulo en public/js, sumalo a la lista de public/sw.js. Una prueba avisa si falta.
