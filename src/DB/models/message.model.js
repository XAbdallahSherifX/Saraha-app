import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    content: {
      type: String,
      minLength: [2, "The content length can't be less than 2 characters"],
      maxLength: [
        5000,
        "the content length can't be more than 5000 characters",
      ],
      required: function () {
        return this.attachments?.length === 0;
      },
    },
    attachments: {
      type: [String],
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    collection: "Message",
    autoIndex: true,
    optimisticConcurrency: true,
    timestamps: true,
    strict: true,
    strictQuery: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

export const Message =
  mongoose.models.Message || mongoose.model("Message", messageSchema);
