import { UnauthorizedError, ForbiddenError } from "../utils/customError.js";
async function authorize(requiredPermissions) {
    return (req, res, next) => {
        try {
            const user = req.user;
            if (!user) {
                throw new UnauthorizedError("Unauthorized: No user found");
            }
            const hasPermission = requiredPermissions.every((perm) => {
                user.role?.includes(perm);
            });
            if (!hasPermission) {
                throw new ForbiddenError("Forbidden: Insufficient permissions");
            }
            next();
        }
        catch (error) {
            next(error);
        }
    };
}
