-- =====================================================================
--  DATOS DE PRUEBA - DULCERÍA R&J  (base de datos: sis257_dulceria_rj)
--  Ejecutar en DBeaver conectado a la base sis257_dulceria_rj
--  con "Ejecutar script" (Alt + X).
--
--  * No duplica: si un registro ya existe (mismo nombre, NIT, CI o
--    código), no lo vuelve a insertar.
--  * Las ventas se generan con su detalle, pago, salida de inventario
--    y descuento de stock, igual que lo hace el backend.
--  * Usuarios: admin, cajero1, cajero2, vendedor1, almacen1 (clave: hola123)
--    Si el usuario ya existe, NO se cambia su contraseña.
-- =====================================================================

BEGIN;

-- ---------------------------------------------------------------------
-- 1. ROLES
-- ---------------------------------------------------------------------
INSERT INTO roles (nombre, descripcion)
SELECT v.nombre, v.descripcion
FROM (VALUES
  ('ADMIN',      'Administrador del sistema'),
  ('CAJERO',     'Encargado de registrar ventas'),
  ('VENDEDOR',   'Atiende a los clientes en mostrador'),
  ('ALMACENERO', 'Encargado de recibir mercadería y controlar el stock')
) AS v(nombre, descripcion)
WHERE NOT EXISTS (SELECT 1 FROM roles r WHERE r.nombre = v.nombre);

-- ---------------------------------------------------------------------
-- 2. USUARIOS  (clave: hola123)
-- ---------------------------------------------------------------------
INSERT INTO usuarios (id_rol, nombres, usuario, clave, email)
SELECT (SELECT id FROM roles WHERE nombre = v.rol LIMIT 1), v.nombres, v.usuario,
       '$2b$10$OiuI2Qr9PfrmG7yFNV5pzuRVV3Q0ktVU72CGC7doW7jwTUyI3uThq', v.email
FROM (VALUES
  ('ADMIN',      'Brayan Cárdenas Zárate', 'admin',    'admin@dulceriarj.com'),
  ('CAJERO',     'Juan Pérez Mamani',      'cajero1',  'cajero1@dulceriarj.com'),
  ('CAJERO',     'Rosa Quispe Flores',     'cajero2',  'cajero2@dulceriarj.com'),
  ('VENDEDOR',   'Luis Vargas Choque',     'vendedor1','vendedor1@dulceriarj.com'),
  ('ALMACENERO', 'Carla Gutiérrez Rojas',  'almacen1', 'almacen1@dulceriarj.com')
) AS v(rol, nombres, usuario, email)
WHERE NOT EXISTS (SELECT 1 FROM usuarios u WHERE u.usuario = v.usuario);

-- ---------------------------------------------------------------------
-- 3. CATEGORÍAS (20)
-- ---------------------------------------------------------------------
INSERT INTO categorias (nombre, descripcion)
SELECT v.nombre, v.descripcion
FROM (VALUES
  ('Chocolates',          'Barras, bombones y trufas de chocolate'),
  ('Gomitas',             'Gomitas y caramelos masticables'),
  ('Caramelos',           'Caramelos duros y masticables'),
  ('Galletas',            'Galletas dulces y rellenas'),
  ('Chupetes',            'Chupetes de frutas y paletas'),
  ('Chicles',             'Gomas de mascar de diferentes sabores'),
  ('Malvaviscos',         'Malvaviscos y masmelos'),
  ('Bombones',            'Bombones rellenos y cajas de regalo'),
  ('Turrones',            'Turrones de maní, almendra y miel'),
  ('Alfajores',           'Alfajores rellenos de dulce de leche'),
  ('Mentas',              'Pastillas y caramelos de menta'),
  ('Dulces tradicionales','Dulces bolivianos y de elaboración artesanal'),
  ('Confites',            'Confites y grageas de colores'),
  ('Barras de cereal',    'Barras de cereal y granola'),
  ('Wafers',              'Obleas y barquillos rellenos'),
  ('Gelatinas',           'Gelatinas listas y en polvo'),
  ('Pastillas ácidas',    'Caramelos y polvos ácidos'),
  ('Dulce de leche',      'Dulce de leche y manjar'),
  ('Cajas de regalo',     'Surtidos de dulces para obsequiar'),
  ('Snacks dulces',       'Maní confitado, pipocas dulces y otros')
) AS v(nombre, descripcion)
WHERE NOT EXISTS (SELECT 1 FROM categorias c WHERE c.nombre = v.nombre);

