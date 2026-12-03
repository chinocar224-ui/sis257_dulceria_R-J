import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsDefined,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { DetalleVentaDto } from './detalle-venta.dto';
import { PagoDto } from './pago.dto';

export class CreateVentaDto {
  @ApiProperty({ example: 1 })
  @IsDefined({ message: 'El cliente es obligatorio' })
  @IsInt({ message: 'El id del cliente debe ser tipo numérico' })
  readonly idCliente: number;

  @ApiProperty({ type: [DetalleVentaDto] })
  @IsArray({ message: 'Los detalles deben ser una lista' })
  @ArrayMinSize(1, { message: 'La venta debe tener al menos un producto' })
  @ValidateNested({ each: true })
  @Type(() => DetalleVentaDto)
  readonly detalles: DetalleVentaDto[];

  @ApiProperty({ type: [PagoDto] })
  @IsArray({ message: 'Los pagos deben ser una lista' })
  @ArrayMinSize(1, { message: 'La venta debe tener al menos un pago' })
  @ValidateNested({ each: true })
  @Type(() => PagoDto)
  readonly pagos: PagoDto[];

  @ApiPropertyOptional({ example: 0, description: 'Descuento manual en Bs. (solo ADMIN)' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'El descuento debe ser un número con máximo 2 decimales' })
  @Min(0, { message: 'El descuento no puede ser negativo' })
  @Max(1000, { message: 'El descuento no puede ser mayor a Bs. 1.000' })
  readonly descuento?: number;
}