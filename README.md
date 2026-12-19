# Pokémon TCG Gallery · TP de Bases de Datos II

Galería de cartas de Pokémon TCG con colecciones por usuario, sobre MongoDB. Cada usuario puede ver qué cartas tiene, cuáles le faltan y cuántas copias tiene de cada una.

Es el trabajo práctico de **Bases de Datos II** de la Tecnicatura Universitaria en Programación (UTN FRC), de marzo y abril de 2026, hecho en un equipo de 6 personas.

## Por qué MongoDB

La consigna pedía armar un sistema sobre una base de datos NoSQL y justificar la elección. Elegimos MongoDB por la complejidad de las cartas: cada una tiene ataques, habilidades, debilidades, evoluciones y características muy distintas según su tipo. Un modelo de documentos permite guardar cada carta completa, con su estructura propia, sin forzarla a un esquema de tablas fijo.

## Qué hace

- **Cartas:**
  - listado ordenado por nombre;
  - búsqueda por nombre y filtro por tipo;
  - detalle completo: ataques con su costo de energía, evoluciones, legalidad en los formatos e imágenes;
  - alta, y baja lógica, que marca la carta como borrada sin eliminarla.
- **Usuarios y colecciones:**
  - alta y baja de usuarios;
  - agregar y quitar cartas de la colección;
  - ver las cartas que tiene y las que le faltan;
  - las repetidas se cuentan por unidad.

## Tecnologías

| Capa | Herramientas |
|---|---|
| Backend | Node.js, Express |
| Base de datos | MongoDB con Mongoose, corriendo en Docker |
| Frontend | HTML, CSS y JavaScript, servidos por el mismo Express |

## Estructura

```
server/
  index.js          Servidor Express y rutas
  config/db.js      Conexión a MongoDB (variable MONGO_URI)
  models/           Card y User
  routes/           /api/cards y /api/users
public/             Front: index.html, js/, css/
assets/             Datos para importar: 604 cartas de los primeros sets, usuarios de ejemplo y mazos
```

## Datos

`assets/pokemonTCG.cards.json` trae 604 cartas de los primeros sets del juego (Base Set, Jungle, Fossil, Base Set 2, Team Rocket, Legendary Collection y promos): 505 Pokémon, 79 entrenadores y 20 energías, descargadas de una fuente pública de datos de Pokémon TCG. `pokemonTCG.users.json` trae usuarios de ejemplo con sus colecciones. `pokemonTCG.deck.json` trae mazos que el sistema todavía no usa.

## Cómo correrlo

Necesitás Node.js y Docker.

1. Levantá MongoDB:
   ```bash
   docker run -d --name mongo-pokemon -p 27017:27017 mongo
   ```
2. Importá los datos:
   ```bash
   docker cp assets/. mongo-pokemon:/datos
   docker exec mongo-pokemon mongoimport --db pokemonTCG --collection cards --file /datos/pokemonTCG.cards.json --jsonArray
   docker exec mongo-pokemon mongoimport --db pokemonTCG --collection users --file /datos/pokemonTCG.users.json --jsonArray
   ```
3. Instalá las dependencias y arrancá el servidor:
   ```bash
   npm install
   npm start
   ```
4. Abrí <http://localhost:3000>.

Por defecto se conecta a `mongodb://127.0.0.1:27017/pokemonTCG`. Podés cambiarlo con las variables `MONGO_URI` y `PORT`.

## API

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/cards?search=&type=` | Lista las cartas activas, con búsqueda y filtro opcionales |
| GET | `/api/cards/types/list` | Tipos disponibles |
| GET | `/api/cards/:id` | Detalle de una carta |
| POST | `/api/cards` | Alta de una carta |
| DELETE | `/api/cards/:id` | Baja lógica |
| GET | `/api/users` | Lista los usuarios |
| POST | `/api/users` | Alta de un usuario |
| POST | `/api/users/delete-many` | Baja de varios usuarios |
| GET | `/api/users/:id` | Detalle de un usuario |
| GET | `/api/users/:id/owned` | Cartas que tiene |
| GET | `/api/users/:id/missing` | Cartas que le faltan |
| POST | `/api/users/:id/cards` | Agrega cartas a su colección |
| POST | `/api/users/:id/cards/remove` | Quita cartas de su colección |

## Equipo

Trabajo en equipo de 6 personas para la materia. Los commits figuran a nombre de [Brf93](https://github.com/Brf93) porque fue quien subió el proyecto al final.
