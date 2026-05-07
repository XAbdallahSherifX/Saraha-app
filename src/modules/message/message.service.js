import mongoose, { mongo } from "mongoose";
import {
  badRequestException,
  notFoundException,
  successResponse,
  unauthorizedException,
} from "../../common/utils/index.js";
import {
  Message,
  User,
  create,
  deleteOne,
  find,
  findOne,
  countDocuments,
} from "../../DB/index.js";

export const sendMessage = async (req, res) => {
  if (!req.body?.content && (!req.files || req.files.length === 0)) {
    throw badRequestException("No provided content or attachments");
  }
  if (req.user && req.user._id === req.params.receiverId) {
    throw badRequestException("sender cannot be the receiver");
  }

  const receiver = await findOne({
    filter: { _id: req.params.receiverId },
    model: User,
  });

  if (!receiver) throw notFoundException("receiver not found");

  const message = await create({
    data: {
      receiverId: req.params.receiverId,
      senderId: req.user ? req.user._id : undefined,
      attachments: req.files ? req.files.map((file) => file.fullFilePath) : [],
      content: req.body.content || undefined,
    },
    model: Message,
  });

  return successResponse({
    res,
    message: "Message sent successfully",
    statusCode: 201,
    data: message,
  });
};

export const getMessageById = async (req, res) => {
  const { messageId } = req.params;
  const user = req.user;
  const message = await findOne({
    filter: {
      _id: messageId,
      $or: [{ receiverId: user._id }, { senderId: user._id }],
    },
    model: Message,
  });
  return successResponse({
    res,
    message: "message retrieved successfully",
    statusCode: 200,
    data: { message },
  });
};

export const deleteMessageById = async (req, res) => {
  const user = req.user;
  const { messageId } = req.params;
  const message = await findOne({ filter: { _id: messageId }, model: Message });
  if (!message) throw notFoundException("message not found");

  if (toString(message.senderId) !== toString(user._id)) {
    throw unauthorizedException("you are unauthorized to delete this message");
  }
  await deleteOne({ filter: { _id: messageId }, model: Message });
  return successResponse({
    res,
    message: "message deleted successfully",
    data: { message },
  });
};


export const getSentMessages = async (req, res) => {
  const user = req.user;

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const messages = await find({
    filter: { senderId: user._id },
    model: Message,
    skip,
    limit,
    sort: { createdAt: -1 },
  });

  const totalMessages = await countDocuments({
    filter: { senderId: user._id },
    model: Message,
  });
  const totalPages = Math.ceil(totalMessages / limit);

  return successResponse({
    res,
    message: "Sent messages fetched successfully",
    data: {
      messages,
      pagination: {
        currentPage: page,
        totalPages,
        totalMessages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
  });
};

export const getReceivedMessages = async (req, res) => {
  const user = req.user;

  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const messages = await find({
    filter: { receiverId: user._id },
    model: Message,
    skip,
    limit,
    sort: { createdAt: -1 },
  });

  const totalMessages = await countDocuments({
    filter: { receiverId: user._id },
    model: Message,
  });
  const totalPages = Math.ceil(totalMessages / limit);

  return successResponse({
    res,
    message: "Received messages fetched successfully",
    data: {
      messages,
      pagination: {
        currentPage: page,
        totalPages,
        totalMessages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    },
  });
};
