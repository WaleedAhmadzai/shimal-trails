# Why there are no migration files here

This project uses **MongoDB**. Prisma's migration system (`prisma migrate dev`, which writes SQL files into this folder) only works with SQL databases such as PostgreSQL. MongoDB has no fixed table schema to migrate.

For MongoDB, Prisma applies the schema with one command instead:

```bash
npx prisma db push
```

This reads `prisma/schema.prisma`, creates the collections and builds the indexes (for example the unique index on `User.email`). Run it once after setting `DATABASE_URL`, and again whenever `schema.prisma` changes.

The schema itself, `prisma/schema.prisma`, is the single source of truth and is committed to the repository.
