import Joi from "joi";
import { globalSchema } from "../../common/utils/index.js";

export const sendMessageSchema = {
  params: Joi.object({
    receiverId: globalSchema.id.required(),
  }),
  body: Joi.object({
    content: Joi.string().min(2).max(5000),
  }),
};

export const deleteMessageSchema = {
  params: Joi.object({
    receiverId: globalSchema.id.required(),
  }),
};


export const getMessageSchema = {
  params: Joi.object({
    receiverId: globalSchema.id.required(),
  }),
};

