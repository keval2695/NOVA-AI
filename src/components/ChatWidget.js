import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API_BASE_URL from "../config";
import "./ChatWidget.css";

function ChatWidget() {
  const navigate = useNavigate();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [returnMode, setReturnMode] = useState(false);
  const fileInputRef = useRef(null);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("nova-theme") || "light";
  });

  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const newTheme = prevTheme === "light" ? "dark" : "light";

      localStorage.setItem("nova-theme", newTheme);

      return newTheme;
    });
  };
 const handleFileChange = (event) => {
  const files = Array.from(event.target.files);

  if (files.length > 0) {
    setSelectedFiles((prev) => [...prev, ...files]);
  }

  event.target.value = "";
};

  // Input message store karva mate

  const [message, setMessage] = useState("");
  // Voice Input States
  const [isListening, setIsListening] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");

  // Voice Output States
const [isSpeaking, setIsSpeaking] = useState(false);
const [autoSpeak, setAutoSpeak] = useState(true);

  const recognitionRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState(() => {
    const savedChats = localStorage.getItem("nova-chat-history");

    return savedChats ? JSON.parse(savedChats) : [];
  });
  const [showHistory, setShowHistory] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);

  // Badha chat messages store karva mate
  const [messages, setMessages] = useState([
    {
      text: "Hello! 👋 Welcome to NOVA. How can I help you today?",
      sender: "bot",
    },
  ]);
  // Automatically save chat history
  useEffect(() => {
    localStorage.setItem("nova-chat-history", JSON.stringify(chatHistory));
  }, [chatHistory]);

  const startNewChat = () => {
    // Current chat ma user message hoy to save karo
    const hasUserMessage = messages.some((msg) => msg.sender === "user");

    if (hasUserMessage) {
      const firstUserMessage = messages.find((msg) => msg.sender === "user");

      const savedChat = {
        id: Date.now(),
        title:
          firstUserMessage.text.length > 30
            ? firstUserMessage.text.substring(0, 30) + "..."
            : firstUserMessage.text,
        messages: messages,
      };

      setChatHistory((prevHistory) => [savedChat, ...prevHistory]);
    }

    // Start Voice Recognition

    // New chat
    setMessages([
      {
        text: "Hello! 👋 Welcome to NOVA. How can I help you today?",
        sender: "bot",
        agent: "NOVA Support",
      },
    ]);

    setMessage("");
    setLoading(false);
  };
  const startVoiceRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert(
        "Voice recognition is not supported in this browser. Please use Google Chrome.",
      );
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = voiceLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

   

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0].transcript)
        .join("");

      setMessage(transcript);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

 // NOVA Voice Output
