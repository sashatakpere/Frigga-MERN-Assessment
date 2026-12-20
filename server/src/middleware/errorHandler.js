function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      success: false,
      message: 'Request body contains invalid JSON.',
    });
  }

  console.error('Request failed:', error.message);
  return res.status(500).json({
    success: false,
    message: 'An unexpected server error occurred.',
  });
}

module.exports = errorHandler;
