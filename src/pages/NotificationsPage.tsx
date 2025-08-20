import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  Bell,
  AlertTriangle,
  Info,
  CheckCircle,
  Clock,
  MessageSquare,
  Mail,
  Phone,
  Settings,
  X
} from "lucide-react";

// Mock data
const notifications = [
  { 
    id: 1, 
    type: "critical", 
    title: "Machine M004 Failure", 
    message: "Sorting Machine B has stopped working and needs immediate attention", 
    time: "5 minutes ago",
    acknowledged: false,
    module: "maintenance"
  },
  { 
    id: 2, 
    type: "warning", 
    title: "Low Stock Alert", 
    message: "Fertilizer Type A stock below minimum level (45kg remaining)", 
    time: "15 minutes ago",
    acknowledged: true,
    module: "inventory"
  },
  { 
    id: 3, 
    type: "info", 
    title: "Order Dispatched", 
    message: "Order ORD-2024-002 has been successfully dispatched to Delhi", 
    time: "2 hours ago",
    acknowledged: true,
    module: "orders"
  },
  { 
    id: 4, 
    type: "success", 
    title: "Wage Payment Completed", 
    message: "Monthly wage payment of ₹65,000 processed successfully", 
    time: "4 hours ago",
    acknowledged: true,
    module: "attendance"
  },
  { 
    id: 5, 
    type: "warning", 
    title: "High Absenteeism", 
    message: "Morning shift attendance only 85% - 8 workers absent", 
    time: "1 day ago",
    acknowledged: false,
    module: "attendance"
  }
];

const alertRules = [
  { id: 1, name: "Stock Level Alert", trigger: "Stock below minimum", enabled: true, channels: ["email", "sms"] },
  { id: 2, name: "Machine Failure", trigger: "Machine stops/errors", enabled: true, channels: ["email", "sms", "whatsapp"] },
  { id: 3, name: "Attendance Alert", trigger: "Absenteeism >20%", enabled: true, channels: ["email"] },
  { id: 4, name: "Order Delays", trigger: "Order overdue", enabled: false, channels: ["email"] },
  { id: 5, name: "Wage Payment Due", trigger: "Payment date approaching", enabled: true, channels: ["email", "sms"] }
];

const responseStats = {
  totalAlerts: 156,
  acknowledged: 142,
  avgResponseTime: "8.5 min",
  criticalAlerts: 12
};

