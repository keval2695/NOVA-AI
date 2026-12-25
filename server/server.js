const express = require("express");
const fs = require("fs");
const path = require("path");
const pdfParse = require("pdf-parse");
const cors = require("cors");
const multer = require("multer");
const ollama = require("ollama").default;
const OpenAI = require("openai");
const { PDFParse } = require("pdf-parse");
const User = require("./models/User");

require("dotenv").config();
const mongoose = require("mongoose");

const app = express();

const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const upload = multer({
  dest: uploadsDir
});

// Middleware
app.use(cors());
app.use(express.json({ limit: "5mb" }));

// File Upload API
app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "No file uploaded"
    });
  }

  res.json({
    message: "File uploaded successfully",
    filename: req.file.filename,
    originalName: req.file.originalname,
    mimetype: req.file.mimetype
  });
});

// Demo Order Database
const orders = [
  {
    orderId: "ORD1001",
    product: "Wireless Headphones",
    status: "Shipped",
    delivery: "18 December 2026",
    returnStatus: "Not Requested",
    refundStatus: "Not Initiated",
  },
  {
    orderId: "ORD1002",
    product: "Smart Watch",
    status: "Processing",
    delivery: "20 December 2026",
    returnStatus: "Not Requested",
    refundStatus: "Not Initiated",
  },
  {
    orderId: "ORD1003",
    product: "Bluetooth Speaker",
    status: "Delivered",
    delivery: "12 December 2026",
    returnStatus: "Not Requested",
    refundStatus: "Not Initiated",
  },
];

// Demo Payment Database
const payments = [
  {
    name: "Jay Patel",
    paymentId: "PAY1001",
    orderId: "ORD1001",
    method: "UPI",
    address: "Nikol",
    amount: 2499,
    status: "Failed",
    refundStatus: "Not Applicable",
  },
  {
    name: "Raj",
    paymentId: "PAY1002",
    orderId: "ORD1002",
    method: "Credit Card",
    address: "S.G. High Way",
    amount: 3999,
    status: "Successful",
    refundStatus: "Not Initiated",
  },
  {
    paymentId: "PAY1003",
    orderId: "ORD1003",
    method: "UPI",
    amount: 1499,
    status: "Successful",
    refundStatus: "Pending",
  },
];

// Home route
app.get("/", (req, res) => {
  res.send("NOVA AI Backend is Running!");
});

// Order Tracking API
app.get("/api/orders/:orderId", (req, res) => {
  const orderId = req.params.orderId.toUpperCase();

  const order = orders.find((item) => item.orderId === orderId);

  if (!order) {
    return res.status(404).json({
      error: "Order not found. Please check your Order ID.",
    });
  }

  res.json({
    success: true,
    order: order,
  });
});

// Return Order API
app.post("/api/orders/:orderId/return", (req, res) => {
  const orderId = req.params.orderId.toUpperCase();

  const order = orders.find((item) => item.orderId === orderId);

  if (!order) {
    return res.status(404).json({
      error: "Order not found.",
    });
  }

  if (order.status !== "Delivered") {
    return res.status(400).json({
      error: "Only delivered orders can be returned.",
    });
  }

  if (order.returnStatus === "Requested") {
    return res.status(400).json({
      error: "Return request already submitted.",
    });
  }

  order.returnStatus = "Requested";
  order.refundStatus = "Pending";

  res.json({
    success: true,
    message: "Return request submitted successfully!",
    order: order,
  });
});

// Payment Status API
app.get("/api/payments/:paymentId", (req, res) => {
  const paymentId = req.params.paymentId.toUpperCase();

  const payment = payments.find((item) => item.paymentId === paymentId);

  if (!payment) {
    return res.status(404).json({
      error: "Payment not found. Please check your Payment ID.",
    });
  }

  res.json({
    success: true,
    payment: payment,
  });
});

