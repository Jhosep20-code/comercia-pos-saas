import { redirect } from "next/navigation";

export default function Home() {
  // En una app SaaS, la raíz suele redirigir al login o al dashboard.
  // Como construimos la página de Login en el requerimiento, redirigiremos allí.
  redirect("/login");
}
