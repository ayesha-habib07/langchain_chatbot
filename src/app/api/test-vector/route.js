// src/app/api/test-vector/route.js
import { NextResponse } from "next/server";
import { getVectorStore } from "@/lib/vectorStore";

export async function GET() {
  try {
    console.log("🔍 Testing vector store connection...");
    const store = await getVectorStore();

    const results = await store.similaritySearch("React developer", 2);
    console.log("✅ Retrieved docs:", results);
    return NextResponse.json({ success: true, results });
  } catch (err) {
    console.error("❌ Vector search test failed:", err);
    return NextResponse.json({ success: false, error: err.message });
  }
}
