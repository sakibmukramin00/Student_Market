export function notFound(req, res, next) {
  res.status(404);
  next(new Error(`Route not found: ${req.originalUrl}`));
}
export function errorHandler(err, req, res, next) {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  if (err.code === 11000) return res.status(409).json({ message: "Duplicate value", fields: err.keyValue });
  if (err.name === "ValidationError") return res.status(400).json({ message: err.message });
  if (err.name === "CastError") return res.status(400).json({ message: "Invalid resource id" });
  console.error(err);
  res.status(status).json({ message: err.message || "Server error" });
}
