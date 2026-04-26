import { useEffect } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import CompanyProfile from "./pages/CompanyProfile.tsx";
import NotFound from "./pages/NotFound.tsx";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    const sendSize = () => {
      window.parent.postMessage({
        type: 'setHeight',
        height: document.body.scrollHeight
      }, '*');
      window.parent.postMessage({
        type: 'setWidth',
        width: document.documentElement.clientWidth
      }, '*');
    };

    sendSize();
    window.addEventListener('resize', sendSize);

    const observer = new ResizeObserver(sendSize);
    observer.observe(document.body);

    return () => {
      window.removeEventListener('resize', sendSize);
      observer.disconnect();
    };
  }, []);

  return (
    <div className="app-root">
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/company/:name" element={<CompanyProfile />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </QueryClientProvider>
    </div>
  );
};

export default App;
