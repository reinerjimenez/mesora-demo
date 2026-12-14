# MESORA — Sitio comercial y demo interactiva

Sitio estático en HTML, CSS y JavaScript que presenta el flujo operativo de **MESORA** para restaurantes en el Perú (*Atención → Comanda → Cocina → Caja*) junto con una **simulación interactiva aislada en soles (S/)**.

> Este repositorio contiene únicamente la web comercial y la demo pública. No se conecta al sistema operativo en PHP / MariaDB / Apache ni a cuentas o bases de datos reales.

## Estructura de archivos

- `index.html`: estructura semántica, metadatos Open Graph, secuencia animada en el hero, sección parallax de 3 planos y workspace de la demo.
- `styles.css`: sistema visual (`#011135`, marfil cálido `#FBF8F3` y ámbar `#F59E0B`), diseño responsivo (`1440`, `1024`, `768`, `390` px) y soporte para `prefers-reduced-motion`.
- `main.js`: configuración centralizada del enlace comercial y dominio, menú móvil, secuencia animada del hero, flujo interactivo de estaciones y coreografía GSAP + ScrollTrigger.
- `demo.js`: lógica aislada de la demo interactiva (mesas, carta en soles, comandas en cocina, disponibilidad de platos, cobro con uno o varios métodos, vista previa de ticket interno y reinicio).
- `credits.html`: créditos de las fotografías de referencia utilizadas (sin vínculo con restaurantes clientes).
- `assets/`: logotipo oficial (`logo-mesora.webp`), favicon transparente (`mesora-favicon-transparente.png`), imagen Open Graph (`og-mesora.png`) y fotografías optimizadas en `assets/img/`.

## Vista previa local

Puedes abrir una vista previa local con cualquiera de estas opciones desde la carpeta del proyecto:

```bash
# Opción 1: Python
python -m http.server 4173

# Opción 2: Node.js
npx --yes serve -l 4173 .
```

Luego abre `http://localhost:4173/` en tu navegador.

## Configuración de contacto comercial, dominio y logo

1. **Enlace comercial («Solicitar una demostración»):**
   Edita `MESORA_CONFIG.commercialUrl` al inicio de `main.js`. Mientras permanezca vacío (`""`), el botón de contacto comercial permanece oculto y la acción principal es «Probar la demo». Al colocar una URL válida (por ejemplo, un enlace de WhatsApp o correo comercial), el CTA aparece automáticamente en el encabezado, hero, menú móvil y cierre.

2. **Dominio final y metadatos Open Graph:**
   En `index.html`, reemplaza `https://mesora.example/` en `<link rel="canonical">`, `meta[property="og:url"]`, `meta[property="og:image"]` y `meta[name="twitter:image"]` por tu dominio definitivo antes de publicar.

3. **Logotipo y favicon oficiales:**
   El proyecto ya utiliza `assets/mesora-favicon-transparente.png` en el encabezado y `<head>`, y `assets/logo-mesora.webp` en el pie de página junto al crédito hacia ReinerDev (`https://www.facebook.com/ReinerDev`).

## Despliegue estático

Al ser 100 % estático (HTML, CSS, JS e imágenes en `assets/`), puede publicarse sin paso de compilación en cualquier servidor Apache/Nginx, Netlify, Vercel, Cloudflare Pages o GitHub Pages subiendo la raíz del proyecto.
