import { useEffect, useMemo, useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiService } from "@/lib/api";
import { ReminderSystem } from "@/components/ReminderSystem";
import {
  Calendar as CalendarIcon,
  Clock,
  Plus,
  Users,
  Bell,
  AlertCircle
} from "lucide-react";

type CalendarEvent = {
  id: number;
  title: string;
  type?: string;
  startsAt: string;
  location?: string;
  notes?: string;
};

const upcomingTasks = [
  { id: 1, title: "Monthly Report Generation", due: "3 days", priority: "medium", type: "report" },
  { id: 2, title: "Worker Training Session", due: "1 week", priority: "low", type: "training" },
  { id: 3, title: "Inventory Stock Audit", due: "2 weeks", priority: "low", type: "audit" }
];

export default function CalendarPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("");
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0,10));
  const [editing, setEditing] = useState<null | CalendarEvent>(null);
  const [activeWorkers, setActiveWorkers] = useState<number>(0);
  
  // Set form values when editing an event
  useEffect(() => {
    if (editing) {
      setEventTitle(editing.title);
      setEventType(editing.type || "");
      const date = new Date(editing.startsAt);
      setEventDate(date.toISOString().split('T')[0]);
      setEventTime(date.toTimeString().slice(0, 5));
    }
  }, [editing]);

  const { data: events = [], isLoading, isError, error } = useQuery<CalendarEvent[]>({
    queryKey: ["calendar", { date: selectedDate }],
    queryFn: () => apiService.getCalendar({ date: selectedDate })
  });

  const createMutation = useMutation({
    mutationFn: (payload: { title: string; type?: string; date: string; time: string; location?: string; notes?: string }) =>
      apiService.createCalendarEvent(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      toast({ title: "Success", description: "Event scheduled" });
      setEventTitle(""); setEventType(""); setEventDate(""); setEventTime("");
    },
    onError: () => toast({ title: "Error", description: "Failed to create event", variant: "destructive" })
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, title, type, date, time }: { id: number; title: string; type?: string; date: string; time: string }) =>
      apiService.updateCalendarEvent(id, { title, type, date, time }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      toast({ title: "Success", description: "Event updated" });
      setEditing(null);
    },
    onError: () => toast({ title: "Error", description: "Failed to update event", variant: "destructive" })
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiService.deleteCalendarEvent(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar"] });
      toast({ title: "Success", description: "Event deleted" });
    },
    onError: () => toast({ title: "Error", description: "Failed to delete event", variant: "destructive" })
  });

  const handleCreateEvent = () => {
    if (!eventTitle || !eventType || !eventDate || !eventTime) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }
    createMutation.mutate({ title: eventTitle, type: eventType, date: eventDate, time: eventTime });
  };

  const handleUpdateEvent = () => {
    if (!editing || !eventTitle || !eventDate || !eventTime) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }
    updateMutation.mutate({
      id: editing.id,
      title: eventTitle,
      type: eventType,
      date: eventDate,
      time: eventTime
    });
  };
  useEffect(() => {
    // Set today's date when component mounts
    setSelectedDate(new Date().toISOString().slice(0,10));
    
    // Fetch active workers count
    const fetchActiveWorkers = async () => {
      try {
        const response = await apiService.getWorkers();
        const activeCount = response.filter((worker: any) => worker.status === "active").length;
        setActiveWorkers(activeCount);
      } catch (error) {
        console.error('Error fetching active workers:', error);
      }
    };
    
    fetchActiveWorkers();
    
    // Set up interval to refresh data every 5 minutes
    const interval = setInterval(fetchActiveWorkers, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const todayEvents = useMemo(() => {
    if (isError) {
      console.error('Error fetching calendar events:', error);
      toast({
        title: "Error",
        description: "Failed to load calendar events",
        variant: "destructive"
      });
      return [];
    }
    return events;
  }, [events, isError, error, toast]);

  const [activeTab, setActiveTab] = useState("calendar");

  return (
    <>
      <Layout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Calendar & Scheduling</h1>
              <p className="text-muted-foreground mt-1">Manage shifts, maintenance, wage days, and deadlines with automated reminders</p>
            </div>
            <div className="flex gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Schedule Event
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Event</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="popup-event-title">Event Title *</Label>
                      <Input
                        id="popup-event-title"
                        placeholder="e.g., Shift Start"
                        value={eventTitle}
                        onChange={(e) => setEventTitle(e.target.value)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="popup-event-type">Type *</Label>
                      <Select value={eventType} onValueChange={setEventType}>
                        <SelectTrigger id="popup-event-type">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="shift">Shift Schedule</SelectItem>
                          <SelectItem value="wage">Wage Payment</SelectItem>
                          <SelectItem value="inspection">Quality Check</SelectItem>
                          <SelectItem value="meeting">Meeting</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label htmlFor="popup-event-date">Date *</Label>
                        <Input
                          id="popup-event-date"
                          type="date"
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                        />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="popup-event-time">Time *</Label>
                        <Input
                          id="popup-event-time"
                          type="time"
                          value={eventTime}
                          onChange={(e) => setEventTime(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                      <DialogTrigger asChild>
                        <Button variant="outline">Cancel</Button>
                      </DialogTrigger>
                      <Button onClick={() => {
                        handleCreateEvent();
                        (document.querySelector('[role="dialog"]')?.querySelector('button[aria-label="Close"]') as HTMLButtonElement)?.click();
                      }}>
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        Schedule Event
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="calendar">Calendar</TabsTrigger>
              <TabsTrigger value="reminders">Reminder System</TabsTrigger>
            </TabsList>
            
            <TabsContent value="calendar" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Today's Events</CardTitle>
                    <CalendarIcon className="h-4 w-4 text-primary" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{todayEvents.length}</div>
                    <p className="text-xs text-muted-foreground">
                      Scheduled activities
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-card bg-gradient-to-br from-warning/5 to-warning/10">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Upcoming Tasks</CardTitle>
                    <Clock className="h-4 w-4 text-warning" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{upcomingTasks.length}</div>
                    <p className="text-xs text-muted-foreground">
                      Due this week
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-card bg-gradient-to-br from-success/5 to-success/10">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Active Workers</CardTitle>
                    <Users className="h-4 w-4 text-success" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{activeWorkers}</div>
                    <p className="text-xs text-muted-foreground">
                      Currently active
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-0 shadow-card bg-gradient-to-br from-earth-brown/5 to-earth-brown/10">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Reminders Sent</CardTitle>
                    <Bell className="h-4 w-4 text-earth-brown" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">24</div>
                    <p className="text-xs text-muted-foreground">
                      This week
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Main Content */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Today's Schedule */}
                <Card className="border-0 shadow-card lg:col-span-2">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CalendarIcon className="h-5 w-5 text-primary" />
                      Today's Schedule
                    </CardTitle>
                    <CardDescription>Current day's events and activities</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {todayEvents.map((event) => (
                        <div key={event.id} className="flex items-center gap-4 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                          <div className="flex-shrink-0">
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Clock className="h-5 w-5 text-primary" />
                            </div>
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium">{event.title}</h4>
                              <Badge
                                variant="outline"
                                className={
                                  event.type === "shift" ? "border-success text-success" :
                                  event.type === "wage" ? "border-primary text-primary" :
                                  event.type === "inspection" ? "border-earth-brown text-earth-brown" :
                                  "border-muted-foreground text-muted-foreground"
                                }
                              >
                                {event.type || 'event'}
                              </Badge>
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {new Date(event.startsAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {event.location && ` • ${event.location}`}
                              {event.notes && ` • ${event.notes}`}
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="outline" size="sm" onClick={() => setEditing(event)}>Edit</Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Edit Event</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                  <div className="space-y-2">
                                    <Label htmlFor="edit-event-title">Event Title *</Label>
                                    <Input
                                      id="edit-event-title"
                                      placeholder="e.g., Shift Start"
                                      value={eventTitle}
                                      onChange={(e) => setEventTitle(e.target.value)}
                                    />
                                  </div>
                                  
                                  <div className="space-y-2">
                                    <Label htmlFor="edit-event-type">Type *</Label>
                                    <Select value={eventType} onValueChange={setEventType}>
                                      <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="shift">Shift Schedule</SelectItem>
                                        <SelectItem value="wage">Wage Payment</SelectItem>
                                        <SelectItem value="inspection">Quality Check</SelectItem>
                                        <SelectItem value="meeting">Meeting</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-event-date">Date *</Label>
                                      <Input
                                        id="edit-event-date"
                                        type="date"
                                        value={eventDate}
                                        onChange={(e) => setEventDate(e.target.value)}
                                      />
                                    </div>
                                    
                                    <div className="space-y-2">
                                      <Label htmlFor="edit-event-time">Time *</Label>
                                      <Input
                                        id="edit-event-time"
                                        type="time"
                                        value={eventTime}
                                        onChange={(e) => setEventTime(e.target.value)}
                                      />
                                    </div>
                                  </div>

                                  <div className="flex justify-end gap-2 pt-2">
                                    <DialogTrigger asChild>
                                      <Button variant="outline">Cancel</Button>
                                    </DialogTrigger>
                                    <Button onClick={handleUpdateEvent}>
                                      Update Event
                                    </Button>
                                    <Button variant="destructive" onClick={() => {
                                      if (editing) {
                                        deleteMutation.mutate(editing.id);
                                        setEditing(null);
                                        (document.querySelector('[role="dialog"]')?.querySelector('button[aria-label="Close"]') as HTMLButtonElement)?.click();
                                      }
                                    }}>
                                      Delete
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          </div>
                        </div>
                      ))}

                      {todayEvents.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <AlertCircle className="h-10 w-10 text-muted-foreground/50 mb-2" />
                          <h3 className="font-medium text-muted-foreground">No events scheduled</h3>
                          <p className="text-sm text-muted-foreground/70 mt-1 max-w-xs">
                            There are no events scheduled for today. Click the "Schedule Event" button to add one.
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Upcoming Tasks */}
                <Card className="border-0 shadow-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-warning" />
                      Upcoming Tasks
                    </CardTitle>
                    <CardDescription>Tasks due in the next two weeks</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {upcomingTasks.map((task) => (
                        <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                          <div className="flex-shrink-0">
                            <div className={`w-3 h-3 rounded-full ${task.priority === 'high' ? 'bg-destructive' : task.priority === 'medium' ? 'bg-warning' : 'bg-success'}`}></div>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-sm">{task.title}</h4>
                              <Badge variant="outline" className="text-xs">
                                {task.type}
                              </Badge>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Due in {task.due}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          
            <TabsContent value="reminders" className="space-y-6">
              <ReminderSystem />
            </TabsContent>
          </Tabs>
        </div>
      </Layout>
      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Event</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input value={editing?.title || ''} onChange={(e) => setEditing(editing ? { ...editing, title: e.target.value } : editing)} />
            <div className="grid grid-cols-2 gap-2">
              <Input type="date" value={editing ? new Date(editing.startsAt).toISOString().slice(0,10) : ''} onChange={(e) => setEditing(editing ? { ...editing, startsAt: new Date(`${e.target.value}T${new Date(editing.startsAt).toISOString().slice(11,16)}:00.000Z`).toISOString() } : editing)} />
              <Input type="time" value={editing ? new Date(editing.startsAt).toISOString().slice(11,16) : ''} onChange={(e) => setEditing(editing ? { ...editing, startsAt: new Date(`${new Date(editing.startsAt).toISOString().slice(0,10)}T${e.target.value}:00.000Z`).toISOString() } : editing)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button onClick={() => {
                if (editing) {
                  updateMutation.mutate({
                    id: editing.id,
                    title: editing.title,
                    date: new Date(editing.startsAt).toISOString().slice(0,10),
                    time: new Date(editing.startsAt).toISOString().slice(11,16)
                  });
                }
              }}>
                Update
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}