// Demo Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { message, messages } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        error: "Message is required",
      });
    }

    const userMessage = message.toLowerCase();

    let aiReply = "";

    if (
      userMessage.includes("hello") ||
      userMessage.includes("hi") ||
      userMessage.includes("hii") ||
      userMessage.includes("hy")
    ) {
      aiReply = "Hello! 👋 Welcome to NOVA. How can I help you today?";
    } else if (userMessage.includes("order")) {
      aiReply = "Sure! 📦 Please share your order ID so I can help you.";
    } else if (userMessage.includes("price")) {
      aiReply =
        "I can help you with pricing information. Which product are you interested in?";
    } else if (
      userMessage.includes("payment") ||
      userMessage.includes("paid") ||
      userMessage.includes("transaction")
    ) {
      aiReply =
        "💳 I can help you with payment issues! Please share your Payment ID (Example: PAY1001) to check your payment status.";
    } else if (userMessage.includes("thank")) {
      aiReply = "You're welcome! 😊 Happy to help.";
    } else if (userMessage.includes("#12345")) {
      aiReply = "Your order is on the way. ";
    } else if (userMessage.includes("Where is my product")) {
      aiReply = "Your order is on the way ";
    } else if (userMessage.includes("track my order")) {
      aiReply = "Plese give your order id, So i can track your order";
    } else if (userMessage.includes("Payment issue")) {
      aiReply =
        "💳 I can help you with payment issues! Please share your Payment ID (Example: PAY1001) to check your payment status.";
    } else if (userMessage.includes("talk to support")) {
      aiReply = "I am your personal AI Assistant, How can i help you ";
    } else if (
      userMessage.includes("who are you") ||
      userMessage.includes("your name")
    ) {
      aiReply =
        "I am NOVA, your friendly AI Support Assistant! 🤖 I am here to help you with your questions.";
    } else if (
      userMessage.includes("what can you do") ||
      userMessage.includes("help me")
    ) {
      aiReply =
        "I can help you with order tracking, payments, returns, refunds, product information and general questions! 😊";
    } else if (userMessage.includes("how are you")) {
      aiReply =
        "I am doing great! 😊 Thanks for asking. How can I help you today?";
    } else if (userMessage.includes("good morning")) {
      aiReply =
        "Good morning! ☀️ Welcome to NOVA Support. How can I help you today?";
    } else if (userMessage.includes("good night")) {
      aiReply =
        "Good night! 🌙 Have a wonderful day ahead. Thank you for contacting NOVA!";
    } else if (userMessage.includes("bye") || userMessage.includes("goodbye")) {
      aiReply = "Goodbye! 👋 Thank you for contacting NOVA. Have a great day!";
    } else if (
      userMessage.includes("contact") ||
      userMessage.includes("customer care")
    ) {
      aiReply =
        "You are already connected with NOVA Support! 😊 Tell me your issue and I will try to help.";
    } else if (userMessage.includes("cancel order")) {
      aiReply =
        "I can help you with order cancellation. 📦 Please share your Order ID so I can check it.";
    } else if (userMessage.includes("refund")) {
      aiReply =
        "I can help you with your refund. 💰 Please share your Order ID or Payment ID.";
    } else if (
      userMessage.includes("delivery time") ||
      userMessage.includes("when will my order arrive")
    ) {
      aiReply =
        "Delivery time depends on your order status. 📦 Please share your Order ID to check the expected delivery date.";
    } else if (
      userMessage.includes("shipping") ||
      userMessage.includes("delivery charges")
    ) {
      aiReply =
        "Shipping charges and delivery times depend on your location and product. Please share the product details.";
    } else if (
      userMessage.includes("discount") ||
      userMessage.includes("coupon") ||
      userMessage.includes("offer")
    ) {
      aiReply =
        "🎉 We may have special offers and discounts! Please check the available offers on our website.";
    } else if (
      userMessage.includes("payment methods") ||
      userMessage.includes("payment options")
    ) {
      aiReply =
        "We support different payment methods such as UPI, Credit Cards and other available payment options. 💳";
    } else if (
      userMessage.includes("website") ||
      userMessage.includes("website issue")
    ) {
      aiReply =
        "Sorry for the inconvenience! Please describe the website issue you are facing so I can help.";
    } else if (userMessage.includes("complaint")) {
      aiReply =
        "I am sorry for the inconvenience. 😔 Please explain your problem so I can assist you.";
    } else if (
      userMessage.includes("thank you") ||
      userMessage.includes("thanks")
    ) {
      aiReply =
        "You're most welcome! 😊 Happy to help you. Is there anything else you need?";
    }

    // Gujrati
    else if (
      userMessage.includes("kem cho") ||
      userMessage.includes("kem chho")
    ) {
      aiReply = "Hu majama chu! 😊 Tame kem cho? NOVA ma tamaru swagat che.";
    } else if (
      userMessage.includes("tame kon cho") ||
      userMessage.includes("tu kon che")
    ) {
      aiReply =
        "Hu NOVA chu! 🤖 Tamari personal AI Support Assistant. Tamari madad karva hamesha taiyar chu.";
    } else if (userMessage.includes("maru naam")) {
      aiReply =
        "Wah! 😊 Tamaru naam janine mane anand thashe. Hu tamne kevi rite madad kari shaku?";
    } else if (userMessage.includes("shu karo cho")) {
      aiReply =
        "Hu tamari sathe vaat karu chu ane tamari problem solve karvani koshish karu chu! 😄";
    } else if (userMessage.includes("su chale che")) {
      aiReply = "Badhu saras chale che! 😄 Tamare shu janvu che?";
    } else if (userMessage.includes("mane madad joiye")) {
      aiReply = "Jarur! 😊 Tame tamari problem janavo, hu tamne madad karish.";
    } else if (userMessage.includes("gujarati aavde")) {
      aiReply =
        "Ha! Mane Gujarati ma vaat karta pan aavde che. 😊 Tame Gujarati ma puchhi shako cho.";
    } else if (userMessage.includes("tame sara cho")) {
      aiReply = "Thank you! 😊 Tamari sathe vaat karvi mane pan game che.";
    } else if (userMessage.includes("hu dukhi chu")) {
      aiReply =
        "Oh! 😔 Shu thayu? Tame mane kahi shako cho. Hu tamari vaat sambhalva ahi chu.";
    } else if (userMessage.includes("joke sambhalavo")) {
      aiReply =
        "Ek joke sambhalo! 😂 Teacher: Homework kem nathi karyu? Student: Sir, light nahoti. Teacher: To candle kari hot! Student: Sir, matchbox pan nahoti!";
    } else if (userMessage.includes("time ketlo thayo")) {
      aiReply =
        "Hu atyare tamaro exact local time check kari shakto nathi. Tamara device ma time joi shako cho. ⏰";
    } else if (userMessage.includes("tame kya raho cho")) {
      aiReply = "Hu NOVA chu! Maru ghar tamara device ane server ma che. 😄";
    } else if (userMessage.includes("khub saras")) {
      aiReply = "Thank you so much! ❤️ Tamari madad kari ne mane khushi thai.";
    } else if (userMessage.includes("mane samjatu nathi")) {
      aiReply =
        "Koi vandho nahi! 😊 Tame je samajva mango cho e janavo. Hu tamne simple language ma samjavish.";
    } else if (userMessage.includes("pachi malishu")) {
      aiReply = "Jarur! 👋 Pachi malishu. Tamaru divas shubh rahe!";
    } else if (userMessage.includes("tame mari sathe vaat karsho")) {
      aiReply = "Ha bilkul! 😊 Tame mari sathe game tyare vaat kari shako cho.";
    } else if (userMessage.includes("shu tame ai cho")) {
      aiReply = "Ha! Hu NOVA chu, ek AI-powered support assistant. 🤖";
    } else if (userMessage.includes("good morning")) {
      aiReply =
        "Good Morning! ☀️ Tamaro divas khub saras jay. NOVA ma tamaru swagat che!";
    } else if (userMessage.includes("shu karvu joye")) {
      aiReply =
        "Pehla tamari problem mane janavo. Pachhi aapde sathe mali ne solution shodhishu. 😊";
    } else if (userMessage.includes("majak karo")) {
      aiReply =
        "Hu to serious support assistant chu... pan thodi maja pan kari lau chu! 😂";
    } else {
      // General questions use OpenAI when OPENAI_API_KEY is set (e.g. Render), otherwise local Ollama
      const historyMessages = Array.isArray(messages)
        ? messages
            .slice(-10)
            .filter(
              (item) =>
                item &&
                (item.role === "user" || item.role === "assistant") &&
                typeof item.content === "string"
            )
        : [];

      const chatMessages = [
        {
          role: "system",
          content:
            "You are NOVA, a friendly and helpful AI assistant. Answer clearly in English or Gujarati. Understand follow-up questions.",
        },
        ...historyMessages,
        {
          role: "user",
          content: message,
        },
      ];

      if (process.env.OPENAI_API_KEY) {
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        const completion = await openai.chat.completions.create({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: chatMessages,
        });

        aiReply =
          completion.choices[0]?.message?.content ||
          "Sorry, I could not generate a reply.";
      } else {
        const response = await ollama.chat({
          model: "smollm2:360m",
          messages: chatMessages,
        });

        aiReply = response.message.content;
      }
    }

    res.json({
      reply: aiReply, 
    });
  } catch (error) {
    lastAiError = {
      status: error?.status || null,
      code: error?.code || error?.error?.code || null,
      type: error?.type || error?.name || "Error",
    };
    console.error("Chat Error:", error?.status || "", error?.code || "", error?.message || error);

    res.status(500).json({
      error: "Something went wrong with NOVA",
    });
  }
});

