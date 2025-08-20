import { useEffect, useState } from "react";
import { Layout } from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar, ResponsiveContainer } from "recharts";
import { DatePickerPopover } from "@/components/DatePickerPopover";

import { apiService } from "@/lib/api";

const fetchWorkers = async () => apiService.getWorkers();
const fetchAttendance = async (date: string) => apiService.getAttendanceByDate(date);
const fetchWages = async () => apiService.getWagesToday();

const formatDate = (date: Date) => date.toISOString().slice(0, 10);

const todayStr = new Date().toISOString().slice(0, 10);

export default function AttendancePage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: workers = [], isLoading: loadingWorkers } = useQuery({
    queryKey: ["workers"],
    queryFn: fetchWorkers,
  });

  const { data: attendance = [], isLoading: loadingAttendance } = useQuery({
    queryKey: ["attendance", todayStr],
    queryFn: () => fetchAttendance(todayStr),
  });

  const { data: wages = [], isLoading: loadingWages } = useQuery({
    queryKey: ["wages", todayStr],
    queryFn: fetchWages,
  });

  const clockInMutation = useMutation({
    mutationFn: (workerId: number) => apiService.clockIn(workerId),
    onSuccess: () => {
      toast({ title: "Clocked In!" });
      queryClient.invalidateQueries({ queryKey: ["attendance", todayStr] });
      queryClient.invalidateQueries({ queryKey: ["wages", todayStr] }); // Invalidate wage query
      fetchTrends(); // Auto-update trends
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err?.response?.data?.error || "Failed to clock in", variant: "destructive" });
    },
  });

  const clockOutMutation = useMutation({
    mutationFn: (workerId: number) => apiService.clockOut(workerId),
    onSuccess: () => {
      toast({ title: "Clocked Out!" });
      queryClient.invalidateQueries({ queryKey: ["attendance", todayStr] });
      queryClient.invalidateQueries({ queryKey: ["wages", todayStr] }); // Invalidate wage query
      fetchTrends(); // Auto-update trends
    },
    onError: (err: any) => {
      toast({ title: "Error", description: err?.response?.data?.error || "Failed to clock out", variant: "destructive" });
    },
  });

  const [trendStart, setTrendStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 14);
    return d;
  });
  const [trendEnd, setTrendEnd] = useState(() => new Date());
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [wageData, setWageData] = useState<any[]>([]);
  const [loadingTrends, setLoadingTrends] = useState(false);
  const [topEarners, setTopEarners] = useState<any[]>([]);
  const [topPresent, setTopPresent] = useState<any[]>([]);

  const fetchTrends = async () => {
    setLoadingTrends(true);
    try {
      const attRes = await apiService.getAttendanceRange(formatDate(trendStart), formatDate(trendEnd));
      const wageRes = await apiService.getWagesRange(formatDate(trendStart), formatDate(trendEnd));
      // Aggregate attendance by date
      const attByDate: Record<string, { present: number }> = {};
      attRes.forEach((a: any) => {
        const date = a.date.slice(0, 10);
        if (!attByDate[date]) attByDate[date] = { present: 0 };
        attByDate[date].present += 1;
      });
      const allDates = Object.keys(attByDate).sort();
      const attChart = allDates.map(date => ({
        date,
        present: attByDate[date].present,
      }));
      // Aggregate wage by date
      const wageByDate: Record<string, number> = {};
      wageRes.forEach((w: any) => {
        const date = w.date.slice(0, 10);
        wageByDate[date] = (wageByDate[date] || 0) + parseFloat(w.totalPay);
      });
      const wageChart = allDates.map(date => ({
        date,
        totalWage: wageByDate[date] || 0,
      }));
       setAttendanceData(attChart);
       setWageData(wageChart);
      // Top earners
      const wageByWorker: Record<string, { name: string; total: number }> = {};
       wageRes.forEach((w: any) => {
        if (!wageByWorker[w.workerId]) wageByWorker[w.workerId] = { name: w.name, total: 0 };
        wageByWorker[w.workerId].total += parseFloat(w.totalPay);
      });
      setTopEarners(Object.values(wageByWorker).sort((a, b) => b.total - a.total).slice(0, 5));
      // Top present workers
      const presentByWorker: Record<string, { name: string; count: number }> = {};
       attRes.forEach((a: any) => {
        if (!presentByWorker[a.workerId]) presentByWorker[a.workerId] = { name: a.worker.name, count: 0 };
        presentByWorker[a.workerId].count += 1;
      });
      setTopPresent(Object.values(presentByWorker).sort((a, b) => b.count - a.count).slice(0, 5));
    } catch (err) {
      toast({ title: "Error", description: "Failed to load trends", variant: "destructive" });
    } finally {
      setLoadingTrends(false);
    }
  };

  const handleExport = async (type: "attendance" | "wages") => {
    const start = formatDate(trendStart); const end = formatDate(trendEnd);
    const blob = type === 'attendance' ? await apiService.exportAttendanceCsv(start, end) : await apiService.exportWagesCsv(start, end);
    const url = window.URL.createObjectURL(new Blob([blob]));
    const a = document.createElement('a');
    a.href = url; a.download = `${type}_${start}_${end}.csv`; a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loadingWorkers || loadingAttendance || loadingWages) {
    return <Layout><div className="p-8 text-center">Loading...</div></Layout>;
  }

  // Map attendance by workerId for quick lookup
  const attendanceMap = Object.fromEntries(attendance.map((a: any) => [a.workerId, a]));

  // Attendance and wage stats
  const presentWorkers = attendance.length;
  const absentWorkers = workers.length - presentWorkers;
  const totalWages = wages.reduce((sum: number, w: any) => sum + parseFloat(w.totalPay), 0);
  const totalOvertime = wages.reduce((sum: number, w: any) => sum + parseFloat(w.overtime), 0);

  return (
    <Layout>
      <Card className="max-w-4xl mx-auto mt-8">
            <CardHeader>
          <CardTitle>Attendance - {todayStr}</CardTitle>
          <div className="flex gap-6 mt-2">
            <div>Present: <b>{presentWorkers}</b></div>
            <div>Absent: <b>{absentWorkers}</b></div>
            <div>Total Wage: <b>₹{totalWages.toFixed(2)}</b></div>
            <div>Overtime: <b>{totalOvertime.toFixed(2)} hrs</b></div>
                </div>
            <div className="flex gap-4 mt-4 items-center">
    <span>Date Range:</span>
    <DatePickerPopover value={trendStart} onChange={setTrendStart} />
    <span>to</span>
    <DatePickerPopover value={trendEnd} onChange={setTrendEnd} />
    <Button onClick={fetchTrends} disabled={loadingTrends}>Load Trends</Button>
    <Button onClick={() => handleExport("attendance")} variant="outline">Export Attendance CSV</Button>
    <Button onClick={() => handleExport("wages")} variant="outline">Export Wage CSV</Button>
                </div>
            </CardHeader>
            <CardContent>
          <table className="w-full border">
            <thead>
              <tr>
                <th className="border px-2 py-1">Worker</th>
                <th className="border px-2 py-1">Role</th>
                <th className="border px-2 py-1">Status</th>
                <th className="border px-2 py-1">Time In</th>
                <th className="border px-2 py-1">Time Out</th>
                <th className="border px-2 py-1">Wage</th>
                <th className="border px-2 py-1">Overtime</th>
                <th className="border px-2 py-1">Total Pay</th>
                <th className="border px-2 py-1">Actions</th>
              </tr>
            </thead>
            <tbody>
              {workers.map((worker: any) => {
                const att = attendanceMap[worker.id];
                const wage = wages.find((w: any) => w.workerId === worker.id);
                return (
                  <tr key={worker.id}>
                    <td className="border px-2 py-1">{worker.name}</td>
                    <td className="border px-2 py-1">{worker.role}</td>
                    <td className="border px-2 py-1">{att ? att.status : "Absent"}</td>
                    <td className="border px-2 py-1">{att?.timeIn ? new Date(att.timeIn).toLocaleTimeString() : "-"}</td>
                    <td className="border px-2 py-1">{att?.timeOut ? new Date(att.timeOut).toLocaleTimeString() : "-"}</td>
                    <td className="border px-2 py-1">{wage ? `₹${wage.wage}` : '-'}</td>
                    <td className="border px-2 py-1">{wage ? wage.overtime : '-'}</td>
                    <td className="border px-2 py-1">{wage ? `₹${wage.totalPay}` : '-'}</td>
                    <td className="border px-2 py-1">
                      {!att && (
                        <Button size="sm" onClick={() => clockInMutation.mutate(worker.id)} disabled={clockInMutation.isPending}>Clock In</Button>
                      )}
                      {att && !att.timeOut && (
                        <Button size="sm" onClick={() => clockOutMutation.mutate(worker.id)} disabled={clockOutMutation.isPending}>Clock Out</Button>
                      )}
                      {att && att.timeOut && <span className="text-green-600">Done</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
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
  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
    <div>
      <h3 className="font-semibold mb-2">Top Earners</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={topEarners} layout="vertical" margin={{ left: 40 }}>
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" />
          <Tooltip />
          <Bar dataKey="total" fill="#8884d8" name="Total Pay" />
        </BarChart>
      </ResponsiveContainer>
              </div>
    <div>
      <h3 className="font-semibold mb-2">Top Present Workers</h3>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={topPresent} layout="vertical" margin={{ left: 40 }}>
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" />
          <Tooltip />
          <Bar dataKey="count" fill="#82ca9d" name="Days Present" />
        </BarChart>
      </ResponsiveContainer>
                </div>
              </div>
            </CardContent>
          </Card>
    </Layout>
  );
}