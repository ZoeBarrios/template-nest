import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : (value as unknown),
  )
  @IsEmail({}, { message: 'Ingresá un email válido.' })
  @MaxLength(255)
  email: string;

  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : (value as unknown),
  )
  @IsString()
  @MinLength(2, { message: 'El nombre tiene que tener al menos 2 caracteres.' })
  @MaxLength(50, { message: 'El nombre puede tener hasta 50 caracteres.' })
  username: string;

  @IsString()
  @MinLength(8, {
    message: 'La contraseña tiene que tener al menos 8 caracteres.',
  })
  @MaxLength(72, { message: 'La contraseña puede tener hasta 72 caracteres.' })
  password: string;
}