// Start server
const PORT = process.env.PORT || 5000;
const MONGO_URI = (process.env.MONGO_URI || "")
  .trim()
  .replace(/^["']|["']$/g, "");

const MONGO_STATES = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

let lastMongoError = null;
let lastAiError = null;

function redactSecrets(text) {
  return String(text || "")
    .replace(/mongodb(\+srv)?:\/\/[^\s'"]+/gi, "mongodb://[redacted]")
    .replace(/sk-[A-Za-z0-9_-]+/g, "sk-[redacted]")
    .replace(/[a-z0-9.-]+\.mongodb\.net/gi, "[cluster].mongodb.net")
    .slice(0, 260);
}

function summarizeMongoError(error) {
  const combined = [
    error?.message,
    error?.cause?.message,
    error?.reason?.error?.message,
  ]
    .filter(Boolean)
    .join(" | ");

  if (/bad auth|authentication failed/i.test(combined)) {
    return "Authentication failed - check MongoDB username/password in MONGO_URI.";
  }
  if (/ENOTFOUND|ECONNREFUSED|querySrv/i.test(combined)) {
    return "MongoDB host unreachable - " + redactSecrets(combined);
  }
  if (/tls|ssl|alert number 80|internal error/i.test(combined)) {
    return "TLS/SSL handshake failed (often Atlas IP access missing 0.0.0.0/0 or paused cluster) - " + redactSecrets(combined);
  }
  if (/IP.*whitelist|server selection|timed out/i.test(combined)) {
    return "Cannot reach MongoDB Atlas - " + redactSecrets(combined);
  }
  return redactSecrets(combined) || error?.name || "MongoDB connection failed.";
}

if (MONGO_URI) {
  mongoose
    .connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 })
    .then(() => {
      lastMongoError = null;
      console.log("NOVA MongoDB Connected Successfully!");
    })
    .catch((error) => {
      lastMongoError = summarizeMongoError(error);
      console.log("MongoDB Connection Error:", lastMongoError, `(${error.name})`);
    });

  mongoose.connection.on("connected", () => {
    lastMongoError = null;
  });

  mongoose.connection.on("error", (error) => {
    lastMongoError = summarizeMongoError(error);
    console.log("MongoDB Runtime Error:", lastMongoError, `(${error.name})`);
  });
} else {
  lastMongoError = "MONGO_URI is not set in environment variables.";
  console.log("MONGO_URI not set - skipping MongoDB connection.");
}

// Safe diagnostics endpoint (never exposes secrets)
app.get("/api/status", (req, res) => {
  const readyState = mongoose.connection.readyState;
  res.json({
    server: "ok",
    mongo: {
      configured: Boolean(MONGO_URI),
      schemeValid: /^mongodb(\+srv)?:\/\//i.test(MONGO_URI),
      isAtlasSrv: /^mongodb\+srv:\/\//i.test(MONGO_URI),
      connected: readyState === 1,
      state: MONGO_STATES[readyState] || "unknown",
      lastError: readyState === 1 ? null : lastMongoError,
    },
    ai: {
      openaiConfigured: Boolean((process.env.OPENAI_API_KEY || "").trim()),
      lastError: lastAiError,
    },
  });
});

// Save or Update User Profile
app.post("/api/profile", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: lastMongoError || "Database is not connected yet. Please try again in a moment.",
      });
    }

    const { name, email, phone, address, bio, profileImage } = req.body;
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!name || !String(name).trim() || !normalizedEmail) {
      return res.status(400).json({
        message: "Name and email are required."
      });
    }

    const user = await User.findOneAndUpdate(
      { email: normalizedEmail },
      {
        name: String(name).trim(),
        email: normalizedEmail,
        phone,
        address,
        bio,
        profileImage,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      message: "Profile saved successfully!",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Error saving profile.",
      error: error.message
    });
  }
});

// Get User Profile
app.get("/api/profile", async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        message: lastMongoError || "Database is not connected yet. Please try again in a moment.",
      });
    }

    const normalizedEmail = String(req.query.email || "").trim().toLowerCase();

    if (!normalizedEmail) {
      return res.status(400).json({
        message: "Email is required."
      });
    }

    const user = await User.findOne({ email: normalizedEmail });

    if (!user) {
      return res.status(404).json({
        message: "Profile not found."
      });
    }

    res.status(200).json({
      message: "Profile loaded successfully!",
      user
    });

  } catch (error) {
    res.status(500).json({
      message: "Error loading profile.",
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