-- ---------------------------------------------------------------------
-- 4. PROVEEDORES (20)
-- ---------------------------------------------------------------------
INSERT INTO proveedores (razon_social, nit, telefono, direccion, email)
SELECT v.razon_social, v.nit, v.telefono, v.direccion, v.email
FROM (VALUES
  ('Distribuidora Dulce Sur S.R.L.',        '1020304050', '4651234',  'Av. Las Américas #456, Tarija',      'ventas@dulcesur.bo'),
  ('Importadora Golosinas del Valle',       '2030405060', '4642211',  'Calle Sucre #120, Tarija',           'pedidos@golosinasvalle.bo'),
  ('Chocolates Andinos S.A.',               '3040506070', '4613344',  'Av. Jaime Mendoza #890, Sucre',      'contacto@chocoandinos.bo'),
  ('Comercial Caramelo Feliz',              '4050607080', '72345678', 'Mercado Central, puesto 15',         NULL),
  ('Distribuidora El Trébol',               '5060708090', '4655566',  'Av. Potosí #230, Tarija',            'eltrebol@gmail.com'),
  ('Golosinas Bolivia Ltda.',               '6070809010', '2245566',  'Av. 6 de Agosto #1450, La Paz',      'info@golosinasbolivia.bo'),
  ('Importaciones Sweet House',             '7080901020', '3345678',  'Calle Libertad #77, Santa Cruz',     'compras@sweethouse.bo'),
  ('Dulces Artesanales Doña Rosa',          '8090102030', '71122334', 'Barrio San Roque, Tarija',           NULL),
  ('Distribuidora Mayorista Los Andes',     '9010203040', '4441122',  'Av. Blanco Galindo km 3, Cochabamba','ventas@losandes.bo'),
  ('Galletas y Más S.R.L.',                 '1122334455', '4667788',  'Zona El Molino, Tarija',             'pedidos@galletasymas.bo'),
  ('Comercial Mundo Dulce',                 '2233445566', '4659900',  'Calle Ingavi #345, Tarija',          'mundodulce@gmail.com'),
  ('Importadora Candy Import',              '3344556677', '3367788',  'Av. Cristo Redentor #900, Santa Cruz','import@candyimport.bo'),
  ('Distribuidora San Martín',              '4455667788', '4643344',  'Av. Domingo Paz #55, Tarija',        NULL),
  ('Alfajores Chapacos',                    '5566778899', '73344556', 'Barrio Las Panosas, Tarija',         'alfajoreschapacos@gmail.com'),
  ('Turrones del Sur',                      '6677889900', '4612233',  'Calle Junín #800, Sucre',            'turronesdelsur@gmail.com'),
  ('Distribuidora Arco Iris',               '7788990011', '4656677',  'Av. Circunvalación #1200, Tarija',   'arcoiris@distribuidora.bo'),
  ('Comercial La Abejita',                  '8899001122', '74455667', 'Mercado Campesino, puesto 40',       NULL),
  ('Importadora Dulcemanía',                '9900112233', '2287766',  'Av. Buenos Aires #500, La Paz',      'ventas@dulcemania.bo'),
  ('Productos Lácteos El Manjar',           '1357924680', '4648899',  'Zona San Luis, Tarija',              'elmanjar@gmail.com'),
  ('Distribuidora Golosinas Express',       '2468013579', '4661122',  'Av. La Paz #210, Tarija',            'express@golosinas.bo')
) AS v(razon_social, nit, telefono, direccion, email)
WHERE NOT EXISTS (SELECT 1 FROM proveedores p WHERE p.nit = v.nit);

