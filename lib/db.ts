import { MongoClient } from "mongodb";

const globalForDb = globalThis as typeof globalThis & {
  betterAuthMongoClient?: MongoClient;
};

if (!globalForDb.betterAuthMongoClient) {
  const url = process.env.BETTER_AUTH_DB_URL;
  if (!url) {
    throw new Error("Missing required environment variable: BETTER_AUTH_DB_URL");
  }
  globalForDb.betterAuthMongoClient = new MongoClient(url);
}

export const db = globalForDb.betterAuthMongoClient.db("greenbasket");
