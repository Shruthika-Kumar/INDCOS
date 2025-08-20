import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RefreshCw, BarChart3, FileText, Download, Eye } from "lucide-react";
import { apiService } from "@/lib/api";

interface ReportUsage {
  reportId: string;
  reportName: string;
  category: string;
  views: number;
  downloads: number;
  lastAccessed: string;
}

interface UsageStats {
  totalViews: number;
  totalDownloads: number;
  mostViewedReport: string;
  mostDownloadedReport: string;
}

export function ReportUsageAnalytics() {
  const [reportUsage, setReportUsage] = useState<ReportUsage[]>([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState<UsageStats>({
    totalViews: 0,
    totalDownloads: 0,
    mostViewedReport: '',
    mostDownloadedReport: ''
  });

  useEffect(() => {
    fetchReportUsage();
    
    // Set up interval to refresh data every 5 minutes
    const interval = setInterval(fetchReportUsage, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchReportUsage = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await apiService.getReportUsageAnalytics();
      // For now, using mock data
      const mockUsage: ReportUsage[] = [
        {
          reportId: '1',
          reportName: 'Daily Attendance Summary',
          category: 'Attendance',
          views: 42,
          downloads: 15,
          lastAccessed: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2 hours ago
        },
        {
          reportId: '2',
          reportName: 'Weekly Leaf Collection',
          category: 'Collection',
          views: 28,
          downloads: 12,
          lastAccessed: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() // 1 day ago
        },
        {
          reportId: '3',
          reportName: 'Monthly Wage Report',
          category: 'Finance',
          views: 35,
          downloads: 22,
          lastAccessed: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() // 3 hours ago
        },
        {
          reportId: '4',
          reportName: 'Inventory Status Report',
          category: 'Inventory',
          views: 56,
          downloads: 18,
          lastAccessed: new Date(Date.now() - 30 * 60 * 1000).toISOString() // 30 minutes ago
        },
        {
          reportId: '5',
          reportName: 'Order Dispatch Summary',
          category: 'Procurement',
          views: 19,
          downloads: 8,
          lastAccessed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() // 2 days ago
        }
      ];
      
      setReportUsage(mockUsage);
      
      // Calculate statistics
      const totalViews = mockUsage.reduce((sum, report) => sum + report.views, 0);
      const totalDownloads = mockUsage.reduce((sum, report) => sum + report.downloads, 0);
      
      // Find most viewed report
      const mostViewedReport = [...mockUsage].sort((a, b) => b.views - a.views)[0]?.reportName || '';
      
      // Find most downloaded report
      const mostDownloadedReport = [...mockUsage].sort((a, b) => b.downloads - a.downloads)[0]?.reportName || '';
      
      setStats({
        totalViews,
        totalDownloads,
        mostViewedReport,
        mostDownloadedReport
      });
    } catch (error) {
      console.error('Error fetching report usage analytics:', error);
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

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Attendance': 'bg-blue-100 text-blue-800',
      'Collection': 'bg-green-100 text-green-800',
      'Finance': 'bg-purple-100 text-purple-800',
      'Inventory': 'bg-amber-100 text-amber-800',
      'Procurement': 'bg-rose-100 text-rose-800'
    };
    
    return colors[category] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="border-0 shadow-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            Report Usage Analytics
          </CardTitle>
          <CardDescription>Track report views and downloads</CardDescription>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={fetchReportUsage} 
          disabled={loading}
          className="h-8 w-8"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 rounded-lg bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Total Views</div>
              <Eye className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold mt-1">{stats.totalViews}</div>
            <div className="text-xs text-muted-foreground mt-2">Most viewed: {stats.mostViewedReport}</div>
          </div>
          <div className="p-4 rounded-lg bg-muted/30">
            <div className="flex items-center justify-between">
              <div className="text-sm text-muted-foreground">Total Downloads</div>
              <Download className="h-4 w-4 text-primary" />
            </div>
            <div className="text-2xl font-bold mt-1">{stats.totalDownloads}</div>
            <div className="text-xs text-muted-foreground mt-2">Most downloaded: {stats.mostDownloadedReport}</div>
          </div>
        </div>
        
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-medium">Report Usage</h3>
          
          {reportUsage.length === 0 ? (
            <div className="text-center py-6 text-muted-foreground">
              No report usage data found
            </div>
          ) : (
            <div className="space-y-3">
              {reportUsage.map((report) => (
                <div key={report.reportId} className="flex items-start justify-between p-3 rounded-lg border border-border/50 hover:bg-muted/30 transition-colors">
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium">{report.reportName}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getCategoryColor(report.category)}`}>
                          {report.category}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Last accessed {formatTime(report.lastAccessed)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                      <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm font-medium">{report.views}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Download className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm font-medium">{report.downloads}</span>
                    </div>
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