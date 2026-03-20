"use client";

import { useState, useEffect } from "react";
import { Store, Users, Bell, Shield, Save, Loader2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("general");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // Data States
  const [tenantId, setTenantId] = useState("");
  const [profileId, setProfileId] = useState("");
  const [tenantName, setTenantName] = useState("");
  const [tenantSlug, setTenantSlug] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    setProfileId(userData.user.id);

    // Get Profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userData.user.id)
      .single();

    if (profile) {
      setFullName(profile.full_name);
      setRole(profile.role);
      setTenantId(profile.tenant_id);

      // Get Tenant
      const { data: tenant } = await supabase
        .from("tenants")
        .select("*")
        .eq("id", profile.tenant_id)
        .single();
        
      if (tenant) {
        setTenantName(tenant.name);
        setTenantSlug(tenant.slug);
      }
    }
    setIsLoading(false);
  };

  const handleSave = async () => {
    if (!tenantId || !profileId) return;
    setIsSaving(true);
    
    // Update Tenant
    const { error: tenantError } = await supabase
      .from("tenants")
      .update({ name: tenantName })
      .eq("id", tenantId);

    // Update Profile
    const { error: profileError } = await supabase
      .from("profiles")
      .update({ full_name: fullName })
      .eq("id", profileId);

    setIsSaving(false);

    if (!tenantError && !profileError) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } else {
      alert("Error al actualizar la configuración. Verifica tus permisos RLS.");
      console.error(tenantError, profileError);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: Store },
    { id: "users", label: "Usuarios y Roles", icon: Users },
    { id: "security", label: "Seguridad", icon: Shield },
    { id: "notifications", label: "Notificaciones", icon: Bell },
  ];

  return (
    <div className="space-y-6 relative">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-100">Configuración</h1>
        <p className="text-slate-400 mt-1">Administra los detalles de tu negocio y sistema.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Settings Navigation */}
        <div className="w-full md:w-64 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                activeTab === tab.id
                  ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.1)]"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50"
              }`}
            >
              <tab.icon className={`w-5 h-5 ${activeTab === tab.id ? "text-primary" : "text-slate-500"}`} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="flex-1">
          {activeTab === "general" && (
            <Card className="glass border-slate-800/60 shadow-xl overflow-hidden relative">
              <div className="absolute inset-0 bg-primary/5 rounded-full blur-[100px] pointer-events-none -mt-48"></div>
              
              <CardHeader className="border-b border-slate-800/50 pb-5 relative z-10">
                <CardTitle className="text-xl">Perfil del Negocio y Usuario</CardTitle>
                <CardDescription className="text-slate-400">Actualiza la información pública de tu local.</CardDescription>
              </CardHeader>
              <CardContent className="p-6 space-y-6 relative z-10">
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
                    <Loader2 className="w-8 h-8 animate-spin mb-4" />
                    <p>Cargando configuración...</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-slate-300">Nombre del Negocio</Label>
                          <Input 
                            value={tenantName} 
                            onChange={e => setTenantName(e.target.value)} 
                            className="bg-slate-900 border-slate-800 focus-visible:ring-primary h-11" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-300">ID de Local (Slug)</Label>
                          <Input value={tenantSlug} disabled title="No se puede cambiar el identificador único del negocio" className="bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed h-11 opacity-70" />
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label className="text-slate-300">Nombre del Cajero / Admin</Label>
                          <Input 
                            value={fullName}
                            onChange={e => setFullName(e.target.value)}
                            className="bg-slate-900 border-slate-800 focus-visible:ring-primary h-11" 
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="text-slate-300">Rol de Acceso</Label>
                          <Input value={role.toUpperCase()} disabled className="bg-slate-900/40 border-slate-800 text-slate-500 cursor-not-allowed h-11 opacity-70 font-semibold" />
                        </div>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-slate-800/50 flex justify-end">
                      <Button 
                        onClick={handleSave} 
                        disabled={isSaving}
                        className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl px-6 h-11 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                      >
                        {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                        Guardar Cambios
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          )}

          {/* ... other static tabs ... */}
          {activeTab === "users" && (
            <Card className="glass border-slate-800/60 shadow-xl">
              <CardHeader className="border-b border-slate-800/50 pb-5 text-center py-12">
                <Users className="w-12 h-12 text-slate-500 mx-auto opacity-20 mb-4" />
                <CardTitle className="text-xl text-slate-300">Gestión de Roles Próximamente</CardTitle>
                <CardDescription className="text-slate-500 mt-2 max-w-sm mx-auto">
                  La invitación de usuarios y asignación secundaria a cajeros estará disponible en el futuro de la Plataforma.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {activeTab === "security" && (
            <Card className="glass border-slate-800/60 shadow-xl">
              <CardHeader className="border-b border-slate-800/50 pb-5 text-center py-12">
                <Shield className="w-12 h-12 text-slate-500 mx-auto opacity-20 mb-4" />
                <CardTitle className="text-xl text-slate-300">Seguridad de la Cuenta</CardTitle>
                <CardDescription className="text-slate-500 mt-2 max-w-sm mx-auto">
                  Aquí podrás configurar métodos de pago adicionales y cambiar tu contraseña principal.
                </CardDescription>
              </CardHeader>
            </Card>
          )}

          {activeTab === "notifications" && (
            <Card className="glass border-slate-800/60 shadow-xl">
              <CardHeader className="border-b border-slate-800/50 pb-5 text-center py-12">
                <Bell className="w-12 h-12 text-slate-500 mx-auto opacity-20 mb-4" />
                <CardTitle className="text-xl text-slate-300">Alertas del Sistema</CardTitle>
                <CardDescription className="text-slate-500 mt-2 max-w-sm mx-auto">
                  Las alertas automáticas por correo para cierres de caja se añadirán en la próxima versión.
                </CardDescription>
              </CardHeader>
            </Card>
          )}
        </div>
      </div>

      {/* Success Modal Overlay */}
      {showSuccess && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/90 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md border border-emerald-500/50 animate-in slide-in-from-top-10 fade-in">
          <CheckCircle2 className="w-5 h-5" />
          <p className="font-semibold">Configuración actualizada exitosamente</p>
        </div>
      )}
    </div>
  );
}
