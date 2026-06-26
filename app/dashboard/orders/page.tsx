"use client";

import { useState, useEffect } from "react";
import { Search, Receipt, CreditCard, Banknote, Eye, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/lib/supabase";

type Order = {
  id: string;
  created_at: string;
  total: number;
  payment_method: string;
  profiles: { full_name: string } | null;
};

type OrderItem = {
  quantity: number;
  unit_price: number;
  subtotal: number;
  products: { name: string } | null;
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user) return;

    // Con RLS, supabase.from('orders') ya filtra por tenant de forma segura
    const { data, error } = await supabase
      .from('orders')
      .select('id, created_at, total, payment_method, profiles(full_name)')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as unknown as Order[]);
    } else if (error) {
      console.error("Error fetching orders:", error);
    }
    setIsLoading(false);
  };

  const viewDetails = async (order: Order) => {
    setSelectedOrder(order);
    setIsLoadingItems(true);
    setOrderItems([]);
    
    // Traer los subitems del ticket actual
    const { data, error } = await supabase
      .from('order_items')
      .select('quantity, unit_price, subtotal, products(name)')
      .eq('order_id', order.id);

    if (!error && data) {
      setOrderItems(data as unknown as OrderItem[]);
    } else {
      console.error("Error fetching order items:", error);
    }
    setIsLoadingItems(false);
  };

  const filteredOrders = orders.filter(o => 
    o.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handlePrint = () => {
    if (!selectedOrder) return;

    const receiptContent = `
      <html>
        <head>
          <title>Recibo #${selectedOrder.id.split('-')[0].toUpperCase()}</title>
          <style>
            @media print {
              body { width: 80mm; margin: 0 auto; padding: 0; font-family: monospace; color: black; background: white; }
            }
            body { font-family: monospace; padding: 20px; font-size: 14px; max-width: 80mm; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 15px; border-bottom: 1px dashed black; padding-bottom: 10px; }
            .title { font-size: 20px; font-weight: bold; margin: 0 0 5px 0; }
            .subtitle { font-size: 12px; margin: 0; color: #333; }
            .details { margin-bottom: 15px; font-size: 12px; }
            .details p { margin: 2px 0; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 12px; }
            .table th, .table td { text-align: left; padding: 4px 0; border-bottom: 1px dashed #ccc; }
            .table th.right, .table td.right { text-align: right; }
            .total-section { margin-top: 15px; text-align: right; font-size: 16px; font-weight: bold; border-top: 1px dashed black; padding-top: 10px; }
            .footer { text-align: center; margin-top: 25px; font-size: 12px; color: #555; }
          </style>
        </head>
        <body>
          <div class="header">
            <p class="title">TIENDA VIRTUAL</p>
            <p class="subtitle">Recibo de Venta (Copia)</p>
          </div>
          <div class="details">
            <p><strong>Ticket:</strong> #${selectedOrder.id.split('-')[0].toUpperCase()}</p>
            <p><strong>Fecha:</strong> ${new Date(selectedOrder.created_at).toLocaleString()}</p>
            <p><strong>Cajero:</strong> ${selectedOrder.profiles?.full_name || 'Cajero Local'}</p>
            <p><strong>Método:</strong> ${selectedOrder.payment_method === 'card' ? 'Tarjeta' : 'Efectivo'}</p>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Cant</th>
                <th>Producto</th>
                <th class="right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${orderItems.map(item => `
                <tr>
                  <td>${item.quantity}</td>
                  <td>${item.products?.name || 'Articulo'}</td>
                  <td class="right">${item.subtotal.toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          <div class="total-section">
            TOTAL (S/.): ${selectedOrder.total.toFixed(2)}
          </div>
          <div class="footer">
            <p>¡Gracias por su compra!</p>
            <p>Esta es una representación del ticket original guardado en nuestro POS.</p>
          </div>
          <script>
            window.onload = function() { 
              setTimeout(function() { 
                window.print(); 
                window.close();
              }, 250);
            }
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (printWindow) {
      printWindow.document.write(receiptContent);
      printWindow.document.close();
    }
  };

  return (
    <div className="space-y-6 relative">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Historial de Ventas</h1>
          <p className="text-slate-400 mt-1">Revisa los recibos y detalle de las ventas procesadas en el TPV.</p>
        </div>
      </div>

      <Card className="glass border-slate-800/60 shadow-xl overflow-hidden relative">
        <div className="absolute inset-0 bg-primary/5 rounded-full blur-[100px] pointer-events-none -mt-48"></div>
        
        <CardHeader className="border-b border-slate-800/50 pb-4 relative z-10 flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-xl">Todas las Órdenes</CardTitle>
            <CardDescription className="text-slate-400 mt-1">Mostrando {orders.length} tickets registrados.</CardDescription>
          </div>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input 
              placeholder="Buscar por ID..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-slate-900/50 border-slate-800 rounded-lg focus-visible:ring-primary h-9"
            />
          </div>
        </CardHeader>
        
        <CardContent className="p-0 relative z-10">
          <div className="w-full overflow-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-400 bg-slate-900/40 uppercase border-b border-slate-800/50">
                <tr>
                  <th className="px-6 py-4 font-medium">ID Ticket</th>
                  <th className="px-6 py-4 font-medium">Fecha y Hora</th>
                  <th className="px-6 py-4 font-medium">Cajero</th>
                  <th className="px-6 py-4 font-medium">Método</th>
                  <th className="px-6 py-4 font-medium">Total</th>
                  <th className="px-6 py-4 font-medium text-right">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50 text-slate-300">
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                      Cargando historial de ventas desde la nube...
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                      No hay ventas registradas. Las ventas generadas en el TPV aparecerán aquí.
                    </td>
                  </tr>
                ) : filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-900/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs text-slate-400">{order.id.split('-')[0].toUpperCase()}</td>
                    <td className="px-6 py-4">{new Date(order.created_at).toLocaleString()}</td>
                    <td className="px-6 py-4 text-slate-200">{order.profiles?.full_name || 'Desconocido'}</td>
                    <td className="px-6 py-4">
                      {order.payment_method === 'card' ? (
                        <span className="flex items-center gap-1.5 text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded w-fit text-xs border border-blue-500/20 font-medium">
                          <CreditCard className="w-3.5 h-3.5" /> Tarjeta
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded w-fit text-xs border border-emerald-500/20 font-medium">
                          <Banknote className="w-3.5 h-3.5" /> Efectivo
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-100">S/. {order.total.toFixed(2)}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="sm" onClick={() => viewDetails(order)} className="text-slate-400 hover:text-primary hover:bg-primary/10">
                        <Eye className="w-4 h-4 mr-2" />
                        Ver
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Recibo Modal Overlay */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in transition-all">
          <div className="bg-slate-950 border border-slate-800 w-full max-w-lg rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95">
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/50">
              <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                <Receipt className="w-5 h-5 text-primary" />
                Recibo #{selectedOrder.id.split('-')[0].toUpperCase()}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setSelectedOrder(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="flex justify-between text-sm text-slate-400 items-center">
                <div className="space-y-1">
                  <p>Fecha: <span className="text-slate-200">{new Date(selectedOrder.created_at).toLocaleDateString()} {new Date(selectedOrder.created_at).toLocaleTimeString()}</span></p>
                  <p>Cajero: <span className="text-slate-200">{selectedOrder.profiles?.full_name}</span></p>
                </div>
                <div className="text-right">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold border ${selectedOrder.payment_method === 'card' ? 'text-blue-400 bg-blue-500/10 border-blue-500/20' : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'}`}>
                    {selectedOrder.payment_method === 'card' ? <CreditCard className="w-4 h-4" /> : <Banknote className="w-4 h-4" />}
                    {selectedOrder.payment_method === 'card' ? 'TARJETA' : 'EFECTIVO'}
                  </span>
                </div>
              </div>

              <div className="border border-slate-800 rounded-lg overflow-hidden relative">
                <table className="w-full text-sm">
                  <thead className="bg-slate-900/50 text-slate-400 text-xs">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium border-b border-slate-800">Cant.</th>
                      <th className="px-4 py-3 text-left font-medium border-b border-slate-800">Producto</th>
                      <th className="px-4 py-3 text-right font-medium border-b border-slate-800">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50 text-slate-200">
                    {isLoadingItems ? (
                      <tr><td colSpan={3} className="text-center py-8"><Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-500 mb-2"/><span className="text-slate-500 text-xs">Cargando productos...</span></td></tr>
                    ) : (
                      orderItems.map((item, idx) => (
                        <tr key={idx} className="bg-slate-900/20">
                          <td className="px-4 py-3 text-center w-16 bg-slate-900/50">{item.quantity}</td>
                          <td className="px-4 py-3 font-medium">{item.products?.name || 'Producto Desconocido'} <span className="text-xs text-slate-500 block">S/. {item.unit_price.toFixed(2)} c/u</span></td>
                          <td className="px-4 py-3 text-right font-semibold text-slate-300">S/. {item.subtotal.toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="border border-primary/20 bg-primary/5 rounded-xl p-4 flex justify-between items-center shadow-[inset_0_0_20px_rgba(59,130,246,0.05)]">
                <span className="text-slate-300 font-medium">Total Pagado:</span>
                <span className="text-2xl font-bold text-primary">S/. {selectedOrder.total.toFixed(2)}</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-950 border-t border-slate-800 text-center flex gap-3">
              <Button variant="outline" className="flex-1 border-slate-700 bg-transparent text-slate-300 hover:text-white hover:bg-slate-800" onClick={() => setSelectedOrder(null)}>
                Cerrar Detalle
              </Button>
              <Button className="flex-1 bg-primary hover:bg-primary/90 text-white font-semibold" onClick={handlePrint} disabled={isLoadingItems}>
                Imprimir Recibo
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
