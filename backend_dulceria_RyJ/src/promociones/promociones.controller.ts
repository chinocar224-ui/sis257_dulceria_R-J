import {
  Body,
  Controller,
  Delete,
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
import { PromocionesService } from './promociones.service';
import { CreatePromocionDto } from './dto/create-promocion.dto';
import { UpdatePromocionDto } from './dto/update-promocion.dto';
import { Usuario } from '../usuarios/entities/usuario.entity';

// Crear, editar y eliminar promociones: solo ADMIN
function soloAdmin(usuario: Usuario) {
  if (usuario.rol?.nombre !== 'ADMIN') {
    throw new ForbiddenException('Solo un administrador puede gestionar promociones');
  }
}

@ApiTags('promociones')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('promociones')
export class PromocionesController {
  constructor(private readonly promocionesService: PromocionesService) {}

  @Post()
  create(@Body() createPromocionDto: CreatePromocionDto, @Req() req: { user: Usuario }) {
    soloAdmin(req.user);
    return this.promocionesService.create(createPromocionDto);
  }

  @Get()
  findAll() {
    return this.promocionesService.findAll();
  }

  // Debe ir ANTES de @Get(':id')
  @Get('vigentes')
  findVigentes() {
    return this.promocionesService.findVigentes();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.promocionesService.findOne(+id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePromocionDto: UpdatePromocionDto,
    @Req() req: { user: Usuario },
  ) {
    soloAdmin(req.user);
    return this.promocionesService.update(+id, updatePromocionDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: { user: Usuario }) {
    soloAdmin(req.user);
    return this.promocionesService.remove(+id);
  }
}