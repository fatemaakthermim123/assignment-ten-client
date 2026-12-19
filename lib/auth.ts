import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth, type User } from "better-auth";
import { jwt } from "better-auth/plugins";
import { ObjectId } from "mongodb";
import { db } from "./db";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  trustedOrigins: Array.from(
    new Set(
      [process.env.BETTER_AUTH_URL, "http://localhost:3000"]
        .filter((value): value is string => Boolean(value))
        .map((value) => new URL(value).origin),
    ),
  ),
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(db),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    },
  },
  plugins: [jwt()],
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "customer", input: false },
      accountStatus: { type: "string", defaultValue: "active", input: false },
      storeId: { type: "string", required: false, input: false },
      storeName: { type: "string", required: false, input: true },
      accountType: { type: "string", required: false, input: true },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user: User & Record<string, unknown>) => {
          const role = user.accountType === "manager" ? "manager" : "customer";
          const storeName =
            typeof user.storeName === "string" ? user.storeName.trim() : "";

          if (role === "manager" && !storeName) {
            throw new Error("Store name is required for manager accounts");
          }

          return { data: { ...user, role, accountStatus: "active" } };
        },
        after: async (user: User & Record<string, unknown>) => {
          if (user.role !== "manager") {
            return;
          }

          const store = await db.collection("stores").insertOne({
            name: String(user.storeName).trim(),
            managerId: new ObjectId(user.id),
            status: "active",
            createdAt: new Date().toISOString(),
          });

          await db.collection("user").updateOne(
            { _id: new ObjectId(user.id) },
            { $set: { storeId: store.insertedId.toString() } },
          );
        },
      },
    },
  },
});








// import { mongodbAdapter } from "@better-auth/mongo-adapter";
// import { betterAuth, type User } from "better-auth";
// import { jwt } from "better-auth/plugins";
// import { ObjectId } from "mongodb";
// import { db } from "./db";

// export const auth = betterAuth({
//   baseURL: process.env.BETTER_AUTH_URL,
//   secret: process.env.BETTER_AUTH_SECRET,
//   database: mongodbAdapter(db),
//   emailAndPassword: {
//     enabled: true,
//     autoSignIn: false,
//   },
//   plugins: [jwt()],
//   user: {
//     additionalFields: {
//       role: { type: "string", defaultValue: "customer", input: false },
//       accountStatus: { type: "string", defaultValue: "active", input: false },
//       storeId: { type: "string", required: false, input: false },
//       storeName: { type: "string", required: false, input: true },
//       accountType: { type: "string", required: false, input: true },
//     },
//     databaseHooks: {
//       user: {
//         create: {
//           before: async (user: User & Record<string, unknown>) => {
//             const role = user.accountType === "manager" ? "manager" : "customer";
//             const storeName =
//               typeof user.storeName === "string" ? user.storeName.trim() : "";

//             if (role === "manager" && !storeName) {
//               throw new Error("Store name is required for manager accounts");
//             }

//             return { data: { ...user, role, accountStatus: "active" } };
//           },
//           after: async (user: User & Record<string, unknown>) => {
//             if (user.role !== "manager") {
//               return;
//             }

//             const store = await db.collection("stores").insertOne({
//               name: user.storeName,
//               managerId: new ObjectId(user.id),
//               status: "active",
//               createdAt: new Date().toISOString(),
//             });

//             await db.collection("user").updateOne(
//               { _id: new ObjectId(user.id) },
//               { $set: { storeId: store.insertedId.toString() } },
//             );
//           },
//         },
//       },
//     },
//   },
// });
