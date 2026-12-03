import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesModule } from './roles/roles.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { ClientesModule } from './clientes/clientes.module';
import { DireccionesModule } from './direcciones/direcciones.module';
import { CategoriasModule } from './categorias/categorias.module';
import { ProductosModule } from './productos/productos.module';
import { ProveedoresModule } from './proveedores/proveedores.module';
import { AuthModule } from './auth/auth.module';
import { MovimientosInventarioModule } from './movimientos-inventario/movimientos-inventario.module';
import { VentasModule } from './ventas/ventas.module';
import { PromocionesModule } from './promociones/promociones.module';

// En local (localhost) no se usa SSL; en la nube (Render) la conexión a la BD exige SSL
// En local (localhost) no se usa SSL; en la nube (Render) la conexión a la BD exige SSL.
// DB_SSL=false lo desactiva a mano (docker-compose: la BD es otro contenedor sin SSL).
const isLocal = process.env.DB_HOST === 'localhost' || process.env.DB_HOST === '127.0.0.1';
const usarSsl = process.env.DB_SSL ? process.env.DB_SSL === 'true' : !isLocal;

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number.parseInt(process.env.DB_PORT ?? ''),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [__dirname + '*/**/*.entity{.ts,.js}'],
      synchronize: true,
      autoLoadEntities: true,
      ssl: usarSsl ? { rejectUnauthorized: false } : false,    }),
    RolesModule,
    UsuariosModule,
    ClientesModule,
    DireccionesModule,
    CategoriasModule,
    ProductosModule,
    ProveedoresModule,
    AuthModule,
    MovimientosInventarioModule,
    VentasModule,
    PromocionesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}