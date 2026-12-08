export default function errorHandler(error, _req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({
      success: false, message: 'Validation failed.',
      errors: Object.values(error.errors).map(({ message }) => message),
    });
  }
  if (error.code === 11000) return res.status(409).json({ success: false, message: 'That value is already in use.' });
  if (error.name === 'CastError') return res.status(400).json({ success: false, message: 'Invalid ID or field value.' });
  if (error.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON body.' });
  if (error.status === 413) return res.status(413).json({ success: false, message: 'Request body is too large.' });
  console.error(error);
  res.status(500).json({ success: false, message: 'An unexpected server error occurred.' });
}
