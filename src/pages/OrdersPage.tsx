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
import { useQuery } from "@tanstack/react-query";
import { apiService } from "@/lib/api";
import {
  Truck,
  Package,
  MapPin,
  Clock,
  CheckCircle,
  FileText,
  Search,
  Plus,
  Phone
} from "lucide-react";

// API function to fetch orders from backend
const fetchOrders = async () => {
  const response = await apiService.getOrders();
  return response.data;
};

// Mock data for delivery tracking (keeping this as mock for now)
const deliveryTracking = [
  { orderId: "ORD-2024-002", status: "In Transit", location: "Highway NH-48", eta: "2 hours", driver: "Ramesh Kumar" },
  { orderId: "ORD-2024-005", status: "Loading", location: "Factory Dispatch", eta: "1 hour", driver: "Suresh Patel" }
];

export default function OrdersPage() {
  const { toast } = useToast();
  const [customer, setCustomer] = useState("");
  const [product, setProduct] = useState("");
  const [quantity, setQuantity] = useState("");

  // Fetch orders from backend using React Query
  const { data: orders = [], isLoading, error } = useQuery({
    queryKey: ['orders'],
    queryFn: fetchOrders,
  });

  const handleCreateOrder = () => {
    if (!customer || !product || !quantity) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Success",
      description: "Order created successfully and invoice generated",
    });

    setCustomer("");
    setProduct("");
    setQuantity("");
  };

  const pendingOrders = orders.filter(order => order.status === "pending" || order.status === "processing").length;
  const totalValue = orders.reduce((sum, order) => sum + (order.value || 0), 0);
  const dispatchedToday = orders.filter(order => order.status === "dispatched").length;

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-muted-foreground">Loading orders...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-destructive">Error loading orders. Please check if the backend is running.</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-2"
              variant="outline"
            >
              Retry
            </Button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Order & Supply Chain Monitoring</h1>
            <p className="text-muted-foreground mt-1">Track orders from processing to delivery with automated updates</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <FileText className="h-4 w-4 mr-2" />
              Generate Invoice
            </Button>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              New Order
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingOrders}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting processing
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Dispatched Today</CardTitle>
              <Truck className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{dispatchedToday}</div>
              <p className="text-xs text-muted-foreground">
                Orders in transit
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Order Value</CardTitle>
              <Package className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{(totalValue / 1000).toFixed(0)}K</div>
              <p className="text-xs text-muted-foreground">
                Current pipeline
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">On-time Delivery</CardTitle>
              <CheckCircle className="h-4 w-4 text-earth-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">94%</div>
              <p className="text-xs text-muted-foreground">
                This month's rate
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="orders">All Orders</TabsTrigger>
            <TabsTrigger value="tracking">Live Tracking</TabsTrigger>
            <TabsTrigger value="create">Create Order</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Order Management
                </CardTitle>
                <CardDescription>Track all orders from creation to delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search orders..." className="pl-10" />
                    </div>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="dispatched">Dispatched</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Orders ({orders.length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {orders.map((order) => (
                        <div key={order.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{order.id}</div>
                              <div className="text-sm text-muted-foreground">{order.customer}</div>
                            </div>
                            <div>
                              <div className="font-medium">{order.product}</div>
                              <div className="text-sm text-muted-foreground">{order.quantity} kg</div>
                            </div>
                            <Badge variant="outline" className="text-xs">
                              <MapPin className="h-3 w-3 mr-1" />
                              {order.location}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold">₹{order.value.toLocaleString()}</div>
                              <div className="text-xs text-muted-foreground">Due: {order.delivery}</div>
                            </div>
                            <Badge 
                              variant={
                                order.status === "delivered" ? "default" :
                                order.status === "dispatched" ? "secondary" :
                                order.status === "processing" ? "outline" : "destructive"
                              }
                              className={
                                order.status === "delivered" ? "bg-success text-success-foreground" :
                                order.status === "dispatched" ? "bg-primary text-primary-foreground" : ""
                              }
                            >
                              {order.status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tracking" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5 text-primary" />
                  Live Delivery Tracking
                </CardTitle>
                <CardDescription>Real-time tracking of dispatched orders</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {deliveryTracking.map((tracking) => (
                    <div key={tracking.orderId} className="p-4 rounded-lg border border-border/50 bg-card">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">{tracking.orderId}</Badge>
                          <Badge 
                            variant="secondary"
                            className="bg-primary text-primary-foreground"
                          >
                            {tracking.status}
                          </Badge>
                        </div>
                        <Button variant="outline" size="sm">
                          <Phone className="h-4 w-4 mr-2" />
                          Call Driver
                        </Button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <div className="text-sm text-muted-foreground">Current Location</div>
                          <div className="font-medium">{tracking.location}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">ETA</div>
                          <div className="font-medium">{tracking.eta}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Driver</div>
                          <div className="font-medium">{tracking.driver}</div>
                        </div>
                      </div>

                      <div className="mt-4">
                        <div className="w-full bg-muted/30 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-primary to-success h-2 rounded-full transition-all duration-300"
                            style={{ width: tracking.status === "Loading" ? "25%" : "75%" }}
                          ></div>
                        </div>
                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                          <span>Dispatched</span>
                          <span>In Transit</span>
                          <span>Delivered</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="create" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  Create New Order
                </CardTitle>
                <CardDescription>Generate orders with automated invoice creation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customer">Customer Name *</Label>
                    <Input
                      id="customer"
                      placeholder="Enter customer name"
                      value={customer}
                      onChange={(e) => setCustomer(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="product">Product *</Label>
                    <Select value={product} onValueChange={setProduct}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="green-tea">Premium Green Tea</SelectItem>
                        <SelectItem value="black-tea">Black Tea Premium</SelectItem>
                        <SelectItem value="earl-grey">Premium Earl Grey</SelectItem>
                        <SelectItem value="mixed-blend">Mixed Tea Blend</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity (kg) *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder="Enter quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="delivery-date">Delivery Date</Label>
                    <Input
                      id="delivery-date"
                      type="date"
                      defaultValue="2024-01-30"
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-2">Automated Processing:</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <span>Auto invoice generation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span>Dispatch scheduling</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning"></div>
                      <span>Customer notifications</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                      <span>Delivery tracking setup</span>
                    </div>
                  </div>
                </div>

                {customer && product && quantity && (
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <h4 className="font-medium mb-2 text-primary">Order Preview:</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Customer:</span>
                        <span className="ml-2 font-medium">{customer}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Product:</span>
                        <span className="ml-2 font-medium">{product}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Quantity:</span>
                        <span className="ml-2 font-medium">{quantity} kg</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Estimated Value:</span>
                        <span className="ml-2 font-medium">₹{(parseInt(quantity || "0") * 90).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full" onClick={handleCreateOrder}>
                  <FileText className="h-4 w-4 mr-2" />
                  Create Order & Generate Invoice
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}