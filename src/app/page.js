"use client";

import { useState, useRef, useEffect } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", content: "👋 Hi! I'm Genius AI — how can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() => crypto.randomUUID());
  const messagesEndRef = useRef(null);

  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle user message submission
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: "user", content: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    // try {
    //   const response = await fetch("/api/chat", {
    //     method: "POST",
    //     headers: { "Content-Type": "application/json" },
    //     body: JSON.stringify({ message: input, sessionId }),
    //   });

    //   // --- Real-time streaming ---
    //   const reader = response.body.getReader();
    //   const decoder = new TextDecoder();
    //   let aiMsg = { role: "assistant", content: "" };

    //   setMessages((prev) => [...prev, aiMsg]);

    //   while (true) {
    //     const { done, value } = await reader.read();
    //     if (done) break;
    //     const chunk = decoder.decode(value, { stream: true });
    //     aiMsg.content += chunk;
    //     setMessages((prev) => {
    //       const updated = [...prev];
    //       updated[updated.length - 1] = { ...aiMsg };
    //       return updated;
    //     });
    //   }
    // } 
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input, sessionId }),
      });

      const data = await response.json();
      // const aiReply = data.reply.trim();
      const aiReply = data?.reply ? data.reply.trim() : "⚠️ Sorry, I didn’t get a valid response.";


      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: aiReply },
      ]);
    }catch (error) {
      console.error("Chat error:", error);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "❌ Sorry, something went wrong." },
      ]);
    } finally {
      setLoading(false);
    }
  };

return (
  <main className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-200">
    <div className="flex flex-col w-full max-w-3xl h-[80vh] bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-200">

      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 flex items-center justify-between shadow">
        <h1 className="text-lg font-semibold tracking-wide">💡 Genius AI Chatbot</h1>
        <span className="text-xs opacity-80">Powered by OpenAI</span>
      </header>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-gray-50 scroll-smooth scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-transparent">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm whitespace-pre-wrap shadow-sm transition-all duration-200 ${
                msg.role === "user"
                  ? "bg-blue-600 text-white rounded-br-none"
                  : "bg-white text-gray-800 border border-gray-200 rounded-bl-none"
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form
        onSubmit={sendMessage}
        className="flex items-center gap-3 p-4 border-t border-gray-200 bg-white"
      >
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 border border-gray-300 text-gray-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-5 py-2 rounded-full font-medium text-sm hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              Sending
            </div>
          ) : (
            "Send"
          )}
        </button>
      </form>
    </div>
  </main>
);

}

















// // this is pine bot UI
// 'use client';

// import { useState, useEffect, useRef } from 'react';

// export default function Page() {
//   const [messages, setMessages] = useState([
//     {
//       from: 'bot',
//       text: '👋 Hi! I’m PINE AI BOT — your intelligent assistant from Pine Technologies. How can I help you today?',
//     },
//   ]);
//   const [input, setInput] = useState('');
//   const [loading, setLoading] = useState(false);
//   const chatContainerRef = useRef(null);

 
//   // Auto-scroll to bottom on new messages

//   useEffect(() => {
//     const container = chatContainerRef.current;
//     if (container) {
//       container.scrollTo({
//         top: container.scrollHeight,
//         behavior: 'smooth',
//       });
//     }
//   }, [messages]);


//   // Send message to API
//   const sendMessage = async () => {
//     if (!input.trim()) return;
//     const userMsg = input.trim();

//     setMessages((prev) => [...prev, { from: 'user', text: userMsg }]);
//     setInput('');
//     setLoading(true);

//     try {
//       const res = await fetch('/api/chat', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ message: userMsg }),
//       });

//       const data = await res.json();
//       const botReply = data.reply || '⚠️ Sorry, I could not process your request.';
//       setMessages((prev) => [...prev, { from: 'bot', text: botReply }]);
//     } catch (err) {
//       console.error('Error:', err);
//       setMessages((prev) => [
//         ...prev,
//         { from: 'bot', text: '⚠️ Something went wrong. Please try again later.' },
//       ]);
//     } finally {
//       setLoading(false);
//     }
//   };


//   const handleKeyDown = (e) => {
//     if (e.key === 'Enter' && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   };


//   return (
//     <main className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
//       <div
//         ref={chatContainerRef}
//         className="flex-1 max-w-2xl  overflow-hidden p-4 space-y-4 h-[70vh] scroll-smooth scrollbar-thin scrollbar-thumb-emerald-400 scrollbar-track-gray-100"
//       >
//         {/* Header */}
//         <div className="bg-[#01796f] text-white text-center py-4 font-semibold text-lg">
//           🌲 PINE AI BOT
//         </div>

//         {/* Chat area */}
//         <div
//           ref={chatContainerRef}
//           className="flex-1 overflow-y-auto p-4 space-y-4 h-[70vh] scroll-smooth"
//         >
//           {messages.map((msg, i) => (
//             <div
//               key={i}
//               className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}
//             >
//               <div
//                 className={`px-4 py-2 rounded-2xl max-w-[75%] text-sm whitespace-pre-wrap ${msg.from === 'user'
//                   ? 'bg-[#01796f] text-white rounded-br-none'
//                   : 'bg-gray-200 text-gray-900 rounded-bl-none'
//                   }`}
//               >
//                 {msg.text}
//               </div>
//             </div>
//           ))}
//           {loading && (
//             <div className="text-gray-500 text-sm animate-pulse">
//               PINE AI BOT is thinking...
//             </div>
//           )}
//         </div>

//         {/* Input area */}
//         <div className="p-4 border-t bg-gray-50 flex space-x-2">
//           <textarea
//             className="text-gray-600 flex-1 resize-none border rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#01796f]"
//             rows={1}
//             value={input}
//             onChange={(e) => setInput(e.target.value)}
//             onKeyDown={handleKeyDown}
//             placeholder="Type your message..."
//           />
//           <button
//             onClick={sendMessage}
//             disabled={loading}
//             className="bg-[#01796f] text-white px-4 py-2 rounded-xl transition"
//           >
//             {loading ? '...' : 'Send'}
//           </button>
//         </div>
//       </div>
//     </main>
//   );
// }








