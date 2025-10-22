const mongoose = require("mongoose");

// Message Schema
const messageSchema = new mongoose.Schema({
  senderId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  recepientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  messageType: {
    type: String,
    enum: ["text", "image"],
    required: true,
  },
  message: {
    type: String,
    default: "",
  },
  imageUrl: {
    type: String,
    default: null,
  },
  timestamp: {
    // 🕒 Corrected from "timeStamp" to "timestamp" for consistency
    type: Date,
    default: Date.now,
  },
});

// Export Model
const Message = mongoose.model("Message", messageSchema);
module.exports = Message;
