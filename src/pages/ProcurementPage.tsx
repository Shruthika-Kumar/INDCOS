import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/lib/api";
import {
  ShoppingCart,
  FileText,
  Star,
  Clock,
  DollarSign,
  TrendingUp,
  Mail,
  Download,
  Plus,
  Building
} from "lucide-react";

// Mock data
const purchaseOrders = [
  { 
    id: "PO-2024-001", 
    vendor: "Fertilizer Supplies Ltd", 
    items: "Organic Fertilizer", 
    quantity: 500, 
    value: 45000, 
    status: "pending", 
    date: "2024-01-20"
  },
  { 
    id: "PO-2024-002", 
    vendor: "Packaging Solutions", 
    items: "Tea Boxes", 
    quantity: 1000, 
    value: 25000, 
    status: "delivered", 
    date: "2024-01-18"
  },
  { 
    id: "PO-2024-003", 
    vendor: "Machine Parts Co", 
    items: "Conveyor Belt", 
    quantity: 2, 
    value: 30000, 
    status: "shipped", 
    date: "2024-01-22"
  }
];

const vendors = [
  { 
    id: 1, 
    name: "Fertilizer Supplies Ltd", 
    category: "Agricultural", 
    rating: 4.5, 
    deliveryTime: "3-5 days", 
    reliability: 92,
    contact: "+91 98765 11111"
  },
  { 
    id: 2, 
    name: "Packaging Solutions", 
    category: "Packaging", 
    rating: 4.8, 
    deliveryTime: "2-3 days", 
    reliability: 96,
    contact: "+91 98765 22222"
  },
  { 
    id: 3, 
    name: "Machine Parts Co", 
    category: "Machinery", 
    rating: 4.2, 
    deliveryTime: "5-7 days", 
    reliability: 88,
    contact: "+91 98765 33333"
  },
  { 
    id: 4, 
    name: "Quality Chemicals", 
    category: "Chemicals", 
    rating: 4.6, 
    deliveryTime: "1-2 days", 
    reliability: 94,
    contact: "+91 98765 44444"
  }
];

const budgetSummary = {
  monthly: 250000,
  spent: 180000,
  remaining: 70000,
  orders: 8
};