-- ---------------------------------------------------------------------
-- 5. CLIENTES (20 + el cliente genérico "Sin Nombre")
-- ---------------------------------------------------------------------
INSERT INTO clientes (ci_nit, nombres, apellidos, telefono, email)
SELECT v.ci_nit, v.nombres, v.apellidos, v.telefono, v.email
FROM (VALUES
  ('0',        'Sin',       'Nombre',            NULL,       NULL),
  ('7894561',  'María',     'Gutiérrez Flores',  '71234567', 'maria.gutierrez@gmail.com'),
  ('5123478',  'Carlos',    'Mendoza Arce',      '72345671', 'carlos.mendoza@gmail.com'),
  ('6234589',  'Ana',       'Vargas Pérez',      '73456712', NULL),
  ('4345690',  'Jorge',     'Rojas Cruz',        '74567123', 'jorge.rojas@hotmail.com'),
  ('8456701',  'Lucía',     'Fernández Soto',    '75671234', 'lucia.fernandez@gmail.com'),
  ('3567812',  'Pedro',     'Choque Mamani',     '76712345', NULL),
  ('9678923',  'Sofía',     'Ramírez Tapia',     '77123456', 'sofia.ramirez@gmail.com'),
  ('2789034',  'Diego',     'Castro Villca',     '78234567', NULL),
  ('1890145',  'Valeria',   'Morales Ortiz',     '79345678', 'valeria.morales@yahoo.com'),
  ('6901256',  'Andrés',    'López Guzmán',      '60456789', 'andres.lopez@gmail.com'),
  ('5012367',  'Camila',    'Torrez Aguilar',    '61567890', NULL),
  ('4123478',  'Miguel',    'Herrera Copa',      '62678901', 'miguel.herrera@gmail.com'),
  ('7234589',  'Daniela',   'Suárez Medina',     '63789012', 'daniela.suarez@gmail.com'),
  ('8345690',  'Fernando',  'Paredes Limachi',   '64890123', NULL),
  ('9456701',  'Gabriela',  'Salazar Rivera',    '65901234', 'gabriela.salazar@gmail.com'),
  ('3567823',  'Ricardo',   'Navarro Condori',   '66012345', NULL),
  ('2678934',  'Paola',     'Romero Ticona',     '67123456', 'paola.romero@gmail.com'),
  ('1789045',  'Mateo',     'Cardozo Ibáñez',    '68234567', NULL),
  ('1023456019','Supermercado', 'El Ahorro S.R.L.','4645566', 'compras@elahorro.bo'),
  ('1029384012','Colegio',  'San Bernardo',      '4663344',  'administracion@sanbernardo.edu.bo')
) AS v(ci_nit, nombres, apellidos, telefono, email)
WHERE NOT EXISTS (SELECT 1 FROM clientes c WHERE c.ci_nit = v.ci_nit);

