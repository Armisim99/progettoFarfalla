import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Info from "./pages/Info";
import ConfigLotti from "./pages/ConfigLotti";
import CalendarPage from "./pages/Calendar";
import MissingPatchList from "./pages/MissingPatchList";
import PatchPlan from "./pages/PatchPlan";
import QualysPatchExport from "./pages/QualysPatchExport";
import SidebarLayout from "./components/SidebarLayout"; // Importa il nuovo layout

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* SidebarLayout avvolge tutte le rotte principali */}
          <Route element={<SidebarLayout />}>
            <Route path="/" element={<Index />} />
            <Route path="/info" element={<Info />} />
            <Route path="/config-lotti" element={<ConfigLotti />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/missing-patch-list" element={<MissingPatchList />} />
            <Route path="/patch-plan" element={<PatchPlan />} />
            <Route path="/qualys-patch-export" element={<QualysPatchExport />} />
          </Route>
          
          {/* La rotta 404 rimane fuori dal layout principale */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;