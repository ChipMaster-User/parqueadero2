import { IsString, IsNotEmpty, MinLength, Matches } from 'class-validator';

export class CambiarPasswordDto {
  @IsString()
  @IsNotEmpty()
  password_actual: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(6, { message: 'La nueva contraseña debe tener al menos 6 caracteres' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    { message: 'La contraseña debe contener al menos una mayúscula, una minúscula y un número' }
  )
  password_nuevo: string;
}