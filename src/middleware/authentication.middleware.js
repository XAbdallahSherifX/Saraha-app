import { verifyToken, unauthorizedException } from "../common/utils/index.js";
import { findOne, User } from "../DB/index.js";
import { ACCESS_TOKEN_SECRET } from "../../config/config.service.js";
import { GET } from "../common/services/index.js";

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw unauthorizedException(
        "Authentication token is missing or invalid format",
      );
    }
    const token = authHeader.split(" ")[1];

    const decoded = verifyToken({ token, signature: ACCESS_TOKEN_SECRET });
    if (decoded.error) {
      throw unauthorizedException(
        `Token is invalid or expired: ${decoded.error}`,
      );
    }

    const isBlacklisted = await GET({
      key: `bl_token:${decoded.jti}:${decoded.userId}`,
    });
    if (isBlacklisted) {
      throw unauthorizedException(
        "Token has been revoked. Please log in again.",
      );
    }
    const user = await findOne({
      filter: { _id: decoded.userId },
      model: User,
    });
    if (!user) {
      throw unauthorizedException(
        "The user belonging to this token no longer exists",
      );
    }
    if (user.changeCredentialsTime) {
      const changeTimeSeconds = parseInt(
        user.changeCredentialsTime.getTime() / 1000,
        10,
      );
      if (changeTimeSeconds > decoded.iat) {
        throw unauthorizedException(
          "User credentials have changed. Please log in again.",
        );
      }
    }
    req.user = user;
    req.accessToken = token;
    next();
  } catch (error) {
    next(error);
  }
};

export const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }
    const token = authHeader.split(" ")[1];
    const decoded = verifyToken({ token, signature: ACCESS_TOKEN_SECRET });

    if (decoded.error) {
      throw unauthorizedException(
        `Token is invalid or expired: ${decoded.error}`,
      );
    }

    const isBlacklisted = await GET({
      key: `bl_token:${decoded.jti}:${decoded.userId}`,
    });

    if (isBlacklisted) {
      throw unauthorizedException(
        "Token has been revoked. Please log in again.",
      );
    }

    const user = await findOne({
      filter: { _id: decoded.userId },
      model: User,
    });

    if (!user) {
      throw unauthorizedException(
        "The user belonging to this token no longer exists",
      );
    }

    if (user.changeCredentialsTime) {
      const changeTimeSeconds = parseInt(
        user.changeCredentialsTime.getTime() / 1000,
        10,
      );
      if (changeTimeSeconds > decoded.iat) {
        throw unauthorizedException(
          "User credentials have changed. Please log in again.",
        );
      }
    }
    req.user = user;
    req.accessToken = token;
    next();
  } catch (error) {
    next(error);
  }
};