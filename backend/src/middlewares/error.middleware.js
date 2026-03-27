/**
 * Centralized error handling middleware.
 * Must be registered LAST in app.js using app.use(errorMiddleware).
 */
const errorMiddleware = (err, req, res, next) => {
    console.error("Error:", err.message || err);

    const statusCode = err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(statusCode).json({
        success: false,
        message,
    });
};

export default errorMiddleware;
