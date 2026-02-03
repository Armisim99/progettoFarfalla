import React from "react";
import { Link, useLocation } from "react-router-dom";
import { navItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <div className="flex flex-col h-full p-4 bg-sidebar dark:bg-sidebar-background border-r border-sidebar-border dark:border-sidebar-border shadow-lg">
      <div className="mb-6 px-2">
        <h2 className="text-2xl font-bold text-sidebar-primary dark:text-sidebar-primary-foreground">
          Patch Manager
        </h2>
      </div>
      
      <Separator className="mb-4 bg-sidebar-border dark:bg-sidebar-border" />

      <nav className="flex-1 space-y-2 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.href;
          const Icon = item.icon;

          return (
            <Link key={item.title} to={item.href} className="block">
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start h-11 px-4 rounded-xl transition-all duration-200",
                  "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                  isActive
                    ? "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary/90"
                    : ""
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                <span className="font-medium">{item.title}</span>
              </Button>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;