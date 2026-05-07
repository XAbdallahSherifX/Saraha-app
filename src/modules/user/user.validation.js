// Imports
import Joi from "joi";
import { globalSchema } from "../../common/utils/index.js";

// This schema will be passed to the validation middleware to check if the ID in the params is a mongoDB objectId or not.
export const shareProfileSchema = {
  params: Joi.object({
    userId: globalSchema.id.required(),
  }).required(),
};
