const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    console.log("RBAC CHECK:", {
      userRole: req.user?.role,
      allowedRoles,
    });

    if (!req.user) {
      return res.status(401).json({
        success: false,
        data: null,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      console.log("RBAC DENIED");

      return res.status(403).json({
        success: false,
        data: null,
        message: "You do not have permission to access this resource",
      });
    }

    console.log("RBAC PASSED");

    next();
  };
};

module.exports = authorize;