-- ---------------------------------------------------------------------
-- 6. DIRECCIONES (20)
-- ---------------------------------------------------------------------
INSERT INTO direcciones (id_cliente, direccion, zona, referencia, principal)
SELECT c.id, v.direccion, v.zona, v.referencia, v.principal
FROM (VALUES
  ('7894561',   'Calle Junín #123',              'Central',        'Frente a la plaza',            true),
  ('7894561',   'Av. Las Américas #890',         'Las Panosas',    'Oficina, 2do piso',            false),
  ('5123478',   'Calle Bolívar #456',            'Central',        NULL,                           true),
  ('6234589',   'Av. Víctor Paz #1020',          'San Jorge',      'Casa de rejas verdes',         true),
  ('4345690',   'Calle Campero #78',             'El Molino',      NULL,                           true),
  ('8456701',   'Barrio Simón Bolívar, C. 5 #33','Ckala Purcu',    'Cerca al mercado',             true),
  ('3567812',   'Av. Circunvalación #450',       'Aranjuez',       NULL,                           true),
  ('9678923',   'Calle Colón #210',              'Central',        'Edificio Torres, dpto 3B',     true),
  ('2789034',   'Barrio Lourdes, C. 2 #15',      'Lourdes',        NULL,                           true),
  ('1890145',   'Av. Domingo Paz #600',          'San Roque',      'Frente al colegio',            true),
  ('6901256',   'Calle Sucre #340',              'Central',        NULL,                           true),
  ('5012367',   'Barrio Moto Méndez #88',        'Moto Méndez',    'Casa esquina',                 true),
  ('4123478',   'Av. La Paz #1500',              'Senac',          NULL,                           true),
  ('7234589',   'Calle Ingavi #95',              'Central',        'Al lado de la farmacia',       true),
  ('8345690',   'Barrio Juan XXIII #210',        'Juan XXIII',     NULL,                           true),
  ('9456701',   'Av. Potosí #777',               'Villa Fátima',   'Portón café',                  true),
  ('3567823',   'Calle Avaroa #61',              'El Tejar',       NULL,                           true),
  ('2678934',   'Barrio San Luis, C. 8 #12',     'San Luis',       'Cerca de la cancha',           true),
  ('1023456019','Av. Integración #2000',         'Tabladita',      'Supermercado, ingreso de carga',true),
  ('1029384012','Calle Méndez #500',             'Central',        'Portería del colegio',         true)
) AS v(ci_nit, direccion, zona, referencia, principal)
JOIN clientes c ON c.ci_nit = v.ci_nit AND c.fecha_eliminacion IS NULL
WHERE NOT EXISTS (
  SELECT 1 FROM direcciones d WHERE d.id_cliente = c.id AND d.direccion = v.direccion
);

-- ---------------------------------------------------------------------
-- 7. PRODUCTOS (25)
--    Incluye 1 producto vencido y 3 con stock bajo para mostrar las alertas
-- ---------------------------------------------------------------------
INSERT INTO productos (id_categoria, id_proveedor, codigo, nombre, descripcion, precio, stock, fecha_vencimiento)
SELECT
  (SELECT id FROM categorias  WHERE nombre = v.categoria AND fecha_eliminacion IS NULL LIMIT 1),
  (SELECT id FROM proveedores WHERE nit    = v.nit_proveedor AND fecha_eliminacion IS NULL LIMIT 1),
  v.codigo, v.nombre, v.descripcion, v.precio, v.stock, v.vence::date
