import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Settings,
  Wrench,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  TrendingUp,
  Download,
  Plus,
  Cog
} from "lucide-react";

// Mock data
const machines = [
  { 
    id: "M001", 
    name: "Tea Processing Unit 1", 
    status: "operational", 
    lastService: "2024-01-15", 
    nextService: "2024-02-15",
    uptime: 98.5,
    priority: "medium"
  },
  { 
    id: "M002", 
    name: "Drying Machine A", 
    status: "maintenance", 
    lastService: "2024-01-20", 
    nextService: "2024-01-25",
    uptime: 85.2,
    priority: "high"
  },
  { 
    id: "M003", 
    name: "Packaging Unit 2", 
    status: "operational", 
    lastService: "2024-01-10", 
    nextService: "2024-02-10",
    uptime: 94.7,
    priority: "low"
  },
  { 
    id: "M004", 
    name: "Sorting Machine B", 
    status: "fault", 
    lastService: "2024-01-18", 
    nextService: "2024-01-22",
    uptime: 76.3,
    priority: "critical"
  }
];

const maintenanceSchedule = [
  { id: 1, machine: "M002", task: "Belt Replacement", technician: "Ramesh Tech", date: "2024-01-25", status: "scheduled" },
  { id: 2, machine: "M004", task: "Motor Repair", technician: "Suresh Mech", date: "2024-01-22", status: "in-progress" },
  { id: 3, machine: "M001", task: "Routine Service", technician: "Kumar Service", date: "2024-02-15", status: "scheduled" },
  { id: 4, machine: "M003", task: "Calibration Check", technician: "Automated", date: "2024-02-10", status: "scheduled" }
];

const spareParts = [
  { id: 1, name: "Conveyor Belt", stock: 5, minLevel: 2, cost: 15000 },
  { id: 2, name: "Motor Assembly", stock: 1, minLevel: 2, cost: 45000 },
  { id: 3, name: "Filter Cartridge", stock: 12, minLevel: 5, cost: 2500 },
  { id: 4, name: "Control Panel", stock: 0, minLevel: 1, cost: 25000 }
];

