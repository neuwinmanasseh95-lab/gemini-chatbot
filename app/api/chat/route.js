import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(req) {
  try {
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "AIzaSyB9-20t-8q0iR82vOixAR_f6-w0P6MIMW4") {
      return Response.json(
        { error: "Missing API key! Please add your GEMINI_API_KEY in the .env.local file." },
        { status: 500 }
      );
    }

    const { messages } = await req.json();

    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: "You are a helpful, friendly, and concise AI assistant. Answer clearly and helpfully.",
    });

    // Build history (all messages except the last one)
    // Gemini requires history to START with a user message — filter out any leading assistant messages
    const allPrev = messages.slice(0, -1).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }],
    }));

    // Drop messages from the start until we hit a user message
    let history = allPrev;
    while (history.length > 0 && history[0].role !== "user") {
      history = history.slice(1);
    }

    const chat = model.startChat({ history });

    const lastMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(lastMessage);
    const reply = result.response.text();

    return Response.json({ reply });
  } catch (error) {
    console.error("Gemini API Error:", error);
    return Response.json(
      { error: error.message || "Something went wrong with the Gemini API." },
      { status: 500 }
    );
  }
}
