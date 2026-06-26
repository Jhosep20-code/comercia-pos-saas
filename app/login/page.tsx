"use client";

import { useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { Store, Loader2, TrendingUp, Users, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      if (isRegistering) {
        if (!fullName || !tenantName) {
          throw new Error("El nombre completo y nombre del negocio son obligatorios");
        }
        
        // 1. Crear el usuario en auth.users
        const { data: authData, error: authError } = await supabase.auth.signUp({ 
          email, 
          password 
        });
        
        if (authError) throw authError;
        if (!authData.user) throw new Error("No se pudo crear el usuario");
        
        if (!authData.session) {
          throw new Error("El correo ingresado ya existe. Por favor usa otro correo distinto o inicia sesión.");
        }

        // 2. Crear el Tenant
        const tenantId = crypto.randomUUID();
        const slug = tenantName.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Math.floor(Math.random() * 1000);
        const { error: tenantError } = await supabase
          .from("tenants")
          .insert({ id: tenantId, name: tenantName, slug });
          
        if (tenantError) throw tenantError;

        // 3. Crear el Profile con rol Admin vinculado al Tenant
        const { error: profileError } = await supabase
          .from("profiles")
          .insert({
            id: authData.user.id,
            tenant_id: tenantId,
            full_name: fullName,
            role: "admin"
          });

        if (profileError) throw profileError;

        // Redirect to dashboard
        router.push("/dashboard");

      } else {
        // Simple Login
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Ocurrió un error inesperado al intentar autenticarte.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* Marketing Side (Left Pane) */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 border-r border-slate-800/60 relative overflow-hidden flex-col justify-between p-12">
        {/* Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute -top-48 -left-48 w-96 h-96 bg-primary/20 rounded-full blur-[128px]"></div>
          <div className="absolute bottom-0 right-0 w-full h-[500px] bg-gradient-to-t from-primary/10 to-transparent"></div>
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="bg-primary p-2.5 rounded-xl shadow-lg shadow-primary/20">
              <Store className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-white">Comercia POS</span>
          </div>

          <h1 className="text-4xl xl:text-5xl font-extrabold text-white tracking-tight leading-tight mb-6">
            El sistema de gestión <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">todo-en-uno</span> para tu negocio.
          </h1>
          <p className="text-lg text-slate-400 mb-12 max-w-lg leading-relaxed">
            Optimiza tus ventas, gestiona tu inventario en tiempo real y fideliza a tus clientes desde una única plataforma inteligente y fácil de usar.
          </p>

          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-slate-200 font-semibold">Ventas Ágiles</h3>
                <p className="text-sm text-slate-400">Punto de venta rápido y generación de recibos.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                <ShieldCheck className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-slate-200 font-semibold">Inventario Seguro</h3>
                <p className="text-sm text-slate-400">Control estricto de mercancía y alertas de bajo stock.</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700/50">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-slate-200 font-semibold">Gestión de Clientes</h3>
                <p className="text-sm text-slate-400">Directorio integrado para conocer mejor a tu público.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-slate-500 text-sm mt-12">
          © {new Date().getFullYear()} Comercia SaaS. Todos los derechos reservados.
        </div>
      </div>

      {/* Auth Side (Right Pane) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute inset-0 overflow-hidden pointer-events-none lg:hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px]"></div>
        </div>

        <div className="w-full max-w-md relative z-10">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="bg-primary/20 p-2.5 rounded-xl">
              <Store className="w-6 h-6 text-primary" />
            </div>
            <span className="font-bold text-2xl tracking-tight text-white">Comercia POS</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-100 tracking-tight">
              {isRegistering ? "Crea tu cuenta" : "Bienvenido de nuevo"}
            </h2>
            <p className="text-slate-400 mt-2">
              {isRegistering ? "Ingresa los datos para configurar tu tienda." : "Accede a tu panel para continuar gestionando."}
            </p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            {error && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-sm flex items-start gap-3">
                <div className="mt-0.5 shrink-0">⚠️</div>
                <p>{error}</p>
              </div>
            )}
            
            {isRegistering && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tenantName" className="text-slate-300 font-medium">Nombre de tu Negocio / Tienda <span className="text-red-400">*</span></Label>
                  <Input 
                    id="tenantName" 
                    placeholder="Ej. Mi Bodega Central" 
                    value={tenantName}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setTenantName(e.target.value)}
                    className="bg-slate-900/50 border-slate-800 focus-visible:ring-primary rounded-xl h-11"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-slate-300 font-medium">Tu Nombre Completo <span className="text-red-400">*</span></Label>
                  <Input 
                    id="fullName" 
                    placeholder="Juan Pérez" 
                    value={fullName}
                    onChange={(e: ChangeEvent<HTMLInputElement>) => setFullName(e.target.value)}
                    className="bg-slate-900/50 border-slate-800 focus-visible:ring-primary rounded-xl h-11"
                  />
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-300 font-medium">Correo Electrónico <span className="text-red-400">*</span></Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@mitienda.com" 
                  value={email}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 focus-visible:ring-primary rounded-xl h-11"
                  required
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-slate-300 font-medium">Contraseña <span className="text-red-400">*</span></Label>
                  {!isRegistering && (
                    <a href="#" className="text-xs text-primary hover:underline" onClick={(e) => e.preventDefault()}>
                      ¿Olvidaste tu contraseña?
                    </a>
                  )}
                </div>
                <Input 
                  id="password" 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                  className="bg-slate-900/50 border-slate-800 focus-visible:ring-primary rounded-xl h-11 text-lg"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit"
              className="w-full rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-12 text-base mt-2 shadow-[0_0_20px_rgba(59,130,246,0.3)] transition-all"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : (isRegistering ? "Comenzar gratis ahora" : "Ingresar al Panel")}
            </Button>
            
            <div className="text-center mt-6">
              <span className="text-slate-500 text-sm">
                {isRegistering ? "¿Ya tienes una cuenta?" : "¿Nuevo por aquí?"}
              </span>
              <button 
                type="button"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError(null);
                }}
                className="ml-2 text-primary hover:underline font-medium text-sm"
                disabled={isLoading}
              >
                {isRegistering ? "Inicia sesión" : "Crea tu tienda en segundos"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
