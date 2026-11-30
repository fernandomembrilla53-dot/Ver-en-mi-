# BM Viajes — Android / Google Play (preparación, no lanzamiento)
Fecha: 30/11/2026. Proyecto BM Viajes únicamente.

## Configuración preparada
- PWA pública: https://fernandomembrilla53-dot.github.io/Ver-en-mi-/bm-viajes/
- Manifiesto: https://fernandomembrilla53-dot.github.io/Ver-en-mi-/bm-viajes/manifest.webmanifest
- TWA de preparación: `twa-manifest.json`
- ID propuesto, **a confirmar antes de crear la ficha definitiva en Google Play**: `com.bmapps.viajes`
- `appVersionCode`: 1; `appVersion`: 0.1.0; notificaciones deshabilitadas.
- La web sigue en **DEMO**. Viajes y pagos reales están expresamente deshabilitados.

## Empaquetado con Bubblewrap
La herramienta recomendada por Google genera el proyecto Android y el AAB desde esta PWA. El archivo
`twa-manifest.json` configura el paquete pero **no es un AAB**, ni contiene claves de firma.

1. Con Node.js, JDK y Android SDK instalados: `npm i -g @bubblewrap/cli`.
2. En este directorio, configurar el SDK/JDK si hace falta: `bubblewrap doctor`.
3. Generar el proyecto Android desde la configuración versionada: `bubblewrap update --skipVersionUpgrade`.
4. Para una compilación de prueba **sin firma**: `bubblewrap build --skipSigning`.
5. Para crear el AAB destinado a Play será necesaria una clave de carga **privada y persistente**.
   No subir `*.jks`, `*.keystore`, contraseñas, tokens ni archivos OAuth a GitHub.
6. Verificar que el proyecto generado apunte a **targetSdkVersion 36 o mayor** antes de subir una app nueva.

El flujo de GitHub Actions `BM Viajes - Android preliminar sin firma` intenta compilar un AAB
**sin firma** y lo guarda como artefacto de pruebas cuando funciona. No publica en Play.
Para firmar y distribuir hay que preparar una clave de carga de modo seguro.

## Digital Asset Links: muy importante
La dirección que comprueba Android para una TWA alojada en GitHub Pages es:
`https://fernandomembrilla53-dot.github.io/.well-known/assetlinks.json`
(NO `/Ver-en-mi-/.well-known/assetlinks.json`).

El archivo raíz **ya incluye Ver en Mi** (`com.verenmi.app`): nunca reemplazar su entrada.
Cuando Google Play asigne la **huella SHA-256 del certificado de firma de la app** a BM Viajes,
agregar una segunda entrada con paquete `com.bmapps.viajes` y esa huella, y comprobarla en
el origen raíz. No inventar una huella ni reutilizar la de Ver en Mi.
El repositorio que publica el dominio raíz es independiente del directorio `bm-viajes`.

## Antes de usar con remiseros o pasajeros reales
- Gmail: combinar Client ID, Client Secret y Refresh Token del **mismo cliente OAuth**; los secretos
  se colocan en GitHub Actions Secrets de BM Viajes, nunca en el código ni en chats.
- Probar OTP real y sesiones de usuario en dos celulares distintos.
- Revisar manualmente requisitos municipales, licencias, seguro, documentación y soporte.
- Validar GPS real, aceptación concurrente, cancelación, viajes ida/vuelta y tarifas comerciales.
- Validar D1, backups, restauración y privacidad con datos reales antes de recolectarlos.
- Completar la ficha de Play Console, Data Safety, las pruebas requeridas para esta cuenta,
  los certificados y la verificación de dominio.
- En el servidor **NO** cambiar `ENABLE_LIVE_RIDES=false` ni `MP_SANDBOX_ENABLED=false`
  hasta autorización expresa y revisión final.

Documentación oficial:
- https://developers.google.com/codelabs/pwa-in-play?hl=es-419
- https://github.com/GoogleChromeLabs/bubblewrap/blob/main/packages/cli/README.md
- https://support.google.com/googleplay/android-developer/answer/11926878?hl=es
