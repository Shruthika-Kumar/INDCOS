import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Mail, CheckCircle, AlertCircle, Clock, RefreshCw } from "lucide-react";
import { apiService } from "@/lib/api";

interface EmailDelivery {
  id: string;
  reportName: string;
  sentAt: string;
  recipients: number;
  status: 'delivered' | 'pending' | 'failed';
  openRate?: number;
  errorMessage?: string;
}

export function EmailDeliveryStatus() {
  const [deliveries, setDeliveries] = useState<EmailDelivery[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalSent: 0,
    delivered: 0,
    pending: 0,
    failed: 0,
    averageOpenRate: 0
  });

  useEffect(() => {
    fetchDeliveryStatus();
    
    // Set up interval to refresh data every 5 minutes
    const interval = setInterval(fetchDeliveryStatus, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchDeliveryStatus = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await apiService.getEmailDeliveryStatus();
      // For now, using mock data
      const mockDeliveries: EmailDelivery[] = [
        {
          id: '1',
          reportName: 'Daily Attendance Summary',
          sentAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
          recipients: 5,
          status: 'delivered',
          openRate: 80
        },
        {
          id: '2',
          reportName: 'Weekly Leaf Collection',
          sentAt: new Date(Date.now() - 25 * 60 * 60 * 1000).toISOString(), // 25 hours ago
          recipients: 8,
          status: 'delivered',
          openRate: 62.5
        },
        {
          id: '3',
          reportName: 'Monthly Wage Report',
          sentAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
          recipients: 3,
          status: 'pending'
        },
        {
          id: '4',
          reportName: 'Inventory Status Report',
          sentAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
          recipients: 4,
          status: 'failed',
          errorMessage: 'Server timeout'
        },
        {
          id: '5',
          reportName: 'Order Dispatch Summary',
          sentAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
          recipients: 6,
          status: 'delivered',
          openRate: 50
        }
      ];
      
      setDeliveries(mockDeliveries);
      
      // Calculate statistics
      const totalSent = mockDeliveries.length;
      const delivered = mockDeliveries.filter(d => d.status === 'delivered').length;
      const pending = mockDeliveries.filter(d => d.status === 'pending').length;
      const failed = mockDeliveries.filter(d => d.status === 'failed').length;
      
      // Calculate average open rate for delivered emails
      const deliveredEmails = mockDeliveries.filter(d => d.status === 'delivered' && d.openRate !== undefined);
      const averageOpenRate = deliveredEmails.length > 0 
        ? deliveredEmails.reduce((sum, d) => sum + (d.openRate || 0), 0) / deliveredEmails.length 
        : 0;
      
      setStats({
        totalSent,
        delivered,
        pending,
        failed,
        averageOpenRate
      });
    } catch (error) {
      console.error('Error fetching email delivery status:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffMins < 1440) {
      const hours = Math.floor(diffMins / 60);
      return `${hours} hour${hours !== 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffMins / 1440);
      return `${days} day${days !== 1 ? 's' : ''} ago`;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'delivered':
        return <Badge variant="outline" className="bg-success/10 text-success border-success">Delivered</Badge>;
      case 'pending':
        return <Badge variant="outline" className="bg-warning/10 text-warning border-warning">Pending</Badge>;
      case 'failed':
        return <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive">Failed</Badge>;
      default:
        return <Badge variant="outline">Unknown</Badge>;
    }
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <Mail className="h-5 w-5 text-primary" />
            Email Delivery Status
          </CardTitle>
          <CardDescription>Track report email deliveries and open rates</CardDescription>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={fetchDeliveryStatus} 
          disabled={loading}
          className="h-8 w-8"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="p-3 rounded-lg bg-muted/30 text-center">
            <div className="text-2xl font-bold">{stats.totalSent}</div>
            <div className="text-xs text-muted-foreground">Total Sent</div>
          </div>
          <div className="p-3 rounded-lg bg-success/10 text-center">
            <div className="text-2xl font-bold text-success">{stats.delivered}</div>
            <div className="text-xs text-muted-foreground">Delivered</div>
          </div>
          <div className="p-3 rounded-lg bg-warning/10 text-center">
            <div className="text-2xl font-bold text-warning">{stats.pending}</div>
            <div className="text-xs text-muted-foreground">Pending</div>
          </div>
          <div className="p-3 rounded-lg bg-destructive/10 text-center">
            <div className="text-2xl font-bold text-destructive">{stats.failed}</div>
            <div className="text-xs text-muted-foreground">Failed</div>
          </div>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Average Open Rate</div>
            <div className="text-sm font-bold">{stats.averageOpenRate.toFixed(1)}%</div>
          </div>
          <Progress value={stats.averageOpenRate} className="h-2" />
        </div>
        
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-medium">Recent Deliveries</h3>
          
          {deliveries.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              No email deliveries found
            </div>
          ) : (
            <div className="space-y-3">
              {deliveries.map((delivery) => (
                <div key={delivery.id} className="flex items-start justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        {delivery.status === 'delivered' ? (
                          <CheckCircle className="h-4 w-4 text-success" />
                        ) : delivery.status === 'pending' ? (
                          <Clock className="h-4 w-4 text-warning" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-destructive" />
                        )}
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium">{delivery.reportName}</h4>
                      <div className="text-xs text-muted-foreground">
                        Sent {formatTime(delivery.sentAt)} • {delivery.recipients} recipient{delivery.recipients !== 1 ? 's' : ''}
                      </div>
                      {delivery.status === 'failed' && delivery.errorMessage && (
                        <div className="text-xs text-destructive mt-1">
                          Error: {delivery.errorMessage}
                        </div>
                      )}
                      {delivery.status === 'delivered' && delivery.openRate !== undefined && (
                        <div className="text-xs text-success mt-1">
                          Open rate: {delivery.openRate}%
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div>
                    {getStatusBadge(delivery.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}