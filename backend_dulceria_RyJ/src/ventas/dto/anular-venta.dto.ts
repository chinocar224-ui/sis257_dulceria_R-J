import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class AnularVentaDto {
  @ApiProperty({ example: 'El cliente devolvió los productos' })
  @Transform(({ value }): string | undefined => (typeof value == 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'El motivo de la anulación es obligatorio' })
  @IsString({ message: 'El motivo debe ser un texto' })
  @MinLength(5, { message: 'El motivo debe tener al menos 5 caracteres' })
  @MaxLength(100, { message: 'El motivo no puede tener más de 100 caracteres' })
  readonly motivo: string;
}