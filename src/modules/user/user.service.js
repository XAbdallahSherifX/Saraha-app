import mongoose from "mongoose";
import {
  badRequestException,
  generateDecryption,
  internalServerErrorException,
  notFoundException,
  successResponse,
} from "../../common/utils/index.js";
import { findOne, User } from "../../DB/index.js";
import fs from "fs";
import { resolve } from "path";

export async function uploadProfilePicture(req, res) {
  const { user } = req;
  if (!req.file) throw badRequestException("No file uploaded");
  user.profilePicture && user.gallery.push(user.profilePicture);
  user.profilePicture = req.file.fullFilePath;
  await user.save();
  return successResponse({
    res,
    message: "user uploaded pfp successfully",
    data: { file: req.file },
  });
}
export async function uploadCoverPictures(req, res) {
  const { user } = req;
  if (!req.files || req.files.length === 0) {
    throw badRequestException("No files uploaded");
  }
  if (req.files.length > 2) {
    [...req.files].map(
      async (file) =>
        await fs.unlink(resolve(file.fullFilePath), (err) => {
          if (err)
            throw internalServerErrorException("couldn't delete the files");
        }),
    );

    throw badRequestException("you can't upload more than 2 pictures");
  }
  user.coverProfilePictures = [
    ...user.coverProfilePictures,
    ...[...req.files].map((file) => file.fullFilePath),
  ];
  if (user.coverProfilePictures.length <= 2) {
    await user.save();
  } else {
    [...req.files].map(
      async (file) =>
        await fs.unlink(resolve(file.fullFilePath), (err) => {
          if (err)
            throw internalServerErrorException("couldn't delete the files");
        }),
    );
    throw badRequestException("you can't have more than 2 pictures");
  }
  return successResponse({
    res,
    message: "user uploaded pfp successfully",
    data: { file: [...req.files].map((file) => file.fullFilePath) },
  });
}
export async function getProfile(req, res) {
  const userData = req.user;
  return successResponse({
    res,
    message: "Profile fetched successfully",
    data: {
      id: userData._id,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      profilePicture: userData.profilePicture,
      phone: userData.phone ? generateDecryption(userData.phone) : undefined,
    },
  });
}
export async function getSharedProfile(req, res) {
  const { userId } = req.params;

  const user = await findOne({
    filter: { _id: userId },
    model: User,
    select: "-password",
  });
  if (!user) {
    throw notFoundException("user not found");
  }
  if (!user.visited) {
    user.visited = 0;
  }
  ++user.visited;

  await user.save();
  return successResponse({
    res,
    data: {
      name: user.username,
      profilePicture: user.profilePicture,
      coverProfilePictures: user.coverProfilePictures,
      email: user.email,
      gender: user.gender,
      gallery: user.gallery,
      phone: user.phone ? generateDecryption(user.phone) : undefined,
    },
  });
}
export async function deleteProfilePicture(req, res) {
  const user = req.user;
  if (!user.profilePicture) {
    throw badRequestException("user doesn't has profile picture");
  }
  await fs.unlink(resolve(user.profilePicture), (err) => {
    if (err) {
      throw internalServerErrorException("couldn't delete the files");
    }
  });
  user.profilePicture = undefined;
  await user.save();
  return successResponse({ res, message: "picture removed successfully" });
}
