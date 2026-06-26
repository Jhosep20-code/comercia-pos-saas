"use client";

import { useState, useEffect } from "react";
import { Search, Plus, Minus, Trash2, ShoppingCart, CreditCard, Banknote, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category?: string;
  color?: string;
};

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>(["Todos"]);
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<{ product: Product; quantity: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [tenantId, setTenantId] = useState<string | null>(null);
  
  // Custom Toast/Modal states
  const [showSuccess, setShowSuccess] = useState(false);
  const [successData, setSuccessData] = useState<{total: number, method: string} | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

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
          .order("name");

        if (!error && productsData) {
          const formatted = productsData.map((p, idx) => {
            const colors = [
              "bg-red-500/20 text-red-400", 
              "bg-blue-500/20 text-blue-400", 
              "bg-orange-500/20 text-orange-400", 
              "bg-green-500/20 text-green-400",
              "bg-cyan-500/20 text-cyan-400",
              "bg-yellow-500/20 text-yellow-400",
              "bg-purple-500/20 text-purple-400"
            ];
            return { ...p, color: colors[idx % colors.length] };
          });
          setProducts(formatted);
          
          // Extraer categorías únicas
          const uniqueCats = Array.from(new Set(formatted.map(p => p.category || "General")));
          setCategories(["Todos", ...uniqueCats]);
        }
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter products
  const filteredProducts = products.filter(p => {
    const matchesCategory = activeCategory === "Todos" || (p.category || "General") === activeCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Cart logic
  const addToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert("Este producto está agotado.");
      return;
    }
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("No hay suficiente stock disponible.");
          return prev;
        }
        return prev.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        const newQuantity = Math.max(0, item.quantity + delta);
        if (newQuantity > item.product.stock) {
          alert("No hay suficiente stock disponible.");
          return item;
        }
        return { ...item, quantity: newQuantity };
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  const taxes = subtotal * 0.18; // 18% IGV Peru
  const total = subtotal + taxes;

  const handleCheckout = async (paymentMethod: string) => {
    if (cart.length === 0 || !tenantId) return;
    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuario no autenticado");

      // 1. Crear Orden
      const orderId = crypto.randomUUID();
      const { error: orderError } = await supabase.from("orders").insert({
        id: orderId,
        tenant_id: tenantId,
        cashier_id: user.id,
        subtotal: subtotal,
        taxes: taxes,
        total: total,
        payment_method: paymentMethod === "Tarjeta" ? "card" : "cash"
      });

      if (orderError) {
        console.error("Order Insert Error:", orderError);
        throw new Error(orderError.message);
      }

      // 2. Crear Order Items
      const orderItems = cart.map(item => ({
        order_id: orderId,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
        subtotal: item.product.price * item.quantity
      }));

      const { error: itemsError } = await supabase.from("order_items").insert(orderItems);
      if (itemsError) {
         console.error("Order Items Insert Error:", itemsError);
         throw itemsError;
      }

      // 3. Actualizar Stock
      for (const item of cart) {
        const newStock = item.product.stock - item.quantity;
        await supabase.from("products").update({ stock: newStock }).eq("id", item.product.id);
      }

      // Show Success Modal
      setSuccessData({
        total: total,
        method: paymentMethod
      });
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setCart([]);
        fetchProducts(); // Refresh stock
      }, 3000);

    } catch (error: unknown) {
      console.error("Error en checkout:", error);
      setCheckoutError(error instanceof Error ? error.message : "Error al procesar la venta");
      setTimeout(() => setCheckoutError(null), 5000);
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6 overflow-hidden">
      
      {/* Left Area: Product Catalog */}
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* Header & Search */}
        <div className="flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Buscar producto o código de barras..." 
              className="pl-10 bg-slate-900/50 border-slate-800 rounded-xl focus-visible:ring-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {categories.map(cat => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              className={`rounded-full shrink-0 ${activeCategory === cat ? "shadow-[0_0_15px_rgba(59,130,246,0.2)]" : "border-slate-800 bg-slate-900/30 text-slate-300 hover:bg-slate-800 hover:text-white"}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pr-2 pb-2">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p>Cargando productos de la tienda...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 border-2 border-dashed border-slate-800 rounded-2xl p-8">
              <ShoppingCart className="w-12 h-12 mb-4 opacity-30" />
              <p className="font-semibold text-lg text-slate-400">No hay productos encontrados</p>
              <p className="text-sm">Ve a la pestaña Inventario para registrar tus productos reales.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredProducts.map(product => (
                 <Card 
                   key={product.id} 
                   className={`glass border-slate-800/60 transition-all overflow-hidden relative ${product.stock > 0 ? 'hover:border-primary/50 cursor-pointer hover:scale-[1.02] group' : 'opacity-60 cursor-not-allowed grayscale'}`}
                   onClick={() => product.stock > 0 && addToCart(product)}
                 >
                   {product.stock <= 0 && (
                     <div className="absolute inset-0 bg-slate-950/60 z-10 flex items-center justify-center">
                       <span className="bg-red-500/90 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-md">AGOTADO</span>
                     </div>
                   )}
                   <div className={`h-24 flex items-center justify-center text-xs font-bold ${product.color || 'bg-slate-800/50'} relative`}>
                      <ShoppingCart className="w-8 h-8 opacity-50" />
                      <div className="absolute top-2 right-2 bg-slate-950/80 px-2 py-0.5 rounded-full text-[10px] text-slate-300 backdrop-blur-md border border-slate-800">
                        {product.stock} dis.
                      </div>
                   </div>
                   <CardContent className="p-4 space-y-1">
                     <p className="font-semibold text-sm text-slate-200 line-clamp-2 leading-tight group-hover:text-primary transition-colors">
                       {product.name}
                     </p>
                     <p className="font-bold text-lg text-primary tracking-tight">
                       S/. {Number(product.price).toFixed(2)}
                     </p>
                   </CardContent>
                 </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right Area: Cart (Sidebar) */}
      <div className="w-[380px] flex-shrink-0 flex flex-col glass border border-slate-800/60 rounded-2xl overflow-hidden relative">
        <div className="absolute inset-x-0 bottom-0 top-1/2 bg-primary/5 blur-[100px] pointer-events-none"></div>
        
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-800/50 bg-slate-950/40 backdrop-blur flex justify-between items-center z-10">
          <h2 className="font-bold text-lg text-slate-100 flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            Orden Actual
          </h2>
          <span className="bg-slate-800 text-slate-300 text-xs px-2 py-1 rounded-md font-medium">
            {cart.reduce((acc, item) => acc + item.quantity, 0)} items
          </span>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 z-10">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-3">
              <ShoppingCart className="w-12 h-12 opacity-20" />
              <p className="text-sm">El carrito está vacío</p>
            </div>
          ) : (
             cart.map(item => (
                <div key={item.product.id} className="flex items-center justify-between gap-3 bg-slate-900/40 p-3 rounded-xl border border-slate-800/40 relative overflow-hidden group">
                  <div className="absolute inset-y-0 left-0 w-1 bg-primary/0 group-hover:bg-primary transition-colors"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 truncate">{item.product.name}</p>
                    <p className="text-xs font-bold text-primary">S/. {(item.product.price * item.quantity).toFixed(2)}</p>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-slate-950/60 p-1 rounded-lg border border-slate-800/60">
                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded text-slate-400 hover:text-red-400" onClick={() => updateQuantity(item.product.id, -1)}>
                      {item.quantity === 1 ? <Trash2 className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                    </Button>
                    <span className="w-6 text-center text-sm font-semibold text-slate-200">{item.quantity}</span>
                    <Button variant="ghost" size="icon" className="h-6 w-6 rounded text-slate-400 hover:text-emerald-400" onClick={() => updateQuantity(item.product.id, 1)}>
                      <Plus className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
             ))
          )}
        </div>

        {/* Checkout Summary */}
        <div className="p-5 border-t border-slate-800/50 bg-slate-950/80 backdrop-blur z-10 space-y-4">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-400">
              <span>Subtotal</span>
              <span>S/. {subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>IGV (18%)</span>
              <span>S/. {taxes.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg text-slate-100 pt-2 border-t border-slate-800/50">
              <span>Total</span>
              <span className="text-primary">S/. {total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button 
              variant="outline" 
              className="rounded-xl border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300 h-12" 
              disabled={cart.length === 0 || isCheckingOut}
              onClick={() => handleCheckout("Tarjeta")}
            >
              {isCheckingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <><CreditCard className="w-4 h-4 mr-2" />Tarjeta</>}
            </Button>
            <Button 
              className="rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-[0_0_20px_rgba(59,130,246,0.3)] h-12" 
              disabled={cart.length === 0 || isCheckingOut}
              onClick={() => handleCheckout("Efectivo")}
            >
              {isCheckingOut ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Banknote className="w-4 h-4 mr-2" />Efectivo</>}
            </Button>
          </div>
        </div>
      </div>

      {/* Custom Global Error Overlay */}
      {checkoutError && (
        <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 bg-red-500/90 text-white px-6 py-3 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md border border-red-500/50 animate-in slide-in-from-top-10 fade-in">
          <AlertCircle className="w-5 h-5" />
          <p className="font-semibold">{checkoutError}</p>
        </div>
      )}

      {/* Success Modal Screen Overlay */}
      {showSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-slate-900 border border-slate-700 p-8 rounded-3xl max-w-sm w-full shadow-2xl flex flex-col items-center text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h2 className="text-2xl font-bold text-slate-100 mb-2">Venta Procesada</h2>
            <p className="text-slate-400 mb-6">El recibo ha sido guardado en la base de datos correctamente.</p>
            
            <div className="w-full bg-slate-950/50 rounded-xl p-4 mb-2 border border-slate-800/50">
              <div className="flex justify-between items-center text-sm mb-1 text-slate-300">
                <span>Método</span>
                <span className="font-medium flex items-center gap-1.5">
                  {successData?.method === "Tarjeta" ? <CreditCard className="w-4 h-4 text-blue-400"/> : <Banknote className="w-4 h-4 text-emerald-400"/>}
                  {successData?.method}
                </span>
              </div>
              <div className="flex justify-between items-center text-lg font-bold text-primary mt-2 pt-2 border-t border-slate-800/50">
                <span>Total Cobrado</span>
                <span>S/. {successData?.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
