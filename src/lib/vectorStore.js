// import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import * as z from "zod";
// import { tool } from "@langchain/core/tools";
// import clientPromise from "./connectdb";

// const retrieveSchema = z.object({ query: z.string() });

// export async function getVectorStore() {

//   try {
//     console.log("🟢 Connecting to MongoDB...");
//     const client = await clientPromise;
//     console.log("✅ Connected!");

//     console.log("🧩 ENV TEST → DB:", process.env.MONGODB_ATLAS_DB_NAME);
//     console.log("🧩 ENV TEST → COLLECTION:", process.env.MONGODB_ATLAS_COLLECTION_NAME);

//     if (!process.env.MONGODB_ATLAS_DB_NAME || !process.env.MONGODB_ATLAS_COLLECTION_NAME) {
//       throw new Error("Missing MongoDB environment variables!");
//     }

//     const database = client.db(process.env.MONGODB_ATLAS_DB_NAME);
//     const collection = database.collection(process.env.MONGODB_ATLAS_COLLECTION_NAME);

//     const embedding = new GoogleGenerativeAIEmbeddings({
//       model: "text-embedding-004",
//       apiKey: process.env.GOOGLE_API_KEY,
//     });

//     const vectorStore = new MongoDBAtlasVectorSearch({
//       collection:collection,
//       indexName: "vector_index",
//       textKey: "text",
//       embeddingKey: "embedding",
//       embedding,
//     });
//     console.log("✅ Vector store created!");
//     return vectorStore;
//   } catch (err) {
//     console.error(" Error creating vector store:", err);
//     throw err;
//   }
// }

// export const retrieve = tool(
//   async ({ query }) => {
//     const vectorStore = await getVectorStore();
//     const retrievedDocs = await vectorStore.similaritySearch(query, 2);
//     const serialized = retrievedDocs
//       .map(
//         (doc) => `Source: ${doc.metadata?.source || "unknown"}\nContent: ${doc.pageContent}`
//       )
//       .join("\n");
//     return [serialized, retrievedDocs];
//   },
//   {
//     name: "retrieve",
//     description: "Retrieve information related to a query from MongoDB Atlas Vector Search.",
//     schema: retrieveSchema,
//     responseFormat: "content_and_artifact",
//   }
// );


import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import * as z from "zod";
import { tool } from "@langchain/core/tools";
import clientPromise from "./connectdb";

// const retrieveSchema = z.object({ query: z.string() });

export async function getVectorStore() {
  try {
    console.log("🟢 Connecting to MongoDB...");
    const client = await clientPromise;
    console.log("✅ Connected!");

    const dbName = process.env.MONGODB_ATLAS_DB_NAME;
    const collectionName = process.env.MONGODB_ATLAS_COLLECTION_NAME;

    console.log("📁 DB:", dbName);
    console.log("📄 Collection:", collectionName);

    const database = client.db(dbName);
    const collection = database.collection(collectionName);

    console.log("🧩 Testing collection object:", !!collection);


    if (!collection) {
      throw new Error("MongoDB collection is undefined!");
    }

    // Use correct embedding model
    const embeddings = new GoogleGenerativeAIEmbeddings({
      model: "text-embedding-004",
      apiKey: process.env.GOOGLE_API_KEY,
    });

    const vectorStore = new MongoDBAtlasVectorSearch(embeddings, {
      collection,
      indexName: "vector_index",
      textKey: "text",
      embeddingKey: "embedding",
    });

    console.log("✅ Vector store created!", vectorStore);
    return vectorStore;
  } catch (err) {
    console.error("❌ Error creating vector store:", err);
    throw err;
  }
}

// export const retrieve = tool(
//   async ({ query }) => {
//     const vectorStore = await getVectorStore();
//     const results = await vectorStore.similaritySearch(query, 3);

//     const serialized = results
//       .map(
//         (doc) =>
//           `🔹 ${doc.metadata?.name || "Unknown"} - ${doc.pageContent}`
//       )
//       .join("\n\n");

//     return [serialized, results];
//   },
//   {
//     name: "retrieve",
//     description: "Retrieve employees or information from MongoDB Atlas Vector Search.",
//     schema: retrieveSchema,
//     responseFormat: "content_and_artifact",
//   }
// );

const retrieveSchema = z.object({
  query: z.string(),
});

export const retrieve = tool(
  async ({ query }) => {

    console.log(query, "search query")
    try {
      const vectorStore = await getVectorStore();

      console.log(vectorStore, "vectorStore")
      const results = await vectorStore.maxMarginalRelevanceSearch(query, 3);



      if (!results || results.length === 0) {
        console.log("⚠️ No vector matches, doing keyword fallback...");

        // ✅ use the same Mongo client promise
        const client = await clientPromise;
        const db = client.db(process.env.MONGODB_ATLAS_DB_NAME || "express");
        const collection = db.collection("vector_store");

        // ✅ fallback: text search using regex
        const keywordResults = await collection
          .find({ text: { $regex: query, $options: "i" } })
          .limit(3)
          .toArray();

        if (keywordResults.length === 0) {
          return "No matching employees found.";
        }

        const formatted = keywordResults
          .map((data) => `
                🔹 **${data.name || "Unknown"}**  
                🏢 ${data.company || "N/A"} | 💼 ${data.role || "N/A"}  
                🧠 Skills: ${(data.skills && data.skills.join(", ")) || "Not listed"}  
                📄 ${data.summary || "No summary"}`
          )
          .join("\n\n");
        console.log(formatted, "formated input")

        return formatted.trim();
      }

      // format vector search results
      const serialized = results
        .map((doc) => {
          const data = doc.metadata || doc;
          console.log(data, "from vectorStore")
          return `
              🔹 **${data.name || "Unknown"}**  
              🏢 ${data.company || "N/A"} | 💼 ${data.role || "N/A"}  
              🧠 Skills: ${(data.skills && data.skills.join(", ")) || "Not listed"}  
              📄 ${data.summary || doc.pageContent?.slice(0, 120) || "No summary"}  
              `;
        })
        .join("\n\n");

      return serialized.trim();
    } catch (error) {
      console.error("❌ Retrieval error:", error);
      return "I encountered a problem while retrieving data. Please try again later.";
    }
  },
  {
    name: "retrieve",
    description:
      "Retrieve employees or information from MongoDB Atlas Vector Search based on a text query. Uses keyword fallback if vector search returns empty.",
    schema: retrieveSchema,
    responseFormat: "content",
  }
);
