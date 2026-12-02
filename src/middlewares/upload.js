const multer = require('multer');
const ApiError = require('../utils/ApiError');

/**
 * Accepts one in-memory file in `field`, up to `maxSize` bytes, and maps
 * multer errors to ApiError (413 for size, 400 otherwise). The file is
 * required unless `options.optional` is set.
 *
 * @param {string} field - Multipart field name
 * @param {number} maxSize - Maximum size in bytes
 * @param {{ optional?: boolean }} [options]
 * @returns {import('express').RequestHandler}
 */
function singleFile(field, maxSize, { optional = false } = {}) {
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: maxSize, files: 1 } });
  return (req, res, next) => upload.single(field)(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === 'LIMIT_FILE_SIZE';
      return next(new ApiError(tooLarge ? 413 : 400, tooLarge ? 'Uploaded file is too large' : 'Invalid file upload'));
    }
    if (error) return next(error);
    if (!req.file && !optional) return next(new ApiError(400, `${field} is required`));
    return next();
  });
}

module.exports = { singleFile };
