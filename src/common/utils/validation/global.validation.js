import joi from "joi";
import { Types } from "mongoose";
import { genderEnum, providerEnum } from "../../enums/index.js";

export const validateObjectId = (value, helper) => {
  return Types.ObjectId.isValid(value)
    ? value
    : helper.message("Invalid MongoDB ObjectId");
};

export const globalSchema = {
  id: joi.string().custom(validateObjectId),
  firstName: joi.string().min(2).max(128).trim(),
  lastName: joi.string().min(2).max(128).trim(),
  email: joi.string().email({ tlds: { allow: true } }),
  password: joi
    .string()
    .pattern(
      new RegExp(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,128}$/,
      ),
    )
    .messages({
      "string.pattern.base":
        "Password must be between 8 and 128 characters and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)",
    }),
  phone: joi.string().pattern(new RegExp(/^(\+2|2)?01[0125]{1}[0-9]{8}$/)),
  gender: joi
    .string()
    .lowercase()
    .valid(...Object.values(genderEnum)),
  provider: joi.string().valid(...Object.values(providerEnum)),
  multerValidation: {
    image: ["image/jpg", "image/jpeg", "image/png"],
    video: ["video/mp4"],
  },
  otp: joi.string().length(6).required(),
};
