<div align="center">

# V E L O R A &nbsp; B A G S

### *Timeless Elegance, Everyday Style.*

A full-stack e-commerce platform for a premium handbag boutique.
It has a real catalogue, cart, checkout, order history, product Q&A and a complete admin panel.

![Java](https://img.shields.io/badge/Java-21-765746?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4-765746?style=flat-square&logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-JWT-765746?style=flat-square&logo=springsecurity&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-765746?style=flat-square&logo=postgresql&logoColor=white)
![React](https://img.shields.io/badge/React-19-1c1c1c?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-1c1c1c?style=flat-square&logo=typescript&logoColor=white)
![MUI](https://img.shields.io/badge/Material_UI-9-1c1c1c?style=flat-square&logo=mui&logoColor=white)
![Tests](https://img.shields.io/badge/tests-12_passing-DED0BD?style=flat-square)

<br>

<img src="docs/screenshots/home.jpg" alt="VELORA BAGS home page" width="100%">

</div>

---

## ✦ Overview

VELORA BAGS is an online store with an editorial, boutique look: large photography, generous white space, a serif/sans type pairing and a warm beige–brown palette.
The storefront is in **Turkish** and prices are in **Turkish lira (₺)**.

Nothing is mocked. Every product, cart, favourite, order, stock change and customer question goes through a **Spring Boot REST API** and is stored in **PostgreSQL**.

| | |
|---|---|
| **33 products · 6 categories** | Each product has its own locally stored, licensed photo, so the demo works offline |
| **Layered backend** | Controller → Service → Repository → Entity, with DTOs, mappers and global error handling |
| **Real security** | JWT + BCrypt, USER / ADMIN roles enforced on the server (401 / 403), token blacklist on logout |
| **Safe orders** | One `@Transactional` checkout with an atomic stock decrease and price snapshots |

---

## ✦ Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/shop.jpg" alt="Store page"><p align="center"><sub><b>Store</b>: search, filters, sorting, pagination</sub></p></td>
    <td width="50%"><img src="docs/screenshots/detail.jpg" alt="Product detail"><p align="center"><sub><b>Product detail</b>: gallery, specs, stock-aware quantity</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/qa.jpg" alt="Product questions"><p align="center"><sub><b>Product Q&amp;A</b>: customer question with the store's answer</sub></p></td>
    <td><img src="docs/screenshots/orders.jpg" alt="Order history"><p align="center"><sub><b>Order history</b>: price at the time of purchase, status, address</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/dashboard.jpg" alt="Admin dashboard"><p align="center"><sub><b>Admin dashboard</b>: live statistics from the database</sub></p></td>
    <td><img src="docs/screenshots/stock.jpg" alt="Stock management"><p align="center"><sub><b>Stock management</b>: increase / decrease / set, low-stock filter</sub></p></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/questions.jpg" alt="Admin questions"><p align="center"><sub><b>Admin questions</b>: filter pending, answer and edit</sub></p></td>
    <td align="center"><img src="docs/screenshots/mobile.jpg" alt="Mobile view" width="45%"><p align="center"><sub><b>Mobile</b>: no horizontal overflow at 320 px</sub></p></td>
  </tr>
</table>

---

## ✦ Features

<table>
<tr><td valign="top" width="50%">

**Storefront**
- Home page: announcement bar, hero, category showcase, best sellers, new arrivals, season banner, brand story, service info
- Store page: name search, category / price-range / in-stock filters, sorting, pagination, result count
- Skeleton loaders, empty states, error states with retry
- Product cards with the real discount %, "new" badge and stock status
- Product page: gallery, colour, material, dimensions, similar products
- Favourites, cart drawer + cart page, free shipping over ₺1,500
- Checkout with a clearly labelled **demo payment** (no card data is collected)
- Order success page, order history, profile editing

</td><td valign="top" width="50%">

**Admin panel** (`/admin`)
- **Dashboard**: products, orders, customers, demo sales, low stock, pending questions, latest orders
- **Add Product**: validated form + secure image upload
- **Product Management**: search, filter, edit, activate / deactivate, soft delete
- **Stock Management**: increase, decrease or set stock; negative stock is impossible
- **Product Questions**: filter pending / answered, answer, edit an answer
- **Order Management**: details, customer info, status updates (cancelling restores stock)
- **Users**: list with order counts

</td></tr>
</table>

---

## ✦ Architecture

```
 React SPA (Vite · TS · MUI)                Spring Boot API                         PostgreSQL
┌──────────────────────────┐   JSON +   ┌───────────────────────────────────┐  JPA  ┌───────────┐
│ pages · components       │   Bearer   │ JwtAuthenticationFilter            │──────►│ ecommdb   │
│ context (Auth, Shop)     │──────────► │ SecurityConfig  (401 / 403)        │       │ 10 tables │
│ routes (guards)          │    JWT     │ Controller  →  Service  →  Repo    │       └───────────┘
│ services/api.ts          │ ◄───────── │ Entity ↔ Mapper ↔ DTO              │
│ theme (central MUI)      │            │ GlobalExceptionHandler             │
└──────────────────────────┘            └───────────────────────────────────┘
       localhost:5173                              localhost:8080                     :5432
```

<details>
<summary><b>Backend packages</b> (<code>com.velora.bags</code>)</summary>

| Package | Responsibility |
|---|---|
| `controller` | HTTP only: maps URLs, validates request DTOs with `@Valid`, calls a service |
| `service` | Business rules: `OrderService.placeOrder()`, `ProductService.updateStock()`, `QuestionService.answer()` … |
| `repository` | Spring Data JPA, e.g. the atomic `ProductRepository.decreaseStock()` |
| `entity` | JPA entities for the 10 tables (shared `BaseEntity` with timestamps) |
| `dto.request` / `dto.response` | API contract; entities are never returned directly |
| `mapper` | Entity → DTO conversion (discount %, masked names, snapshots) |
| `security` | `JwtService`, `JwtAuthenticationFilter`, token blacklist, JSON 401 / 403 handlers |
| `exception` | Custom exceptions + `GlobalExceptionHandler` (one error format, no stack traces) |
| `config` | `SecurityConfig`, CORS, static uploads, dev-profile `DataSeeder` |

</details>

<details>
<summary><b>Database</b>: 10 tables</summary>

`users` · `categories` · `products` · `product_images` · `carts` · `cart_items` · `favorites` · `orders` · `order_items` · `product_questions`

- Primary keys, foreign keys, UNIQUE constraints (e-mail, slug, order number, one cart per user, one favourite per product) and indexes
- `CHECK` constraints: `stock >= 0`, `price > 0`, `compare_at_price >= price`, valid roles and statuses
- Money uses `NUMERIC(12,2)` ↔ `BigDecimal`
- `order_items` keeps a **snapshot** of the name, image and unit price, so old orders never change
- Products are **soft deleted**, so order history stays intact

The full DDL is in [`SourceCode/database/schema.sql`](SourceCode/database/schema.sql).

</details>

---

## ✦ How the important parts work

**Checkout (`OrderService.placeOrder`)** runs in a single `@Transactional` method:

1. The user comes from the verified JWT.
2. The cart must not be empty.
3. Prices are read **from the database**; the client never sends prices.
4. Stock is decreased with one atomic statement, `UPDATE … SET stock = stock - :q WHERE id = :id AND stock >= :q`. Concurrent buyers therefore can never push stock below zero; if it fails, everything rolls back with **409**.
5. `Order` and `OrderItem` rows (with snapshots) are created.
6. The cart is cleared.
7. An order number like `VB-20261219-VRSMJ9` is generated.

**Authorization** is enforced on the server, not by hiding buttons:

- `/api/admin/**` requires `ROLE_ADMIN` in `SecurityConfig`, and `AdminController` also has `@PreAuthorize`. A normal user calling an admin endpoint directly gets **403**.
- Orders are loaded with `findByIdAndUserId`, so another customer's order returns **404**.
- Registration cannot assign a role; `RegisterRequest` has no role field.

**Product Q&A**: a question is saved as `PENDING` and is visible only to its author and the admin. When the admin answers it, it becomes `ANSWERED` and appears publicly on the product page.

---

## ✦ Getting started (Windows)

**Requirements:** JDK **21**, Node.js **20+**, PostgreSQL **15+**. Maven is not needed, because the Maven Wrapper is included.

### 1 · Database

```powershell
psql -U postgres -h localhost -p 5432 -c "CREATE DATABASE ecommdb;"
pg_restore -U postgres -h localhost -p 5432 -d ecommdb --no-owner "SourceCode\database\ecommdb_backup.dump"
```

The dump is a real `pg_dump -F c` backup that contains the demo data.
You can also skip the restore: on an empty database the backend creates the tables (`schema.sql`), and the `dev` profile seeds the demo data automatically.

### 2 · Backend → http://localhost:8080

```powershell
cd SourceCode\backend
copy .env.example .env      # then edit DB_PASSWORD and JWT_SECRET
.\mvnw.cmd spring-boot:run
```

### 3 · Frontend → http://localhost:5173

```powershell
cd SourceCode\frontend
npm install
npm run dev
```

Vite forwards `/api` and `/uploads` to port 8080.

### Demo accounts (`dev` profile only)

| Role | E-mail | Password |
|---|---|---|
| **Admin** | `admin@velora.com` | `Admin123!` |
| **Customer** | `user@velora.com` | `User1234!` |
| Customer 2 | `ayse@velora.com` | `User1234!` |

These accounts are created only by the `dev` profile (`DataSeeder`). With `SPRING_PROFILES_ACTIVE=prod`, no demo account exists. All demo customers and orders are fictional.

<details>
<summary><b>Environment variables</b></summary>

| Variable | Meaning | Default |
|---|---|---|
| `DB_URL` | JDBC URL | `jdbc:postgresql://localhost:5432/ecommdb` |
| `DB_USERNAME` / `DB_PASSWORD` | PostgreSQL credentials | n/a |
| `JWT_SECRET` | HMAC signing key (≥ 32, ideally 64 random chars) | n/a |
| `JWT_EXPIRATION_MINUTES` | token lifetime | `120` |
| `CORS_ALLOWED_ORIGINS` | allowed frontend origin | `http://localhost:5173` |
| `SPRING_PROFILES_ACTIVE` | `dev` seeds demo data, `prod` does not | `dev` |
| `SERVER_PORT` / `UPLOAD_DIR` | API port / upload folder | `8080` / `uploads` |

Values are read from the environment or from a git-ignored `backend/.env`. To generate a secret in PowerShell:

```powershell
-join ((48..57)+(65..90)+(97..122) | Get-Random -Count 64 | % {[char]$_})
```

</details>

<details>
<summary><b>Tests</b></summary>

```powershell
psql -U postgres -h localhost -c "CREATE DATABASE ecommdb_test;"
cd SourceCode\backend
.\mvnw.cmd test        # 12 tests, run against a separate PostgreSQL database
```

`ApiIntegrationTest` goes through the real security filter chain with MockMvc. It covers:

- public catalogue access;
- 401 for a wrong password or an invalid token; 401 / 403 / 200 on admin endpoints;
- the ADMIN role cannot be self-assigned; duplicate e-mails are rejected;
- an order decreases stock, empties the cart and shows up in history, and is hidden from other users;
- insufficient stock returns 409 and negative stock is rejected;
- admin-created products appear in the store and disappear when deactivated;
- the full question → answer → public display flow.

Each test runs in a rolled-back transaction.

</details>

<details>
<summary><b>Offline demo</b></summary>

1. Run `npm install` and `.\mvnw.cmd -DskipTests package` once while online. This fills `node_modules` and `~\.m2`.
2. Product photos and fonts (`@fontsource`) are stored locally; no CDN is used.
3. Start PostgreSQL, then the backend, then `npm run dev`.

</details>

<details>
<summary><b>Troubleshooting</b></summary>

| Problem | Fix |
|---|---|
| `password authentication failed for user "postgres"` | Set the correct `DB_PASSWORD` in `backend/.env` |
| `database "ecommdb" does not exist` | Run the `CREATE DATABASE ecommdb;` step |
| `Could not resolve placeholder 'JWT_SECRET'` | Create `backend/.env` from `.env.example` |
| `Port 8080 already in use` | Stop the other process, or set `SERVER_PORT` and update `vite.config.ts` |
| `'mvnw.cmd' is not recognized` | Run `.\mvnw.cmd` from inside `SourceCode\backend` |
| `JAVA_HOME is not set` / wrong Java | Install JDK 21 and point `JAVA_HOME` to it |
| Frontend shows "Sunucuya ulaşılamadı" | The backend is not running on port 8080 |
| `pg_restore` role warnings | Keep the `--no-owner` flag |

</details>

---

## ✦ REST API

All errors share one JSON format: `{ timestamp, status, error, message, path, fieldErrors }`.

<details>
<summary><b>Endpoint reference</b></summary>

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create a customer account (no role can be chosen) |
| POST | `/api/auth/login` | public | Returns `{ token, expiresAt, user }` |
| POST | `/api/auth/logout` | user | Invalidates the current token |
| GET | `/api/auth/me` | user | Current user |
| PUT | `/api/users/me` | user | Update profile |
| GET | `/api/products` | public | `search, category, minPrice, maxPrice, inStock, newSeason, bestSeller, sort, page, size` |
| GET | `/api/products/{id}` | public | Product detail |
| GET | `/api/products/{id}/similar` | public | Similar products |
| GET | `/api/categories` | public | Categories with product counts |
| GET | `/api/products/{id}/questions` | public | Answered questions (+ your own pending ones) |
| POST | `/api/products/{id}/questions` | user | Ask a question |
| GET | `/api/questions/me` | user | My questions |
| GET | `/api/cart` | user | Cart with subtotal, shipping and total |
| POST | `/api/cart/items` | user | `{ productId, quantity }` |
| PUT | `/api/cart/items/{id}` | user | `{ quantity }` |
| DELETE | `/api/cart/items/{id}` | user | Remove item |
| GET | `/api/favorites` | user | Favourite products |
| POST / DELETE | `/api/favorites/{productId}` | user | Add / remove favourite |
| POST | `/api/orders` | user | Checkout |
| GET | `/api/orders/me` | user | Order history |
| GET | `/api/orders/{id}` | owner / admin | Order detail (404 for other users) |
| GET | `/api/admin/dashboard` | admin | Statistics |
| GET | `/api/admin/products` · `/{id}` | admin | List (incl. inactive) / single product |
| POST | `/api/admin/products` | admin | Create product |
| PUT | `/api/admin/products/{id}` | admin | Update product |
| PATCH | `/api/admin/products/{id}/status` | admin | `{ active }` |
| DELETE | `/api/admin/products/{id}` | admin | Soft delete |
| PATCH | `/api/admin/products/{id}/stock` | admin | `{ operation: INCREASE / DECREASE / SET, amount }` |
| POST | `/api/admin/uploads` | admin | Image upload (JPG / PNG / WEBP, ≤ 5 MB, checked by file signature) |
| GET | `/api/admin/questions?status=` | admin | Questions |
| PATCH | `/api/admin/questions/{id}/answer` | admin | `{ answer }`: answer or edit |
| GET | `/api/admin/orders?status=` | admin | All orders |
| PATCH | `/api/admin/orders/{id}/status` | admin | `{ status }` |
| GET | `/api/admin/users` | admin | Users with order counts |

</details>

---

## ✦ Security notes

- Passwords are stored **only as BCrypt hashes**.
- The JWT is sent in the `Authorization: Bearer` header. No authentication cookie is used, so the API is stateless and CSRF protection is intentionally disabled.
- The token lives in `localStorage`. The XSS risk is reduced because React escapes all output, the app uses no `dangerouslySetInnerHTML`, tokens expire after 120 minutes and logout blacklists them.
- `JwtAuthenticationFilter` reloads the user from the database on every request, so a role is never trusted from the token alone.
- Uploads are validated by MIME type, extension **and magic bytes**, limited to 5 MB and stored under random UUID names.
- Error responses never expose stack traces.
- Secrets come from environment variables. `.env`, `node_modules`, `target` and `uploads` are git-ignored.

---

## ✦ Project structure

```
VELORA_BAGS/
├── Project_Report.pdf          5-page project report
├── docs/screenshots/           images used in this README
└── SourceCode/
    ├── frontend/               React + TypeScript + MUI (Vite)
    │   ├── public/images/      local product photos + credits.json
    │   └── src/                components · pages · layouts · services · hooks · context · types · theme · routes · utils
    ├── backend/                Spring Boot (Maven Wrapper)
    │   ├── src/main/java/com/velora/bags/
    │   ├── src/main/resources/ application.properties · schema.sql
    │   └── src/test/           integration tests
    └── database/
        ├── ecommdb_backup.dump real pg_dump (custom format)
        └── schema.sql
```

---

## ✦ Image credits

All product and banner photographs come from **[Unsplash](https://unsplash.com)** and are used under the **[Unsplash License](https://unsplash.com/license)**. They were resized and stored locally, and each photo is used for one product only. The brand name, logo and all copy are original.

<details>
<summary><b>Full list of photos and sources</b></summary>

| Local file | Unsplash page |
|---|---|
| `images/products/luna-mini-bag-1.jpg` | [pink-leather-crossbody-bag-APNnyM36puU](https://unsplash.com/photos/pink-leather-crossbody-bag-APNnyM36puU) |
| `images/products/siena-shoulder-bag-1.jpg` | [brown-leather-sling-bag-on-white-background-xzrJCS4grC4](https://unsplash.com/photos/brown-leather-sling-bag-on-white-background-xzrJCS4grC4) |
| `images/products/milano-tote-1.jpg` | [brown-leather-handbag-on-white-table-XwjrPFW7xw0](https://unsplash.com/photos/brown-leather-handbag-on-white-table-XwjrPFW7xw0) |
| `images/products/aurora-evening-bag-1.jpg` | [silver-leather-pouch-with-red-beads-gpipTmDphMQ](https://unsplash.com/photos/silver-leather-pouch-with-red-beads-gpipTmDphMQ) |
| `images/products/vera-classic-1.jpg` | [red-leather-handbag-on-white-table-oCXVxwTFwqE](https://unsplash.com/photos/red-leather-handbag-on-white-table-oCXVxwTFwqE) |
| `images/products/nova-crossbody-1.jpg` | [black-sling-bag-on-white-surface-hWs4qKwJkD4](https://unsplash.com/photos/black-sling-bag-on-white-surface-hWs4qKwJkD4) |
| `images/products/nova-crossbody-2.jpg` | [black-sling-bag-on-white-surface-LW2iqpHzr8Y](https://unsplash.com/photos/black-sling-bag-on-white-surface-LW2iqpHzr8Y) |
| `images/products/sofia-leather-bag-1.jpg` | [a-brown-leather-handbag-on-a-white-background-IFlg3kFbR0E](https://unsplash.com/photos/a-brown-leather-handbag-on-a-white-background-IFlg3kFbR0E) |
| `images/products/paris-handle-bag-1.jpg` | [brown-leather-handbag-on-brown-wooden-table-ZT16YkAYueo](https://unsplash.com/photos/brown-leather-handbag-on-brown-wooden-table-ZT16YkAYueo) |
| `images/products/bella-urban-tote-1.jpg` | [black-leather-handbag-on-white-bed-CtOA9wbFAdQ](https://unsplash.com/photos/black-leather-handbag-on-white-bed-CtOA9wbFAdQ) |
| `images/products/elena-soft-shoulder-1.jpg` | [person-in-white-dress-shirt-holding-brown-leather-handbag-yOCIkYb1L5g](https://unsplash.com/photos/person-in-white-dress-shirt-holding-brown-leather-handbag-yOCIkYb1L5g) |
| `images/products/stella-mini-1.jpg` | [a-blue-and-white-handbag-P9EY1oR7PMs](https://unsplash.com/photos/a-blue-and-white-handbag-P9EY1oR7PMs) |
| `images/products/florence-classic-1.jpg` | [a-brown-leather-handbag-on-a-white-background-zxPo13geJ5U](https://unsplash.com/photos/a-brown-leather-handbag-on-a-white-background-zxPo13geJ5U) |
| `images/products/mira-pleated-evening-1.jpg` | [a-cream-colored-pleated-handbag-with-a-curved-handle-NwBbHt_K8-w](https://unsplash.com/photos/a-cream-colored-pleated-handbag-with-a-curved-handle-NwBbHt_K8-w) |
| `images/products/clara-quilted-clutch-1.jpg` | [hands-holding-a-white-quilted-clutch-rings-and-bracelet-WD3GGwQEscU](https://unsplash.com/photos/hands-holding-a-white-quilted-clutch-rings-and-bracelet-WD3GGwQEscU) |
| `images/products/clara-quilted-clutch-2.jpg` | [woman-holding-a-white-quilted-handbag-and-red-skirt-_OK8nqLxQZM](https://unsplash.com/photos/woman-holding-a-white-quilted-handbag-and-red-skirt-_OK8nqLxQZM) |
| `images/products/iris-beaded-clutch-1.jpg` | [hands-holding-a-white-beaded-clutch-bag-with-rings-7VAGwA7ZpYI](https://unsplash.com/photos/hands-holding-a-white-beaded-clutch-bag-with-rings-7VAGwA7ZpYI) |
| `images/products/rosa-croco-mini-1.jpg` | [person-holding-pink-crocodile-clutch-zzPxImvRO_0](https://unsplash.com/photos/person-holding-pink-crocodile-clutch-zzPxImvRO_0) |
| `images/products/bianca-studded-mini-1.jpg` | [person-holding-pink-studded-clutch-gw70gEsJjlk](https://unsplash.com/photos/person-holding-pink-studded-clutch-gw70gEsJjlk) |
| `images/products/ada-satchel-1.jpg` | [grey-leather-satchel-with-gold-buckles-J4DnKxz_3sA](https://unsplash.com/photos/grey-leather-satchel-with-gold-buckles-J4DnKxz_3sA) |
| `images/products/cleo-bowling-bag-1.jpg` | [a-black-leather-bag-on-a-yellow-background-lnbuoKz2GlM](https://unsplash.com/photos/a-black-leather-bag-on-a-yellow-background-lnbuoKz2GlM) |
| `images/products/mila-camera-bag-1.jpg` | [a-brown-leather-purse-kTozgN5CQHc](https://unsplash.com/photos/a-brown-leather-purse-kTozgN5CQHc) |
| `images/products/mila-camera-bag-2.jpg` | [a-brown-leather-purse-hLwkfi3oPp0](https://unsplash.com/photos/a-brown-leather-purse-hLwkfi3oPp0) |
| `images/products/defne-barrel-crossbody-1.jpg` | [a-brown-purse-sitting-on-top-of-a-table-34mc9TqRznQ](https://unsplash.com/photos/a-brown-purse-sitting-on-top-of-a-table-34mc9TqRznQ) |
| `images/products/lara-floral-bag-1.jpg` | [blue-and-brown-floral-leather-handbag-ooj5VfXq5o8](https://unsplash.com/photos/blue-and-brown-floral-leather-handbag-ooj5VfXq5o8) |
| `images/products/selin-garden-handle-1.jpg` | [white-and-red-floral-handbag-HFE2RyC76tw](https://unsplash.com/photos/white-and-red-floral-handbag-HFE2RyC76tw) |
| `images/products/petra-teal-satchel-1.jpg` | [blue-leather-handbag-on-black-leather-bag-nvQemFKRBUo](https://unsplash.com/photos/blue-leather-handbag-on-black-leather-bag-nvQemFKRBUo) |
| `images/products/ece-woven-shopper-1.jpg` | [brown-leather-handbag-on-white-surface-tcVH_BwHtrc](https://unsplash.com/photos/brown-leather-handbag-on-white-surface-tcVH_BwHtrc) |
| `images/products/nil-pastel-shoulder-1.jpg` | [a-woman-holding-a-blue-purse-over-her-shoulder-g-9b4W7N67U](https://unsplash.com/photos/a-woman-holding-a-blue-purse-over-her-shoulder-g-9b4W7N67U) |
| `images/products/ayla-blush-top-handle-1.jpg` | [a-pink-handbag-sitting-on-top-of-a-marble-counter-wGTO-1EuXYY](https://unsplash.com/photos/a-pink-handbag-sitting-on-top-of-a-marble-counter-wGTO-1EuXYY) |
| `images/products/lina-sculpt-tote-1.jpg` | [a-womans-hand-holding-a-green-purse-TEr0EM_mFXk](https://unsplash.com/photos/a-womans-hand-holding-a-green-purse-TEr0EM_mFXk) |
| `images/products/dora-evening-clutch-1.jpg` | [a-brown-leather-clutch-sits-on-a-wooden-surface-K78mXNm0zdM](https://unsplash.com/photos/a-brown-leather-clutch-sits-on-a-wooden-surface-K78mXNm0zdM) |
| `images/products/dora-evening-clutch-2.jpg` | [a-brown-clutch-sits-on-a-wooden-table-WnC8n76Q584](https://unsplash.com/photos/a-brown-clutch-sits-on-a-wooden-table-WnC8n76Q584) |
| `images/products/dora-evening-clutch-3.jpg` | [a-brown-clutch-sits-on-a-wooden-table-6YO98iqkKGA](https://unsplash.com/photos/a-brown-clutch-sits-on-a-wooden-table-6YO98iqkKGA) |
| `images/products/leyla-cognac-hobo-1.jpg` | [close-up-of-a-brown-leather-handbag-with-gold-hardware-unPRNqOY4hE](https://unsplash.com/photos/close-up-of-a-brown-leather-handbag-with-gold-hardware-unPRNqOY4hE) |
| `images/products/leyla-cognac-hobo-2.jpg` | [close-up-of-a-brown-leather-handbag-zipper-Jf-AAiPn_qc](https://unsplash.com/photos/close-up-of-a-brown-leather-handbag-zipper-Jf-AAiPn_qc) |
| `images/products/sera-sand-shoulder-1.jpg` | [beige-leather-bag-with-coral-FYWNzQnXgsk](https://unsplash.com/photos/beige-leather-bag-with-coral-FYWNzQnXgsk) |
| `images/products/gaia-sky-bag-1.jpg` | [gray-leather-handbag-beside-eyeglasses-and-books-MmauxxZGg4A](https://unsplash.com/photos/gray-leather-handbag-beside-eyeglasses-and-books-MmauxxZGg4A) |
| `images/products/nora-metallic-evening-1.jpg` | [handbag-and-watch-on-trench-coat-W-7k72ThEr0](https://unsplash.com/photos/handbag-and-watch-on-trench-coat-W-7k72ThEr0) |
| `images/banners/hero-1.jpg` | [women-standing-while-carrying-green-and-brown-leather-2-way-shoulder-bag-TkwBK8nbA8I](https://unsplash.com/photos/women-standing-while-carrying-green-and-brown-leather-2-way-shoulder-bag-TkwBK8nbA8I) |
| `images/banners/hero-2.jpg` | [woman-wearing-beige-and-red-floral-top-leaning-on-gray-concrete-slab-with-white-leather-bag-ontop-IwVRO3TLjLc](https://unsplash.com/photos/woman-wearing-beige-and-red-floral-top-leaning-on-gray-concrete-slab-with-white-leather-bag-ontop-IwVRO3TLjLc) |
| `images/banners/season.jpg` | [woman-in-black-blazer-holding-a-black-handbag-4NVpQDko9vA](https://unsplash.com/photos/woman-in-black-blazer-holding-a-black-handbag-4NVpQDko9vA) |
| `images/banners/story.jpg` | [three-leather-tote-bags-in-different-colors--qgDzKxrHMg](https://unsplash.com/photos/three-leather-tote-bags-in-different-colors--qgDzKxrHMg) |

</details>

---

<div align="center"><sub>VELORA BAGS · Timeless Elegance, Everyday Style.</sub></div>
