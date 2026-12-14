# The Amazing Birthday — Fernando

## 1. Vista local
Abre esta carpeta en VS Code. Ejecuta `python -m http.server 8000 --directory public` y abre http://localhost:8000. También puedes usar Live Server sobre public/index.html. El modo de prueba no guarda respuestas.

## 2. Google Sheets
Crea una hoja privada (no compartir públicamente). Extensiones > Apps Script. Copia backend/Code.gs en Code.gs y crea un archivo HTML llamado Admin con el contenido de backend/Admin.html. Ejecuta setup desde el editor y autoriza. Recarga la hoja: menú Spider Control > Abrir panel. Mantén la hoja y el proyecto sin otros editores. La interfaz administrativa se abre dentro de Sheets, no desde la invitación. El script no tiene doGet ni sirve HTML públicamente.

## 3. API
En Apps Script: Implementar > Nueva implementación > Aplicación web. Ejecutar como tú; acceso Cualquier persona (si tu cuenta lo permite). Copia URL /exec. En Configuración del proyecto > Propiedades de secuencia de comandos copia API_SECRET. No pongas el secreto en public/ ni en Git. La API acepta exclusivamente acciones públicas config y rsvp con el secreto del proxy. No hay API de lectura de invitados. Si editas Code.gs después, actualiza la implementación con una nueva versión.

## 4. Netlify
Sube el repositorio a GitHub (preferentemente privado) y conecta Netlify mediante Import an existing project. netlify.toml indica carpeta public y funciones. En variables de entorno del sitio (disponibles para Functions) añade APPS_SCRIPT_URL y APPS_SCRIPT_SECRET. La conexión se activa automáticamente fuera de localhost/127.0.0.1; haz commit/push y despliega. Para probar con Netlify Dev localmente, cambia temporalmente connected a true. No uses únicamente arrastrar la carpeta public: necesitas la función de servidor para la conexión. La función intermedia evita depender de CORS de Apps Script y mantiene el secreto fuera del navegador. Si la política de tu cuenta Google impide acceso anónimo, esta implementación requiere otra cuenta o arquitectura.

## 5. Comprobar
Abre el sitio, registra una respuesta de prueba y verifica que aparece en Sheets y en el panel. Prueba las cuatro opciones de asistencia, acompañantes, exportación, cambios de horario y cierre de confirmaciones. Elimina los datos de prueba. Prueba en iPhone y Android. La API pública sigue permitiendo registros de cualquier persona con el enlace; no incluye CAPTCHA, deduplicación automática o límites de frecuencia avanzados. El panel permite eliminar duplicados. Los acompañantes se cuentan en todas las actividades seleccionadas. El evento usa horario Guadalajara UTC-6. El archivo ICS no fija hora de finalización porque no está definida.

## Pendientes
Confirmar el lugar del pastel y actualizar el mapa opcional desde Spider Control. El primer mapa es una búsqueda por nombre, no coordenadas verificadas. La portada utiliza SVG/CSS originales y una pista instrumental electrónica original incluida (no es la banda sonora oficial). Para cambiarla, sustituye public/assets/soundtrack.mp3 por un MP3 que tengas autorización de usar. No se ha desplegado ni probado con una cuenta Google real. Si ya ejecutaste setup con la versión anterior, actualiza los valores de Configuracion desde Spider Control (setup conserva filas existentes).
