import { useMemo, useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { Package, TrendingDown, AlertTriangle, Plus, Search, Download, RefreshCw, BarChart3 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/lib/api";

type InventoryItem = { id: number; name: string; category?: string; unit: string; stock: number; minLevel: number; status: string };

export default function InventoryPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: items = [], isLoading, refetch } = useQuery<InventoryItem[]>({
    queryKey: ["inventory"],
    queryFn: apiService.getInventory,
  });
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState("");
  const [transactionType, setTransactionType] = useState("");
  const [note, setNote] = useState("");

  const movementsQuery = useQuery({
    queryKey: ["movements", selectedItem],
    queryFn: async () => {
      if (!selectedItem) return [] as any[];
      return apiService.getMovements(Number(selectedItem));
    },
  });

  const movementMutation = useMutation({
    mutationFn: ({ id, type, quantity, note }: any) => apiService.recordStockMovement(id, { type, quantity, note }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["movements", selectedItem] });
      toast({ title: "Success", description: `${transactionType === "in" ? "Added" : "Removed"} ${quantity} units successfully` });
      setQuantity("");
      setTransactionType("");
      setNote("");
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err?.response?.data?.error || "Failed to record movement", variant: "destructive" });
    }
  });

  const handleTransaction = () => {
    if (!selectedItem || !quantity || !transactionType) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    movementMutation.mutate({ id: Number(selectedItem), type: transactionType as any, quantity: Number(quantity), note });
  };

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const lowStockItems = useMemo(() => items.filter((item: any) => item.status === "low" || item.status === "critical"), [items]);
  const totalValue = useMemo(() => items.reduce((sum: number, item: any) => sum + (item.stock * 50), 0), [items]);
  const filteredItems = useMemo(() => {
    return items.filter((i: any) => {
      const matchesSearch = !search || i.name.toLowerCase().includes(search.toLowerCase());
      const matchesCat = category === 'all' || (i.category || '').toLowerCase().includes(category);
      return matchesSearch && matchesCat;
    });
  }, [items, search, category]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Inventory & Material Tracking</h1>
            <p className="text-muted-foreground mt-1">Monitor stock levels and manage material flow automatically</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={async () => {
              const blob = await apiService.exportInventory();
              const url = window.URL.createObjectURL(new Blob([blob]));
              const a = document.createElement('a');
              a.href = url;
              a.download = `inventory_${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
              window.URL.revokeObjectURL(url);
            }}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button size="sm" onClick={() => refetch()} disabled={isLoading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Sync Stock
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Items</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
               <div className="text-2xl font-bold">{items.length}</div>
              <p className="text-xs text-muted-foreground">
                Active inventory items
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-destructive/5 to-destructive/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{lowStockItems.length}</div>
              <p className="text-xs text-muted-foreground">
                Needs reordering
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Stock Value</CardTitle>
              <BarChart3 className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{(totalValue / 1000).toFixed(0)}K</div>
              <p className="text-xs text-muted-foreground">
                Total inventory value
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Turnover Rate</CardTitle>
              <TrendingDown className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8.5x</div>
              <p className="text-xs text-muted-foreground">
                Monthly turnover
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="stock" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="stock">Stock Levels</TabsTrigger>
            <TabsTrigger value="transactions">Add Transaction</TabsTrigger>
            <TabsTrigger value="alerts">Low Stock Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="stock" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  Current Inventory Levels
                </CardTitle>
                <CardDescription>Real-time stock monitoring with automated alerts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search inventory..." className="pl-10" value={search} onChange={(e) => setSearch(e.target.value)} />
                    </div>
                    <Select defaultValue="all" value={category} onValueChange={setCategory}>
                      <SelectTrigger className="w-48">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        <SelectItem value="raw material">Raw Material</SelectItem>
                        <SelectItem value="supplies">Supplies</SelectItem>
                        <SelectItem value="packaging">Packaging</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Inventory Items ({filteredItems.length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {filteredItems.map((item: any) => (
                        <div key={item.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-muted-foreground">{item.category}</div>
                            </div>
                            <Badge 
                              variant={
                                item.status === "critical" ? "destructive" : 
                                item.status === "low" ? "secondary" : "default"
                              }
                              className={item.status === "adequate" ? "bg-success text-success-foreground" : ""}
                            >
                              {item.status}
                            </Badge>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="font-bold">{item.stock} {item.unit}</div>
                              <div className="text-xs text-muted-foreground">Min: {item.minLevel}</div>
                            </div>
                            <div className="w-20">
                              <div className="w-full bg-muted/30 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-300 ${
                                    item.status === "critical" ? "bg-destructive" :
                                    item.status === "low" ? "bg-warning" : "bg-success"
                                  }`}
                                  style={{ width: `${Math.min((item.stock / (item.minLevel * 2)) * 100, 100)}%` }}
                                ></div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm" onClick={() => {
                                setSelectedItem(String(item.id));
                                const tab = document.querySelector('[data-value="transactions"]') as HTMLElement;
                                tab?.click();
                              }}>Move Stock</Button>
                              <Button size="sm" onClick={() => {
                                window.location.href = `/procurement?item=${encodeURIComponent(item.name)}`;
                              }}>Create PO</Button>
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

          <TabsContent value="transactions" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5 text-primary" />
                  Record Stock Transaction
                </CardTitle>
                <CardDescription>Add stock in or out transactions with automated updates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="item">Item *</Label>
                     <Select value={selectedItem} onValueChange={setSelectedItem}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select item" />
                      </SelectTrigger>
                      <SelectContent>
                         {items.map((item: any) => (
                           <SelectItem key={item.id} value={String(item.id)}>
                             {item.name} ({item.stock} {item.unit})
                           </SelectItem>
                         ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="type">Transaction Type *</Label>
                    <Select value={transactionType} onValueChange={setTransactionType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="in">Stock In (Received)</SelectItem>
                        <SelectItem value="out">Stock Out (Used)</SelectItem>
                      </SelectContent>
                    </Select>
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
                    <Label htmlFor="note">Note</Label>
                    <Input
                      id="note"
                      placeholder="Optional note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-2">Automated Features:</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <span>Auto stock level updates</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning"></div>
                      <span>Low stock alert triggers</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span>Auto reorder suggestions</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                      <span>Vendor notification system</span>
                    </div>
                  </div>
                </div>

                <Button className="w-full" onClick={handleTransaction}>
                  <Package className="h-4 w-4 mr-2" />
                  Record Transaction
                </Button>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(movementsQuery.data as any[] || []).map((m: any) => (
                    <div key={m.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-3">
                        <Badge variant={m.type === "in" ? "default" : "secondary"}>
                          {m.type === "in" ? "IN" : "OUT"}
                        </Badge>
                        <div>
                          <div className="font-medium">{items.find((i: any) => i.id === Number(selectedItem))?.name || "Item"}</div>
                          <div className="text-sm text-muted-foreground">{new Date(m.createdAt).toLocaleString()}</div>
                        </div>
                      </div>
                      <div className="font-bold">
                        {m.type === "in" ? "+" : "-"}{m.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                  Low Stock Alerts & Auto Reorder
                </CardTitle>
                <CardDescription>Critical and low stock items requiring immediate attention</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {lowStockItems.map((item) => (
                    <div key={item.id} className="p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <Badge variant="destructive">
                            {item.status === "critical" ? "CRITICAL" : "LOW"}
                          </Badge>
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-muted-foreground">
                              Current: {item.stock} {item.unit} | Minimum: {item.minLevel} {item.unit}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => {
                            window.location.href = `/procurement?item=${encodeURIComponent(item.name)}`;
                          }}>
                            Create PO
                          </Button>
                          <Button size="sm" onClick={() => {
                            toast({ title: 'Vendor Contacted', description: `Notification sent for ${item.name}` });
                          }}>
                            Contact Vendor
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}