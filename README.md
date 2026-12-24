# 🎄 Feliz Navidad 2027 — Cartel de gala (responsive + SEO + analítica)

Cartel navideño **responsive** (PC 1920×1080 · Tablet 768×1024 · Móvil 375→812) exportado desde IHTML, con **SEO completo** y **estadísticas de visitas en vivo**.

## 🌐 Ver online
- Cartel: https://malabo1990.github.io/cartel-navidad-2027/
- Estadísticas: https://malabo1990.github.io/cartel-navidad-2027/estadisticas.html

## Archivos
- `index.html` — cartel autocontenido (imágenes base64, fuentes Google, auto-fluida + media queries) con meta SEO, Open Graph, Twitter Card, JSON-LD, favicon, manifest y script de analítica.
- `estadisticas.html` — panel de estadísticas (KPIs, ciudades del mundo, países, visitas por hora local, dispositivos y últimas visitas).
- `stats.js` — analítica ligera: geolocalización aproximada por IP (`ipwho.is`) y almacén JSON gratuito en Telegraph; sin cuentas ni cookies de terceros; no guarda direcciones IP.
- `og-image.jpg` (1200×630), `favicon.svg`, `favicon.ico`, `favicon-*.png`, `apple-touch-icon.png`, `site.webmanifest`.
- `robots.txt` y `sitemap.xml` para buscadores.

## SEO incluido
- `<title>`, `meta description`, `keywords`, `author`, `robots`, `canonical`, `theme-color`.
- Open Graph + Twitter Card con imagen 1200×630.
- Datos estructurados JSON-LD (`WebSite`, `WebPage`, `ImageObject`, `Event`, `BreadcrumbList`).
- HTML semántico: `<h1>¡Feliz Navidad!</h1>`, `<h2>y Próspero Año Nuevo</h2>` y textos `alt` descriptivos en las imágenes.
- `robots.txt`, `sitemap.xml`, favicons y `site.webmanifest`.

## Analítica (sin registro)
Cada visita registra: total, visitantes únicos (localStorage), visitas por día, por hora local, ciudad, país, dispositivo y últimas 30 visitas. El panel `estadisticas.html` se actualiza automáticamente cada minuto.

> Nota: el almacén es una página pública de Telegraph; cualquiera con el token podría editarla. Para producción a gran escala se puede cambiar por Google Analytics 4 o Plausible (solo hay que sustituir el bloque `CFG`/funciones de `stats.js`).
