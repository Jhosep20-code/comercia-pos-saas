-- Políticas necesarias para permitir el Registro (Sign Up) desde el Frontend

-- Permitir a usuarios autenticados crear un nuevo Tenant (Tienda)
DROP POLICY IF EXISTS "Permitir crear tenant a usuarios autenticados" ON tenants;
CREATE POLICY "Permitir crear tenant a usuarios autenticados" ON tenants
  FOR INSERT TO authenticated WITH CHECK (true);

-- Permitir a un usuario ver los tenants a los que pertenece
DROP POLICY IF EXISTS "Ver tenants propios" ON tenants;
CREATE POLICY "Ver tenants propios" ON tenants
  FOR SELECT TO authenticated USING ( id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()) );

-- Permitir a un usuario crear su propio perfil y conectarlo a un tenant
DROP POLICY IF EXISTS "Permitir crear perfil propio" ON profiles;
CREATE POLICY "Permitir crear perfil propio" ON profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Permitir a un usuario ver su propio perfil
DROP POLICY IF EXISTS "Ver perfil propio" ON profiles;
CREATE POLICY "Ver perfil propio" ON profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

-- Políticas de Actualización (Settings)
DROP POLICY IF EXISTS "Actualizar tenants" ON tenants;
CREATE POLICY "Actualizar tenants" ON tenants
  FOR UPDATE USING ( id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()) );

DROP POLICY IF EXISTS "Actualizar perfil propio" ON profiles;
CREATE POLICY "Actualizar perfil propio" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Políticas para el Punto de Venta (TPV) - Órdenes
DROP POLICY IF EXISTS "Insertar ordenes al tenant" ON orders;
CREATE POLICY "Insertar ordenes al tenant" ON orders
  FOR INSERT TO authenticated WITH CHECK (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Ver ordenes del tenant" ON orders;
CREATE POLICY "Ver ordenes del tenant" ON orders
  FOR SELECT TO authenticated USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- Políticas para el Punto de Venta (TPV) - Items de Órdenes
DROP POLICY IF EXISTS "Insertar order_items" ON order_items;
CREATE POLICY "Insertar order_items" ON order_items
  FOR INSERT TO authenticated WITH CHECK (order_id IN (SELECT id FROM orders WHERE tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())));

DROP POLICY IF EXISTS "Ver order_items" ON order_items;
CREATE POLICY "Ver order_items" ON order_items
  FOR SELECT TO authenticated USING (order_id IN (SELECT id FROM orders WHERE tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid())));

-- Políticas para Inventario y Clientes
DROP POLICY IF EXISTS "Eliminar productos" ON products;
CREATE POLICY "Eliminar productos" ON products
  FOR DELETE USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Insertar clientes" ON customers;
CREATE POLICY "Insertar clientes" ON customers
  FOR INSERT TO authenticated WITH CHECK (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Ver clientes" ON customers;
CREATE POLICY "Ver clientes" ON customers
  FOR SELECT TO authenticated USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Actualizar clientes" ON customers;
CREATE POLICY "Actualizar clientes" ON customers
  FOR UPDATE USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "Eliminar clientes" ON customers;
CREATE POLICY "Eliminar clientes" ON customers
  FOR DELETE USING (tenant_id IN (SELECT tenant_id FROM profiles WHERE id = auth.uid()));
