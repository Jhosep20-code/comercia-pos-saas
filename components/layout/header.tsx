"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Bell, CheckCircle2 } from "lucide-react";

export function Header() {
  const router = useRouter();
  const [tenantName, setTenantName] = useState("Cargando...");
  const [role, setRole] = useState("Usuario");
  const [fullName, setFullName] = useState("Cargando");
  const [email, setEmail] = useState("");

  const [notifications, setNotifications] = useState([
    { id: 1, title: "¡Bienvenido a Comercia POS!", message: "Configura tu perfil para empezar a vender.", time: "Hace 2 horas" },
    { id: 2, title: "Bajo Stock Alert", message: "Revisa tu inventario, tienes productos bajos en stock.", time: "Hace 5 horas" }
  ]);

  useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      setEmail(user.email || "");

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, role, tenant_id")
        .eq("id", user.id)
        .single();
        
      if (profile) {
        setFullName(profile.full_name);
        setRole(profile.role === 'admin' ? 'Administrador Global' : 'Cajero');
        
        const { data: tenant } = await supabase
          .from("tenants")
          .select("name")
          .eq("id", profile.tenant_id)
          .single();
          
        if (tenant) {
          setTenantName(tenant.name);
        }
      }
    }
    loadUser();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  const markAllAsRead = () => {
    setNotifications([]);
  };

  return (
    <header className="h-16 w-full border-b border-slate-800/50 bg-slate-950/80 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4">
        {/* Placeholder for mobile menu toggle if needed */}
        <div className="hidden md:flex flex-col">
          <h2 className="text-sm font-semibold text-slate-200">Tenant Activo: <span className="text-primary font-bold">{tenantName}</span></h2>
          <span className="text-xs text-slate-500">{role}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notificaciones */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="text-slate-400 hover:text-slate-100 rounded-full relative">
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-slate-900"></span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-72 mt-2 bg-slate-900 border-slate-800 text-slate-200 p-0" align="end" forceMount>
            <div className="p-4 border-b border-slate-800 flex items-center justify-between">
              <span className="font-semibold text-sm">Notificaciones {notifications.length > 0 ? `(${notifications.length})` : ''}</span>
              {notifications.length > 0 && (
                <span 
                  onClick={markAllAsRead}
                  className="text-xs text-primary cursor-pointer hover:underline"
                >
                  Marcar todo como leído
                </span>
              )}
            </div>
            <div className="flex flex-col max-h-[300px] overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="p-8 flex flex-col items-center justify-center text-center text-slate-500">
                  <CheckCircle2 className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm">No tienes notificaciones nuevas.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div key={notif.id} className="p-4 hover:bg-slate-800/50 cursor-pointer transition-colors border-b last:border-0 border-slate-800/50">
                    <p className="text-sm font-medium text-slate-200">{notif.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{notif.message}</p>
                    <p className="text-[10px] text-slate-500 mt-2">{notif.time}</p>
                  </div>
                ))
              )}
            </div>
            <div onClick={() => router.push('/dashboard/settings?tab=notifications')} className="p-3 border-t border-slate-800 text-center cursor-pointer hover:bg-slate-800/50 text-xs text-slate-400 transition-colors">
              Ver todas las notificaciones
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Perfil */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9 border border-slate-800">
                <AvatarFallback className="bg-primary/20 text-primary font-bold">
                  {fullName === "Cargando" ? "US" : fullName.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-64 mt-2 bg-slate-900 border-slate-800 text-slate-200" align="end" forceMount>
            <DropdownMenuLabel className="font-normal p-3 bg-slate-800/20">
              <div className="flex flex-col space-y-1.5">
                <p className="text-sm font-medium leading-none text-slate-100">{fullName}</p>
                <p className="text-xs leading-none text-slate-400">{email}</p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-slate-800" />
            <DropdownMenuItem className="py-2.5 focus:bg-slate-800 focus:text-slate-100 cursor-pointer" onClick={() => router.push('/dashboard/settings')}>
              Configuración de la cuenta
            </DropdownMenuItem>
            <DropdownMenuSeparator className="bg-slate-800" />
            <DropdownMenuItem className="py-2.5 text-red-400 focus:bg-red-400/10 focus:text-red-400 cursor-pointer font-medium" onClick={handleLogout}>
              Cerrar Sesión Segura
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
