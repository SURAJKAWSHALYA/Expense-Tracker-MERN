const errorHandler = (err, req, res, next) => {
  const isCorsError = typeof err?.message === 'string' && err.message.includes('not allowed by CORS');
  if (!isCorsError && process.env.NODE_ENV !== 'production') {
    console.error(err.stack);
  } else {
    console.error(err.message);
  }

  // Respect explicit status codes, map CORS rejections to 403, otherwise 500
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  if (isCorsError) {
    statusCode = 403;
  }

  res.status(statusCode).json({
    message: err.message,
    // Only show the detailed stack trace if we are NOT in production
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = errorHandler;