FROM (VALUES
  ('Chocolates',           '3040506070', 'CHOC-001', 'Chocolate Para Ti 30g',          'Barra de chocolate con leche',          3.50,  100, '2027-06-30'),
  ('Chocolates',           '3040506070', 'CHOC-002', 'Bombones surtidos 200g',         'Caja de bombones rellenos',             25.00,  30, '2027-03-15'),
  ('Chocolates',           '6070809010', 'CHOC-003', 'Chocolate amargo 70% 100g',      'Chocolate oscuro de cacao boliviano',   18.00,  40, '2027-08-20'),
  ('Chocolates',           '6070809010', 'CHOC-004', 'Chocolate con almendras 50g',    'Barra con almendras tostadas',           8.50,  60, '2027-05-10'),
  ('Gomitas',              '2030405060', 'GOM-001',  'Gomitas Mogul 80g',              'Gomitas de frutas surtidas',             6.00,  80, '2027-03-15'),
  ('Gomitas',              '2030405060', 'GOM-002',  'Ositos de goma 100g',            'Ositos de goma de colores',              7.00,  70, '2027-04-01'),
  ('Gomitas',              '7080901020', 'GOM-003',  'Gusanitos ácidos 90g',           'Gomitas ácidas con azúcar',              6.50,   8, '2027-02-28'),
  ('Caramelos',            '4050607080', 'CAR-001',  'Caramelos de leche x 50u',       'Bolsa de caramelos masticables',        10.00,  50, '2027-07-01'),
  ('Caramelos',            '4050607080', 'CAR-002',  'Caramelos de fruta x 100u',      'Caramelos duros surtidos',              12.00,  45, '2027-09-15'),
  ('Galletas',             '1122334455', 'GAL-001',  'Galletas rellenas de chocolate', 'Paquete de 6 galletas',                  4.50,  90, '2027-01-30'),
  ('Galletas',             '1122334455', 'GAL-002',  'Galletas de vainilla 200g',      'Galletas dulces de vainilla',            5.00,  75, '2027-02-15'),
  ('Chupetes',             '5060708090', 'CHU-001',  'Chupete de fresa',               'Chupete con relleno de chicle',          1.00, 200, '2027-10-30'),
  ('Chupetes',             '5060708090', 'CHU-002',  'Paleta de caramelo gigante',     'Paleta espiral de colores',              5.00,   5, '2027-06-01'),
  ('Chicles',              '9010203040', 'CHI-001',  'Chicle de menta x 10u',          'Goma de mascar sabor menta',             3.00, 120, '2027-11-30'),
  ('Malvaviscos',          '7080901020', 'MAL-001',  'Malvaviscos de colores 150g',    'Masmelos esponjosos',                    8.00,  35, '2027-04-20'),
  ('Bombones',             '3040506070', 'BOM-001',  'Caja de bombones corazón',       'Caja de regalo con 12 bombones',        45.00,  15, '2027-02-14'),
  ('Turrones',             '6677889900', 'TUR-001',  'Turrón de maní 100g',            'Turrón artesanal de maní y miel',        6.00,  40, '2027-03-30'),
  ('Alfajores',            '5566778899', 'ALF-001',  'Alfajor chapaco de maicena',     'Relleno de dulce de leche',              3.50,  60, '2026-12-20'),
  ('Mentas',               '9010203040', 'MEN-001',  'Pastillas de menta 30g',         'Pastillas refrescantes',                 4.00,  85, '2028-01-15'),
  ('Dulces tradicionales', '8090102030', 'TRA-001',  'Cocadas x 6u',                   'Cocadas artesanales de coco',            9.00,  25, '2026-12-31'),
  ('Dulces tradicionales', '8090102030', 'TRA-002',  'Tableta de leche',               'Dulce tradicional de leche y azúcar',    2.50,   4, '2026-11-10'),
  ('Wafers',               '1122334455', 'WAF-001',  'Wafer de chocolate 100g',        'Obleas rellenas de crema de chocolate',  5.50,  55, '2027-05-30'),
  ('Dulce de leche',       '1357924680', 'DUL-001',  'Dulce de leche 500g',            'Manjar en pote',                        16.00,  20, '2027-01-15'),
  ('Cajas de regalo',      '7788990011', 'REG-001',  'Caja sorpresa infantil',         'Surtido de dulces para cumpleaños',     30.00,  12, '2027-03-01'),
  ('Snacks dulces',        '2468013579', 'SNA-001',  'Maní confitado 150g',            'Maní cubierto de caramelo',              7.50,  45, '2027-06-15')
) AS v(categoria, nit_proveedor, codigo, nombre, descripcion, precio, stock, vence)
WHERE NOT EXISTS (SELECT 1 FROM productos p WHERE p.codigo = v.codigo);

-- ---------------------------------------------------------------------
-- 8. MOVIMIENTOS: INVENTARIO INICIAL (una ENTRADA por cada producto
--    que todavía no tiene movimientos)
-- ---------------------------------------------------------------------
INSERT INTO movimientos_inventario (id_producto, id_usuario, id_venta, tipo, cantidad, motivo, fecha_creacion, fecha_modificacion)
SELECT p.id,
       (SELECT id FROM usuarios WHERE usuario = 'admin' LIMIT 1),
       NULL, 'ENTRADA', p.stock,
       'Inventario inicial - ' || COALESCE(pr.razon_social, 'Sin proveedor'),
       now() - interval '30 days', now() - interval '30 days'