export default function ProcurementPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const vendorsQuery = useQuery({ queryKey: ["vendors"], queryFn: apiService.getVendors });
  const poQuery = useQuery({ queryKey: ["pos"], queryFn: apiService.getPOs });
  const budgetQuery = useQuery({ queryKey: ["budget"], queryFn: apiService.getBudget });
  const [selectedVendor, setSelectedVendor] = useState("");
  const [itemName, setItemName] = useState("");
  // Prefill from query string (coming from Inventory "Create PO")
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const item = params.get('item');
    if (item) setItemName(item);
  }, []);
  const [quantity, setQuantity] = useState("");
  const [estimatedValue, setEstimatedValue] = useState("");

  const createPoMutation = useMutation({
    mutationFn: (data: any) => apiService.createPO(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pos"] });
      queryClient.invalidateQueries({ queryKey: ["budget"] });
      toast({ title: "Success", description: "Purchase Order created and vendor notified (if email configured)" });
      setSelectedVendor(""); setItemName(""); setQuantity(""); setEstimatedValue("");
    },
    onError: (e: any) => toast({ title: "Error", description: e?.response?.data?.error || 'Failed to create PO', variant: 'destructive' })
  });

  const updatePoMutation = useMutation({
    mutationFn: ({ id, data }: any) => apiService.updatePO(id, data),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["pos"] }); queryClient.invalidateQueries({ queryKey: ["budget"] }); },
  });

  const deletePoMutation = useMutation({
    mutationFn: (id: number) => apiService.deletePO(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["pos"] }); queryClient.invalidateQueries({ queryKey: ["budget"] }); toast({ title: 'PO deleted' }); },
  });

  const contactVendorMutation = useMutation({
    mutationFn: (id: number) => apiService.contactVendor(id),
    onSuccess: () => toast({ title: 'Vendor contacted' }),
    onError: () => toast({ title: 'Error', description: 'Failed to contact vendor', variant: 'destructive' })
  });

  const handleCreatePO = () => {
    if (!selectedVendor || !itemName || !quantity) {
      toast({ title: "Error", description: "Please fill all required fields", variant: "destructive" });
      return;
    }
    createPoMutation.mutate({ vendorId: Number(selectedVendor), itemName, quantity: Number(quantity), value: Number(estimatedValue || 0) });
  };

  const pendingOrders = useMemo(() => (poQuery.data || []).filter((po: any) => po.status === "pending").length, [poQuery.data]);
  const totalValue = useMemo(() => (poQuery.data || []).reduce((sum: number, po: any) => sum + (po.value || 0), 0), [poQuery.data]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Procurement & Vendor Management</h1>
            <p className="text-muted-foreground mt-1">Manage purchasing, track vendors, and automate procurement processes</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={async () => {
              const blob = await apiService.exportBudget();
              const url = window.URL.createObjectURL(new Blob([blob]));
              const a = document.createElement('a');
              a.href = url;
              a.download = `budget_report_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
              window.URL.revokeObjectURL(url);
            }}>
              <Download className="h-4 w-4 mr-2" />
              Budget Report
            </Button>
            <Button size="sm" onClick={() => {
              const tab = document.querySelector('[data-value="create"]') as HTMLElement;
              tab?.click();
            }}>
              <Plus className="h-4 w-4 mr-2" />
              Create PO
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending POs</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingOrders}</div>
              <p className="text-xs text-muted-foreground">
                Awaiting delivery
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total PO Value</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{(totalValue / 1000).toFixed(0)}K</div>
              <p className="text-xs text-muted-foreground">
                This month
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Budget Remaining</CardTitle>
              <TrendingUp className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{(((budgetQuery.data?.remaining || 0) / 1000)).toFixed(0)}K</div>
              <p className="text-xs text-muted-foreground">
                {(((budgetQuery.data?.remaining || 0) / (budgetQuery.data?.allocated || 1)) * 100).toFixed(0)}% available
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Vendors</CardTitle>
              <Building className="h-4 w-4 text-earth-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(vendorsQuery.data || []).length}</div>
              <p className="text-xs text-muted-foreground">
                Registered suppliers
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
            <TabsTrigger value="vendors">Vendor Management</TabsTrigger>
            <TabsTrigger value="create">Create PO</TabsTrigger>
            <TabsTrigger value="budget">Budget Tracking</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5 text-primary" />
                  Purchase Order Management
                </CardTitle>
                <CardDescription>Track PO lifecycle from creation to delivery</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Purchase Orders ({(poQuery.data || []).length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {(poQuery.data || []).map((po: any) => (
                        <div key={po.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{po.poNumber}</div>
                              <div className="text-sm text-muted-foreground">{po.vendor?.name}</div>
                            </div>
                            <div>
                              <div className="font-medium">{po.itemName}</div>
                              <div className="text-sm text-muted-foreground">Qty: {po.quantity}</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold">₹{po.value.toLocaleString()}</div>
                              <div className="text-xs text-muted-foreground">{new Date(po.date).toISOString().slice(0,10)}</div>
                            </div>
                            <Badge 
                              variant={
                                po.status === "delivered" ? "default" :
                                po.status === "shipped" ? "secondary" : "outline"
                              }
                              className={
                                po.status === "delivered" ? "bg-success text-success-foreground" :
                                po.status === "shipped" ? "bg-primary text-primary-foreground" : ""
                              }
                            >
                              {po.status}
                            </Badge>
                            <Select onValueChange={(v) => updatePoMutation.mutate({ id: po.id, data: { status: v } })}>
                              <SelectTrigger className="w-28"><SelectValue placeholder={po.status} /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">pending</SelectItem>
                                <SelectItem value="shipped">shipped</SelectItem>
                                <SelectItem value="delivered">delivered</SelectItem>
                                <SelectItem value="cancelled">cancelled</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button variant="ghost" size="sm" onClick={() => deletePoMutation.mutate(po.id)}>Delete</Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vendors" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building className="h-5 w-5 text-primary" />
                  Vendor Performance Dashboard
                </CardTitle>
                <CardDescription>Track vendor ratings, delivery times, and reliability</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(vendorsQuery.data || []).map((vendor: any) => (
                    <div key={vendor.id} className="p-4 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <div>
                            <div className="font-medium">{vendor.name}</div>
                            <div className="text-sm text-muted-foreground">{vendor.category}</div>
                          </div>
                          <Badge variant="outline">{vendor.contact}</Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-warning text-warning" />
                            <span className="font-medium">{vendor.rating}</span>
                          </div>
                          <Button variant="outline" size="sm" onClick={() => contactVendorMutation.mutate(vendor.id)}>
                            <Mail className="h-4 w-4 mr-2" />
                            Contact
                          </Button>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <div className="text-sm text-muted-foreground">Delivery Time</div>
                          <div className="font-medium">{vendor.deliveryTime}</div>
                        </div>
                        <div>
                          <div className="text-sm text-muted-foreground">Reliability</div>
                          <div className="flex items-center gap-2">
                            <div className="font-medium">{vendor.reliability}%</div>
                            <div className="w-20 bg-muted/30 rounded-full h-2">
                              <div 
                                className="bg-gradient-to-r from-success to-primary h-2 rounded-full"
                                style={{ width: `${vendor.reliability}%` }}
                              ></div>
                            </div>
                          </div>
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
                  Create Purchase Order
                </CardTitle>
                <CardDescription>Generate PO with automated vendor email integration</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="vendor">Vendor *</Label>
                    <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        {(vendorsQuery.data || []).map((vendor: any) => (
                          <SelectItem key={vendor.id} value={String(vendor.id)}>
                            {vendor.name} - {vendor.category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="item">Item/Material *</Label>
                    <Input
                      id="item"
                      placeholder="e.g., Organic Fertilizer"
                      value={itemName}
                      onChange={(e) => setItemName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="quantity">Quantity *</Label>
                    <Input
                      id="quantity"
                      type="number"
                      placeholder="Enter quantity"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="value">Estimated Value</Label>
                    <Input
                      id="value"
                      type="number"
                      placeholder="Enter estimated cost"
                      value={estimatedValue}
                      onChange={(e) => setEstimatedValue(e.target.value)}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-2">Automated Processing:</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <span>Auto PO number generation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span>Email PO to vendor</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning"></div>
                      <span>Budget validation check</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                      <span>Delivery tracking setup</span>
                    </div>
                  </div>
                </div>

                {selectedVendor && itemName && quantity && (
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <h4 className="font-medium mb-2 text-primary">PO Preview:</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Vendor:</span>
                        <span className="ml-2 font-medium">{(vendorsQuery.data || []).find((v: any) => String(v.id) === selectedVendor)?.name}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Item:</span>
                        <span className="ml-2 font-medium">{itemName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Quantity:</span>
                        <span className="ml-2 font-medium">{quantity}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">PO Number:</span>
                        <span className="ml-2 font-medium">(auto)</span>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full" onClick={handleCreatePO}>
                  <FileText className="h-4 w-4 mr-2" />
                  Create PO & Send to Vendor
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="budget" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-primary" />
                    Monthly Budget Overview
                  </CardTitle>
                  <CardDescription>Track spending against allocated budget</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Total Budget</span>
                      <span className="font-bold">₹{(budgetQuery.data?.allocated || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Amount Spent</span>
                      <span className="font-bold text-primary">₹{(budgetQuery.data?.spent || 0).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Remaining</span>
                      <span className="font-bold text-success">₹{(budgetQuery.data?.remaining || 0).toLocaleString()}</span>
                    </div>
                  </div>

                  <div className="w-full bg-muted/30 rounded-full h-4">
                    <div 
                      className="bg-gradient-to-r from-primary to-success h-4 rounded-full transition-all duration-300"
                      style={{ width: `${((budgetQuery.data?.spent || 0) / (budgetQuery.data?.allocated || 1)) * 100}%` }}
                    ></div>
                  </div>
                  
                  <div className="text-center text-sm text-muted-foreground">
                    {(((budgetQuery.data?.spent || 0) / (budgetQuery.data?.allocated || 1)) * 100).toFixed(1)}% of budget utilized
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Spending Analytics
                  </CardTitle>
                  <CardDescription>Category-wise expenditure breakdown</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-success"></div>
                        <span className="font-medium">Raw Materials</span>
                      </div>
                      <span className="font-bold">₹80K</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-primary"></div>
                        <span className="font-medium">Machinery & Parts</span>
                      </div>
                      <span className="font-bold">₹65K</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-warning"></div>
                        <span className="font-medium">Packaging</span>
                      </div>
                      <span className="font-bold">₹25K</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-earth-brown"></div>
                        <span className="font-medium">Others</span>
                      </div>
                      <span className="font-bold">₹10K</span>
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