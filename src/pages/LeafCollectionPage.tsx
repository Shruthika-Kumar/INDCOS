import { useState, useEffect } from "react";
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
  Leaf,
  MapPin,
  Scale,
  TrendingUp,
  Calendar,
  User,
  BarChart3,
  Download,
  Plus,
  Edit,
  Trash2,
  Loader2
} from "lucide-react";

export default function LeafCollectionPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  // Form state
  const [workerId, setWorkerId] = useState("");
  const [selectedField, setSelectedField] = useState("");
  const [selectedBatch, setSelectedBatch] = useState("");
  const [weight, setWeight] = useState("");
  const [quality, setQuality] = useState("");
  const [notes, setNotes] = useState("");

  // Fetch data
  const { data: collections = [], isLoading: loadingCollections } = useQuery({
    queryKey: ["leafCollections"],
    queryFn: apiService.getTodayCollections,
  });

  const { data: workers = [], isLoading: loadingWorkers } = useQuery({
    queryKey: ["workers"],
    queryFn: apiService.getWorkers,
  });

  const { data: fields = [], isLoading: loadingFields } = useQuery({
    queryKey: ["fields"],
    queryFn: apiService.getFields,
  });

  const { data: batches = [], isLoading: loadingBatches } = useQuery({
    queryKey: ["batches"],
    queryFn: apiService.getBatches,
  });

  const { data: stats = {}, isLoading: loadingStats } = useQuery({
    queryKey: ["collectionStats"],
    queryFn: () => apiService.getCollectionStats(),
  });

  // Mutations
  const createCollectionMutation = useMutation({
    mutationFn: apiService.createCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leafCollections"] });
      queryClient.invalidateQueries({ queryKey: ["collectionStats"] });
      toast({
        title: "Success",
        description: "Collection recorded successfully",
      });
      // Reset form
      setWorkerId("");
      setSelectedField("");
      setSelectedBatch("");
      setWeight("");
      setQuality("");
      setNotes("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to record collection",
        variant: "destructive"
      });
    },
  });

  const deleteCollectionMutation = useMutation({
    mutationFn: apiService.deleteCollection,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leafCollections"] });
      queryClient.invalidateQueries({ queryKey: ["collectionStats"] });
      toast({
        title: "Success",
        description: "Collection deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.response?.data?.error || "Failed to delete collection",
        variant: "destructive"
      });
    },
  });

  const handleAddCollection = () => {
    if (!workerId || !selectedField || !selectedBatch || !weight) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    createCollectionMutation.mutate({
      workerId: parseInt(workerId),
      fieldId: parseInt(selectedField),
      batchId: parseInt(selectedBatch),
      weight: parseFloat(weight),
      quality,
      notes,
    });
  };

  const handleDeleteCollection = (id: number) => {
    if (confirm('Are you sure you want to delete this collection?')) {
      deleteCollectionMutation.mutate(id);
    }
  };

  const handleExport = async () => {
    const today = new Date().toISOString().split('T')[0];
    const blob = await apiService.exportCollections({ start: today, end: today });
    const url = window.URL.createObjectURL(new Blob([blob]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `leaf_collections_${today}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const totalToday = collections.reduce((sum: number, item: any) => sum + item.weight, 0);
  const avgPerWorker = collections.length > 0 ? totalToday / collections.length : 0;

  if (loadingCollections || loadingWorkers || loadingFields || loadingBatches) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading leaf collection data...</span>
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
          <h1 className="text-3xl font-bold text-foreground">Field Leaf Collection</h1>
          <p className="text-muted-foreground mt-1">Track green leaf collection from different fields and batches</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Button size="sm">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Today</CardTitle>
            <Scale className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalToday.toFixed(1)}kg</div>
            <p className="text-xs text-muted-foreground">
              {collections.length} collections today
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Per Collection</CardTitle>
            <Leaf className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgPerWorker.toFixed(1)}kg</div>
            <p className="text-xs text-muted-foreground">
              Average collection weight
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Fields</CardTitle>
            <MapPin className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{fields.length}</div>
            <p className="text-xs text-muted-foreground">
              Fields in operation
            </p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-earth-brown" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {collections.filter((c: any) => c.quality === 'excellent').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Excellent quality collections
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="add">Add Collection</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Today's Collections
              </CardTitle>
              <CardDescription>Real-time collection data from all fields</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {collections.map((collection: any) => (
                  <div key={collection.id} className="flex items-center justify-between p-4 rounded-lg border bg-card">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium">{collection.worker.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {collection.field.name} • {collection.batch.name}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold">{collection.weight}kg</div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(collection.collectedAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <Badge variant={collection.quality === 'excellent' ? 'default' : 'secondary'}>
                        {collection.quality || 'unknown'}
                      </Badge>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteCollection(collection.id)}>
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </div>
                  </div>
                ))}
                {collections.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    No collections recorded today
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="add" className="space-y-6">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Record New Collection
              </CardTitle>
              <CardDescription>Add a new leaf collection entry</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="worker">Worker *</Label>
                  <Select value={workerId} onValueChange={setWorkerId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select worker" />
                    </SelectTrigger>
                    <SelectContent>
                      {workers.map((worker: any) => (
                        <SelectItem key={worker.id} value={worker.id.toString()}>
                          {worker.name} - {worker.shift || 'Unassigned'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="field">Field *</Label>
                  <Select value={selectedField} onValueChange={setSelectedField}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select field" />
                    </SelectTrigger>
                    <SelectContent>
                      {fields.map((field: any) => (
                        <SelectItem key={field.id} value={field.id.toString()}>
                          {field.name} - {field.location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="batch">Batch *</Label>
                  <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select batch" />
                    </SelectTrigger>
                    <SelectContent>
                      {batches.map((batch: any) => (
                        <SelectItem key={batch.id} value={batch.id.toString()}>
                          {batch.name} - {batch.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg) *</Label>
                  <Input
                    id="weight"
                    type="number"
                    step="0.1"
                    placeholder="Enter weight in kg"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="quality">Quality</Label>
                  <Select value={quality} onValueChange={setQuality}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select quality" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="excellent">Excellent</SelectItem>
                      <SelectItem value="good">Good</SelectItem>
                      <SelectItem value="average">Average</SelectItem>
                      <SelectItem value="poor">Poor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="notes">Notes</Label>
                  <Input
                    id="notes"
                    placeholder="Additional notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>
              </div>
              
              <Button 
                className="w-full" 
                onClick={handleAddCollection}
                disabled={createCollectionMutation.isPending}
              >
                {createCollectionMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4 mr-2" />
                )}
                Record Collection
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Field Performance */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Field Performance
                </CardTitle>
                <CardDescription>Collection statistics by field</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.fieldStats && Object.entries(stats.fieldStats).map(([field, data]: [string, any]) => (
                  <div key={field} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full bg-success"></div>
                      <span className="font-medium">{field}</span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{data.total.toFixed(1)}kg</div>
                      <div className="text-xs text-muted-foreground">
                        {data.count} collections • {data.workers} workers
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Quality Distribution */}
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  Quality Distribution
                </CardTitle>
                <CardDescription>Collection quality breakdown</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {stats.qualityStats && Object.entries(stats.qualityStats).map(([quality, count]: [string, any]) => (
                  <div key={quality} className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        quality === 'excellent' ? 'bg-success' :
                        quality === 'good' ? 'bg-primary' :
                        quality === 'average' ? 'bg-warning' : 'bg-gray-400'
                      }`}></div>
                      <span className="font-medium capitalize">{quality}</span>
                    </div>
                    <span className="font-bold">{count}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
      </div>
    </Layout>
  );
}