FROM productos p
LEFT JOIN proveedores pr ON pr.id = p.id_proveedor
WHERE p.fecha_eliminacion IS NULL
  AND p.stock > 0
  AND NOT EXISTS (SELECT 1 FROM movimientos_inventario m WHERE m.id_producto = p.id);

-- ---------------------------------------------------------------------
-- 9. VENTAS (20) con detalle, pago, salida de inventario y descuento de stock
--    Se distribuyen en los últimos 15 días; 3 de ellas son de HOY.
--    Si ya hay 20 ventas o más, este bloque no hace nada.
-- ---------------------------------------------------------------------
DO $$
DECLARE
  v_venta_id   int;
  v_cliente    int;
  v_cajero     int;
  v_fecha      timestamp;
  v_total      numeric(10,2);
  v_metodo     text;
  v_items      int;
  v_prod       record;
  v_cant       int;
  v_subtotal   numeric(10,2);
  v_metodos    text[] := ARRAY['EFECTIVO', 'EFECTIVO', 'EFECTIVO', 'QR', 'QR', 'TARJETA'];
  i            int;
  j            int;
BEGIN
  IF (SELECT count(*) FROM ventas) >= 20 THEN
    RAISE NOTICE 'Ya existen 20 o más ventas: no se generan ventas nuevas.';
    RETURN;
  END IF;

  PERFORM setseed(0.42);

  FOR i IN 1..20 LOOP
    -- Cliente al azar (incluye "Sin Nombre") y cajero al azar
    SELECT id INTO v_cliente FROM clientes WHERE fecha_eliminacion IS NULL ORDER BY random() LIMIT 1;
    SELECT u.id INTO v_cajero
      FROM usuarios u JOIN roles r ON r.id = u.id_rol
     WHERE u.fecha_eliminacion IS NULL AND r.nombre IN ('ADMIN', 'CAJERO')
     ORDER BY random() LIMIT 1;

    -- Fecha: las 3 últimas ventas son de hoy, las demás de los últimos 15 días
    IF i > 17 THEN
      v_fecha := date_trunc('day', now()) + interval '9 hours' + (i - 17) * interval '2 hours';
    ELSE
      v_fecha := date_trunc('day', now()) - ((18 - i) * interval '20 hours')
                 + interval '10 hours' + (random() * interval '8 hours');
    END IF;
    IF v_fecha > now() THEN v_fecha := now() - interval '5 minutes'; END IF;

    v_metodo := v_metodos[1 + floor(random() * array_length(v_metodos, 1))::int];

    INSERT INTO ventas (id_cliente, id_usuario, fecha, total, estado, fecha_creacion, fecha_modificacion)
    VALUES (v_cliente, v_cajero, v_fecha, 0, 'PAGADA', v_fecha, v_fecha)
    RETURNING id INTO v_venta_id;

    v_total := 0;
    v_items := 1 + floor(random() * 4)::int;   -- de 1 a 4 productos distintos

    FOR v_prod IN
      SELECT id, precio, stock
        FROM productos
       WHERE fecha_eliminacion IS NULL AND stock >= 6
       ORDER BY random()
       LIMIT v_items
    LOOP
      v_cant     := 1 + floor(random() * 4)::int;   -- de 1 a 4 unidades
      v_subtotal := round(v_prod.precio * v_cant, 2);
      v_total    := v_total + v_subtotal;

      INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal, fecha_creacion, fecha_modificacion)
      VALUES (v_venta_id, v_prod.id, v_cant, v_prod.precio, v_subtotal, v_fecha, v_fecha);

      UPDATE productos SET stock = stock - v_cant WHERE id = v_prod.id;

      INSERT INTO movimientos_inventario (id_producto, id_usuario, id_venta, tipo, cantidad, motivo, fecha_creacion, fecha_modificacion)
      VALUES (v_prod.id, v_cajero, v_venta_id, 'SALIDA', v_cant, 'Venta #' || v_venta_id, v_fecha, v_fecha);
    END LOOP;

    UPDATE ventas SET total = v_total WHERE id = v_venta_id;

    INSERT INTO pagos (id_venta, metodo, monto, referencia, fecha_creacion, fecha_modificacion)
    VALUES (v_venta_id, v_metodo, v_total,
            CASE WHEN v_metodo = 'EFECTIVO' THEN NULL
                 ELSE v_metodo || '-' || lpad((100000 + floor(random() * 899999))::text, 6, '0') END,
            v_fecha, v_fecha);
  END LOOP;

  RAISE NOTICE 'Se generaron 20 ventas de prueba.';
