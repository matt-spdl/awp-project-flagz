/*
 * Example usage:
 *    throw new AppError(404, "USER_NOT_FOUND", "User not found.");
 */
export class AppError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}
