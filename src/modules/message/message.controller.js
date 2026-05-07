import { Router } from "express";
import {
  deleteMessageById,
  getMessageById,
  getReceivedMessages,
  getSentMessages,
  sendMessage,
} from "./message.service.js";
import { validationMiddleware } from "./../../middleware/validation.middleware.js";
import {
  deleteMessageSchema,
  getMessageSchema,
  sendMessageSchema,
} from "./message.validation.js";
import { globalSchema, localFileUpload } from "../../common/utils/index.js";
import {
  authenticate,
  optionalAuthenticate,
} from "./../../middleware/index.js";
const messageRouter = Router();
messageRouter.get("/sent-messages", authenticate, getSentMessages);
messageRouter.get("/received-messages", authenticate, getReceivedMessages);

messageRouter.post(
  "/:receiverId",
  optionalAuthenticate,
  validationMiddleware(sendMessageSchema),
  localFileUpload({
    filePath: "messages",
    validation: globalSchema.multerValidation.image,
    maxSize: 40,
  }).array("attachments", 4),
  sendMessage,
);

messageRouter.get(
  "/:messageId",
  authenticate,
  validationMiddleware(getMessageSchema),
  getMessageById,
);
messageRouter.delete(
  "/:messageId",
  authenticate,
  validationMiddleware(deleteMessageSchema),
  deleteMessageById,
);
export default messageRouter;
