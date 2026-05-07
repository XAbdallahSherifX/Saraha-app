import multer from "multer";
import { resolve, extname } from "node:path";
import { existsSync, mkdirSync } from "node:fs";
import { fileFilter } from "./multer.validation.js";
import crypto from "crypto";

export function localFileUpload({ filePath, validation, maxSize = 10 }) {
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      try {
        const fullPath = resolve(`./uploads/${filePath}`);
        if (!existsSync(fullPath)) {
          mkdirSync(fullPath, { recursive: true });
        }
        cb(null, fullPath);
      } catch (error) {
        cb(error);
      }
    },
    filename: function (req, file, cb) {
      try {

        const extension = extname(file.originalname);

        const uniqueFileName = crypto.randomUUID() + extension;

        file.fullFilePath = `uploads/${filePath}/${uniqueFileName}`;

        cb(null, uniqueFileName);
      } catch (error) {
        cb(error);
      }
    },
  });

  return multer({
    fileFilter: fileFilter(validation),
    storage,
    limits: { fileSize: maxSize * 1024 * 1024 },
  });
}
