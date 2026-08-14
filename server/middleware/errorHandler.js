function errorHandler(err, req, res, next) {
  console.error('❌ Server Error:', err.message);
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? 'An internal server error occurred.' : err.message
  });
}

module.exports = errorHandler;
