import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * Guard de Autenticación JWT
 * 
 * Protege rutas para que solo usuarios autenticados puedan acceder
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Llama a la validación JWT de Passport
    return super.canActivate(context);
  }
}