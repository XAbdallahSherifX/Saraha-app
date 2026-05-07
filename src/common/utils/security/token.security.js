import jwt from "jsonwebtoken";
import { internalServerErrorException } from "../response/index.js";
export const generateToken = ({
  payload = {},
  signature,
  expiresIn,
  options = {},
}) => {
  if (!Object.keys(payload).length) {
    throw internalServerErrorException("Token payload cannot be empty");
  }
  const tokenOptions = { algorithm: "HS256", expiresIn, ...options };
  try {
    const token = jwt.sign(payload, signature, tokenOptions);
    return token;
  } catch (error) {
    throw internalServerErrorException("Failed to generate token");
  }
};
export const verifyToken = ({ token, signature, options = {} }) => {
  try {
    const secureOptions = {
      algorithms: ["HS256"],
      ...options,
    };

    const decoded = jwt.verify(token, signature, secureOptions);
    return decoded;
  } catch (error) {
    return { error: error.message };
  }
};
