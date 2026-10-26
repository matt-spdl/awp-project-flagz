import { HttpError } from "../utils/http-error.js";

function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse({
      params: req.params,
      body: req.body,
      query: req.query,
    });

    if (!result.success) {
      return next(
        new HttpError(
          400,
          "VALIDATION_ERROR",
          "Request validation failed.",
          result.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        ),
      );
    }

    req.validated = result.data;
    return next();
  };
}

export { validate };
