export function notFoundHandler(req, res, next) {
  const err = new Error(`Route not found: ${req.originalUrl}`);
  err.statusCode = 404;
  next(err);
}

export function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;
  const isProd = process.env.NODE_ENV === 'production';

  // Never leak stack traces or internal/provider 5xx details to clients in production
  const message =
    isProd && statusCode >= 500
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (!isProd) {
    console.error(`[Error ${statusCode}]`, err.stack || message);
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    message,
  });
}
