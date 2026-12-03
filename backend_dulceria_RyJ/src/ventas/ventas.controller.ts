import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { VentasService } from './ventas.service';
import { CreateVentaDto } from './dto/create-venta.dto';
import { AnularVentaDto } from './dto/anular-venta.dto';
import { Usuario } from '../usuarios/entities/usuario.entity';

@ApiTags('ventas')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('ventas')
export class VentasController {
  constructor(private readonly ventasService: VentasService) {}

  @Post()
  create(@Body() createVentaDto: CreateVentaDto, @Req() req: { user: Usuario }) {
    return this.ventasService.create(createVentaDto, req.user.id, req.user.rol?.nombre);
  }

  @Get()
  findAll() {
    return this.ventasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ventasService.findOne(+id);
  }

  @Patch(':id/anular')
  anular(
    @Param('id') id: string,
    @Body() anularVentaDto: AnularVentaDto,
    @Req() req: { user: Usuario },
  ) {
    // Solo un administrador puede anular ventas (el cajero no)
    if (req.user.rol?.nombre !== 'ADMIN') {
      throw new ForbiddenException('Solo un administrador puede anular ventas');
    }
    return this.ventasService.anular(+id, req.user.id, anularVentaDto.motivo);
  }
}