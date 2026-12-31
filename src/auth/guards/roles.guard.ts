import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { UserRole } from "../../users/user.schema.js";
import { ROLES_KEY } from "../decorators/roles.decorator.js";
import { Reflector } from "@nestjs/core";

@Injectable()

export class RolesGuard implements CanActivate {
    constructor(private reflector: Reflector){}

    canActivate(context: ExecutionContext): boolean {
        const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(
            ROLES_KEY,
            [
                context.getHandler(),
                context.getClass(),
            ],
        )

        if(!requiredRoles || requiredRoles.length === 0){
            return true
        }   

        const request = context.switchToHttp().getRequest();
        const user = request.user;

        return requiredRoles.includes(user.role)
    }

    
}