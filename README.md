# Comercia POS SaaS 🏪

English 🇺🇸
Overview
Comercia POS is a complete Multi-Tenant Point of Sale (POS) and SaaS management platform. It allows users to register, create their own store space (tenant), and manage their business operations seamlessly. It features role-based access control, real-time inventory tracking, customer directories, and comprehensive sales analytics.

Tech Stack: Next.js 14, React, Tailwind CSS, Shadcn UI, Supabase (Auth, Postgres, RLS).

Features
Feature	Description
Multi-Tenant Architecture	Each business operates in its isolated environment securely enabled by Supabase RLS.
Modern POS System	Streamlined interface for adding products to a cart and processing sales.
Inventory Management	Full CRUD capabilities to add, edit, delete, and restock products.
Customer CRM	Keep track of clients, edit their profiles, and record their purchase history.
Role-Based Access (Multi-role)	Differentiates between Global Admin (Store Owner) and Cashier.
Smart Dashboard	Real-time analytics, revenue tracking, and low-stock notification alerts.

Quick Start
# 1 · Clone the repository
git clone https://github.com/Jhosep20-code/comercia-pos-saas.git
cd comercia-pos-saas

# 2 · Install dependencies
npm install

# 3 · Set environment variables
# Create a .env.local file with your Supabase credentials:
NEXT_PUBLIC_SUPABASE_URL=your_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# 4 · Run the development server
npm run dev
The application will be available at http://localhost:3000.

---

🇪🇸 Español
Resumen
Comercia POS es una plataforma integral Multi-Tenant de Punto de Venta (POS) y gestión SaaS. Permite a los usuarios registrarse, crear el espacio de su propia tienda (inquilino o tenant) y administrar sus operaciones comerciales sin problemas. Cuenta con control de acceso por roles, seguimiento de inventario en tiempo real, directorio de clientes y análisis de ventas.

Tecnologías: Next.js 14, React, Tailwind CSS, Shadcn UI, Supabase (Auth, Postgres, RLS).

Características
Módulo	Descripción
Arquitectura Multi-Tenant	Cada negocio opera en su propio entorno aislado y seguro gracias a las políticas RLS de Supabase.
Sistema de Ventas (POS)	Interfaz ágil para agregar productos al carrito y procesar recibos de ventas.
Gestión de Inventario	Capacidades completas CRUD para agregar, editar, eliminar y reabastecer productos.
Directorio de Clientes (CRM)	Registro de clientes frecuentes, actualización de perfiles e historial comercial.
Acceso por Roles	Diferenciación entre el Administrador Global (Dueño) y el Cajero.
Panel de Control Inteligente	Análisis en tiempo real, seguimiento de ingresos y alertas de stock mínimo.

Cómo ejecutarlo
# 1 · Clonar
git clone https://github.com/Jhosep20-code/comercia-pos-saas.git
cd comercia-pos-saas

# 2 · Instalar dependencias
npm install

# 3 · Configurar variables de entorno
# Crea un archivo .env.local con las credenciales de tu proyecto Supabase:
NEXT_PUBLIC_SUPABASE_URL=tu_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key

# 4 · Ejecutar
npm run dev
La aplicación estará disponible en http://localhost:3000.

---

### Autor
**Jhosep Michael Yachi García (Jhosep)**  
Estudiante de 9no ciclo de Ingeniería de Sistemas e Informática — UTP
