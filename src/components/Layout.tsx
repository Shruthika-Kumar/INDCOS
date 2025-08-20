import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./AppSidebar";
import { Bell, User, Search, LogOut, AlertTriangle, Info, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { apiService } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { useOnClickOutside } from "@/hooks/use-on-click-outside";
import { useMidnightRefresh } from "@/hooks/use-midnight-refresh";

interface LayoutProps {
  children: React.ReactNode;
}

interface Notification {
  id: string;
  type: 'critical' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  time: string;
  acknowledged: boolean;
  module: string;
}

export function Layout({ children }: LayoutProps) {
  const [username, setUsername] = useState<string>('Admin User');
  const [role, setRole] = useState<string>('Factory Manager');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  
  useOnClickOutside(notificationRef, () => setShowNotifications(false));
  
  // Use the midnight refresh hook to reload the page at midnight
  useMidnightRefresh();
  
  useEffect(() => {
    const fetchUserInfo = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const userData = await apiService.me(token);
          if (userData.user) {
            setUsername(userData.user.username);
            setRole('Factory Manager'); // Default role since we don't have roles in the current system
          }
        } catch (error) {
          console.error('Failed to fetch user info:', error);
        }
      }
    };
    
    fetchUserInfo();
    fetchNotifications();
    
    // Refresh notifications every 5 minutes
    const notificationInterval = setInterval(fetchNotifications, 5 * 60 * 1000);
    
    return () => {
      clearInterval(notificationInterval);
    };
  }, []);
  
  const fetchNotifications = async () => {
    try {
      const data = await apiService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    }
  };
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    toast({
      title: 'Logged out',
      description: 'You have been successfully logged out',
    });
    navigate('/login');
  };
  
  const handleAcknowledge = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await apiService.acknowledgeNotification(id);
      setNotifications(notifications.map(n => 
        n.id === id ? { ...n, acknowledged: true } : n
      ));
      toast({
        title: 'Notification acknowledged',
        description: 'The notification has been marked as acknowledged',
      });
    } catch (error) {
      console.error('Failed to acknowledge notification:', error);
      toast({
        title: 'Error',
        description: 'Failed to acknowledge notification',
        variant: 'destructive',
      });
    }
  };
  
  const toggleNotifications = () => {
    setShowNotifications(!showNotifications);
  };
  
  const unacknowledgedCount = notifications.filter(n => !n.acknowledged).length;
  
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        
        <main className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-16 border-b border-border/50 bg-card/50 backdrop-blur-sm flex items-center justify-between px-6">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="h-8 w-8" />
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search modules, workers, orders..."
                  className="pl-10 w-80 bg-background/50"
                />
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="relative" ref={notificationRef}>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative"
                  onClick={toggleNotifications}
                >
                  <Bell className="h-5 w-5" />
                  {unacknowledgedCount > 0 && (
                    <span className="absolute -top-1 -right-1 h-5 w-5 bg-destructive rounded-full text-xs flex items-center justify-center text-white">
                      {unacknowledgedCount}
                    </span>
                  )}
                </Button>
                
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-md shadow-lg z-50 max-h-[70vh] overflow-y-auto">
                    <div className="p-3 border-b border-border flex items-center justify-between">
                      <h3 className="font-medium">Notifications</h3>
                      <Link to="/notifications" className="text-xs text-primary hover:underline" onClick={() => setShowNotifications(false)}>View All</Link>
                    </div>
                    
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-sm">
                        No notifications
                      </div>
                    ) : (
                      <div className="divide-y divide-border">
                        {notifications.slice(0, 5).map((notification) => (
                          <div key={notification.id} className="p-3 hover:bg-muted/30 transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 mt-1">
                                {notification.type === "critical" && <AlertTriangle className="h-4 w-4 text-destructive" />}
                                {notification.type === "warning" && <AlertTriangle className="h-4 w-4 text-warning" />}
                                {notification.type === "info" && <Info className="h-4 w-4 text-primary" />}
                                {notification.type === "success" && <CheckCircle className="h-4 w-4 text-success" />}
                              </div>
                              
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-1 mb-1">
                                  <h4 className="font-medium text-sm truncate">{notification.title}</h4>
                                  <Badge 
                                    variant={notification.type === "critical" ? "destructive" : 
                                            notification.type === "warning" ? "secondary" : 
                                            notification.type === "success" ? "default" : "outline"}
                                    className="text-[10px] px-1 py-0 h-4"
                                  >
                                    {notification.type}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground mb-1">{notification.message}</p>
                                <div className="flex items-center justify-between">
                                  <span className="text-[10px] text-muted-foreground">{notification.time}</span>
                                  {!notification.acknowledged && (
                                    <Button 
                                      variant="ghost" 
                                      size="sm" 
                                      className="h-6 text-xs"
                                      onClick={(e) => handleAcknowledge(notification.id, e)}
                                    >
                                      Acknowledge
                                    </Button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
              
              <div className="flex items-center gap-3 pl-3 border-l border-border/50">
                <div className="text-right">
                  <p className="text-sm font-medium">{username}</p>
                  <p className="text-xs text-muted-foreground">{role}</p>
                </div>
                <Button variant="ghost" size="icon">
                  <User className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout">
                  <LogOut className="h-5 w-5" />
                </Button>
              </div>
            </div>
          </header>
          
          {/* Main Content */}
          <div className="flex-1 p-6">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}