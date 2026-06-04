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
