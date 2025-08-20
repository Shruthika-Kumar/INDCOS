import { useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, ResponsiveContainer } from "recharts";

const API_BASE = "http://localhost:4000/api/attendance";

function formatDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

function DatePickerPopover({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline">{formatDate(value)}</Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          mode="single"
          selected={value}
          onSelect={d => { if (d) { onChange(d); setOpen(false); } }}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  );
}

export default function DashboardPage() {
  const { toast } = useToast();
  const [start, setStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d;
  });
  const [end, setEnd] = useState(() => new Date());
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [wageData, setWageData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const attRes = await axios.get(`${API_BASE}/range?start=${formatDate(start)}&end=${formatDate(end)}`);
      const wageRes = await axios.get(`${API_BASE}/wages/range?start=${formatDate(start)}&end=${formatDate(end)}`);
      // Aggregate attendance by date
      const attByDate: Record<string, { present: number; absent: number }> = {};
      attRes.data.forEach((a: any) => {
        const date = a.date.slice(0, 10);
        if (!attByDate[date]) attByDate[date] = { present: 0, absent: 0 };
        attByDate[date].present += 1;
      });
      // Assume all workers are present in the DB
      const allDates = Object.keys(attByDate).sort();
      const attChart = allDates.map(date => ({
        date,
        present: attByDate[date].present,
      }));
      // Aggregate wage by date
      const wageByDate: Record<string, number> = {};
      wageRes.data.forEach((w: any) => {
        const date = w.date.slice(0, 10);
        wageByDate[date] = (wageByDate[date] || 0) + parseFloat(w.totalPay);
      });
      const wageChart = allDates.map(date => ({
        date,
        totalWage: wageByDate[date] || 0,
      }));
      setAttendanceData(attChart);
      setWageData(wageChart);
    } catch (err) {
      toast({ title: "Error", description: "Failed to load dashboard data", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: "attendance" | "wages") => {
    const url = `${API_BASE}/${type === "attendance" ? "export" : "wages/export"}?start=${formatDate(start)}&end=${formatDate(end)}`;
    window.open(url, "_blank");
  };

  return (
    <Layout>
      <Card className="max-w-5xl mx-auto mt-8">
        <CardHeader>
          <CardTitle>Attendance & Wage Dashboard</CardTitle>
          <div className="flex gap-4 mt-2 items-center">
            <span>Date Range:</span>
            <DatePickerPopover value={start} onChange={setStart} />
            <span>to</span>
            <DatePickerPopover value={end} onChange={setEnd} />
            <Button onClick={fetchData} disabled={loading}>Load Data</Button>
            <Button onClick={() => handleExport("attendance")} variant="outline">Export Attendance CSV</Button>
            <Button onClick={() => handleExport("wages")} variant="outline">Export Wage CSV</Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="p-8 text-center">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-semibold mb-2">Attendance Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={attendanceData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="present" stroke="#8884d8" name="Present" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Wage Payout Trend</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={wageData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="totalWage" fill="#82ca9d" name="Total Wage" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
} 