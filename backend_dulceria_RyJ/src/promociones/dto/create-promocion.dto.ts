import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsDateString,
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreatePromocionDto {
  @ApiProperty({ example: 1 })
  @IsDefined({ message: 'El producto es obligatorio' })
  @IsInt({ message: 'El id del producto debe ser tipo numérico' })
  readonly idProducto: number;

  @ApiProperty({ example: 'Promo fin de mes' })
  @Transform(({ value }): string | undefined => (typeof value == 'string' ? value.trim() : value))
  @IsNotEmpty({ message: 'El nombre de la promoción es obligatorio' })
  @IsString({ message: 'El nombre debe ser un texto' })
  @MaxLength(60, { message: 'El nombre no puede tener más de 60 caracteres' })
  readonly nombre: string;

  @ApiProperty({ example: 10, description: 'Porcentaje de descuento (1 a 90)' })
  @IsDefined({ message: 'El porcentaje es obligatorio' })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El porcentaje debe ser un número' })
  @Min(1, { message: 'El porcentaje mínimo es 1%' })
  @Max(90, { message: 'El porcentaje máximo es 90%' })
  readonly porcentaje: number;

  @ApiProperty({ example: '2026-12-01' })
  @IsDefined({ message: 'La fecha de inicio es obligatoria' })
  @IsDateString({}, { message: 'La fecha de inicio debe tener el formato AAAA-MM-DD' })
  readonly fechaInicio: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsDefined({ message: 'La fecha de fin es obligatoria' })
  @IsDateString({}, { message: 'La fecha de fin debe tener el formato AAAA-MM-DD' })
  readonly fechaFin: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean({ message: 'El campo activa debe ser verdadero o falso' })
  readonly activa?: boolean;
}