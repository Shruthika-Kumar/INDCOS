import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Bell, Clock, Calendar as CalendarIcon, Plus, Settings, Users } from "lucide-react";
import { apiService } from "@/lib/api";

interface Reminder {
  id: string;
  title: string;
  eventId?: number;
  type: 'shift' | 'wage' | 'inspection' | 'meeting' | 'other';
  reminderTime: number; // minutes before event
  recipients: string[];
  enabled: boolean;
  lastSent?: string;
  nextReminder?: string;
}

interface ReminderRule {
  id: string;
  eventType: string;
  reminderTime: number;
  recipients: string[];
  enabled: boolean;
}

export function ReminderSystem() {
  const { toast } = useToast();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [rules, setRules] = useState<ReminderRule[]>([]);
  const [newRule, setNewRule] = useState<Partial<ReminderRule>>({
    eventType: '',
    reminderTime: 60,
    recipients: [],
    enabled: true
  });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [recipientInput, setRecipientInput] = useState('');

  // Fetch reminders and rules on component mount
  useEffect(() => {
    fetchReminders();
    fetchRules();
    
    // Set up interval to refresh data every minute
    const interval = setInterval(fetchReminders, 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchReminders = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await apiService.getReminders();
      // For now, using mock data
      const mockReminders: Reminder[] = [
        {
          id: '1',
          title: 'Morning Shift Start',
          eventId: 1,
          type: 'shift',
          reminderTime: 60,
          recipients: ['shift-managers', 'workers-morning'],
          enabled: true,
          lastSent: '2023-06-10T08:00:00',
          nextReminder: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '2',
          title: 'Weekly Quality Inspection',
          eventId: 2,
          type: 'inspection',
          reminderTime: 120,
          recipients: ['quality-team', 'managers'],
          enabled: true,
          nextReminder: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
          id: '3',
          title: 'Monthly Wage Payment',
          eventId: 3,
          type: 'wage',
          reminderTime: 1440, // 24 hours
          recipients: ['finance-team', 'all-workers'],
          enabled: true,
          nextReminder: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString()
        }
      ];
      setReminders(mockReminders);
    } catch (error) {
      console.error('Error fetching reminders:', error);
      toast({
        title: 'Error',
        description: 'Failed to load reminders',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRules = async () => {
    try {
      // This would be replaced with actual API call
      // const response = await apiService.getReminderRules();
      // For now, using mock data
      const mockRules: ReminderRule[] = [
        {
          id: '1',
          eventType: 'shift',
          reminderTime: 60,
          recipients: ['shift-managers', 'workers-affected'],
          enabled: true
        },
        {
          id: '2',
          eventType: 'wage',
          reminderTime: 1440,
          recipients: ['finance-team', 'all-workers'],
          enabled: true
        },
        {
          id: '3',
          eventType: 'inspection',
          reminderTime: 120,
          recipients: ['quality-team'],
          enabled: true
        }
      ];
      setRules(mockRules);
    } catch (error) {
      console.error('Error fetching reminder rules:', error);
    }
  };

  const handleAddRecipient = () => {
    if (recipientInput && !newRule.recipients?.includes(recipientInput)) {
      setNewRule({
        ...newRule,
        recipients: [...(newRule.recipients || []), recipientInput]
      });
      setRecipientInput('');
    }
  };

  const handleRemoveRecipient = (recipient: string) => {
    setNewRule({
      ...newRule,
      recipients: newRule.recipients?.filter(r => r !== recipient) || []
    });
  };

  const handleCreateRule = async () => {
    if (!newRule.eventType || !newRule.reminderTime || !newRule.recipients?.length) {
      toast({
        title: 'Validation Error',
        description: 'Please fill all required fields',
        variant: 'destructive'
      });
      return;
    }

    try {
      // This would be replaced with actual API call
      // await apiService.createReminderRule(newRule);
      const mockNewRule: ReminderRule = {
        id: Date.now().toString(),
        eventType: newRule.eventType || '',
        reminderTime: newRule.reminderTime || 60,
        recipients: newRule.recipients || [],
        enabled: newRule.enabled || true
      };
      
      setRules([...rules, mockNewRule]);
      setNewRule({
        eventType: '',
        reminderTime: 60,
        recipients: [],
        enabled: true
      });
      
      toast({
        title: 'Success',
        description: 'Reminder rule created successfully'
      });
    } catch (error) {
      console.error('Error creating reminder rule:', error);
      toast({
        title: 'Error',
        description: 'Failed to create reminder rule',
        variant: 'destructive'
      });
    }
  };

  const handleToggleRule = async (id: string, enabled: boolean) => {
    try {
      // This would be replaced with actual API call
      // await apiService.updateReminderRule(id, { enabled });
      setRules(rules.map(rule => 
        rule.id === id ? { ...rule, enabled } : rule
      ));
    } catch (error) {
      console.error('Error updating reminder rule:', error);
      toast({
        title: 'Error',
        description: 'Failed to update reminder rule',
        variant: 'destructive'
      });
    }
  };

  const handleDeleteRule = async (id: string) => {
    try {
      // This would be replaced with actual API call
      // await apiService.deleteReminderRule(id);
      setRules(rules.filter(rule => rule.id !== id));
      toast({
        title: 'Success',
        description: 'Reminder rule deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting reminder rule:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete reminder rule',
        variant: 'destructive'
      });
    }
  };

  const formatReminderTime = (minutes: number) => {
    if (minutes < 60) return `${minutes} minutes before`;
    if (minutes === 60) return '1 hour before';
    if (minutes < 1440) return `${minutes / 60} hours before`;
    if (minutes === 1440) return '1 day before';
    return `${minutes / 1440} days before`;
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5 text-primary" />
          Automated Reminder System
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4">
            <TabsTrigger value="upcoming">Upcoming Reminders</TabsTrigger>
            <TabsTrigger value="rules">Reminder Rules</TabsTrigger>
            <TabsTrigger value="create">Create Rule</TabsTrigger>
          </TabsList>
          
          <TabsContent value="upcoming" className="space-y-4">
            {reminders.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                No upcoming reminders found
              </div>
            ) : (
              <div className="space-y-3">
                {reminders.map((reminder) => (
                  <div key={reminder.id} className="flex items-start gap-4 p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Bell className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{reminder.title}</h4>
                        <Badge
                          variant="outline"
                          className={{
                            'shift': "border-success text-success",
                            'wage': "border-primary text-primary",
                            'inspection': "border-earth-brown text-earth-brown",
                            'meeting': "border-warning text-warning",
                            'other': "border-muted-foreground text-muted-foreground"
                          }[reminder.type]}
                        >
                          {reminder.type}
                        </Badge>
                        {!reminder.enabled && (
                          <Badge variant="outline" className="bg-muted text-muted-foreground">
                            Disabled
                          </Badge>
                        )}
                      </div>
                      
                      <div className="text-sm text-muted-foreground">
                        Reminder: {formatReminderTime(reminder.reminderTime)}
                      </div>
                      
                      <div className="text-xs text-muted-foreground mt-1">
                        Recipients: {reminder.recipients.join(', ')}
                      </div>
                      
                      {reminder.nextReminder && (
                        <div className="text-xs font-medium mt-2">
                          Next reminder: {new Date(reminder.nextReminder).toLocaleString()}
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <Switch 
                        checked={reminder.enabled} 
                        onCheckedChange={(checked) => handleToggleRule(reminder.id, checked)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="rules" className="space-y-4">
            {rules.length === 0 ? (
              <div className="text-center py-6 text-muted-foreground">
                No reminder rules configured
              </div>
            ) : (
              <div className="space-y-3">
                {rules.map((rule) => (
                  <div key={rule.id} className="flex items-start justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Settings className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-medium mb-1">Rule for {rule.eventType} events</h4>
                        <div className="text-sm text-muted-foreground">
                          Send {formatReminderTime(rule.reminderTime)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          To: {rule.recipients.join(', ')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={rule.enabled} 
                        onCheckedChange={(checked) => handleToggleRule(rule.id, checked)}
                      />
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-destructive hover:text-destructive/80"
                        onClick={() => handleDeleteRule(rule.id)}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M3 6h18"/>
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                          <line x1="10" y1="11" x2="10" y2="17"/>
                          <line x1="14" y1="11" x2="14" y2="17"/>
                        </svg>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="create" className="space-y-4">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="event-type">Event Type *</Label>
                <Select 
                  value={newRule.eventType} 
                  onValueChange={(value) => setNewRule({...newRule, eventType: value})}
                >
                  <SelectTrigger id="event-type">
                    <SelectValue placeholder="Select event type" />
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
              
              <div className="space-y-2">
                <Label htmlFor="reminder-time">Reminder Time *</Label>
                <Select 
                  value={String(newRule.reminderTime)} 
                  onValueChange={(value) => setNewRule({...newRule, reminderTime: parseInt(value)})}
                >
                  <SelectTrigger id="reminder-time">
                    <SelectValue placeholder="Select when to send reminder" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes before</SelectItem>
                    <SelectItem value="30">30 minutes before</SelectItem>
                    <SelectItem value="60">1 hour before</SelectItem>
                    <SelectItem value="120">2 hours before</SelectItem>
                    <SelectItem value="360">6 hours before</SelectItem>
                    <SelectItem value="720">12 hours before</SelectItem>
                    <SelectItem value="1440">1 day before</SelectItem>
                    <SelectItem value="2880">2 days before</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Recipients *</Label>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Add recipient group or email" 
                    value={recipientInput}
                    onChange={(e) => setRecipientInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddRecipient()}
                  />
                  <Button type="button" onClick={handleAddRecipient}>
                    Add
                  </Button>
                </div>
                
                {newRule.recipients && newRule.recipients.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {newRule.recipients.map((recipient) => (
                      <Badge key={recipient} variant="secondary" className="flex items-center gap-1">
                        {recipient}
                        <button 
                          type="button" 
                          className="ml-1 rounded-full hover:bg-muted-foreground/20"
                          onClick={() => handleRemoveRecipient(recipient)}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                          <span className="sr-only">Remove</span>
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground mt-1">
                  Add recipient groups (e.g., shift-managers, all-workers) or individual emails
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Switch 
                  id="enable-rule" 
                  checked={newRule.enabled} 
                  onCheckedChange={(checked) => setNewRule({...newRule, enabled: checked})}
                />
                <Label htmlFor="enable-rule">Enable this reminder rule</Label>
              </div>
              
              <Button className="w-full" onClick={handleCreateRule}>
                <Plus className="h-4 w-4 mr-2" />
                Create Reminder Rule
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}