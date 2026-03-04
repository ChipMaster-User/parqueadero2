import { IsString, IsNotEmpty, MinLength } from 'class-validator';

/**
 * DTO para Login
 * 
 * Define y valida los datos que se reciben en el login
 */
export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'El username es requerido' })
  username: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es requerida' })
  @MinLength(4, { message: 'La contraseña debe tener al menos 4 caracteres' })
  password: string;
}