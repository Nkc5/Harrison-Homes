
import {Request, Response, NextFunction} from 'express'
import { UnauthorizedError, ForbiddenError } from "../utils/customError.js";

interface AuthenticatedRequest extends Request{
    user?: {id: string, role : string}
}

async function authorize(requiredPermissions : string []){

    return (req : AuthenticatedRequest, res: Response, next : NextFunction) => {

        try {
            const user = req.user;

            if(!user){
                throw new UnauthorizedError("Unauthorized: No user found" );
            }

            const hasPermission = requiredPermissions.every((perm) => {
                user.role?.includes(perm)
            })

            if(!hasPermission){
                throw new ForbiddenError("Forbidden: Insufficient permissions")
            }

            next();
            
        } catch (error) {
            next(error);
        }

    }


}