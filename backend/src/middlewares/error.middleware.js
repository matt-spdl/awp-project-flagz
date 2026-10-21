import { AppError } from "../utils/app-error.js";

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status = error.status || 500;
  let code = error.code || "INTERNAL_SERVER_ERROR";
  let message = error.message || "An unexpected error occurred.";
  let details = error.details || [];

  if (error.code === "ER_DUP_ENTRY") {
    status = 409;
    code = "DUPLICATE_ENTRY";
    message = "A record with this value already exists.";
    details = [];
  }

  if (status >= 500) {
    console.error(error);
    code = "INTERNAL_SERVER_ERROR";
    message = "An unexpected error occurred.";
    details = [];
  }

  return res.status(status).json({
    success: false,
    error: { code, message, details },
  });
}

export { errorHandler };
