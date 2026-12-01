# Sneaker

Catálogo de zapatillas Nike y Jordan con carrito y un asistente de compra que usa Gemini. Puedes buscar por modelo, filtrar por categoría o por ofertas y novedades, y ordenar por precio o popularidad.

El asistente sugiere pares del catálogo según tu presupuesto y el uso que les quieras dar. Desde el chat puedes abrir la ficha de un modelo o añadirlo al carrito. El carrito se reinicia al recargar la página.

## Ejecutar en local

```bash
git clone https://github.com/heytomate/sneaker.git
cd sneaker
npm ci
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

Para habilitar el asistente, crea un archivo `.env.local` en la raíz del proyecto y configura tu clave de Gemini. Reinicia el servidor de desarrollo si ya estaba abierto.

```dotenv
GEMINI_API_KEY=tu_clave_de_gemini
```

La clave se usa en el servidor. Git ignora los archivos `.env*`. El catálogo y el carrito se pueden usar sin configurar Gemini.

## Código

- [Catálogo](app/data/shoes.ts) con los modelos, precios, tallas y categorías.
- [Tienda](app/components/ShoeStoreClient.tsx) con búsqueda, filtros, fichas y carrito.
- [Asistente](app/components/ShoeRecommenderChat.tsx) y [ruta del chat](app/api/chat/route.ts) para las recomendaciones.

El proyecto usa Next.js, React, TypeScript y Tailwind CSS. Ejecuta `npm run lint` para revisar el código o `npm run build` para generar la compilación de producción.
