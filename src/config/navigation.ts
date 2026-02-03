import { Home, Settings, Calendar, ListChecks, FileText, Download, Info } from "lucide-react";

export interface NavItem {
  title: string;
  href: string;
  icon: React.ElementType;
}

export const navItems: NavItem[] = [
  {
    title: "Gestione Baseline",
    href: "/",
    icon: Home,
  },
  {
    title: "Configurazione Lotti",
    href: "/config-lotti",
    icon: Settings,
  },
  {
    title: "Calendario Patching",
    href: "/calendar",
    icon: Calendar,
  },
  {
    title: "Lista Patch Mancanti",
    href: "/missing-patch-list",
    icon: ListChecks,
  },
  {
    title: "Piano di Patching",
    href: "/patch-plan",
    icon: FileText,
  },
  {
    title: "Esportazione Qualys",
    href: "/qualys-patch-export",
    icon: Download,
  },
  {
    title: "Info",
    href: "/info",
    icon: Info,
  },
];