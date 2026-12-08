export default function requestLogger(req, res, next) {
  const start = performance.now();
  const path = req.path;
  res.on('finish', () => {
    console.log(`[${req.method}] [${path}] [${res.statusCode}] [${(performance.now() - start).toFixed(2)} ms]`);
  });
  next();
}
