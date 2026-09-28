const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        data: null,
        message: "Authentication required",
      });
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(
      token,
      process.env.JWT_ACCESS_SECRET
    );

    const user = await User.findById(decoded.id).select("active role");

    if (!user) {
      return res.status(401).json({
        success: false,
        data: null,
        message: "User account not found",
      });
    }

    if (!user.active) {
      return res.status(403).json({
        success: false,
        data: null,
        message: "Your account has been deactivated",
      });
    }

    console.log("AUTH USER:", {
  id: user._id.toString(),
  role: user.role,
});

    req.user = {
      id: decoded.id,
      role: user.role,
    };

    
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      data: null,
      message: "Invalid or expired token",
    });
  }
};

module.exports = protect;