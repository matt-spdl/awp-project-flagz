export function sendApiResponse(res, { status = 200, data = null, error = null, meta = null }) {
  return res.status(status).json({
    success: error === null,
    data,
    meta,
    error,
  });
}
