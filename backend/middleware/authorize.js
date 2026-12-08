
const authorize = (...allowedRoles) => {
  return (req, res, next) => {

    // Check whether user is authenticated
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required"
      });
    }

    // Check user role
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden: insufficient permissions"
      });
    }

    next();
  };
};

module.exports = authorize;
