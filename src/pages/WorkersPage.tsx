import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiService } from "@/lib/api";
import {
  Users,
  UserPlus,
  UserCheck,
  Clock,
  Phone,
  MapPin,
  Calendar,
  RotateCcw,
  Search,
  Download,
  Edit,
  Loader2,
  Trash2
} from "lucide-react";

export default function WorkersPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [workerName, setWorkerName] = useState("");
  const [workerShift, setWorkerShift] = useState("");
  const [workerContact, setWorkerContact] = useState("");
  const [selectedWorker, setSelectedWorker] = useState("");
  const [newShift, setNewShift] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch workers data
  const { data: workers = [], isLoading, error } = useQuery({
    queryKey: ["workers"],
    queryFn: apiService.getWorkers,
  });

  // Add worker mutation
  const addWorkerMutation = useMutation({
    mutationFn: (newWorker: any) => {
      console.log('Mutation function called with:', newWorker);
      return apiService.createWorker(newWorker);
    },
    onSuccess: (data) => {
      console.log('Worker added successfully:', data);
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast({
        title: "Success",
        description: "Worker added successfully",
      });
      setWorkerName("");
      setWorkerShift("");
      setWorkerContact("");
    },
    onError: (error) => {
      console.error('Failed to add worker:', error);
      toast({
        title: "Error",
        description: "Failed to add worker",
        variant: "destructive"
      });
    }
  });

  // Update worker mutation
  const updateWorkerMutation = useMutation({
    mutationFn: ({ id, data }: { id: number, data: any }) => {
      console.log('Update mutation called with:', { id, data });
      return apiService.updateWorker(id, data);
    },
    onSuccess: (data) => {
      console.log('Worker updated successfully:', data);
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast({
        title: "Success",
        description: "Worker updated successfully",
      });
      setSelectedWorker("");
      setNewShift("");
    },
    onError: (error) => {
      console.error('Failed to update worker:', error);
      toast({
        title: "Error",
        description: "Failed to update worker",
        variant: "destructive"
      });
    }
  });

  // Delete worker mutation
  const deleteWorkerMutation = useMutation({
    mutationFn: (id: number) => apiService.deleteWorker(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workers"] });
      toast({
        title: "Success",
        description: "Worker deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete worker",
        variant: "destructive"
      });
    }
  });

  // Export workers function
  const handleExportWorkers = () => {
    const csvContent = [
      ['ID', 'Name', 'Role', 'Shift', 'Phone', 'Email', 'Status', 'Performance', 'Leave Balance'],
      ...workers.map(worker => [
        worker.id,
        worker.name,
        worker.role || '',
        worker.shift || '',
        worker.phone || '',
        worker.email || '',
        worker.status || '',
        worker.performance || 0,
        worker.leaveBalance || 0
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `workers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Success",
      description: "Worker list exported successfully",
    });
  };

  // Handle edit worker
  const handleEditWorker = (worker: any) => {
    setSelectedWorker(worker.id.toString());
    setNewShift(worker.shift || '');
    
    // Switch to shift management tab
    const shiftsTab = document.querySelector('[data-value="shifts"]') as HTMLElement;
    if (shiftsTab) {
      shiftsTab.click();
    }
    
    // Show toast with worker info
    toast({
      title: "Edit Worker",
      description: `Editing ${worker.name} - Current shift: ${worker.shift || 'Unassigned'}`,
    });
  };

  // Handle delete worker
  const handleDeleteWorker = (workerId: number) => {
    if (confirm('Are you sure you want to delete this worker?')) {
      deleteWorkerMutation.mutate(workerId);
    }
  };

  // Handle add worker button click
  const handleAddWorkerButtonClick = () => {
    // Switch to add tab
    const addTab = document.querySelector('[data-value="add"]') as HTMLElement;
    if (addTab) {
      addTab.click();
    }
  };

  const handleAddWorker = () => {
    if (!workerName || !workerShift || !workerContact) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }

    const newWorkerData = {
      name: workerName,
      shift: workerShift,
      phone: workerContact,
      status: "active",
      joinDate: new Date().toISOString().split('T')[0],
      performance: 85,
      leaveBalance: 12
    };

    console.log('Adding worker with data:', newWorkerData);
    addWorkerMutation.mutate(newWorkerData);
  };

  const handleShiftRotation = () => {
    console.log('Shift rotation triggered:', { selectedWorker, newShift });
    
    if (!selectedWorker || !newShift) {
      console.log('Validation failed: missing selectedWorker or newShift');
      toast({
        title: "Error",
        description: "Please select worker and new shift",
        variant: "destructive"
      });
      return;
    }

    console.log('Updating worker shift:', { id: parseInt(selectedWorker), shift: newShift });
    updateWorkerMutation.mutate({
      id: parseInt(selectedWorker),
      data: { shift: newShift }
    });
  };

  // Filter workers based on search term
  const filteredWorkers = workers.filter(worker =>
    worker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    worker.phone?.includes(searchTerm) ||
    worker.shift?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeWorkers = workers.filter(w => w.status === "active").length;
  const avgPerformance = workers.length > 0 
    ? workers.reduce((sum, w) => sum + (w.performance || 0), 0) / workers.length 
    : 0;

  const shiftAssignments = {
    morning: workers.filter(w => w.shift === "morning").length,
    evening: workers.filter(w => w.shift === "evening").length,
    night: workers.filter(w => w.shift === "night").length
  };

  // Calculate shift coverage percentage
  const totalAssignedWorkers = shiftAssignments.morning + shiftAssignments.evening + shiftAssignments.night;
  const shiftCoverage = workers.length > 0 ? Math.round((totalAssignedWorkers / workers.length) * 100) : 0;

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin" />
          <span className="ml-2">Loading workers...</span>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500">Failed to load workers</p>
            <Button onClick={() => window.location.reload()} className="mt-2">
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
            <h1 className="text-3xl font-bold text-foreground">Worker & Shift Management</h1>
            <p className="text-muted-foreground mt-1">Manage worker data, shift assignments, and automated scheduling</p>
            <p className="text-sm text-muted-foreground mt-2">
              Currently managing <span className="font-semibold text-primary">{workers.length}</span> workers with 
              <span className="font-semibold text-success"> {activeWorkers}</span> active and 
              <span className="font-semibold text-warning"> {shiftCoverage}%</span> shift coverage
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={handleExportWorkers}>
              <Download className="h-4 w-4 mr-2" />
              Export List
            </Button>
            <Button size="sm" onClick={handleAddWorkerButtonClick}>
              <UserPlus className="h-4 w-4 mr-2" />
              Add Worker
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Workers</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{workers.length}</div>
              <p className="text-xs text-muted-foreground">
                Registered workers
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Workers</CardTitle>
              <UserCheck className="h-4 w-4 text-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeWorkers}</div>
              <p className="text-xs text-muted-foreground">
                Currently working
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Performance</CardTitle>
              <Clock className="h-4 w-4 text-warning" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgPerformance.toFixed(0)}%</div>
              <p className="text-xs text-muted-foreground">
                Overall rating
              </p>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Shift Coverage</CardTitle>
              <RotateCcw className="h-4 w-4 text-earth-brown" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{shiftCoverage}%</div>
              <p className="text-xs text-muted-foreground">
                Optimal coverage
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="workers" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="workers">Worker Database</TabsTrigger>
            <TabsTrigger value="shifts">Shift Management</TabsTrigger>
            <TabsTrigger value="add">Add New Worker</TabsTrigger>
          </TabsList>

          <TabsContent value="workers" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  Worker Database
                </CardTitle>
                <CardDescription>Complete worker information with performance tracking</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input placeholder="Search workers..." className="pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                    </div>
                    <Select defaultValue="all">
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Workers</SelectItem>
                        <SelectItem value="active">Active Only</SelectItem>
                        <SelectItem value="inactive">Inactive Only</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="rounded-lg border border-border/50 overflow-hidden">
                    <div className="bg-muted/30 px-4 py-3 font-medium text-sm">
                      Worker Records ({filteredWorkers.length} total)
                    </div>
                    <div className="divide-y divide-border/50">
                      {filteredWorkers.map((worker) => (
                        <div key={worker.id} className="flex items-center justify-between p-4 hover:bg-muted/30 transition-colors">
                          <div className="flex items-center gap-4">
                            <div>
                              <div className="font-medium">{worker.name}</div>
                              <div className="text-sm text-muted-foreground">
                                ID: {worker.id} • {worker.role || 'Worker'}
                              </div>
                            </div>
                            <div>
                              <Badge variant="outline" className="text-xs">
                                {worker.shift || 'Unassigned'}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              <Phone className="h-3 w-3 inline mr-1" />
                              {worker.phone || 'No phone'}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-sm">
                                Performance: <span className="font-medium">{worker.performance || 0}%</span>
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Leave: {worker.leaveBalance || 0} days
                              </div>
                            </div>
                            <Badge 
                              variant={worker.status === "active" ? "default" : "secondary"}
                              className={worker.status === "active" ? "bg-success text-success-foreground" : ""}
                            >
                              {worker.status || 'Unknown'}
                            </Badge>
                            <Button variant="ghost" size="icon" onClick={() => handleEditWorker(worker)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteWorker(worker.id)}>
                              <Trash2 className="h-4 w-4 text-red-500" />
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

          <TabsContent value="shifts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Shift Distribution */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    Current Shift Distribution
                  </CardTitle>
                  <CardDescription>Worker allocation across different shifts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-success"></div>
                        <span className="font-medium">Morning (6 AM - 2 PM)</span>
                      </div>
                      <span className="font-bold">{shiftAssignments.morning} workers</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-warning"></div>
                        <span className="font-medium">Evening (2 PM - 10 PM)</span>
                      </div>
                      <span className="font-bold">{shiftAssignments.evening} workers</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-earth-brown"></div>
                        <span className="font-medium">Night (10 PM - 6 AM)</span>
                      </div>
                      <span className="font-bold">{shiftAssignments.night} workers</span>
                    </div>

                    <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border-dashed border-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                        <span className="font-medium">Unassigned</span>
                      </div>
                      <span className="font-bold">{workers.length - totalAssignedWorkers} workers</span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <h4 className="font-medium mb-2 text-primary">Automated Features:</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-success"></div>
                        <span>Auto shift assignment based on availability</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-warning"></div>
                        <span>Load balancing across shifts</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary"></div>
                        <span>Overlap prevention for same worker</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shift Rotation */}
              <Card className="border-0 shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <RotateCcw className="h-5 w-5 text-primary" />
                    Shift Rotation Management
                  </CardTitle>
                  <CardDescription>Rotate and reassign worker shifts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {selectedWorker && (
                    <div className="p-3 rounded-lg bg-primary/5 border border-primary/20">
                      <h4 className="font-medium mb-2 text-primary">Currently Editing:</h4>
                      <div className="text-sm">
                        {workers.find(w => w.id.toString() === selectedWorker)?.name} 
                        - Current shift: {workers.find(w => w.id.toString() === selectedWorker)?.shift || 'Unassigned'}
                      </div>
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <Label htmlFor="select-worker">Select Worker</Label>
                    <Select value={selectedWorker} onValueChange={setSelectedWorker}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose worker" />
                      </SelectTrigger>
                      <SelectContent>
                        {workers.filter(w => w.status === "active" || !w.status).map((worker) => (
                          <SelectItem key={worker.id} value={worker.id.toString()}>
                            {worker.name} - Current: {worker.shift || 'Unassigned'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="new-shift">New Shift Assignment</Label>
                    <Select value={newShift} onValueChange={setNewShift}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select new shift" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning (6 AM - 2 PM)</SelectItem>
                        <SelectItem value="evening">Evening (2 PM - 10 PM)</SelectItem>
                        <SelectItem value="night">Night (10 PM - 6 AM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button className="w-full" onClick={handleShiftRotation}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Update Shift Assignment
                  </Button>

                  <div className="p-3 rounded-lg bg-muted/30 border border-border/50">
                    <h4 className="font-medium mb-2">Rotation Benefits:</h4>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div>• Prevents worker fatigue</div>
                      <div>• Ensures fair work distribution</div>
                      <div>• Maintains operational continuity</div>
                      <div>• Auto conflict detection</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="add" className="space-y-6">
            <Card className="border-0 shadow-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="h-5 w-5 text-primary" />
                  Add New Worker
                </CardTitle>
                <CardDescription>Register new worker with automated ID generation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="worker-name">Full Name *</Label>
                    <Input
                      id="worker-name"
                      placeholder="Enter worker's full name"
                      value={workerName}
                      onChange={(e) => setWorkerName(e.target.value)}
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="worker-shift">Initial Shift *</Label>
                    <Select value={workerShift} onValueChange={setWorkerShift}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select shift" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning (6 AM - 2 PM)</SelectItem>
                        <SelectItem value="evening">Evening (2 PM - 10 PM)</SelectItem>
                        <SelectItem value="night">Night (10 PM - 6 AM)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="worker-contact">Contact Number *</Label>
                    <Input
                      id="worker-contact"
                      placeholder="+91 98765 43210"
                      value={workerContact}
                      onChange={(e) => setWorkerContact(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="join-date">Join Date</Label>
                    <Input
                      id="join-date"
                      type="date"
                      defaultValue={new Date().toISOString().split('T')[0]}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                  <h4 className="font-medium mb-2">Automated Processing:</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-success"></div>
                      <span>Auto worker ID generation</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary"></div>
                      <span>Shift conflict prevention</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-warning"></div>
                      <span>Leave balance initialization</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                      <span>Performance tracking setup</span>
                    </div>
                  </div>
                </div>

                {workerName && workerShift && workerContact && (
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <h4 className="font-medium mb-2 text-primary">Worker Preview:</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Name:</span>
                        <span className="ml-2 font-medium">{workerName}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Shift:</span>
                        <span className="ml-2 font-medium">{workerShift}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Contact:</span>
                        <span className="ml-2 font-medium">{workerContact}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Worker ID:</span>
                        <span className="ml-2 font-medium">W{String(workers.length + 1).padStart(3, '0')}</span>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full" onClick={handleAddWorker}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Worker to Database
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}