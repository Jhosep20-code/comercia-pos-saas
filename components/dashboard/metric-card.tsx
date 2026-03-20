import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string;
  description: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
}

export function MetricCard({ title, value, description, icon: Icon, trend, trendValue }: MetricCardProps) {
  return (
    <Card className="glass border-slate-800/60 shadow-xl relative overflow-hidden group hover:border-primary/30 transition-colors">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-[50px] -mr-16 -mt-16 group-hover:bg-primary/20 transition-all"></div>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0 relative z-10">
        <CardTitle className="text-sm border-0 font-medium text-slate-400">
          {title}
        </CardTitle>
        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center border border-slate-800/50 shadow-inner group-hover:bg-primary/10 transition-colors">
          <Icon className="w-5 h-5 text-primary" />
        </div>
      </CardHeader>
      <CardContent className="relative z-10 space-y-1">
        <div className="text-3xl font-bold text-slate-100 tracking-tight">{value}</div>
        <div className="flex items-center text-xs text-slate-500">
          {trendValue && (
            <span className={cn(
              "mr-2 font-medium flex items-center",
              trend === "up" && "text-emerald-500",
              trend === "down" && "text-red-500",
              trend === "neutral" && "text-slate-400"
            )}>
              {trend === "up" && "↑"}
              {trend === "down" && "↓"}
              {trend === "neutral" && "-"}
              {" "}{trendValue}
            </span>
          )}
          {description}
        </div>
      </CardContent>
    </Card>
  );
}
