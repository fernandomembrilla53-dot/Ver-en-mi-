# BM Viajes — control de prelanzamiento

Fuente oficial mientras se valida el piloto: fernandomembrilla53-dot/Ver-en-mi-, carpeta bm-viajes/. El repositorio privado BM-Viajes es una copia anterior, no un segundo entorno de producción. No desplegarlo ni sincronizar secretos hasta revisar diferencias.

## Pasos obligatorios antes de habilitar viajes
- [ ] Gmail: confirmar OAuth, solicitar un único OTP real y comprobar recepción en el correo del propietario; verificar ingreso y revocación de sesión. Nunca guardar códigos o tokens en informes.
- [ ] Integración: validar acceso conectado desde portada y entrada de pasajero/conductor, tanto con servidor disponible como desconectado. No permitir solicitudes reales si la API no confirma disponibilidad.
- [ ] Administración: verificar acceso exclusivo del administrador, revisión de licencia, seguro, identidad, vehículo y habilitación municipal. Conductor sin aprobar no recibe viajes.
- [ ] Efectivo: ambos participantes confirman el pago; comprobar comisión del 10%, deuda única, liquidación externa verificada, mora de 48 horas y bloqueo de nuevos viajes en entorno de prueba. No bloquear viajes ya asignados de forma insegura.
- [ ] Dos teléfonos físicos: usuario pasajero y usuario conductor diferentes, conductor aprobado, GPS voluntario, solicitar, aceptar, iniciar, finalizar y confirmar efectivo; probar cancelar, pérdida de conexión y permiso GPS denegado. Verificar que terceros no ven la ubicación y que esta caduca.
- [ ] Seguridad: comprobar tarifas y habilitaciones con municipio, seguros, privacidad y eliminación de datos, contacto de soporte y protocolo de incidentes; comprobar notificaciones/segundo plano o informar que la app debe permanecer abierta.
- [ ] CI: ejecutar las pruebas Node y Playwright de GitHub Actions y revisar todos los fallos. Las pruebas simuladas no acreditan operación física.
- [ ] Preparar piloto con conductores autorizados; no cambiar ENABLE_LIVE_RIDES ni AUTO_BLOCK_DRIVER_DEBT hasta cumplir los criterios. Mercado Pago permanece deshabilitado.

## Alcance inicial
Viajes urbanos en efectivo. Sin ida y vuelta nocturna ni viajes rurales hasta definir tarifas. Tarifas propuestas, no oficiales: directo diurno 4000, nocturno 4500, ida y vuelta diurna 6000; 5 minutos de espera incluidos, luego 250/minuto iniciado. Comisión 10%. Configuración propuesta de mora: 2 días. No se cobran comisiones reales durante la prueba.

## Referencias
- Estado: https://bm-viajes-api.fernandomembrilla53.workers.dev/api/health
- Configuración: https://bm-viajes-api.fernandomembrilla53.workers.dev/api/config
- Correo: backend/GMAIL-CONFIG.md
- Pruebas: .github/workflows/bm-viajes.yml (raíz del repositorio)
