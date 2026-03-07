import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider, 
  SidebarTrigger 
} from "@/components/ui/sidebar";
import { 
  ActivitySquare, 
  BarChart3, 
  Cpu, 
  Fingerprint, 
  Home, 
  UploadCloud, 
  Zap 
} from "lucide-react";

const navigationItems = [
  { title: "Home", url: "/", icon: Home },
  { title: "Dashboard", url: "/dashboard", icon: BarChart3 },
  { title: "Data Upload", url: "/upload", icon: UploadCloud },
  { title: "Batch Analysis", url: "/analysis", icon: ActivitySquare },
  { title: "Golden Signature", url: "/golden-signature", icon: Fingerprint },
  { title: "Recommendations", url: "/recommendations", icon: Zap },
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar className="border-r border-white/10 bg-card/50 backdrop-blur-xl">
      <SidebarContent>
        <div className="p-6 mb-2">
          <Link href="/" className="flex items-center gap-3 group transition-opacity hover:opacity-80">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/20 border border-primary/30 text-primary group-hover:bg-primary group-hover:text-white transition-colors shadow-lg shadow-primary/20">
              <Cpu className="h-6 w-6" />
            </div>
            <div className="flex flex-col">
              <span className="font-display font-bold text-lg leading-tight tracking-wide text-white">
                SmartBatch
              </span>
              <span className="text-[10px] uppercase tracking-widest text-primary font-semibold">
                AI Platform
              </span>
            </div>
          </Link>
        </div>
        
        <SidebarGroup>
          <SidebarGroupLabel className="text-muted-foreground/70 uppercase tracking-wider text-xs mb-2">
            System Modules
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2">
              {navigationItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    className={`
                      rounded-lg transition-all duration-200 
                      ${location === item.url 
                        ? 'bg-primary/10 text-primary hover:bg-primary/20 font-medium border border-primary/20' 
                        : 'text-muted-foreground hover:bg-white/5 hover:text-white border border-transparent'
                      }
                    `}
                  >
                    <Link href={item.url} className="flex items-center gap-3 px-3 py-2.5">
                      <item.icon className={`h-5 w-5 ${location === item.url ? 'text-primary' : 'opacity-70'}`} />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  const style = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "4.5rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="flex min-h-screen w-full bg-background text-foreground overflow-hidden">
        <AppSidebar />
        <div className="flex flex-col flex-1 w-full h-full max-h-screen overflow-hidden">
          <header className="flex h-16 items-center gap-4 border-b border-white/5 px-6 bg-card/30 backdrop-blur-md z-10 sticky top-0">
            <SidebarTrigger className="text-muted-foreground hover:text-white" />
            <div className="ml-auto flex items-center space-x-4">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20">
                <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-medium text-green-500 tracking-wide uppercase">System Online</span>
              </div>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 md:p-8 lg:p-10 scroll-smooth">
            <div className="max-w-7xl mx-auto w-full">
              {children}
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
