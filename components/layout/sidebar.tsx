"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { LayoutDashboard, ShoppingCart, Package, Users, Settings, LogOut, PanelLeftClose, PanelLeft, Store, Receipt } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

const navItems = [
  { name: "Inicio", href: "/dashboard", icon: LayoutDashboard },
  { name: "POS", href: "/dashboard/pos", icon: ShoppingCart },
  { name: "Historial", href: "/dashboard/orders", icon: Receipt },
  { name: "Inventario", href: "/dashboard/inventory", icon: Package },
  { name: "Clientes", href: "/dashboard/customers", icon: Users },
  { name: "Configuración", href: "/dashboard/settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [tenantName, setTenantName] = useState("Cargando...");

  useEffect(() => {
    async function loadTenant() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("tenant_id")
        .eq("id", user.id)
        .single();
        
      if (profile) {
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
    loadTenant();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return (
    <aside className={cn(
      "relative h-screen bg-[#060B19] border-r border-slate-800/40 transition-all duration-300 flex flex-col pt-2 shadow-[2px_0_20px_rgba(0,0,0,0.5)] z-40",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* Sidebar Header */}
      <div className={cn("flex h-16 items-center px-4 mb-2", isCollapsed ? "justify-center" : "justify-between")}>
        <Link href="/dashboard" className={cn("flex items-center gap-3 truncate", isCollapsed && "hidden")}>
          <div className="bg-gradient-to-br from-primary/30 to-primary/10 p-2 rounded-xl shrink-0 border border-primary/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <Store className="w-5 h-5 text-primary" />
          </div>
          <span className="font-bold text-lg tracking-tight truncate bg-clip-text text-transparent bg-gradient-to-r from-slate-100 to-slate-400">
            {tenantName}
          </span>
        </Link>
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            "p-1.5 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition-colors flex shrink-0", 
            isCollapsed && "bg-gradient-to-br from-primary/30 to-primary/10 border border-primary/20 p-2 rounded-xl text-primary hover:text-primary hover:bg-primary/20"
          )}
          title={isCollapsed ? "Expandir" : "Contraer"}
        >
          {isCollapsed ? <PanelLeft className="w-5 h-5" /> : <PanelLeftClose className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium relative overflow-hidden",
                isActive 
                  ? "bg-slate-800/60 text-white shadow-[0_4px_10px_rgba(0,0,0,0.2)] border border-slate-700/50" 
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/40"
              )}
            >
              {/* Active Glow Bar Indicator */}
              {isActive && (
                 <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary rounded-r-full shadow-[0_0_12px_rgba(59,130,246,1)]" />
              )}
              
              <div className={cn(
                "p-1.5 rounded-lg transition-all flex shrink-0", 
                isActive 
                  ? "bg-primary/20 text-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]" 
                  : "text-slate-500 group-hover:text-slate-300 group-hover:bg-slate-700/50"
              )}>
                <item.icon className="w-[1.1rem] h-[1.1rem]" />
              </div>

              {!isCollapsed && <span className="truncate tracking-wide">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800/40 mt-auto bg-slate-950/20">
        <button 
          onClick={handleLogout}
          className={cn(
            "group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all font-medium w-full text-slate-400 hover:text-red-400 hover:bg-red-400/10 hover:border-red-400/20 border border-transparent",
            isCollapsed && "justify-center"
          )}
        >
          <div className="p-1.5 rounded-lg group-hover:bg-red-400/20 flex shrink-0 transition-colors text-slate-500 group-hover:text-red-400">
            <LogOut className="w-[1.1rem] h-[1.1rem]" />
          </div>
          {!isCollapsed && <span className="truncate">Cerrar Sesión</span>}
        </button>
      </div>
    </aside>
  );
}
