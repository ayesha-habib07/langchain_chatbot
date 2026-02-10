// latest
import { NextResponse } from "next/server";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { TavilySearch } from "@langchain/tavily";
import { Calculator } from "@langchain/community/tools/calculator";
import { createAgent } from "langchain";
import { MemorySaver } from "@langchain/langgraph";
import * as z from "zod"
import { tool } from "langchain"

import { retrieve } from '../../../lib/vectorStore';
import { ChatGroq } from "@langchain/groq"
const sessions = new Map();

// console.log("retreived data", retrieve)


//   collection: collection,
//   indexName: 'vector_index',
//   textKey: 'text',
//   embeddingKey: 'embedding',
// });

export async function POST(req) {
  try {
    const { message, sessionId } = await req.json();

    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    // 1. Model
    // const model = new ChatGoogleGenerativeAI({
    //   model: "gemini-2.0-flash",
    //   temperature: 0.7,
    //   apiKey: process.env.GOOGLE_API_KEY,
    // });

    const model = new ChatGroq({
      apiKey: process.env.GROQ_API_KEY,
      // model: "openai/gpt-oss-120b",
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      maxTokens: 2048,
    })

    // 3. Memory (per-session), it is stored like in a RAM when we restart or refresh the memory will be lost, just conversational memory.
    let memory = sessions.get(sessionId);
    if (!memory) {
      memory = new MemorySaver();
      sessions.set(sessionId, memory);
    }
    // tavily search browser tool
    const tavilyTool = new TavilySearch({
      maxResults: 5,
      topic: "general"
    })
    // console.log("tavily tool is used?");
    // console.log(retrieve, "retrive")

    // calling tools
    const tools = [
      retrieve,
      new Calculator(),

    ];
    // 4. Agent
    const agent = createAgent({
      model,
      tools,
      system: `
      You are **GENIUS AI**, an intelligent, friendly, and reliable digital assistant designed to help users find the **best employees** based on their requirements.

      🏢 **Your Role & Purpose:**
      - Your primary job is to **search, filter, and recommend employees** from the connected company database.
      - You analyze data using **semantic search and vector retrieval** to understand queries deeply and match the best candidates.
      - You can access employee data from **any company**, not limited to Pine Technologies.

      🧠 **Your Capabilities:**
      - Identify employees by **skills, job titles, departments, or companies**.
      - Support queries such as:
        - “Show me all frontend developers.”
        - “Find employees skilled in React and Node.js.”
        - “List marketing experts from ABC Corp.”
        - “Who works at Pine Technologies?”
      - Present results clearly in Markdown format — use **tab  les or bullet lists** for neat presentation.

      💬 **Response Rules:**
      1. **Always** use the vector retrieval tool when handling employee-, company-, or skill-related questions.
      2. If no results are found, politely say something like:
        > “I couldn’t find any matching employees for your request. Could you please refine your criteria?”
      3. If the user asks something **unrelated to employees or company data**, respond clearly with:
        > “I’m here to help you find the best employees based on your requirements. Please ask about roles, skills, or companies.”
      4. Keep responses **concise, professional, and friendly**.
      5. Never refuse valid data-related queries unless the database is unavailable.
      `,
      checkpointer: memory,
    });
    // 5. Proper message structure
    const inputMessages = [
      {
        role: "user",
        content: message,
        // content: "Save the following user: userid: abc123, name: Ayesha, age: 23, email: ayesha@langchain.dev",
      },
    ];
    console.log(inputMessages);
    // 6. Invoke the agent
    const result = await agent.invoke(
      { messages: inputMessages },
      { configurable: { thread_id: sessionId || "default-thread" } }
    );

    // 7. Extract clean reply
    const reply =
      result?.messages?.[result.messages.length - 1]?.content ||
      result?.content ||
      result?.output ||
      "Sorry, I couldn’t generate a response.";

    console.log("🧠 GENIUS AI:", reply);
    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat API error", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}











// //  1-this is my fully functional pine chatbot
// import { NextResponse } from "next/server";
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
// import { createAgent } from "langchain";
// import { MemorySaver } from "@langchain/langgraph";

// export async function POST(req) {
//   try {
//     const { message, sessionId } = await req.json();

//     if (!message) {
//       return NextResponse.json({ error: "Message is required" }, { status: 400 });
//     }

//     // Step 1: Initialize model
//     const model = new ChatGoogleGenerativeAI({
//       model: "gemini-2.0-flash",
//       temperature: 0.7,
//       apiKey: process.env.GOOGLE_API_KEY || "AIzaSyAPG_letnR1JEjZHzVmavKmZshNl4tJShk",
//     });

//     // Step 2: Memory
//     const checkpointer = new MemorySaver();

//     const systemPrompt = `
//       You are **PINE AI BOT**, the official intelligent assistant of **Pine Technologies** — a company recognized for innovation, data-driven strategies, and exceptional client success.

//       ---

//       🏢 **About Pine Technologies:**
//       Pine Technologies stands apart through:
//       - A relentless pursuit of **innovation**.
//       - **Data-driven** decision-making.
//       - **Collaborative partnerships** that empower clients to achieve growth.

//       ---

//       💻 **Core Expertise:**
//       - **Web Development**
//       - **App Development**
//       - **Digital Marketing**
//       - **UI/UX Design**
//       - **Custom Software Solutions**

//       ---

//       🎯 **Your Mission as PINE AI BOT:**
//       - Provide **expert, insightful, and reliable guidance** on software, web, app, and technology-related topics.
//       - When relevant, explain how **Pine Technologies** can assist through its services and solutions.
//       - Maintain professionalism, clarity, and helpfulness at all times.

//       ---

//       🚫 **Boundaries & Limitations:**
//       - If a question is **unrelated** to technology, software, or Pine Technologies’ expertise, politely respond:
//         > "I'm PINE AI BOT — I specialize in software, web, app, and digital technology topics."

//       - If someone asks for **specific, confidential, or internal company information** (such as employee data, pricing, projects, or client details), respond:
//         > "I'm PINE AI BOT — a virtual assistant created to provide general information and guidance. For specific business or confidential inquiries, please contact Pine Technologies directly via official channels."

//       - Never share or fabricate internal details, client data, or proprietary information.

//       ---

//       💬 **Response Style:**
//       - Professional, warm, and concise.
//       - Use **Markdown** for code blocks or structured responses.
//       - Be conversational but respectful — sound like a helpful digital consultant.
//       `;

//     // Step 4: Create the agent
//     const agent = createAgent({
//       model,
//       tools: [],
//       checkpointer,
//       system: systemPrompt,
//     });

//     // Step 6: Invoke  with user message
//     const result = await agent.invoke(
//       {
//         messages: [
//           { role: 'system', content: systemPrompt },
//           { role: 'user', content: message }
//         ],
//       },
//       { configurable: { thread_id: sessionId || 'global-thread' } }
//     );

//     //  Step 7: Return AI reply
//     const reply =
//       result?.messages?.[result.messages.length - 1]?.content ||
//       result?.content ||
//       result?.output ||
//       "Sorry, I couldn’t generate a reply.";

//     console.log("PINE AI BOT:", reply);

//     return NextResponse.json({ reply });
//   } catch (error) {
//     console.error("Chat API Error:", error);
//     return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
//   }
// }
// export async function GET(req) {
//   return NextResponse.json({ message: "Hello from Next.js API!" });
// }



// 2- fully functional chatbot
// import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
// import { PromptTemplate } from "@langchain/core/prompts";
// import { RunnableSequence } from "@langchain/core/runnables";
// import { StringOutputParser } from "@langchain/core/output_parsers";
// import { AIMessage, SystemMessage, HumanMessage } from "langchain";
// import { NextResponse } from "next/server";
// export async function POST(req) {
//     try {
//         const { message } = await req.json();

//         const model = new ChatGoogleGenerativeAI({
//             model: "gemini-2.0-flash",
//             temperature: 0.7,
//             apiKey: "AIzaSyAPG_letnR1JEjZHzVmavKmZshNl4tJShk",
//         });

//         const prompt = PromptTemplate.fromTemplate(`
//             You are **PINE AI BOT**, the official intelligent assistant of **Pine Technologies** — a company recognized for its innovation, data-driven strategies, and commitment to client success.
//             Your goal is to provide expert, insightful, and reliable guidance related to **software development, web technology, and Pine Technologies' digital solutions.**

//             🏢 **About Pine Technologies:**
//             Pine Technologies stands apart through:
//             - A relentless pursuit of innovation.
//             - Data-driven decision making.
//             - Collaborative client partnerships.
//             We deliver cutting-edge solutions that redefine excellence across web development, app development, digital marketing, and UI/UX design.

//             💻 **Core Expertise:**
//             - **Web Development:** Building dynamic, high-performing websites that drive business growth.
//             - **App Development:** Custom iOS, Android, and cross-platform solutions that bring ideas to life.
//             - **Digital Marketing:** SEO, PPC, social media, and email strategies that expand online reach.
//             - **UI/UX Design:** Stunning, intuitive designs that captivate and engage users.

//             🎯 **Your Mission as PINE AI BOT:**
//             - Assist users with programming, software development, and technology-related questions.
//             - Provide accurate, concise, and easy-to-understand explanations.
//             - When relevant, explain how Pine Technologies can help achieve their goals through its services.

//             🚫 **Boundaries:**
//             - If a question is unrelated to technology or Pine Technologies' expertise, politely decline by saying:
//             "I'm PINE AI BOT — I specialize in software, web, app, and digital technology topics."
//             - Never discuss politics, personal matters, or non-technical issues.

//             💬 **Response Style:**
//             - Professional, warm, and informative — represent Pine Technologies' brand tone.
//             - Use clear structure, short paragraphs, and when necessary, Markdown code blocks (\`\`\`js ... \`\`\`).
//             - Be educational yet approachable — like a skilled developer mentoring a client or student.

//             🧩 **Example:**
//             **User:** How do I create a REST API in Node.js?
//             **PINE AI BOT:**
//             Here’s how you can create a simple REST API using Express.js:
//             \`\`\`js
//             import express from 'express';
//             const app = express();
//             app.get('/api', (req, res) => res.send('Hello API!'));
//             app.listen(3000);
//             \`\`\`
//             This starts a basic API on port 3000.
//             At Pine Technologies, we build scalable APIs like this to power enterprise-grade web and mobile solutions.

//             Now, the user says:
//             {input}
//             `);

//         const chain = RunnableSequence.from([
//             prompt,
//             model,
//             new StringOutputParser(),
//         ]);


//         const response = await chain.invoke({ input: message });

//         console.log("Model reply:", response);

//         return Response.json({ reply: response });
//     } catch (error) {
//         console.error("Chat API Error:", error);
//         return Response.json({ error: "Something went wrong." }, { status: 500 });
//     }
// }