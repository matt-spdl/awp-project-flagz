/*
 * Example usage:
 *     sendSuccess(res, 200, { message: "User created successfully" });
 */
export function sendSuccess(res, status, data, meta = null) {
  return res.status(status).json({
    success: true,
    data,
    meta,
  });
}
