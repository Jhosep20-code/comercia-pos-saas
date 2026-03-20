"use client";

import { useState, useEffect } from "react";
import { Search, UserPlus, MoreHorizontal, Mail, Phone, Trash2, Edit, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";

type Customer = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  total_spent: number;
  created_at: string;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tenantId, setTenantId] = useState<string | null>(null);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      const { data: profile } = await supabase
        .from("profiles")
        .select("tenant_id")
        .eq("id", userData.user.id)
        .single();

      if (profile) {
        setTenantId(profile.tenant_id);
        const { data: customersData, error } = await supabase
          .from("customers")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && customersData) {
          setCustomers(customersData);
        }
      }
    } catch (error) {
      console.error("Error fetching customers:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenEdit = (customer: Customer) => {
    setEditingId(customer.id);
    setNewFullName(customer.full_name);
    setNewEmail(customer.email || "");
    setNewPhone(customer.phone || "");
    setIsAdding(true);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewFullName("");
    setNewEmail("");
    setNewPhone("");
    setIsAdding(true);
  };

  const handleSaveCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || !newFullName) return;
    setIsSaving(true);
    
    try {
      if (editingId) {
        // Edit mode
        const { error } = await supabase.from("customers").update({
          full_name: newFullName,
          email: newEmail || null,
          phone: newPhone || null
        }).eq("id", editingId);

        if (!error) {
          setIsAdding(false);
          fetchCustomers();
        } else {
          console.error("Update error:", error);
          alert("Error al editar el cliente.");
        }
      } else {
        // Add mode
        const { error } = await supabase.from("customers").insert({
          tenant_id: tenantId,
          full_name: newFullName,
          email: newEmail || null,
          phone: newPhone || null
        });

        if (!error) {
          setIsAdding(false);
          fetchCustomers();
        } else {
          console.error("Insert error:", error);
          alert("Error al guardar el cliente.");
        }
      }
    } catch (error) {
      console.error("Error saving customer:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este cliente?")) {
      await supabase.from("customers").delete().eq("id", id);
      fetchCustomers();
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Directorio de Clientes</h1>
          <p className="text-slate-400 mt-1">Fideliza a tus clientes y revisa su información de contacto.</p>
        </div>
        <Button 
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl h-11 px-6 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
        >
          <UserPlus className="w-5 h-5 mr-2" />
          Nuevo Cliente
        </Button>
      </div>

      <Card className="glass border-slate-800/60 shadow-xl overflow-hidden relative">
        <CardHeader className="border-b border-slate-800/50 pb-4 relative z-10 flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">Lista de Clientes</CardTitle>
            <CardDescription className="text-slate-400 mt-1">{customers.length} clientes registrados de forma activa.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Buscar por nombre o email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-slate-900/50 border-slate-800 rounded-lg focus-visible:ring-primary h-9"
            />
          </div>
        </CardHeader>
        
        <CardContent className="p-0 relative z-10">
          <div className="w-full overflow-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 bg-slate-900/40 uppercase border-b border-slate-800/50">
                <tr>
                  <th className="px-6 py-4 font-medium">Cliente</th>
                  <th className="px-6 py-4 font-medium">Contacto</th>
                  <th className="px-6 py-4 font-medium">Total Gastado</th>
                  <th className="px-6 py-4 font-medium">Agregado el</th>
                  <th className="px-6 py-4 font-medium text-right">Detalles</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      Cargando directorio de clientes...
                    </td>
                  </tr>
                ) : filteredCustomers.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                      No hay clientes registrados.
                    </td>
                  </tr>
                ) : filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 border border-slate-800">
                          <AvatarFallback className="bg-primary/20 text-primary font-bold">
                            {customer.full_name.charAt(0)}{customer.full_name.split(" ")[1]?.charAt(0) || ''}
                          </AvatarFallback>
                        </Avatar>
                        <span className="font-medium text-slate-200">{customer.full_name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 space-y-1">
                      {customer.email && <div className="flex items-center text-xs text-slate-400"><Mail className="w-3 h-3 mr-1.5" /> {customer.email}</div>}
                      {customer.phone && <div className="flex items-center text-xs text-slate-400"><Phone className="w-3 h-3 mr-1.5" /> {customer.phone}</div>}
                      {!customer.email && !customer.phone && <span className="text-xs text-slate-600">Sin detalles</span>}
                    </td>
                    <td className="px-6 py-4 text-emerald-400 font-semibold">S/. {Number(customer.total_spent).toFixed(2)}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(customer.created_at).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-white rounded-md">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200">
                          <DropdownMenuItem className="cursor-pointer focus:bg-slate-800 focus:text-slate-100" onClick={() => handleOpenEdit(customer)}>
                            <Edit className="w-4 h-4 mr-2" /> Editar Cliente
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-400 focus:bg-red-400/10 focus:text-red-400 cursor-pointer" onClick={() => handleDelete(customer.id)}>
                            <Trash2 className="w-4 h-4 mr-2" /> Eliminar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-all">
          <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full shadow-2xl animate-in slide-in-from-right flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-slate-100">{editingId ? "Editar Cliente" : "Nuevo Cliente"}</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <form onSubmit={handleSaveCustomer} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Nombre Completo *</Label>
                <Input required value={newFullName} onChange={e => setNewFullName(e.target.value)} placeholder="Ej. Ana Martínez" className="bg-slate-900 border-slate-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Correo Electrónico</Label>
                <Input type="email" value={newEmail} onChange={e => setNewEmail(e.target.value)} placeholder="ana.m@example.com" className="bg-slate-900 border-slate-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Teléfono</Label>
                <Input type="tel" value={newPhone} onChange={e => setNewPhone(e.target.value)} placeholder="+51 987 654 321" className="bg-slate-900 border-slate-800" />
              </div>
            </form>

            <div className="p-6 border-t border-slate-800 bg-slate-950/50 flex gap-3">
              <Button variant="outline" className="flex-1 bg-transparent border-slate-700 hover:bg-slate-800" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSaveCustomer} disabled={isSaving || !newFullName} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editingId ? "Guardar Cambios" : "Guardar Cliente"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
