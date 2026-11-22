export function checkRole(...allowedRoles) {

    return (req, res, next) => {

        const user =
            req.session?.superadmin ||
            req.session?.admin ||
            req.session?.student;

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Please login first"
            });
        }

        if (!allowedRoles.includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied"
            });
        }

        next();
    };
}