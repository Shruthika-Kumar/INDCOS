import { useState } from "react";
import { apiService } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { EmailDeliveryStatus } from "@/components/EmailDeliveryStatus";
import { ReportUsageAnalytics } from "@/components/ReportUsageAnalytics";
import {
  FileText,
  Download,
  Calendar,
  BarChart3,
  PieChart,
  TrendingUp,
  Mail,
  Clock,
  Users,
  Leaf
} from "lucide-react";


export default function ReportsPage() {
  // Fetch report summary
  const { data: summary } = useQuery({ 
    queryKey: ["reportSummary"], 
    queryFn: async () => {
      const res = await fetch("http://localhost:4000/api/reports");
      return res.json();
    }
  });
  
  // Report templates with dynamic data
  const { data: reportTemplates = [] } = useQuery({
    queryKey: ["reportTemplates"],
    queryFn: async () => {
      try {
        // Get the current date for dynamic last generated dates
        const now = new Date();
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        const lastWeek = new Date(now);
        lastWeek.setDate(lastWeek.getDate() - 7);
        const lastMonth = new Date(now);
        lastMonth.setMonth(lastMonth.getMonth() - 1);
        
        // Format dates for display
        const formatDate = (date: Date) => {
          return date.toLocaleString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          });
        };
        
        return [
          { 
            id: 1, 
            name: "Daily Attendance Summary", 
            type: "attendance", 
            frequency: "daily", 
            lastGenerated: formatDate(yesterday),
            recipients: 3
          },
          { 
            id: 2, 
            name: "Weekly Leaf Collection", 
            type: "collection", 
            frequency: "weekly", 
            lastGenerated: formatDate(lastWeek),
            recipients: 5
          },
          { 
            id: 3, 
            name: "Monthly Wage Report", 
            type: "wage", 
            frequency: "monthly", 
            lastGenerated: formatDate(lastMonth),
            recipients: 2
          },
          { 
            id: 4, 
            name: "Inventory Status Report", 
            type: "inventory", 
            frequency: "weekly", 
            lastGenerated: formatDate(yesterday),
            recipients: 4
          },
          { 
            id: 5, 
            name: "Order Dispatch Summary", 
            type: "orders", 
            frequency: "daily", 
            lastGenerated: formatDate(yesterday),
            recipients: 3
          }
        ];
      } catch (error) {
        console.error("Error fetching report templates:", error);
        return [];
      }
    }
  });

  // Calculate percentage changes (mock for now, but could be calculated from real data)
  const getPercentChange = (value: number, type: string) => {
    // This would ideally compare with previous day/week data
    const changes = {
      'attendance': '+5%',
      'collection': '+3%',
      'orders': '-2%',
      'lowStock': '+1%'
    };
    return changes[type as keyof typeof changes] || '';
  };
  
  const quickReports = [
    { 
      title: "Today's Attendance", 
      count: summary?.present ?? '-', 
      change: summary?.present ? getPercentChange(summary.present, 'attendance') : "", 
      icon: Users 
    },
    { 
      title: "Leaf Collection", 
      count: summary?.totalCollection ?? '-', 
      change: summary?.totalCollection ? getPercentChange(summary.totalCollection, 'collection') : "", 
      icon: Leaf, 
      unit: "kg" 
    },
    { 
      title: "Active POs", 
      count: summary?.orders ?? '-', 
      change: summary?.orders ? getPercentChange(summary.orders, 'orders') : "", 
      icon: FileText 
    },
    { 
      title: "Low Stock Items", 
      count: typeof summary?.lowStock === 'number' ? summary.lowStock : '-', 
      change: typeof summary?.lowStock === 'number' ? getPercentChange(summary.lowStock, 'lowStock') : "", 
      icon: TrendingUp 
    }
  ];
  const { toast } = useToast();
  const [reportType, setReportType] = useState("");
  const [dateRange, setDateRange] = useState("");
  const [format, setFormat] = useState("");

  const handleGenerateReport = async () => {
    if (!reportType || !dateRange || !format) {
      toast({
        title: "Error",
        description: "Please fill all required fields",
        variant: "destructive"
      });
      return;
    }
    
    try {
      // Map date range to actual dates
      const today = new Date();
      let startDate = new Date(today);
      let endDate = new Date(today);
      
      switch(dateRange) {
        case 'today':
          // startDate and endDate already set to today
          break;
        case 'week':
          startDate.setDate(today.getDate() - 7);
          break;
        case 'month':
          startDate.setMonth(today.getMonth() - 1);
          break;
        case 'quarter':
          startDate.setMonth(today.getMonth() - 3);
          break;
        default:
          // For custom range, we'd need date pickers
          break;
      }
      
      // Format dates for API
      const start = startDate.toISOString().slice(0, 10);
      const end = endDate.toISOString().slice(0, 10);
      
      // Determine which API endpoint to call based on report type
      let endpoint = '';
      switch(reportType) {
        case 'attendance':
          endpoint = `http://localhost:4000/api/reports/attendance.csv?start=${start}&end=${end}`;
          break;
        case 'collection':
          endpoint = `http://localhost:4000/api/reports/collections.csv?start=${start}&end=${end}`;
          break;
        case 'inventory':
          endpoint = 'http://localhost:4000/api/reports/inventory.csv';
          break;
        case 'procurement':
          endpoint = 'http://localhost:4000/api/reports/procurement.csv';
          break;
        default:
          endpoint = `http://localhost:4000/api/reports/attendance.csv?start=${start}&end=${end}`;
      }
      
      // Download the report
      const blob = await (await fetch(endpoint)).blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${reportType}_${start}_to_${end}.${format.toLowerCase()}`;
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: "Success",
        description: "Report generated successfully",
      });
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "Error",
        description: "Failed to generate report",
        variant: "destructive"
      });
    }

    setReportType("");
    setDateRange("");
    setFormat("");
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Report Generator & Export</h1>
            <p className="text-muted-foreground mt-1">Generate comprehensive reports with automated scheduling and email delivery</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={async () => {
              const blob = await (await fetch('http://localhost:4000/api/reports/procurement.csv')).blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a'); a.href = url; a.download = 'procurement.csv'; a.click(); window.URL.revokeObjectURL(url);
            }}>
              <Mail className="h-4 w-4 mr-2" />
              Email Settings
            </Button>
            <Button size="sm" onClick={async () => {
              const params = new URLSearchParams();
              const today = new Date().toISOString().slice(0,10);
              params.set('start', today); params.set('end', today);
              const blob = await (await fetch('http://localhost:4000/api/reports/attendance.csv?' + params.toString())).blob();
              const url = window.URL.createObjectURL(blob);
              const a = document.createElement('a'); a.href = url; a.download = 'attendance.csv'; a.click(); window.URL.revokeObjectURL(url);
            }}>
              <FileText className="h-4 w-4 mr-2" />
              Generate Report
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {quickReports.map((report, index) => (
            <Card key={index} className="border-0 shadow-card bg-gradient-to-br from-primary/5 to-primary/10">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{report.title}</CardTitle>
                <report.icon className="h-4 w-4 text-primary" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {report.count}{report.unit && report.unit}
                </div>
                <p className="text-xs text-muted-foreground">
                  {report.change} from yesterday
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Generate Report */}
          <Card className="border-0 shadow-card lg:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-primary" />
                Generate Custom Report
              </CardTitle>
              <CardDescription>Create reports with filterable data across all modules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="report-type">Report Type *</Label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select report type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="attendance">Attendance & Wages</SelectItem>
                      <SelectItem value="collection">Leaf Collection</SelectItem>
                      <SelectItem value="inventory">Inventory Status</SelectItem>
                      <SelectItem value="orders">Orders & Dispatch</SelectItem>
                      <SelectItem value="maintenance">Machine Maintenance</SelectItem>
                      <SelectItem value="procurement">Procurement Summary</SelectItem>
                      <SelectItem value="comprehensive">Comprehensive Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="date-range">Date Range *</Label>
                  <Select value={dateRange} onValueChange={setDateRange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">This Week</SelectItem>
                      <SelectItem value="month">This Month</SelectItem>
                      <SelectItem value="quarter">This Quarter</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="format">Export Format *</Label>
                  <Select value={format} onValueChange={setFormat}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pdf">PDF Document</SelectItem>
                      <SelectItem value="excel">Excel Spreadsheet</SelectItem>
                      <SelectItem value="csv">CSV File</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="filters">Additional Filters</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Apply filters" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="worker-id">Specific Worker ID</SelectItem>
                      <SelectItem value="field">Specific Field</SelectItem>
                      <SelectItem value="shift">Specific Shift</SelectItem>
                      <SelectItem value="machine">Specific Machine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {dateRange === "custom" && (
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="start-date">Start Date</Label>
                    <Input type="date" id="start-date" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="end-date">End Date</Label>
                    <Input type="date" id="end-date" />
                  </div>
                </div>
              )}

              <div className="p-4 rounded-lg bg-muted/30 border border-border/50">
                <h4 className="font-medium mb-2">Report Features:</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-success"></div>
                    <span>Charts and graphs included</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary"></div>
                    <span>Automated email delivery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-warning"></div>
                    <span>Multiple export formats</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-earth-brown"></div>
                    <span>Customizable filters</span>
                  </div>
                </div>
              </div>

              <Button className="w-full" onClick={handleGenerateReport}>
                <Download className="h-4 w-4 mr-2" />
                Generate & Download Report
              </Button>
            </CardContent>
          </Card>

          {/* Scheduled Reports */}
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Automated Reports
              </CardTitle>
              <CardDescription>Scheduled report generation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {reportTemplates.map((template) => (
                  <div key={template.id} className="p-3 rounded-lg border border-border/50">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-medium text-sm">{template.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {template.frequency} • {template.recipients} recipients
                        </div>
                      </div>
                      <Badge 
                        variant="outline"
                        className={
                          template.type === "attendance" ? "border-success text-success" :
                          template.type === "collection" ? "border-primary text-primary" :
                          template.type === "wage" ? "border-warning text-warning" :
                          "border-earth-brown text-earth-brown"
                        }
                      >
                        {template.frequency}
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Last: {template.lastGenerated}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Report Analytics */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <ReportUsageAnalytics />
          <EmailDeliveryStatus />
        </div>
      </div>
    </Layout>
  );
}