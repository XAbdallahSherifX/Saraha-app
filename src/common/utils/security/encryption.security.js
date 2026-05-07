import crypto from "crypto";
import { ENCRYPTION_SECRET_KEY } from "../../../../config/config.service.js";
export function generateEncryption(plainText) {
  // Generate a random initialization vector (IV)
  const IV = crypto.randomBytes(16);

  // Create a cipher machine using the AES-256-CBC algorithm, the secret key, and the IV
  const cipher = crypto.createCipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    IV,
  );

  // Encrypt the plain text (type of utf-8) and encode the result in hex
  let encrypted = cipher.update(plainText, "utf-8", "hex");

  // Finalize the encryption process and append any remaining encrypted data to the result
  encrypted += cipher.final("hex");

  return `${IV.toString("hex")}:${encrypted}`;
}
export function generateDecryption(encryptedText) {
  // Destructure the IV and the encrypted data from the input string
  const [IV, encrypted] = encryptedText.split(":");

  // Create a decipher machine using the AES-256-CBC algorithm, the secret key, and the IV
  const decipher = crypto.createDecipheriv(
    "aes-256-cbc",
    ENCRYPTION_SECRET_KEY,
    Buffer.from(IV, "hex"),
  );

  // Decrypt the encrypted data (type of hex) and encode the result in utf-8
  let decrypted = decipher.update(encrypted, "hex", "utf-8");

  // Finalize the decryption process and append any remaining decrypted data to the result
  decrypted += decipher.final("utf-8");

  return decrypted;
}
