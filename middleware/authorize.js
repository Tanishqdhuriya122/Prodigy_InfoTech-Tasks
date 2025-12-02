// middleware/authorize.js
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    const role = req.userRole || (req.user && req.user.role);
    if (!role) return res.status(403).json({ error: "Forbidden: no role" });
    if (!allowedRoles.includes(role)) return res.status(403).json({ error: "Forbidden: insufficient rights" });
    next();
  };
};

module.exports = authorize;
