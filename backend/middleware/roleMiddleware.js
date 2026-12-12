
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        try {
            if (!req.userId || !req.userRole) {
                return res.status(401).json({
                    success: false,
                    message: "Authentication required."
                });
            }

            if (!allowedRoles.includes(req.userRole)) {
                return res.status(403).json({
                    success: false,
                    message: "Access denied. You do not have permission."
                });
            }

            next();

        } catch (error) {
            return res.status(500).json({
                success: false,
                message: "Role authorization failed."
            });
        }
    };
};

module.exports = authorizeRoles;
