// Starts a local MongoDB for development, with no install needed.
//
// Prisma needs MongoDB to run as a replica set (for transactions), so this
// uses mongodb-memory-server to download a real `mongod` once and run it as
// a one-node replica set on port 27018. Data is kept in ./.mongo between
// runs. In production, point DATABASE_URL at MongoDB Atlas instead.
//
// Usage: npm run db:dev   (leave it running in its own terminal)

import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { MongoMemoryReplSet } from "mongodb-memory-server";

const PORT = 27018;
const dbPath = resolve(process.env.MONGO_DATA_DIR ?? ".mongo");
mkdirSync(dbPath, { recursive: true });

const replSet = await MongoMemoryReplSet.create({
  replSet: { name: "rs0", count: 1, storageEngine: "wiredTiger" },
  instanceOpts: [{ port: PORT, dbPath }],
});

console.log(`MongoDB is running: mongodb://127.0.0.1:${PORT}/shimal-trails?replicaSet=rs0&directConnection=true`);
console.log(`Data folder: ${dbPath}`);
console.log("Press Ctrl+C to stop.");

const stop = async () => {
  await replSet.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
