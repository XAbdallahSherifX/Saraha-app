export function fileFilter(validMimeType = []) {
  return function (req, file, cb) {
    if (!validMimeType.includes(file.mimetype)) {
      return cb(
        new Error("Invalid file format", { cause: { statusCode: 400 } }),
        false,
      );
    }
    return cb(null, true);
  };
}
