import { NextResponse } from "next/server";
import clientPromise from "../../../lib/connectdb";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";

// const embeddings = new GoogleGenerativeAIEmbeddings({
//   model: "text-embedding-004"
// });

export async function POST(req) {
    try {
        const employee = await req.json();  
        const client = await clientPromise;
        const database = client.db(process.env.MONGODB_ATLAS_DB_NAME);
        const collection = database.collection(process.env.MONGODB_ATLAS_COLLECTION_NAME);


        const embeddings = new GoogleGenerativeAIEmbeddings({
            model: "text-embedding-004",
            apiKey: process.env.GOOGLE_API_KEY,
        });
        const text = `
      ${employee.name} is a ${employee.role} at ${employee.company}.
      Skills: ${employee.skills.join(", ")}.
      Department: ${employee.department}.
      Summary: ${employee.summary}
    `;
        // const [vector] = await embeddings.embedDocuments([text]);
        const vectors = await embeddings.embedDocuments([text]);
        // console.log("Embeddings output:", vectors);
        const vector = vectors[0];
        // console.log("Vector length:", vector?.length);
        await collection.insertOne({
            ...employee,
            text,
            embedding: vector,
        });
        return NextResponse.json({ success: true, message: "Employee added!" });

    } catch (err) {
        console.error("Add employee error", err);
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }

}


// import { MongoDBAtlasVectorSearch } from "@langchain/mongodb";
// import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
// import * as z from "zod";
// import { tool } from "@langchain/core/tools";
// import clientPromise from "../../../lib/connectdb";

// const retrieveSchema = z.object({ query: z.string() });

// export async function getVectorStore() {
//   const client = await clientPromise;
//   const database = client.db(process.env.MONGODB_ATLAS_DB_NAME);
//   const collection = database.collection(process.env.MONGODB_ATLAS_COLLECTION_NAME);

//   const embedding = new GoogleGenerativeAIEmbeddings({
//     model: "text-embedding-004",
//     apiKey: process.env.GOOGLE_API_KEY,
//   });

//   const vectorStore = new MongoDBAtlasVectorSearch({
//     collection,
//     indexName: "vector_index",
//     textKey: "text",
//     embeddingKey: "embedding",
//     embeddingModel: embedding,

//   });

//   return vectorStore;
// }

// export const retrieve = tool(
//   async ({ query }) => {
//     const vectorStore = await getVectorStore();
//     const retrievedDocs = await vectorStore.similaritySearch(query, 2);

//     const serialized = retrievedDocs
//       .map(
//         (doc) =>
//           `Source: ${doc.metadata?.source || "N/A"}\nContent: ${doc.pageContent}`
//       )
//       .join("\n");

//     return [serialized, retrievedDocs];
//   },
//   {
//     name: "retrieve",
//     description: "Retrieve employee or company information related to a query from MongoDB Atlas Vector Search.",
//     schema: retrieveSchema,
//     responseFormat: "content_and_artifact",
//   }
// );