END $$;

-- ---------------------------------------------------------------------
-- PROMOCIONES (fechas relativas a hoy: siempre hay promociones vigentes)
-- ---------------------------------------------------------------------
INSERT INTO promociones (id_producto, nombre, porcentaje, fecha_inicio, fecha_fin, activa)
SELECT (SELECT id FROM productos WHERE codigo = v.codigo LIMIT 1), v.nombre, v.porcentaje,
       CURRENT_DATE + v.desde, CURRENT_DATE + v.hasta, v.activa
FROM (VALUES
  ('CHOC-002', 'Bombones del mes',          15.00,  -5, 25, true),
  ('GOM-001',  'Semana de gomitas',         10.00,  -2,  5, true),
  ('GAL-001',  'Galletas 2x menos',         20.00,   0, 30, true),
  ('REG-001',  'Navidad: caja sorpresa',    25.00,  -1, 40, true),
  ('ALF-001',  'Alfajores de temporada',     5.00,  -3, 60, true),
  ('CAR-001',  'Liquidación caramelos',     30.00, -40, -10, true),
  ('CHU-001',  'Día del niño (próximamente)', 12.00, 10, 20, true),
  ('TUR-001',  'Promo pausada',             10.00,  -5, 20, false)
) AS v(codigo, nombre, porcentaje, desde, hasta, activa)
WHERE NOT EXISTS (
  SELECT 1 FROM promociones p
   WHERE p.nombre = v.nombre
     AND p.id_producto = (SELECT id FROM productos WHERE codigo = v.codigo LIMIT 1)
);

