import Joi from "joi";
import { globalSchema } from "../../common/utils/index.js";
import { logoutTypeEnum } from "../../common/enums/auth.enum.js";

// This schema will be passed to the validation middleware to check if the body data is a valid data or not for signup route.
export const signupSchema = {
  body: Joi.object({
    firstName: globalSchema.firstName.required(),
    lastName: globalSchema.lastName.required(),
    email: globalSchema.email.required(),
    password: globalSchema.password.required(),
    confirmPassword: Joi.string()
      .valid(Joi.ref("password"))
      .required()
      .messages({
        "any.only": "confirmPassword must be equal to password",
      }),
    phone: globalSchema.phone.required(),
    gender: globalSchema.gender.required(),
  }).required(),
};
// This schema will be passed to the validation middleware to check if the body data is a valid data or not for login route.
export const loginSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
    password: globalSchema.password.required(),
  }).required(),
};

export const logoutSchema = {
  body: Joi.object({
    refreshToken: Joi.string().required(),
    logoutType: Joi.string()
      .valid(...Object.values(logoutTypeEnum))
      .default(logoutTypeEnum.CURRENT),
  }).required(),
};

export const confirmEmailSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
    otp: globalSchema.otp.required(),
  }).required(),
};
export const resendConfirmEmailSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
  }).required(),
};
export const forgotPasswordSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
  }).required(),
};
export const resendForgotPasswordSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
  }).required(),
};
export const confirmForgotPasswordSchema = {
  body: Joi.object({
    email: globalSchema.email.required(),
    otp: globalSchema.otp.required(),
    newPassword: globalSchema.password.required(),
    newConfirmPassword: Joi.string()
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({
        "any.only": "newConfirmPassword must be equal to newPassword",
      }),
  }).required(),
};
export const changePasswordSchema = {
  body: Joi.object({
    oldPassword: globalSchema.password.required(),
    newPassword: globalSchema.password.required(),
    newConfirmPassword: Joi.string()
      .valid(Joi.ref("newPassword"))
      .required()
      .messages({
        "any.only": "newConfirmPassword must be equal to newPassword",
      }),
  }).required(),
};

export const confirmApply2SVSchema = {
  body: Joi.object({
    otp: globalSchema.otp.required(),
  }).required(),
};
export const confirmLogin2FASchema = {
  body: Joi.object({
    tempToken:Joi.string().required(),
    otp: globalSchema.otp.required(),
  }).required(),
};