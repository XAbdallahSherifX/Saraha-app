// Imports
//=======================================================================================//
import { Router } from "express";
import { authenticate, validationMiddleware } from "../../middleware/index.js";
import {
  deleteProfilePicture,
  getProfile,
  getSharedProfile,
  uploadCoverPictures,
  uploadProfilePicture,
} from "./user.service.js";
import { globalSchema, localFileUpload } from "../../common/utils/index.js";
import { shareProfileSchema } from "./user.validation.js";
//=======================================================================================//

// User Router : Handle all routes related to the user
const userRouter = Router();

// Routes
//=======================================================================================//
userRouter.get("/profile", authenticate, getProfile);
//====================================================
userRouter.patch(
  "/profile-picture",
  authenticate,
  localFileUpload({
    filePath: "user/profile-picture",
    validation: globalSchema.multerValidation.image,
  }).single("attachment"),
  uploadProfilePicture,
);
//====================================================
userRouter.patch(
  "/cover-profile-pictures",
  authenticate,
  localFileUpload({
    filePath: "user/cover-pictures",
    validation: globalSchema.multerValidation.image,
    maxSize: 20,
  }).array("attachments"),
  uploadCoverPictures,
);
//====================================================
userRouter.delete("/profile-picture",authenticate,deleteProfilePicture)
//====================================================
userRouter.get(
  "/:userId",
  validationMiddleware(shareProfileSchema),
  getSharedProfile,
);
//=======================================================================================//

// Exports the router
export default userRouter;
