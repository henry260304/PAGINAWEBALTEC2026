# PAGINAWEBALTEC2026

Sitio web de **AL-Tecnology Nicaragua** — sistemas POS, facturación e inventarios.

## Contenido

- `index.html` — página principal
- `style.css` — estilos
- `main.js` — interacción (menú, catálogo, formulario)
- `api.js` — cliente API backend
- `assets/` — imágenes y recursos

## API backend

- Documentación: https://altech-backend.azurewebsites.net/swagger/
- Base URL: `https://altech-backend.azurewebsites.net/api`

## Desarrollo local

```bash
python -m http.server 5500
```

Abrir: http://localhost:5500

> El backend debe permitir CORS para tu origen (localhost o dominio de producción).

## Google Analytics 4

1. Crea una propiedad en [Google Analytics](https://analytics.google.com/).
2. Obtén el **ID de medición** (formato `G-XXXXXXXXXX`).
3. Edita `analytics.js` y reemplaza `G-XXXXXXXXXX` por tu ID real.
4. En GA4 activa **Medición mejorada** (clics, desplazamientos, salidas, etc.).
5. Agrega en el backend CORS el dominio de producción: `https://gray-desert-0b2cf2c0f.7.azurestaticapps.net`

Eventos personalizados que envía la web:

- `section_view` — navegación por secciones
- `cta_click` — botones Cotizar, demo, menú
- `catalog_tab` — pestañas del catálogo
- `select_item` — clic en Cotizar de un producto/paquete
- `generate_lead` — formulario enviado con éxito
- `form_error` — error al enviar formulario
