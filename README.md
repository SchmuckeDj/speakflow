# SpeakFlow — Landing premium

## Cómo verla en local
1. Doble click a `index.html` → se abre en tu navegador.
   *(Algunos efectos como el splash funcionan mejor con un servidor local; ver opción 2.)*

2. **Servidor local (recomendado)** — abre PowerShell en esta carpeta y corre:
   ```
   python -m http.server 8000
   ```
   Luego abre `http://localhost:8000` en el navegador.

   Si no tienes Python:
   - Instala la extensión **Live Server** de VS Code, click derecho en `index.html` → "Open with Live Server".

## Cómo subirla a Hostinger
1. Comprime la carpeta `speakflow` en un ZIP (sin la carpeta padre — debe quedar `index.html` en la raíz del zip).
2. En Hostinger → File Manager → `public_html/` → "Upload" → sube el zip → "Extract".
3. Listo. Abre tu dominio.

## Estructura
```
speakflow/
├── index.html          ← la página
├── css/style.css       ← estilos
├── js/main.js          ← interacciones
├── .htaccess           ← cache + MIME para Apache
├── assets/img/         ← (vacío — añade imágenes aquí si quieres)
└── README.md
```

## Personalizar
- **Cambiar textos**: edita `index.html` directo. Cada sección está comentada.
- **Cambiar colores**: en `css/style.css`, líneas iniciales bajo `:root` (`--acc`, `--acc-2`).
- **Cambiar el email del CTA**: por ahora solo loguea a consola. Para producción, conecta a Formspree, Mailchimp o tu propio backend en `js/main.js` → función `initForm`.

## Próximos pasos sugeridos
1. **Foto/screenshot del producto** en lugar del mockup de chat (cuando tengas UI real).
2. **Video de demo** (15-30s) embedido bajo el hero.
3. **Logo real** — el actual es un punto degradado. Si tienes uno, reemplaza `.nav__dot` por una `<img>`.
4. **Analytics**: añade Plausible o GA4 antes del cierre `</body>`.
5. **Favicon**: pon `favicon.ico` en la raíz.