const speakMessage = (text) => {
  if (!("speechSynthesis" in window)) {
    alert("Voice output is not supported in this browser.");
    return;
  }

  // Jo voice already chalu hoy to bandh karo
  if (window.speechSynthesis.speaking || isSpeaking) {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    return;
  }

  const cleanText = text.replace(
  /[\p{Extended_Pictographic}\uFE0F\u200D]/gu,
  ""
);

const speech = new SpeechSynthesisUtterance(cleanText);

  speech.lang = voiceLanguage;
  speech.rate = 1;
  speech.pitch = 1;
  speech.volume = 1;

  speech.onstart = () => setIsSpeaking(true);
  speech.onend = () => setIsSpeaking(false);
  speech.onerror = () => setIsSpeaking(false);

  window.speechSynthesis.speak(speech);
};

  

  const openOldChat = (chat) => {
    setMessages(chat.messages);
    setMessage("");
    setShowHistory(false);
    setShowHistory(false);
  };

  // Message send karva mate function

  const chatBodyRef = useRef(null);

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (quickText) => {
    const userText = (quickText ?? message).trim();
    const filesToUpload = [...selectedFiles];

    if ((!userText && filesToUpload.length === 0) || loading) {
      return;
    }

  const newMessage = {
  text: userText,
  sender: "user",
  files: filesToUpload.map((file) => ({
    name: file.name,
    type: file.type,
  })),
};

    setMessages((prevMessages) => [...prevMessages, newMessage]);

    setMessage("");
    setLoading(true);

 

    try {

    
      // Upload selected files to backend
      if (filesToUpload.length > 0) {
        for (const file of filesToUpload) {
          const formData = new FormData();
          formData.append("file", file);

          const uploadResponse = await fetch(
            `${API_BASE_URL}/api/upload`,
            {
              method: "POST",
              body: formData,
            }
          );

          const uploadData = await uploadResponse.json();

          if (!uploadResponse.ok) {
            throw new Error(uploadData.message || "File upload failed");
          }
        }

        setSelectedFiles([]);

        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }

        // File only, without text
        if (!userText) {
          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: "✅ Your file has been uploaded successfully!",
              sender: "bot",
            },
          ]);

          return;
        }
      }



      // Check whether customer wants to return or refund an order
      if (
        userText.toLowerCase().includes("return") ||
        userText.toLowerCase().includes("refund")
      ) {
        setReturnMode(true);

        setMessages((prevMessages) => [
          ...prevMessages,
          {
            text: "Sure! 😊 Please share your Order ID to request a return.",
            sender: "bot",
          },
        ]);

        return;
      }

      // If customer is in Return Mode and enters Order ID
      if (returnMode && /^ORD\d+$/i.test(userText)) {
        const returnResponse = await fetch(
          `${API_BASE_URL}/api/orders/${userText}/return`,
          {
            method: "POST",
          },
        );

        const returnData = await returnResponse.json();

        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (returnResponse.ok) {
          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: `✅ ${returnData.message}\n\nOrder ID: ${returnData.order.orderId}\nReturn Status: ${returnData.order.returnStatus}\nRefund Status: ${returnData.order.refundStatus}`,
              sender: "bot",
            },
          ]);
        } else {
          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: `Sorry! 😕 ${returnData.error}`,
              sender: "bot",
            },
          ]);
        }

        setReturnMode(false);
        return;
      }

      // Check whether customer entered a Payment ID
      if (/^PAY\d+$/i.test(userText)) {
        const paymentResponse = await fetch(
          `${API_BASE_URL}/api/payments/${userText}`,
        );

        const paymentData = await paymentResponse.json();

        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (paymentResponse.ok) {
          const payment = paymentData.payment;

          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: `💳 Payment Details\n\nPayment ID: ${payment.paymentId}\nOrder ID: ${payment.orderId}\nPayment Method: ${payment.method}\nAmount: ₹${payment.amount}\nPayment Status: ${payment.status}\nRefund Status: ${payment.refundStatus}`,
              sender: "bot",
            },
          ]);
        } else {
          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: "Sorry! 😕 Payment ID not found. Please check your Payment ID.",
              sender: "bot",
            },
          ]);
        }

        return;
      }

      // Check whether customer entered an Order ID
      if (/^ORD\d+$/i.test(userText)) {
        //const orderData = await orderResponse.json();

        const orderResponse = await fetch(
          `${API_BASE_URL}/api/orders/${userText}`,
        );

        const orderData = await orderResponse.json();
        await new Promise((resolve) => setTimeout(resolve, 1000));

        if (orderResponse.ok) {
          const order = orderData.order;

          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: `📦 Order Details\n\nOrder ID: ${order.orderId}\nProduct: ${order.product}\nStatus: ${order.status}\nExpected Delivery: ${order.delivery}`,
              sender: "bot",
            },
          ]);
        } else {
          setMessages((prevMessages) => [
            ...prevMessages,
            {
              text: "Sorry! 😕 Order ID not found. Please check your Order ID.",
              sender: "bot",
            },
          ]);
        }

        setLoading(false);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: userText,

          messages: [
            ...messages.map((msg) => ({
              role: msg.sender === "user" ? "user" : "assistant",
              content: msg.text,
            })),

            {
              role: "user",
              content: userText,
            },
          ],
        }),
      });

      const data = await response.json();
      await new Promise((resolve) => setTimeout(resolve, 2000));

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong");
      }

      const botMessage = {
        text: data.reply,
        sender: "bot",
      };

      setMessages((prevMessages) => [...prevMessages, botMessage]);


      
    } catch (error) {
      console.error("Chat Error:", error);

      setMessages((prevMessages) => [
        ...prevMessages,
        {
          text: "Sorry! Something went wrong. Please try again.",
          sender: "bot",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`chat-widget ${theme}-theme`}>
      {/* Dashboard Layout */}
      <div className="nova-dashboard">
        {/* Left Sidebar */}
        <aside className={`nova-sidebar ${showSidebar ? "sidebar-open" : ""}`}>
          <div className="sidebar-logo">
            <img src="/novalogo.png" alt="NOVA Support Agent" />
            <h2> NOVA</h2>
            <p>Support Dashboard</p>

            
          </div>

          <button
  className="sidebar-profile-btn"
  onClick={() => {
    navigate("/profile");
    setShowSidebar(false);
  }}
>
  👤 My Profile
</button>

          <button
            onClick={() => {
              startNewChat();
              setShowSidebar(false);
            }}
          >
            + New Chat
          </button>

          <div className="sidebar-menu">
            <h4>MENU</h4>

            <button
              onClick={() => {
                setShowHistory(!showHistory);
                setShowSidebar(false);
              }}
            >
              💬 Recent Chats
            </button>

            <button
              onClick={() => {
                sendMessage("Track Order");
                setShowSidebar(false);
              }}
            >
              📦 Order Tracking
            </button>

            <button
              onClick={() => {
                sendMessage("Payment Issue");
                setShowSidebar(false);
              }}
            >
              💳 Payments
            </button>

            <button
              onClick={() => {
                sendMessage("Help");
                setShowSidebar(false);
              }}
            >
              🎧 Help Center
            </button>
           
          </div>

          <div className="sidebar-bottom">
            <button
              onClick={() => {
                toggleTheme();
                setShowSidebar(false);
              }}
            >
              {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
            </button>
          </div>
        </aside>

        {showSidebar && (
          <div
            className="sidebar-overlay"
            onClick={() => setShowSidebar(false)}
          ></div>
        )}

        {/* Main Chat Area */}
        <main className="nova-main">
          {/* Chat Header */}

          <div className="chat-header">
            <div className="header-left">
              <div className="header-avatar">
                <img src="/nova-agent.png" alt="NOVA Support Agent" />
                <span className="header-online-dot"></span>
              </div>

              <div className="header-info">
                <h2>NOVA Support</h2>
                <p>Your Personal AI Assistant</p>

                <div className="online-status">
                  <span className="online-dot"></span>
                  We're Online • Ready to help
                </div>
              </div>
            </div>

            <div className="header-buttons">
              <button
                className="mobile-menu-btn"
                onClick={() => setShowSidebar(!showSidebar)}
              >
                ☰
              </button>
              <button
                className="history-toggle"
                onClick={() => setShowHistory(!showHistory)}
              >
                ☰ History
              </button>

              <button className="new-chat-btn" onClick={startNewChat}>
                + New Chat
              </button>
              <button className="theme-toggle" onClick={toggleTheme}>
                {theme === "light" ? "🌙 Dark" : "☀️ Light"}
              </button>
            </div>
          </div>

          {/* Chat Messages */}

          {/* Slide-out History Panel */}
          {showHistory && (
            <div className="history-panel">
              <div className="history-panel-header">
                <h3>Recent Conversations</h3>

                <button onClick={() => setShowHistory(false)}>✕</button>
              </div>

              {chatHistory.length === 0 ? (
                <p className="empty-history">No previous conversations yet.</p>
              ) : (
                chatHistory.map((chat) => (
                  <div
                    className="history-item"
                    key={chat.id}
                    onClick={() => openOldChat(chat)}
                  >
                    <div className="history-title">{chat.title}</div>
                  </div>
                ))
              )}
            </div>
          )}

          <div className="chat-body" ref={chatBodyRef}>
            {messages.length === 1 && !loading && (
              <div className="nova-welcome">
                <h1>Hey, I'm NOVA 👋</h1>
                <p>What can I help you with today?</p>

                <div className="welcome-cards"></div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.sender === "user" ? "user-message-row" : "bot-message-row"
                }
              >
                {/* Quick Reply Buttons */}
                {messages.length === 1 && !loading && (
                  <div className="quick-replies">
                    <button onClick={() => sendMessage("Track Order")}>
                      📦 Track Order
                    </button>

                    <button onClick={() => sendMessage("Payment Issue")}>
                      💳 Payment Issue
                    </button>

                    <button onClick={() => sendMessage("Price")}>
                      💰 Price
                    </button>

                    <button onClick={() => sendMessage("Talk to Support")}>
                      🎧 Talk to Support
                    </button>
                  </div>
                )}
                {msg.sender === "bot" && (
                  <img
                    src="/nova-agent.png"
                    alt="NOVA Agent"
                    className="message-avatar"
                  />
                )}

             <div className="message-content">
  <div
    className={
      msg.sender === "user" ? "user-message" : "bot-message"
    }
  >
    
{msg.text}

{msg.files && msg.files.map((file, index) => (
  <div className="chat-file-attachment" key={index}>
    <span>📄</span>
    <span>{file.name}</span>
  </div>
))}
</div>


  {msg.sender === "bot" && (
    <button
      
      className="speak-button"
      onClick={() => speakMessage(msg.text)}
      title={isSpeaking ? "Stop voice" : "Listen to NOVA"}
    >
      
      {isSpeaking ? "⏹️" : "🔊"}
    </button>
    
  )}
</div>
              </div>
            ))}

            {loading && (
              <div className="bot-message-row">
                <img
                  src="/nova-agent.png"
                  alt="NOVA Agent"
                  className="message-avatar"
                />

                <div className="typing-bubble">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}
          </div>
            
{/* Chat Input */}
<div className="chat-footer">
  <input
    type="file"
    ref={fileInputRef}
    onChange={handleFileChange}
    accept="image/*,.pdf"
    multiple
    hidden
  />

  <button
    className="upload-btn"
    type="button"
    onClick={() => fileInputRef.current.click()}
  >
    📎
  </button>

  {/* Message Composer */}
  
<div className="message-composer">
  {selectedFiles.length > 0 && (
    <div className="selected-files-list">
      {selectedFiles.map((file, index) => (
        <div className="selected-file-preview" key={`${file.name}-${index}`}>
          <span>
            {file.type === "application/pdf" ? "📄" : "🖼️"} {file.name}
          </span>
          <button
            type="button"
            onClick={() =>
              setSelectedFiles((prev) =>
                prev.filter((_, i) => i !== index)
              )
            }
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )}

  <input
    type="text"
    placeholder="Type your message..."
    value={message}
    onChange={(e) => setMessage(e.target.value)}
    onKeyDown={(e) => {
      if (e.key === "Enter") sendMessage();
    }}
  />
</div>

<button
  type="button"
  className={`voice-button ${isListening ? "listening" : ""}`}
  onClick={startVoiceRecognition}
>
  {isListening ? "🔴" : "🎙️"}
</button>

<button
  type="button"
  className="send-button"
  onClick={() => sendMessage()}
>
  Send
</button>

</div>
         
        </main>
      </div>
    </div>
  );
}



export default ChatWidget;


