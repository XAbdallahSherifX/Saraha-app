import crypto from "crypto";
import { generateToken } from "../utils/index.js";
import { SET } from "./index.js";
import {
  ACCESS_TOKEN_EXPIRATION_AFTER,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_EXPIRATION_AFTER,
  REFRESH_TOKEN_SECRET,
} from "../../../config/config.service.js";
import { roleEnum } from "../enums/index.js";

const getRefreshTokenTTLSeconds = () => {
  return parseInt(REFRESH_TOKEN_EXPIRATION_AFTER) * 24 * 60 * 60;
};

export const issueAuthTokens = async (user) => {
  const jti = crypto.randomUUID();

  const accessToken = generateToken({
    payload: {
      userId: user._id,
      email: user.email,
      role: user.role || roleEnum.User,
      jti,
    },
    signature: ACCESS_TOKEN_SECRET,
    expiresIn: ACCESS_TOKEN_EXPIRATION_AFTER,
  });

  const refreshToken = generateToken({
    payload: { userId: user._id, jti },
    signature: REFRESH_TOKEN_SECRET,
    expiresIn: REFRESH_TOKEN_EXPIRATION_AFTER,
  });

  await SET({
    key: `rt:${user._id}:${jti}`,
    value: "valid",
    seconds: getRefreshTokenTTLSeconds(),
  });

  return { accessToken, refreshToken };
};