-- ---------------------------------------------------------------------
-- IMÁGENES DE LOS PRODUCTOS (links de internet)
-- ---------------------------------------------------------------------
UPDATE productos SET imagen = 'https://tse4.mm.bing.net/th/id/OIF.CoAdeffHRzIGYrkmnpvdiQ?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'ALF-001';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.HZ5Ale8-KC9UAvj9YrOxYgHaHa?r=0&w=736&h=736&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'BOM-001';
UPDATE productos SET imagen = 'https://gruporamos.vtexassets.com/arquivos/ids/162602/1-und-7702993027745.jpg?v=639096342350400000' WHERE codigo = 'CAR-001';
UPDATE productos SET imagen = 'https://tse1.mm.bing.net/th/id/OIP.dnCRlzpayS0yTzHLwc58KAHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'CAR-002';
UPDATE productos SET imagen = 'https://dccompanysa.com/wp-content/uploads/2021/10/Chicle-Menta.png' WHERE codigo = 'CHI-001';
UPDATE productos SET imagen = 'https://fsa.bo/productos/26860-01.jpg' WHERE codigo = 'CHOC-001';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.TFdFNe6lsW6zNAQNsDEpagHaGU?r=0&w=500&h=427&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'CHOC-002';
UPDATE productos SET imagen = 'https://www.supermercadonacional.com.br/upload/service/5127521_1.jpg' WHERE codigo = 'CHOC-003';
UPDATE productos SET imagen = 'https://tse4.mm.bing.net/th/id/OIP.6rJjoShKMtisLkJE2cr21wHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'CHOC-004';
UPDATE productos SET imagen = 'https://coopidrogas.vtexassets.com/arquivos/ids/36771827/bon-bon-bum-fresa-24-und.jpg?v=638412843310200000' WHERE codigo = 'CHU-001';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.qD_RKg7lvVTIBYZ5klPLuwHaFR?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'CHU-002';
UPDATE productos SET imagen = 'https://tse4.mm.bing.net/th/id/OIP.2QEytLFuTKh_DHQTYeR4OQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'DUL-001';
UPDATE productos SET imagen = 'https://i1.wp.com/decoraciondetortasweb.com/wp-content/uploads/2021/07/galletas-rellenas-de-chocolate.jpg?w=599&ssl=1' WHERE codigo = 'GAL-001';
UPDATE productos SET imagen = 'https://i5.walmartimages.com.mx/mg/gm/3pp/asr/ec7b5750-3481-42d8-855e-b26bcb091b0f.f97ce1ce97fa6fa5e37d8b24ca54f255.jpeg?odnHeight=2000&odnWidth=2000&odnBg=ffffff' WHERE codigo = 'GAL-002';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.WpUQaXVj1Hf0rowNWleHLgHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'GOM-001';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.BdIP6mSCJhWTbs5OydsrYgHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'GOM-002';
UPDATE productos SET imagen = 'https://tse2.mm.bing.net/th/id/OIP.Fmg0a1WEEK50U4wROgy28QHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'GOM-003';
UPDATE productos SET imagen = 'https://walmartcr.vtexassets.com/arquivos/ids/469743/Marshmallows-Crismelos-Colores-150gr-2-87429.jpg?v=638337697149270000' WHERE codigo = 'MAL-001';
UPDATE productos SET imagen = 'https://tse2.mm.bing.net/th/id/OIP.AdOr4G9aD4PNEh1LHWNxjwHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'MEN-001';
UPDATE productos SET imagen = 'https://i.pinimg.com/736x/5c/53/b2/5c53b2e564b9f09ecd5f444c1d158fe0.jpg' WHERE codigo = 'REG-001';
UPDATE productos SET imagen = 'https://tse1.mm.bing.net/th/id/OIP.vphmRKWU7zcKqCOcqh9PFgAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'SNA-001';
UPDATE productos SET imagen = 'https://tse4.mm.bing.net/th/id/OIP.rxZVh5m6BRBya6BpZwU_sQHaHa?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'TRA-001';
UPDATE productos SET imagen = 'https://tse3.mm.bing.net/th/id/OIP.bLm5c5wdB3kY_DdzyZt4bwHaEK?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'TRA-002';
UPDATE productos SET imagen = 'https://tse1.mm.bing.net/th/id/OIP.PZwzrGJJWi2LhOQnSX_aygHaFj?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'TUR-001';
UPDATE productos SET imagen = 'https://tse4.mm.bing.net/th/id/OIP.ZMjxAXrj7uu64cnoZBDPdQHaDf?r=0&rs=1&pid=ImgDetMain&o=7&rm=3' WHERE codigo = 'WAF-001';

COMMIT;

-- ---------------------------------------------------------------------
-- 10. VERIFICACIÓN: cantidad de registros por tabla
-- ---------------------------------------------------------------------
SELECT 'roles' AS tabla, count(*) AS registros FROM roles
UNION ALL SELECT 'usuarios', count(*) FROM usuarios
UNION ALL SELECT 'clientes', count(*) FROM clientes
UNION ALL SELECT 'direcciones', count(*) FROM direcciones
UNION ALL SELECT 'categorias', count(*) FROM categorias
UNION ALL SELECT 'proveedores', count(*) FROM proveedores
UNION ALL SELECT 'productos', count(*) FROM productos
UNION ALL SELECT 'ventas', count(*) FROM ventas
UNION ALL SELECT 'detalle_ventas', count(*) FROM detalle_ventas
UNION ALL SELECT 'pagos', count(*) FROM pagos
UNION ALL SELECT 'movimientos_inventario', count(*) FROM movimientos_inventario
UNION ALL SELECT 'promociones', count(*) FROM promociones;