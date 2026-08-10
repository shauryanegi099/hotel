"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, FileText, Printer, TrendingUp, Users, DollarSign, BedDouble } from "lucide-react";
import { formatCurrency, formatDate, getRoomTypeLabel } from "@/lib/utils";
import { format } from "date-fns";

interface ReportData {
  period: { from: string; to: string };
  totalGuests: number;
  totalCheckIns: number;
  totalCheckOuts: number;
  totalRevenue: number;
  occupancyRate: number;
  totalRooms: number;
  occupiedRooms: number;
  roomUsage: { roomNumber: string; type: string; bookingsCount: number; revenue: number }[];
  paymentSummary: Record<string, number>;
}

function StatCard({ title, value, icon: Icon, color }: {
  title: string; value: string; icon: React.ElementType; color: string;
}) {
  return (
    <Card className="border-0 shadow-sm">
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-500">{title}</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{value}</p>
          </div>
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ReportsPage() {
  const today = format(new Date(), "yyyy-MM-dd");
  const firstOfMonth = format(new Date(new Date().setDate(1)), "yyyy-MM-dd");
  const [from, setFrom] = useState(firstOfMonth);
  const [to, setTo] = useState(today);
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);

  async function generateReport() {
    setLoading(true);
    try {
      const res = await fetch(`/api/reports?from=${from}&to=${to}`);
      const data = await res.json();
      setReport(data);
    } finally {
      setLoading(false);
    }
  }

  function printReport() {
    window.print();
  }

  function exportPDF() {
    if (!report) return;
    import("jspdf").then(({ default: jsPDF }) => {
      import("jspdf-autotable").then(({ default: autoTable }) => {
        const doc = new jsPDF();

        doc.setFontSize(18);
        doc.setTextColor(30, 58, 95);
        doc.setFont("helvetica", "bold");
        doc.text("Hotel Manager - Report", 14, 18);

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 100, 100);
        doc.text(`Period: ${formatDate(report.period.from)} to ${formatDate(report.period.to)}`, 14, 26);

        // Summary table
        autoTable(doc, {
          startY: 34,
          head: [["Metric", "Value"]],
          body: [
            ["Total Guests", report.totalGuests.toString()],
            ["Total Check-Ins", report.totalCheckIns.toString()],
            ["Total Check-Outs", report.totalCheckOuts.toString()],
            ["Total Revenue", formatCurrency(report.totalRevenue)],
            ["Current Occupancy", `${report.occupancyRate}%`],
          ],
          headStyles: { fillColor: [30, 58, 95] },
          alternateRowStyles: { fillColor: [248, 250, 252] },
        });

        // Room usage
        const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(30, 58, 95);
        doc.text("Room Usage", 14, finalY);

        autoTable(doc, {
          startY: finalY + 4,
          head: [["Room", "Type", "Bookings", "Revenue"]],
          body: report.roomUsage.map((r) => [
            `#${r.roomNumber}`,
            getRoomTypeLabel(r.type),
            r.bookingsCount.toString(),
            formatCurrency(r.revenue),
          ]),
          headStyles: { fillColor: [100, 116, 139] },
          alternateRowStyles: { fillColor: [248, 250, 252] },
        });

        doc.save(`Report-${from}-to-${to}.pdf`);
      });
    });
  }

  return (
    <div className="max-w-5xl space-y-5 print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reports</h1>
          <p className="text-slate-500 text-sm mt-0.5">Generate reports for any date range</p>
        </div>
      </div>

      {/* Date Range Selector */}
      <Card className="border-0 shadow-sm print:hidden">
        <CardHeader className="pb-3">
          <CardTitle className="text-base text-slate-700">Date Range</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <div className="space-y-1.5">
              <Label>From</Label>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-44" />
            </div>
            <div className="space-y-1.5">
              <Label>To</Label>
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-44" />
            </div>
            <Button onClick={generateReport} disabled={loading} className="gap-2 px-6">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <TrendingUp className="h-4 w-4" />}
              Generate Report
            </Button>
          </div>
          <div className="flex gap-2 mt-3">
            {["Today", "This Week", "This Month"].map((preset) => (
              <button
                key={preset}
                onClick={() => {
                  const now = new Date();
                  if (preset === "Today") { setFrom(today); setTo(today); }
                  else if (preset === "This Week") {
                    const mon = new Date(now);
                    mon.setDate(now.getDate() - now.getDay() + 1);
                    setFrom(format(mon, "yyyy-MM-dd")); setTo(today);
                  }
                  else { setFrom(firstOfMonth); setTo(today); }
                }}
                className="text-xs text-blue-600 hover:text-blue-800 underline"
              >
                {preset}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Report Output */}
      {report && (
        <>
          {/* Print header */}
          <div className="hidden print:block mb-4">
            <h1 className="text-2xl font-bold">Hotel Manager - Report</h1>
            <p className="text-gray-500">Period: {formatDate(report.period.from)} to {formatDate(report.period.to)}</p>
          </div>

          {/* Export buttons */}
          <div className="flex gap-3 print:hidden">
            <Button variant="outline" onClick={printReport} className="gap-2">
              <Printer className="h-4 w-4" />
              Print
            </Button>
            <Button variant="outline" onClick={exportPDF} className="gap-2">
              <FileText className="h-4 w-4" />
              Export PDF
            </Button>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard title="Total Guests" value={report.totalGuests.toString()} icon={Users} color="bg-blue-500" />
            <StatCard title="Check-Ins" value={report.totalCheckIns.toString()} icon={TrendingUp} color="bg-indigo-500" />
            <StatCard title="Check-Outs" value={report.totalCheckOuts.toString()} icon={BedDouble} color="bg-teal-500" />
            <StatCard title="Revenue" value={formatCurrency(report.totalRevenue)} icon={DollarSign} color="bg-emerald-500" />
          </div>

          {/* Occupancy */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-base text-slate-700">Occupancy Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="text-4xl font-bold text-slate-800">{report.occupancyRate}%</div>
                <div className="flex-1 bg-slate-200 rounded-full h-4 overflow-hidden">
                  <div
                    className="bg-blue-500 h-full rounded-full transition-all"
                    style={{ width: `${report.occupancyRate}%` }}
                  />
                </div>
              </div>
              <p className="text-sm text-slate-500 mt-2">
                {report.occupiedRooms} of {report.totalRooms} rooms currently occupied
              </p>
            </CardContent>
          </Card>

          {/* Payment Summary */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-700">Payment Methods</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(report.paymentSummary).map(([method, amount]) => (
                  <div key={method} className="bg-slate-50 rounded-xl p-4">
                    <p className="text-sm text-slate-500">{method}</p>
                    <p className="text-xl font-bold text-slate-800 mt-1">{formatCurrency(amount)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Room Usage Table */}
          <Card className="border-0 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-base text-slate-700">Room Usage</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="font-semibold">Room</TableHead>
                    <TableHead className="font-semibold">Type</TableHead>
                    <TableHead className="font-semibold text-center">Bookings</TableHead>
                    <TableHead className="font-semibold text-right">Revenue</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {report.roomUsage.sort((a, b) => b.revenue - a.revenue).map((r) => (
                    <TableRow key={r.roomNumber} className="hover:bg-slate-50">
                      <TableCell className="font-medium">#{r.roomNumber}</TableCell>
                      <TableCell>
                        <span className="bg-blue-50 text-blue-700 text-xs font-medium px-2.5 py-1 rounded-full">
                          {getRoomTypeLabel(r.type)}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">{r.bookingsCount}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(r.revenue)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