export default function NotificationsPage() {
  const { toast } = useToast();
  const [selectedNotification, setSelectedNotification] = useState("");
  const [alertType, setAlertType] = useState("");
  const [message, setMessage] = useState("");

  const handleAcknowledge = (id: number) => {
    toast({
      title: "Alert Acknowledged",
      description: "Alert marked as acknowledged",
    });
  };

  const handleSendAlert = () => {
    if (!alertType || !message) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Success",
      description: "Manual alert sent successfully",
    });

    setAlertType("");
    setMessage("");
  };

  const unacknowledgedCount = notifications.filter(n => !n.acknowledged).length;
  const criticalCount = notifications.filter(n => n.type === "critical").length;

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Notifications & Alert Center</h1>
            <p className="text-muted-foreground mt-1">Central hub for system alerts with automated SMS/Email/WhatsApp notifications</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4 mr-2" />
              Alert Settings
            </Button>
            <Button size="sm">
              <Bell className="h-4 w-4 mr-2" />
              Send Manual Alert
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-destructive/5 to-destructive/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Unacknowledged</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{unacknowledgedCount}</div>
              <p className="text-xs text-muted-foreground">
                Need attention
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
              <Bell className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{criticalCount}</div>
              <p className="text-xs text-muted-foreground">
                High priority
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">91%</div>
              <p className="text-xs text-muted-foreground">
                Alerts acknowledged
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
              <Clock className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8.5min</div>
              <p className="text-xs text-muted-foreground">
                Response time
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="alerts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="alerts">Active Alerts</TabsTrigger>
            <TabsTrigger value="rules">Alert Rules</TabsTrigger>
            <TabsTrigger value="channels">Notification Channels</TabsTrigger>
            <TabsTrigger value="analytics">Response Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="alerts" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Alert Management Center
                </CardTitle>
                <CardDescription>View and manage all system alerts with acknowledgment tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Recent Alerts ({notifications.length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {notifications.map((notification) => (
                        <div key={notification.id} className="flex items-start gap-4 p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex-shrink-0 mt-1">
                            {notification.type === "critical" && <AlertTriangle className="h-5 w-5 text-destructive" />}
                            {notification.type === "warning" && <AlertTriangle className="h-5 w-5 text-warning" />}
                            {notification.type === "info" && <Info className="h-5 w-5 text-primary" />}
                            {notification.type === "success" && <CheckCircle className="h-5 w-5 text-success" />}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{notification.title}</h4>
                              <Badge 
                                variant={
                                  notification.type === "critical" ? "destructive" :
                                  notification.type === "warning" ? "secondary" :
                                  notification.type === "success" ? "default" : "outline"
                                }
                                className={
                                  notification.type === "success" ? "bg-success text-success-foreground" :
                                  notification.type === "info" ? "bg-primary text-primary-foreground" : ""
                                }
                              >
                                {notification.type}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                {notification.module}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                            <div className="text-xs text-muted-foreground">{notification.time}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            {notification.acknowledged ? (
                              <Badge variant="outline" className="border-success text-success">
                                ✓ Acknowledged
                              </Badge>
                            ) : (
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleAcknowledge(notification.id)}
                              >
                                Acknowledge
                              </Button>
                            )}
                            <Button variant="ghost" size="icon">
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rules" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  Alert Rule Configuration
                </CardTitle>
                <CardDescription>Configure automatic alert triggers and conditions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {alertRules.map((rule) => (
                    <div key={rule.id} className="flex items-center justify-between p-4 rounded-lg border border-border/50">
                      <div className="flex items-center gap-4">
                        <Switch checked={rule.enabled} />
                        <div>
                          <div className="font-medium">{rule.name}</div>
                          <div className="text-sm text-muted-foreground">{rule.trigger}</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4">
                        <div className="flex gap-1">
                          {rule.channels.includes("email") && (
                            <Badge variant="outline" className="text-xs">
                              <Mail className="h-3 w-3 mr-1" />
                              Email
                            </Badge>
                          )}
                          {rule.channels.includes("sms") && (
                            <Badge variant="outline" className="text-xs">
                              <Phone className="h-3 w-3 mr-1" />
                              SMS
                            </Badge>
                          )}
                          {rule.channels.includes("whatsapp") && (
                            <Badge variant="outline" className="text-xs">
                              <MessageSquare className="h-3 w-3 mr-1" />
                              WhatsApp
                            </Badge>
                          )}
                        </div>
                        <Button variant="ghost" size="sm">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Send Manual Alert */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  Send Manual Alert
                </CardTitle>
                <CardDescription>Create and send custom alerts to stakeholders</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="alert-type">Alert Type *</Label>
                    <Select value={alertType} onValueChange={setAlertType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select alert type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="warning">Warning</SelectItem>
                        <SelectItem value="info">Information</SelectItem>
                        <SelectItem value="success">Success</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="notification-channel">Notification Channels</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select channels" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Channels</SelectItem>
                        <SelectItem value="email">Email Only</SelectItem>
                        <SelectItem value="sms">SMS Only</SelectItem>
                        <SelectItem value="whatsapp">WhatsApp Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message">Alert Message *</Label>
                  <Input
                    id="message"
                    placeholder="Enter alert message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                <Button className="w-full" onClick={handleSendAlert}>
                  <Bell className="h-4 w-4 mr-2" />
                  Send Alert
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Email Settings */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    Email Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="email-enabled">Enable Email Alerts</Label>
                    <Switch id="email-enabled" defaultChecked />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Recipients</Label>
                    <div className="text-sm text-muted-foreground">
                      • admin@indcoserve.com<br/>
                      • supervisor@indcoserve.com<br/>
                      • manager@indcoserve.com
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="font-medium text-sm">Status: Active</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Last sent: 5 minutes ago
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* SMS Settings */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Phone className="h-5 w-5 text-primary" />
                    SMS Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="sms-enabled">Enable SMS Alerts</Label>
                    <Switch id="sms-enabled" defaultChecked />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Recipients</Label>
                    <div className="text-sm text-muted-foreground">
                      • +91 98765 11111<br/>
                      • +91 98765 22222<br/>
                      • +91 98765 33333
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-success/5 border border-success/20">
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle className="h-4 w-4 text-success" />
                      <span className="font-medium text-sm">Status: Active</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Credits: 450 remaining
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* WhatsApp Settings */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-primary" />
                    WhatsApp Notifications
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="whatsapp-enabled">Enable WhatsApp</Label>
                    <Switch id="whatsapp-enabled" />
                  </div>
                  
                  <div className="space-y-2">
                    <Label>Groups</Label>
                    <div className="text-sm text-muted-foreground">
                      • Factory Management<br/>
                      • Supervisors Group<br/>
                      • Emergency Alerts
                    </div>
                  </div>

                  <div className="p-3 rounded-lg bg-warning/5 border border-warning/20">
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-4 w-4 text-warning" />
                      <span className="font-medium text-sm">Status: Setup Required</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      WhatsApp Business API needed
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Response Time Analytics
                  </CardTitle>
                  <CardDescription>Alert acknowledgment and response metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <div className="text-2xl font-bold text-primary">{responseStats.avgResponseTime}</div>
                      <div className="text-xs text-muted-foreground">Avg Response Time</div>
                    </div>
                    
                    <div className="text-center p-3 rounded-lg bg-success/5 border border-success/20">
                      <div className="text-2xl font-bold text-success">91%</div>
                      <div className="text-xs text-muted-foreground">Acknowledgment Rate</div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <span className="font-medium">Critical Alerts</span>
                      <div className="text-right">
                        <div className="font-bold">{responseStats.criticalAlerts}</div>
                        <div className="text-xs text-muted-foreground">This month</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <span className="font-medium">Total Alerts</span>
                      <div className="text-right">
                        <div className="font-bold">{responseStats.totalAlerts}</div>
                        <div className="text-xs text-muted-foreground">This month</div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <span className="font-medium">Acknowledged</span>
                      <div className="text-right">
                        <div className="font-bold">{responseStats.acknowledged}</div>
                        <div className="text-xs text-muted-foreground">This month</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary" />
                    Alert Frequency by Module
                  </CardTitle>
                  <CardDescription>Which modules generate the most alerts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-destructive"></div>
                        <span className="font-medium">Machine Maintenance</span>
                      </div>
                      <span className="font-bold">35%</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-warning"></div>
                        <span className="font-medium">Inventory Management</span>
                      </div>
                      <span className="font-bold">28%</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        <span className="font-medium">Attendance System</span>
                      </div>
                      <span className="font-bold">22%</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-success"></div>
                        <span className="font-medium">Order Management</span>
                      </div>
                      <span className="font-bold">15%</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                    <h4 className="font-medium mb-2">Alert Insights:</h4>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div>• Most alerts occur during peak hours (10 AM - 2 PM)</div>
                      <div>• Machine maintenance alerts increased 15% this month</div>
                      <div>• Average resolution time improved by 23%</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}