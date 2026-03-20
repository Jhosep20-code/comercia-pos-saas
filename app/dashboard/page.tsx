"use client";

import { DollarSign, ShoppingBag, Users, Activity, BarChart3 } from "lucide-react";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function DashboardOverviewPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-100">Vista General</h1>
          <p className="text-slate-400 mt-1">Monitorea el rendimiento de tu negocio en tiempo real.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Ventas del Día"
          value="S/. 1,245.00"
          description="Comparado con ayer"
          icon={DollarSign}
          trend="up"
          trendValue="+14%"
        />
        <MetricCard
          title="Órdenes Activas"
          value="24"
          description="En preparación o tránsito"
          icon={ShoppingBag}
          trend="up"
          trendValue="+5%"
        />
        <MetricCard
          title="Nuevos Clientes"
          value="12"
          description="En los últimos 7 días"
          icon={Users}
          trend="neutral"
          trendValue="0%"
        />
        <MetricCard
          title="Tasa de Conversión"
          value="3.2%"
          description="Basado en visitas a la tienda"
          icon={Activity}
          trend="down"
          trendValue="-1.1%"
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7 mt-8">
        <Card className="col-span-4 lg:col-span-4 glass border-slate-800/60 shadow-xl overflow-hidden relative">
           <div className="absolute inset-0 bg-primary/5 rounded-full blur-[120px]"></div>
          <CardHeader className="relative z-10 border-b border-slate-800/50 pb-5">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary" />
              Ingresos por Mes
            </CardTitle>
            <CardDescription className="text-slate-400">Resumen de ventas del año en curso.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 relative z-10">
            {/* Bar Chart Placeholder */}
            <div className="h-[300px] w-full flex items-end justify-between gap-4 py-4 mt-4">
              {[40, 70, 45, 90, 65, 55, 80, 100, 60, 40, 85, 75].map((height, i) => (
                <div key={i} className="w-full relative group">
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                    S/. {(height * 120).toFixed(0)}
                  </div>
                  <div 
                    className="w-full bg-slate-800/50 hover:bg-primary/80 transition-all rounded-t-sm" 
                    style={{ height: `${height}%` }}
                  ></div>
                </div>
              ))}
            </div>
            <div className="flex justify-between w-full text-xs text-slate-500 mt-2 border-t border-slate-800 pt-3">
              <span>Ene</span><span>Feb</span><span>Mar</span><span>Abr</span>
              <span>May</span><span>Jun</span><span>Jul</span><span>Ago</span>
              <span>Sep</span><span>Oct</span><span>Nov</span><span>Dic</span>
            </div>
          </CardContent>
        </Card>

        {/* Placeholder for Recent Orders or Activity */}
        <Card className="col-span-3 lg:col-span-3 glass border-slate-800/60 shadow-xl">
          <CardHeader className="border-b border-slate-800/50 pb-5">
            <CardTitle className="text-xl font-bold">Ventas Recientes</CardTitle>
            <CardDescription className="text-slate-400">Últimas transacciones completadas.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            {[1, 2, 3, 4, 5].map((_, index) => (
               <div key={index} className="flex items-center justify-between">
                 <div className="flex items-center gap-4">
                   <div className="w-10 h-10 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800 text-primary">
                     <DollarSign className="w-4 h-4" />
                   </div>
                   <div>
                     <p className="text-sm font-medium leading-none">Venta #${(index + 1).toString().padStart(4, '0')}</p>
                     <p className="text-sm text-slate-400">Hace {(index + 1) * 2} horas</p>
                   </div>
                 </div>
                 <div className="ml-auto font-bold text-emerald-400">
                   +S/. {(35 * (4 - index)).toFixed(2)}
                 </div>
               </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
