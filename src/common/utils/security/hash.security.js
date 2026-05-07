import { hash, verify } from "argon2";
import { internalServerErrorException } from "../response/error.response.js";
export async function generateHash(plainText) {
  try {
    const hashedText = await hash(plainText);
    return hashedText;
  } catch (error) {
    throw internalServerErrorException("Error hashing password");
  }
}
export async function compare(hashedText, plainText) {
  try {
    if (await verify(hashedText, plainText)) {
      return true;
    } else {
      return false;
    }
  } catch (err) {
    throw internalServerErrorException("Error comparing passwords");
  }
}
