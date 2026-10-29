import { HttpError } from "../utils/http-error.js";
import { sendApiResponse } from "../utils/api-response.js";

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let status;
  let code;
  let message;
  let details = [];

  if (error.code === "ER_DUP_ENTRY") {
    status = 409;
    code = "DUPLICATE_ENTRY";
    message = "This value is already in use.";
    details = [];
  } else if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    status = 400;
    code = "INVALID_JSON";
    message = "The request body contains invalid JSON.";
  } else if (error instanceof HttpError) {
    ({ status, code, message, details } = error);
  } else {
    status = 500;
    code = "INTERNAL_SERVER_ERROR";
    message = "Something went wrong. Please try again later.";
    console.error(error);
  }

  return sendApiResponse(res, {
    status,
    data: null,
    meta: null,
    error: {
      code,
      message,
      details: Array.isArray(details) ? details : [],
    },
  });
}

export { errorHandler };
