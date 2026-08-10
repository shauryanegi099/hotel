"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BedDouble,
  Users,
  ArrowRightFromLine,
  ArrowLeftFromLine,
  DollarSign,
  UserPlus,
  DoorOpen,
  Hotel,
  Wrench,
  TrendingUp,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardData {
  totalRooms: number;
  occupiedRooms: number;
  availableRooms: number;
  maintenanceRooms: number;
  activeGuests: number;
  todayCheckIns: number;
  todayCheckOuts: number;
  todayRevenue: number;
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  sub,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  sub?: string;
}) {
  return (
    <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
      <CardContent className="pt-5 pb-4 px-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-500 font-medium">{title}</p>
            <p className="text-3xl font-bold text-slate-800 mt-1">{value}</p>
            {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
          </div>
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon className="h-6 w-6 text-white" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const quickActions = [
    { href: "/checkin", label: "New Check-In", icon: UserPlus, color: "bg-blue-600 hover:bg-blue-700" },
    { href: "/checkout", label: "Check Out Guest", icon: DoorOpen, color: "bg-green-600 hover:bg-green-700" },
    { href: "/rooms", label: "Manage Rooms", icon: BedDouble, color: "bg-slate-700 hover:bg-slate-800" },
    { href: "/reports", label: "View Reports", icon: TrendingUp, color: "bg-purple-600 hover:bg-purple-700" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-4 gap-4">
          {Array(8).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      </div>

      {/* Room Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Total Rooms"
          value={data?.totalRooms ?? 0}
          icon={Hotel}
          color="bg-slate-600"
          sub="All room types"
        />
        <StatCard
          title="Occupied"
          value={data?.occupiedRooms ?? 0}
          icon={BedDouble}
          color="bg-red-500"
          sub={`${data ? Math.round((data.occupiedRooms / (data.totalRooms || 1)) * 100) : 0}% occupancy`}
        />
        <StatCard
          title="Available"
          value={data?.availableRooms ?? 0}
          icon={BedDouble}
          color="bg-green-500"
          sub="Ready for check-in"
        />
        <StatCard
          title="Maintenance"
          value={data?.maintenanceRooms ?? 0}
          icon={Wrench}
          color="bg-amber-500"
          sub="Under maintenance"
        />
      </div>

      {/* Today's Activity */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          title="Active Guests"
          value={data?.activeGuests ?? 0}
          icon={Users}
          color="bg-blue-600"
          sub="Currently checked in"
        />
        <StatCard
          title="Today's Check-Ins"
          value={data?.todayCheckIns ?? 0}
          icon={ArrowRightFromLine}
          color="bg-indigo-500"
          sub="New arrivals today"
        />
        <StatCard
          title="Today's Check-Outs"
          value={data?.todayCheckOuts ?? 0}
          icon={ArrowLeftFromLine}
          color="bg-teal-500"
          sub="Departures today"
        />
        <StatCard
          title="Today's Revenue"
          value={formatCurrency(data?.todayRevenue ?? 0)}
          icon={DollarSign}
          color="bg-emerald-500"
          sub="Payments received"
        />
      </div>

      {/* Quick Actions */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-slate-700">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="pb-5">
          <div className="flex flex-wrap gap-3">
            {quickActions.map((action) => (
              <Link key={action.href} href={action.href}>
                <Button
                  className={`gap-2 h-11 px-5 text-sm font-medium text-white ${action.color}`}
                >
                  <action.icon className="h-5 w-5" />
                  {action.label}
                </Button>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Occupancy Bar */}
      {data && data.totalRooms > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold text-slate-700">Room Occupancy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-1 h-8 rounded-lg overflow-hidden">
              {data.occupiedRooms > 0 && (
                <div
                  className="bg-red-400 flex items-center justify-center text-white text-xs font-medium"
                  style={{ width: `${(data.occupiedRooms / data.totalRooms) * 100}%` }}
                >
                  {data.occupiedRooms} Occ.
                </div>
              )}
              {data.availableRooms > 0 && (
                <div
                  className="bg-green-400 flex items-center justify-center text-white text-xs font-medium"
                  style={{ width: `${(data.availableRooms / data.totalRooms) * 100}%` }}
                >
                  {data.availableRooms} Avail.
                </div>
              )}
              {data.maintenanceRooms > 0 && (
                <div
                  className="bg-amber-400 flex items-center justify-center text-white text-xs font-medium"
                  style={{ width: `${(data.maintenanceRooms / data.totalRooms) * 100}%` }}
                >
                  {data.maintenanceRooms} Maint.
                </div>
              )}
            </div>
            <div className="flex gap-4 mt-3 text-xs text-slate-500">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-red-400 rounded-full"></span>Occupied</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-green-400 rounded-full"></span>Available</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-amber-400 rounded-full"></span>Maintenance</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
