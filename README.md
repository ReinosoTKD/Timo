# AI Connection

Aplicación web inicial de relaciones y conversaciones con personajes de IA. Esta primera entrega incluye autenticación Supabase y conexión al gateway AI HUB existente.

## Stack
- HTML, CSS y JavaScript sin framework de compilación.
- Supabase Auth (cliente publicado/publishable key).
- Supabase Edge Function `ai-hub` como gateway para Gemini y Groq.
- GitHub Pages como alojamiento estático previsto.

## Configuración

Los valores públicos del proyecto se encuentran en `assets/js/config.js`: URL de Supabase, publishable key y URL de la Edge Function `ai-hub`.

La publishable key está diseñada para uso en el navegador. Nunca añadas aquí claves privadas de Gemini, Groq, service-role keys ni secretos de Vault.

## AI HUB: contrato actual

La Edge Function existente acepta un POST con una sesión válida de Supabase en `Authorization: Bearer <access_token>` y un cuerpo JSON con `message` y `provider` (`google` o `groq`). El gateway devuelve `success`, `provider`, `model` y `response`. El contrato actual procesa un único mensaje por petición; no implementa aún historial, instrucciones de sistema ni streaming.

## Publicar en GitHub Pages

En Settings → Pages, seleccionar `Deploy from a branch`, rama `main`, carpeta `/ (root)`. Revisar la configuración de confirmación de correo en Supabase Auth.

## Alcance de esta fase

Incluye interfaz adaptable, registro/inicio de sesión, cierre de sesión y chat de prueba con Gemini/Groq a través de AI HUB. El historial se mantiene solo en la vista actual y no se guarda en base de datos todavía. Los personajes, memorias persistentes, descubrimiento y relaciones se implementarán después de diseñar sus tablas y políticas RLS.