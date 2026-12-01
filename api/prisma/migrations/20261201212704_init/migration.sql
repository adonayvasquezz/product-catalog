-- CreateEnum
CREATE TYPE "user_role" AS ENUM ('admin', 'manager');

-- CreateEnum
CREATE TYPE "import_status" AS ENUM ('loaded', 'duplicate', 'rejected');

-- CreateTable
CREATE TABLE "categories" (
    "code" VARCHAR(20) NOT NULL,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "subcategories" (
    "code" VARCHAR(20) NOT NULL,
    "category_code" VARCHAR(20) NOT NULL,

    CONSTRAINT "subcategories_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "products" (
    "id" SERIAL NOT NULL,
    "upc_code" CHAR(12) NOT NULL,
    "upc_description" TEXT,
    "subcategory_code" VARCHAR(20) NOT NULL,
    "date_added" TIMESTAMPTZ(0) NOT NULL,
    "updated_date" TIMESTAMPTZ(0) NOT NULL,
    "added_by" VARCHAR(100) NOT NULL,
    "modified_by" VARCHAR(100) NOT NULL,

    CONSTRAINT "products_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "user_role" NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "import_rows" (
    "line_number" INTEGER NOT NULL,
    "raw_line" TEXT NOT NULL,
    "source_id" TEXT,
    "upc_description" TEXT,
    "upc_code" TEXT,
    "category_code" TEXT,
    "subcategory_code" TEXT,
    "date_added" TEXT,
    "updated_date" TEXT,
    "added_by" TEXT,
    "modified_by" TEXT,
    "status" "import_status" NOT NULL,
    "reason" TEXT,
    "imported_at" TIMESTAMPTZ(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "import_rows_pkey" PRIMARY KEY ("line_number")
);

-- CreateIndex
CREATE INDEX "subcategories_category_code_idx" ON "subcategories"("category_code");

-- CreateIndex
CREATE UNIQUE INDEX "products_upc_code_key" ON "products"("upc_code");

-- CreateIndex
CREATE INDEX "products_subcategory_code_idx" ON "products"("subcategory_code");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AddForeignKey
ALTER TABLE "subcategories" ADD CONSTRAINT "subcategories_category_code_fkey" FOREIGN KEY ("category_code") REFERENCES "categories"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "products" ADD CONSTRAINT "products_subcategory_code_fkey" FOREIGN KEY ("subcategory_code") REFERENCES "subcategories"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddCheckConstraint (a mano: Prisma no expresa CHECK en el esquema; docs/decisiones/0012-upc-como-texto.md)
ALTER TABLE "products" ADD CONSTRAINT "products_upc_code_check" CHECK ("upc_code" ~ '^[0-9]{12}$');
