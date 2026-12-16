import {betterAuth} from "better-auth"
import { mongodbAdapter } from "@better-auth/mongo-adapter"
import { MongoClient } from "mongodb"


const MONGODB_URI = process.env.MONGODB_URI;

if(!MONGODB_URI){
    throw new Error("MONGODB_URI is missing from .env")
}

const globalForMongo = globalThis as typeof globalThis & {mongoClient?: MongoClient;};


const mongoClient = globalForMongo.mongoClient ?? new MongoClient(MONGODB_URI);

if (process.env.NODE_ENV !=="production"){
    globalForMongo.mongoClient = mongoClient;
}

const db = mongoClient.db();

export const auth = betterAuth({
    database: mongodbAdapter(db,{
        client: mongoClient,
    }),

    emailAndPassword:{
        enabled: true,
    },
});