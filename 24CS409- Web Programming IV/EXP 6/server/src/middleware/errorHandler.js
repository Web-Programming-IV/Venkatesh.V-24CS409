function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Request body must contain valid JSON' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'Request body is too large' });
  }
  if (error.status === 400) {
    return res.status(400).json({ message: error.message });
  }
  if (error.name === 'ValidationError') {
    return res.status(400).json({ message: 'Event or account data failed validation' });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'A supplied identifier or value is invalid' });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: 'An account with this email already exists' });
  }

  console.error('EventSpot EXP 6 API error:', error);
  return res.status(500).json({ message: 'An unexpected server error occurred' });
}

module.exports = { errorHandler };
