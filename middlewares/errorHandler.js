const errorHandler = (err, _req, res, _next) => {
  const status = err.statusCode || 500;
  if (status >= 500 && process.env.NODE_ENV !== "test") console.error(err);
  res
    .status(status)
    .json({ message: status >= 500 ? "INTERNAL_SERVER_ERROR" : err.message });
};

const notFound = (_req, res) => {
  res.status(404).json({ message: "NOT_FOUND" });
};

module.exports = { errorHandler, notFound };
