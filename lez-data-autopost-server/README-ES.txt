LEZ DATA AUTOPOST - servidor inicial

Archivos:
- server.js: API básica para publicar mensajes en Telegram.
- package.json: dependencias.
- Dockerfile: permite desplegar el servidor en Render usando Docker.

IMPORTANTE:
1. Nunca escribas el token de Telegram dentro de index.html, server.js, GitHub o un mensaje de chat.
2. En Render, configura estas variables en Environment:
   TELEGRAM_BOT_TOKEN = token del bot (secreto)
   ADMIN_API_KEY = una clave larga y única que solo tú conozcas
   TELEGRAM_CHAT_IDS = IDs autorizados separados por coma
3. El bot solo podrá publicar en los chats autorizados en TELEGRAM_CHAT_IDS.
4. Agrega el bot al canal/grupo y dale permiso para publicar.
5. Usa solo canales/grupos donde tengas permiso y donde las personas acepten recibir publicaciones.
6. Este servidor es una base inicial: todavía no incluye panel web, programación recurrente ni conexión con WhatsApp.

La ruta POST /publish requiere:
- Encabezado: x-admin-key: tu ADMIN_API_KEY
- JSON: {"chat_id":"ID_AUTORIZADO","text":"Tu mensaje"}
La ruta GET /health sirve para comprobar que el servidor está activo.