export default function MaintenancePage() {
  const { toast } = useToast();
  const [selectedMachine, setSelectedMachine] = useState("");
  const [maintenanceType, setMaintenanceType] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [technician, setTechnician] = useState("");

  const handleScheduleMaintenance = () => {
    if (!selectedMachine || !maintenanceType || !scheduledDate) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Success",
      description: "Maintenance scheduled with automatic reminders",
    });

    setSelectedMachine("");
    setMaintenanceType("");
    setScheduledDate("");
    setTechnician("");
  };

  const operationalMachines = machines.filter(m => m.status === "operational").length;
  const avgUptime = machines.reduce((sum, m) => sum + m.uptime, 0) / machines.length;
  const criticalAlerts = machines.filter(m => m.priority === "critical" || m.status === "fault").length;
  const lowStockParts = spareParts.filter(p => p.stock <= p.minLevel).length;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Machine Maintenance Scheduler</h1>
            <p className="text-muted-foreground mt-1">Plan machine servicing, track downtime, and manage spare parts automatically</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Schedule Service
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Operational</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{operationalMachines}</div>
              <p className="text-xs text-muted-foreground">
                Machines running
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Uptime</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgUptime.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                This month
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-destructive/5 to-destructive/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{criticalAlerts}</div>
              <p className="text-xs text-muted-foreground">
                Need immediate attention
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Parts</CardTitle>
              <Cog className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lowStockParts}</div>
              <p className="text-xs text-muted-foreground">
                Reorder required
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="machines" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="machines">Machine Status</TabsTrigger>
            <TabsTrigger value="schedule">Schedule Service</TabsTrigger>
            <TabsTrigger value="parts">Spare Parts</TabsTrigger>
            <TabsTrigger value="logs">Service Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="machines" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  Machine Status Overview
                </CardTitle>
                <CardDescription>Real-time machine health and maintenance tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Machines ({machines.length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {machines.map((machine) => (
                        <div key={machine.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{machine.name}</div>
                              <div className="text-sm text-muted-foreground">ID: {machine.id}</div>
                            </div>
                            <Badge 
                              variant={
                                machine.status === "operational" ? "default" :
                                machine.status === "maintenance" ? "secondary" : "destructive"
                              }
                              className={
                                machine.status === "operational" ? "bg-success text-success-foreground" :
                                machine.status === "maintenance" ? "bg-warning text-warning-foreground" : ""
                              }
                            >
                              {machine.status}
                            </Badge>
                            <Badge 
                              variant={
                                machine.priority === "critical" ? "destructive" :
                                machine.priority === "high" ? "secondary" : "outline"
                              }
                            >
                              {machine.priority}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold">{machine.uptime}%</div>
                              <div className="text-xs text-muted-foreground">Uptime</div>
                            </div>
                            <div className="text-right">
                              <div className="text-sm">Next: {machine.nextService}</div>
                              <div className="text-xs text-muted-foreground">Service due</div>
                            </div>
                            <div className="w-20">
                              <div className="w-full bg-muted/30 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-300 ${
                                    machine.uptime >= 95 ? "bg-success" :
                                    machine.uptime >= 85 ? "bg-warning" : "bg-destructive"
                                  }`}
                                  style={{ width: `${machine.uptime}%` }}
                                ></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="schedule" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Schedule Maintenance
                </CardTitle>
                <CardDescription>Plan machine servicing with automated reminders</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="machine">Machine *</Label>
                    <Select value={selectedMachine} onValueChange={setSelectedMachine}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select machine" />
                      </SelectTrigger>
                      <SelectContent>
                        {machines.map((machine) => (
                          <SelectItem key={machine.id} value={machine.id}>
                            {machine.name} ({machine.status})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="type">Maintenance Type *</Label>
                    <Select value={maintenanceType} onValueChange={setMaintenanceType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="routine">Routine Service</SelectItem>
                        <SelectItem value="repair">Repair Work</SelectItem>
                        <SelectItem value="calibration">Calibration</SelectItem>
                        <SelectItem value="replacement">Part Replacement</SelectItem>
                        <SelectItem value="upgrade">System Upgrade</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="date">Scheduled Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="technician">Assign Technician</Label>
                    <Select value={technician} onValueChange={setTechnician}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select technician" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ramesh">Ramesh Tech</SelectItem>
                        <SelectItem value="suresh">Suresh Mechanic</SelectItem>
                        <SelectItem value="kumar">Kumar Service</SelectItem>
                        <SelectItem value="auto">Automated System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-2">Automated Features:</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <span>SMS/Email reminders</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span>Auto-adjust production schedule</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning"></div>
                      <span>Maintenance log keeper</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                      <span>Downtime prediction</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full" onClick={handleScheduleMaintenance}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Maintenance
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle>Upcoming Maintenance Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {maintenanceSchedule.map((schedule) => (
                    <div key={schedule.id} className="flex items-center justify-between p-3 rounded-lg border border-border/50">
                      <div className="flex items-center gap-4">
                        <Badge variant="outline">{schedule.machine}</Badge>
                        <div>
                          <div className="font-medium">{schedule.task}</div>
                          <div className="text-sm text-muted-foreground">
                            {schedule.technician} • {schedule.date}
                          </div>
                        </div>
                      </div>
                      <Badge 
                        variant={
                          schedule.status === "in-progress" ? "default" : "secondary"
                        }
                        className={schedule.status === "in-progress" ? "bg-primary text-primary-foreground" : ""}
                      >
                        {schedule.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="parts" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Cog className="h-5 w-5 text-primary" />
                  Spare Parts Inventory
                </CardTitle>
                <CardDescription>Track spare parts with automatic reorder alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Spare Parts ({spareParts.length} items)
                    </div>
                    <div className="divide-y divide-border/50">
                      {spareParts.map((part) => (
                        <div key={part.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{part.name}</div>
                              <div className="text-sm text-muted-foreground">
                                Min Level: {part.minLevel} • Cost: ₹{part.cost.toLocaleString()}
                              </div>
                            </div>
                            <Badge 
                              variant={
                                part.stock === 0 ? "destructive" :
                                part.stock <= part.minLevel ? "secondary" : "default"
                              }
                              className={part.stock > part.minLevel ? "bg-success text-success-foreground" : ""}
                            >
                              {part.stock === 0 ? "Out of Stock" :
                               part.stock <= part.minLevel ? "Low Stock" : "In Stock"}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold">{part.stock}</div>
                              <div className="text-xs text-muted-foreground">Available</div>
                            </div>
                            {part.stock <= part.minLevel && (
                              <Button size="sm" variant="outline">
                                Reorder
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Maintenance History & Analytics
                </CardTitle>
                <CardDescription>MTTR, MTBF charts and maintenance cost trends</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">MTTR</CardTitle>
                      <CardDescription>Mean Time to Repair</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-primary">4.2 hrs</div>
                      <div className="text-sm text-success">-15% from last month</div>
                    </CardContent>
                  </Card>

                  <Card className="border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">MTBF</CardTitle>
                      <CardDescription>Mean Time Between Failures</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-success">168 hrs</div>
                      <div className="text-sm text-success">+8% improvement</div>
                    </CardContent>
                  </Card>

                  <Card className="border-border/50">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-base">Monthly Cost</CardTitle>
                      <CardDescription>Maintenance expenses</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold text-earth-brown">₹85K</div>
                      <div className="text-sm text-muted-foreground">Within budget</div>
                    </CardContent>
                  </Card>
                </div>

                <div className="mt-6 p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-3">Recent Maintenance Activities</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>M002 - Belt Replacement completed</span>
                      <span className="text-muted-foreground">2 hours ago</span>
                    </div>
                    <div className="flex justify-between">
                      <span>M001 - Routine service scheduled</span>
                      <span className="text-muted-foreground">1 day ago</span>
                    </div>
                    <div className="flex justify-between">
                      <span>M004 - Motor repair in progress</span>
                      <span className="text-muted-foreground">Current</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Conveyor Belt ordered (Low stock alert)</span>
                      <span className="text-muted-foreground">3 days ago</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}