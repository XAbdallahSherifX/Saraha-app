// Imports
//=======================================================================================//
import { Router } from "express";
import {
  apply2SV,
  confirmApply2SV,
  confirmEmail,
  confirmForgotPassword,
  confirmLogin2FA,
  forgotPassword,
  googleLogin,
  login,
  logout,
  refreshAuthTokens,
  resendConfirmaEmail,
  resendForgotPassword,
  signup,
  updatePassword,
} from "./auth.service.js";
import { authenticate, validationMiddleware } from "../../middleware/index.js";
import {
  changePasswordSchema,
  confirmApply2SVSchema,
  confirmEmailSchema,
  confirmForgotPasswordSchema,
  confirmLogin2FASchema,
  forgotPasswordSchema,
  loginSchema,
  logoutSchema,
  resendConfirmEmailSchema,
  resendForgotPasswordSchema,
  signupSchema,
} from "./auth.validation.js";
//=======================================================================================//

// Auth Router : Handle all routes related to authentication.
const authRouter = Router();

// Routes
//=======================================================================================//
authRouter.post("/signup", validationMiddleware(signupSchema), signup);
//====================================================
authRouter.post(
  "/confirm-email",
  validationMiddleware(confirmEmailSchema),
  confirmEmail,
);
//====================================================
authRouter.post(
  "/confirm-email/resend",
  validationMiddleware(resendConfirmEmailSchema),
  resendConfirmaEmail,
);
//====================================================
authRouter.post(
  "/forgot-password",
  validationMiddleware(forgotPasswordSchema),
  forgotPassword,
);
//====================================================
authRouter.post(
  "/confirm-forgot-password",
  validationMiddleware(confirmForgotPasswordSchema),
  confirmForgotPassword,
);
//====================================================
authRouter.post(
  "/forgot-password/resend",
  validationMiddleware(resendForgotPasswordSchema),
  resendForgotPassword,
);
//====================================================
authRouter.patch(
  "/change-password",
  authenticate,
  validationMiddleware(changePasswordSchema),
  updatePassword,
);
//====================================================
authRouter.post("/login", validationMiddleware(loginSchema), login);
//====================================================
authRouter.post("/refresh-token", refreshAuthTokens);
//====================================================
authRouter.post("/google", googleLogin);
//====================================================
authRouter.post(
  "/confirm-2SV",
  authenticate,
  validationMiddleware(confirmApply2SVSchema),
  confirmApply2SV,
);
//====================================================
authRouter.post(
  "/confirm-login-2FA",
  validationMiddleware(confirmLogin2FASchema),
  confirmLogin2FA,
);
//====================================================
authRouter.post(
  "/logout",
  authenticate,
  validationMiddleware(logoutSchema),
  logout,
);
//====================================================
authRouter.post("/apply-2SV", authenticate, apply2SV);
//=======================================================================================//

// Exports the router
export default authRouter;
