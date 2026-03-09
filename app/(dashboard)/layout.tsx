import Link from "next/link";
import { Newspaper, LayoutDashboard } from "lucide-react";

import { Button } from "@/components/ui/button";

const navItems = [
  {
    href: "/",
    label: "Dashboard",
    icon: LayoutDashboard,
  },
  {
    href: "/noticias",
    label: "Notícias",
    icon: Newspaper,
  },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 flex-col border-r bg-background p-4 md:flex">
        <div className="space-y-1 rounded-lg bg-muted/40 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
            Saquarema da Informação
          </p>
          <h2 className="text-lg font-semibold">CMS</h2>
        </div>

        <nav className="mt-6 space-y-2">
          {navItems.map((item) => (
            <Button
              key={item.href}
              variant="ghost"
              className="w-full justify-start gap-2"
              asChild
            >
              <Link href={item.href}>
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            </Button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}
