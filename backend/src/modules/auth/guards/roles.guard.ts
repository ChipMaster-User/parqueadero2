import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

/**
 * Guard de Roles
 * 
 * Verifica que el usuario tenga el rol requerido
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Obtener roles requeridos del decorador @Roles()
    const rolesRequeridos = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Si no hay roles definidos, permitir acceso
    if (!rolesRequeridos) {
      return true;
    }

    // 2. Obtener usuario del request
    const { user } = context.switchToHttp().getRequest();

    // 3. Verificar si el usuario tiene alguno de los roles requeridos
    return rolesRequeridos.some((rol) => user.rol === rol);
  }
}