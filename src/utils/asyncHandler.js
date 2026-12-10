const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
}

export default asyncHandler;

// export default asyncHandler;


// const asyncHandler = (fn) => async (req, res, next) => {
//     try {
//         await fn(req, res, next);
//     }
//     catch (err) {
//         res.status(500).json({
//             success: false,
//             message: err.message || "Internal Server Error"
//         });
//     }
// }

// export default asyncHandler;