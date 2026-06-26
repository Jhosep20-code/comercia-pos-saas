"use client";

import { useState, useEffect } from "react";
import { Search, Plus, MoreHorizontal, Edit, Trash2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: string;
};

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [tenantId, setTenantId] = useState<string | null>(null);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [newStock, setNewStock] = useState("");

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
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
        const { data: productsData, error } = await supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false });

        if (!error && productsData) {
          const formatted = productsData.map(p => ({
            id: p.id,
            name: p.name,
            category: p.category || "General",
            price: Number(p.price),
            stock: Number(p.stock),
            status: Number(p.stock) > 20 ? "Normal" : Number(p.stock) > 0 ? "Bajo Stock" : "Agotado"
          }));
          setProducts(formatted);
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenEdit = (product: Product) => {
    setEditingId(product.id);
    setNewName(product.name);
    setNewCategory(product.status !== "General" ? product.category : "");
    setNewPrice(product.price.toString());
    setNewStock(product.stock.toString());
    setIsAdding(true);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setNewName("");
    setNewCategory("");
    setNewPrice("");
    setNewStock("");
    setIsAdding(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tenantId || !newName || !newPrice) return;
    setIsSaving(true);
    
    try {
      if (editingId) {
        // Update mode
        const { error } = await supabase.from("products").update({
          name: newName,
          category: newCategory || "General",
          price: parseFloat(newPrice),
          stock: parseInt(newStock || "0")
        }).eq("id", editingId);

        if (!error) {
          setIsAdding(false);
          fetchProducts();
        } else {
          console.error("Update error:", error);
          alert("Error al actualizar producto.");
        }
      } else {
        // Insert mode
        const { error } = await supabase.from("products").insert({
          tenant_id: tenantId,
          name: newName,
          category: newCategory || "General",
          price: parseFloat(newPrice),
          stock: parseInt(newStock || "0")
        });

        if (!error) {
          setIsAdding(false);
          fetchProducts();
        } else {
          console.error("Insert error:", error);
          alert("Error al guardar producto.");
        }
      }
    } catch (error) {
      console.error("Error saving product:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("¿Estás seguro de eliminar este producto?")) {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) {
         console.error("Delete error:", error);
         alert("No se pudo eliminar el producto. Asegúrate de ejecutar el script SQL CASCADE en Supabase.");
      } else {
         fetchProducts();
      }
    }
  };

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Inventario</h1>
          <p className="text-slate-400 mt-1">Gestiona tus productos, precios y existencias reales.</p>
        </div>
        <Button 
          onClick={handleOpenAdd}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl h-11 px-6 shadow-[0_0_15px_rgba(59,130,246,0.3)]"
        >
          <Plus className="w-5 h-5 mr-2" />
          Añadir Producto
        </Button>
      </div>

      <Card className="glass border-slate-800/60 shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-[100px] pointer-events-none -mt-48"></div>
        
        <CardHeader className="border-b border-slate-800/50 pb-4 relative z-10 flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">Catálogo de Productos</CardTitle>
            <CardDescription className="text-slate-400 mt-1">Mostrando {products.length} productos sincronizados.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Buscar producto..." 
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
                  <th className="px-6 py-4 font-medium">Nombre</th>
                  <th className="px-6 py-4 font-medium">Categoría</th>
                  <th className="px-6 py-4 font-medium">Precio Unit.</th>
                  <th className="px-6 py-4 font-medium">Stock</th>
                  <th className="px-6 py-4 font-medium">Estado</th>
                  <th className="px-6 py-4 font-medium text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      Cargando inventario desde Supabase...
                    </td>
                  </tr>
                ) : filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      No hay productos registrados. Haz clic en &quot;Añadir Producto&quot; para comenzar.
                    </td>
                  </tr>
                ) : filteredProducts.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-200">{item.name}</td>
                    <td className="px-6 py-4">
                       <span className="bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">{item.category}</span>
                    </td>
                    <td className="px-6 py-4">S/. {item.price.toFixed(2)}</td>
                    <td className="px-6 py-4 font-semibold">{item.stock}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium border ${
                        item.status === 'Normal' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        item.status === 'Bajo Stock' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                        'bg-red-500/10 text-red-400 border-red-500/20'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-white rounded-md">
                            <span className="sr-only">Abrir menú</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="bg-slate-900 border-slate-800 text-slate-200">
                          <DropdownMenuItem className="cursor-pointer focus:bg-slate-800 focus:text-slate-100" onClick={() => handleOpenEdit(item)}>
                            <Edit className="w-4 h-4 mr-2" /> Editar Producto
                          </DropdownMenuItem>
                          <DropdownMenuItem className="text-red-400 focus:bg-red-400/10 focus:text-red-400 cursor-pointer" onClick={() => handleDelete(item.id)}>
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

      {/* Slide-over Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm transition-all">
          <div className="w-full max-w-md bg-slate-950 border-l border-slate-800 h-full shadow-2xl animate-in slide-in-from-right flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-800">
              <h2 className="text-xl font-bold text-slate-100">{editingId ? "Editar Producto" : "Nuevo Producto"}</h2>
              <Button variant="ghost" size="icon" onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-slate-300">Nombre del Producto *</Label>
                <Input required value={newName} onChange={e => setNewName(e.target.value)} placeholder="Ej. Zapatillas Nike" className="bg-slate-900 border-slate-800" />
              </div>
              <div className="space-y-2">
                <Label className="text-slate-300">Categoría</Label>
                <Input value={newCategory} onChange={e => setNewCategory(e.target.value)} placeholder="Ej. Calzado" className="bg-slate-900 border-slate-800" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-slate-300">Precio de Venta (S/.) *</Label>
                  <Input required type="number" step="0.01" min="0" value={newPrice} onChange={e => setNewPrice(e.target.value)} placeholder="0.00" className="bg-slate-900 border-slate-800" />
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-300">Stock</Label>
                  <Input type="number" min="0" value={newStock} onChange={e => setNewStock(e.target.value)} placeholder="0" className="bg-slate-900 border-slate-800" />
                </div>
              </div>
            </form>

            <div className="p-6 border-t border-slate-800 bg-slate-950/50 flex gap-3">
              <Button variant="outline" className="flex-1 bg-transparent border-slate-700 hover:bg-slate-800" onClick={() => setIsAdding(false)}>
                Cancelar
              </Button>
              <Button onClick={handleSaveProduct} disabled={isSaving || !newName} className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {editingId ? "Guardar Cambios" : "Guardar Producto"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
