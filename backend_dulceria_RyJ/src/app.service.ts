import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { existsSync, readFileSync } from 'fs';
import { join } from 'path';

@Injectable()
export class AppService implements OnApplicationBootstrap {
  private readonly logger = new Logger('DatosIniciales');

  constructor(private readonly dataSource: DataSource) {}

  getHello(): string {
    return 'Hello World!';
  }

  // Se ejecuta solo al levantar el backend (las tablas ya existen por synchronize).
  // Si la base está vacía (sin usuarios), carga los datos de database/datos.sql
  async onApplicationBootstrap() {
    const [{ total }] = await this.dataSource.query(
      'SELECT count(*)::int AS total FROM usuarios',
    );
    if (total > 0) return;

    const archivo = join(process.cwd(), 'database', 'datos.sql');
    if (!existsSync(archivo)) {
      this.logger.warn(`No se encontró ${archivo}`);
      return;
    }

    this.logger.log('Base de datos vacía: cargando datos iniciales...');
    await this.dataSource.query(readFileSync(archivo, 'utf8'));
    this.logger.log('Datos iniciales cargados (usuario: admin / clave: hola123)');
  }
}