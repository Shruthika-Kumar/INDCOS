import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  Users,
  Leaf,
  Package,
  TrendingUp,
  Clock,
  AlertTriangle,
  CheckCircle,
  DollarSign,
  Activity,
  Calendar,
  Target,
  Truck
} from "lucide-react";

export function Dashboard() {
  const { data: report } = useQuery({ 
    queryKey: ['reportSummary'], 
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:4000/api/reports');
        return await response.json();
      } catch (error) {
        console.error('Error fetching reports:', error);
        return null;
      }
    },
    retry: false,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    refetchOnWindowFocus: true
  });
  
  const { data: workers } = useQuery({ 
    queryKey: ['workersCount'], 
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:4000/api/workers');
        return await response.json();
      } catch (error) {
        console.error('Error fetching workers:', error);
        return null;
      }
    },
    retry: false,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    refetchOnWindowFocus: true
  });
  
  const { data: inventory } = useQuery({ 
    queryKey: ['inventoryCount'], 
    queryFn: async () => {
      try {
        const response = await fetch('http://localhost:4000/api/inventory');
        return await response.json();
      } catch (error) {
        console.error('Error fetching inventory:', error);
        return null;
      }
    },
    retry: false,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
    refetchOnWindowFocus: true
  });

const recentActivities = [
  { id: 1, type: "leaf_collection", message: "Field A collected 450kg of tea leaves", time: "10 mins ago", icon: Leaf, color: "text-success" },
  { id: 2, type: "order", message: "New order #ORD-2024-001 received", time: "25 mins ago", icon: Truck, color: "text-primary" },
  { id: 3, type: "maintenance", message: "Machine #3 maintenance completed", time: "1 hour ago", icon: CheckCircle, color: "text-success" },
  { id: 4, type: "alert", message: "Low stock alert: Fertilizer Type A", time: "2 hours ago", icon: AlertTriangle, color: "text-warning" }
];

const quickActions = [
  { title: "Add Worker Attendance", icon: Users, href: "/attendance", color: "bg-primary" },
  { title: "Record Leaf Collection", icon: Leaf, href: "/leaf-collection", color: "bg-success" },
  { title: "Check Inventory", icon: Package, href: "/inventory", color: "bg-warning" },
  { title: "View Orders", icon: Truck, href: "/orders", color: "bg-earth-brown" }
];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Factory Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back! Here's what's happening at IndcoServe Tea Factory today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Workers</CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report?.present ?? '-'}</div>
            <p className="text-xs text-muted-foreground">of {(workers || []).length} total workers</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
            <Leaf className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report?.totalCollection ?? '-'}kg</div>
            <p className="text-xs text-muted-foreground">
              +15% from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active POs</CardTitle>
            <Package className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{report?.orders ?? '-'}</div>
            <p className="text-xs text-muted-foreground">
              2 urgent deliveries
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue (Week)</CardTitle>
            <DollarSign className="h-4 w-4 text-earth-brown" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(report?.poValue || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">PO value (this month)</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" />
              Quick Actions
            </CardTitle>
            <CardDescription>Frequently used operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start h-12 border border-border/50 hover:bg-muted/50"
                asChild
              >
                <a href={action.href}>
                  <div className={`p-2 rounded-md mr-3 ${action.color}`}>
                    <action.icon className="h-4 w-4 text-white" />
                  </div>
                  {action.title}
                </a>
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card className="border-0 shadow-card lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Recent Activities
            </CardTitle>
            <CardDescription>Latest updates across all modules</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className={`p-1.5 rounded-md bg-background ${activity.color}`}>
                    <activity.icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{activity.message}</p>
                    <p className="text-xs text-muted-foreground">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-l-4 border-l-destructive border-0 shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              Critical Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                 <span className="text-sm">Low Stock Items</span>
                 <Badge variant="destructive">{Array.isArray(inventory) ? inventory.filter((i:any) => i && i.status !== 'adequate').length : 0}</Badge>
              </div>
              <div className="flex items-center justify-between">
                 <span className="text-sm">Overdue Tasks</span>
                 <Badge variant="destructive">0</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-warning border-0 shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-warning" />
              Pending Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Wage Calculations</span>
                <Badge variant="outline">5</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Report Generation</span>
                <Badge variant="outline">2</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-success border-0 shadow-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" />
              Completed Today
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm">Attendance Logged</span>
                <Badge variant="outline" className="border-success text-success">✓</Badge>
              </div>
              <div className="flex items-center justify-between">
                 <span className="text-sm">POs Processed</span>
                 <Badge variant="outline" className="border-success text-success">{report?.orders ?? '-'}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}