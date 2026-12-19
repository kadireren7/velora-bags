-- =====================================================================
--  VELORA BAGS - PostgreSQL schema
--  Executed automatically on startup (spring.sql.init.mode=always).
--  "IF NOT EXISTS" keeps existing data when the application restarts.
-- =====================================================================

CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL PRIMARY KEY,
    full_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,          -- BCrypt hash, never plain text
    phone         VARCHAR(30),
    address       VARCHAR(255),
    city          VARCHAR(60),
    district      VARCHAR(60),
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER',
    enabled       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_users_email UNIQUE (email),
    CONSTRAINT ck_users_role CHECK (role IN ('USER', 'ADMIN'))
);

CREATE TABLE IF NOT EXISTS categories (
    id            BIGSERIAL PRIMARY KEY,
    name          VARCHAR(80)  NOT NULL,
    slug          VARCHAR(80)  NOT NULL,
    description   VARCHAR(255),
    image_url     VARCHAR(255),
    display_order INTEGER      NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_categories_name UNIQUE (name),
    CONSTRAINT uk_categories_slug UNIQUE (slug)
);

CREATE TABLE IF NOT EXISTS products (
    id               BIGSERIAL PRIMARY KEY,
    name             VARCHAR(120)  NOT NULL,
    slug             VARCHAR(140)  NOT NULL,
    description      TEXT          NOT NULL,
    category_id      BIGINT        NOT NULL REFERENCES categories (id),
    price            NUMERIC(10,2) NOT NULL,
    compare_at_price NUMERIC(10,2),
    stock            INTEGER       NOT NULL DEFAULT 0,
    color            VARCHAR(60),
    material         VARCHAR(80),
    dimensions       VARCHAR(80),
    new_season       BOOLEAN       NOT NULL DEFAULT FALSE,
    best_seller      BOOLEAN       NOT NULL DEFAULT FALSE,
    active           BOOLEAN       NOT NULL DEFAULT TRUE,
    deleted          BOOLEAN       NOT NULL DEFAULT FALSE,   -- soft delete flag
    created_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at       TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_products_slug UNIQUE (slug),
    CONSTRAINT ck_products_price CHECK (price > 0),
    CONSTRAINT ck_products_compare_price CHECK (compare_at_price IS NULL OR compare_at_price >= price),
    CONSTRAINT ck_products_stock CHECK (stock >= 0)             -- stock can never be negative
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_visible ON products (active, deleted);
CREATE INDEX IF NOT EXISTS idx_products_created ON products (created_at DESC);

CREATE TABLE IF NOT EXISTS product_images (
    id         BIGSERIAL PRIMARY KEY,
    product_id BIGINT       NOT NULL REFERENCES products (id) ON DELETE CASCADE,
    url        VARCHAR(255) NOT NULL,
    alt_text   VARCHAR(160),
    sort_order INTEGER      NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_product_images_product ON product_images (product_id);

CREATE TABLE IF NOT EXISTS carts (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_carts_user UNIQUE (user_id)                   -- one cart per user
);

CREATE TABLE IF NOT EXISTS cart_items (
    id         BIGSERIAL PRIMARY KEY,
    cart_id    BIGINT      NOT NULL REFERENCES carts (id) ON DELETE CASCADE,
    product_id BIGINT      NOT NULL REFERENCES products (id),
    quantity   INTEGER     NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_cart_items_cart_product UNIQUE (cart_id, product_id),
    CONSTRAINT ck_cart_items_quantity CHECK (quantity > 0)
);

CREATE TABLE IF NOT EXISTS favorites (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    product_id BIGINT      NOT NULL REFERENCES products (id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_favorites_user_product UNIQUE (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
    id             BIGSERIAL PRIMARY KEY,
    order_number   VARCHAR(30)   NOT NULL,
    user_id        BIGINT        NOT NULL REFERENCES users (id),
    status         VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
    full_name      VARCHAR(100)  NOT NULL,
    email          VARCHAR(150)  NOT NULL,
    phone          VARCHAR(30)   NOT NULL,
    address        VARCHAR(255)  NOT NULL,
    city           VARCHAR(60)   NOT NULL,
    district       VARCHAR(60)   NOT NULL,
    payment_method VARCHAR(30)   NOT NULL,
    subtotal       NUMERIC(10,2) NOT NULL,
    shipping_fee   NUMERIC(10,2) NOT NULL,
    total          NUMERIC(10,2) NOT NULL,
    created_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_orders_number UNIQUE (order_number),
    CONSTRAINT ck_orders_status CHECK (status IN ('PENDING', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED')),
    CONSTRAINT ck_orders_total CHECK (subtotal >= 0 AND shipping_fee >= 0 AND total >= 0)
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders (user_id, created_at DESC);

-- order_items keeps a SNAPSHOT of name and price at purchase time,
-- so later price changes never alter past orders.
CREATE TABLE IF NOT EXISTS order_items (
    id                BIGSERIAL PRIMARY KEY,
    order_id          BIGINT        NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
    product_id        BIGINT        NOT NULL REFERENCES products (id),
    product_name      VARCHAR(120)  NOT NULL,
    product_image_url VARCHAR(255),
    unit_price        NUMERIC(10,2) NOT NULL,
    quantity          INTEGER       NOT NULL,
    line_total        NUMERIC(10,2) NOT NULL,
    created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_order_items_quantity CHECK (quantity > 0),
    CONSTRAINT ck_order_items_price CHECK (unit_price >= 0)
);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items (order_id);

CREATE TABLE IF NOT EXISTS product_questions (
    id          BIGSERIAL PRIMARY KEY,
    product_id  BIGINT      NOT NULL REFERENCES products (id),
    user_id     BIGINT      NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    question    TEXT        NOT NULL,
    answer      TEXT,
    status      VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    answered_by BIGINT      REFERENCES users (id),
    answered_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT ck_questions_status CHECK (status IN ('PENDING', 'ANSWERED'))
);
CREATE INDEX IF NOT EXISTS idx_questions_product ON product_questions (product_id, status);
CREATE INDEX IF NOT EXISTS idx_questions_status ON product_questions (status, created_at DESC);
