import { useGetDashboardKPIs, useGetAllSites, useGetAllDailyFuelRecords } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AlertCircle, AlertTriangle, CheckCircle, Droplet, Building2, Clock, Gauge, PowerOff } from 'lucide-react';
import { formatWITDateTime } from '../utils/timezones';
import { useMemo } from 'react';
import type { DailyFuelRecord, Site } from '../backend';
import { Principal } from '@dfinity/principal';

export default function DashboardPage() {
  const { data: kpis, isLoading: kpisLoading } = useGetDashboardKPIs();
  const { data: sites, isLoading: sitesLoading } = useGetAllSites();
  const { data: records, isLoading: recordsLoading } = useGetAllDailyFuelRecords();

  const { criticalSites, warningSites } = useMemo(() => {
    if (!sites || !records) return { criticalSites: [], warningSites: [] };

    const siteMap = new Map(sites.map(([id, site]) => [id.toString(), { id, ...site }]));
    const latestRecords = new Map<string, DailyFuelRecord>();

    // Get latest record per site
    records.forEach((record) => {
      const siteId = record.siteId.toString();
      const existing = latestRecords.get(siteId);
      if (!existing || record.day > existing.day) {
        latestRecords.set(siteId, record);
      }
    });

    const critical: Array<{ site: Site & { id: Principal }; record: DailyFuelRecord; availability: number }> = [];
    const warning: Array<{ site: Site & { id: Principal }; record: DailyFuelRecord; availability: number }> = [];

    latestRecords.forEach((record, siteId) => {
      const site = siteMap.get(siteId);
      if (!site) return;

      record.fuelData.forEach((fuel) => {
        if (fuel.tankCapacity > 0) {
          const availability = (fuel.totalStock / fuel.tankCapacity) * 100;
          const item = { site, record, availability };
          if (availability < 25) {
            critical.push(item);
          } else if (availability < 50) {
            warning.push(item);
          }
        }
      });
    });

    return { criticalSites: critical, warningSites: warning };
  }, [sites, records]);

  const isLoading = kpisLoading || sitesLoading || recordsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Ringkasan monitoring BBM</p>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="h-4 w-24 bg-muted animate-pulse rounded"></div>
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted animate-pulse rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: 'Total Stock BBM',
      value: `${kpis?.totalFuelStock.toFixed(0) || 0} L`,
      icon: Droplet,
      color: 'text-chart-1',
    },
    {
      title: 'Total Site',
      value: Number(kpis?.totalSites || 0),
      icon: Building2,
      color: 'text-chart-2',
    },
    {
      title: 'Rata-rata HOP',
      value: `${kpis?.averageHOP.toFixed(1) || 0} jam`,
      icon: Clock,
      color: 'text-chart-3',
    },
    {
      title: 'Rata-rata Ketersediaan',
      value: `${kpis?.averageTankAvailability.toFixed(1) || 0}%`,
      icon: Gauge,
      color: 'text-chart-4',
    },
    {
      title: 'Kondisi Kritis',
      value: Number(kpis?.criticalCount || 0),
      icon: AlertCircle,
      color: 'text-destructive',
    },
    {
      title: 'Kondisi Aman',
      value: Number(kpis?.safeCount || 0),
      icon: CheckCircle,
      color: 'text-chart-5',
    },
    {
      title: 'Kondisi Waspada',
      value: Number(kpis?.warningCount || 0),
      icon: AlertTriangle,
      color: 'text-yellow-600 dark:text-yellow-500',
    },
    {
      title: 'Unit Off',
      value: Number(kpis?.unitsMarkedOff || 0),
      icon: PowerOff,
      color: 'text-muted-foreground',
    },
  ];

  return (
    <div 
      className="space-y-6 min-h-[calc(100vh-12rem)]"
      style={{
        backgroundImage: 'url(/assets/generated/dashboard-bg.dim_1920x1080.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="bg-background/80 backdrop-blur-sm rounded-lg p-6 border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Ringkasan monitoring BBM</p>
          </div>
          <div className="text-sm text-muted-foreground">
            <p className="font-medium">Waktu Indonesia Timur (WIT)</p>
            <p className="text-lg font-semibold text-foreground">{formatWITDateTime(new Date())}</p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="bg-card/95 backdrop-blur-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.title}
                </CardTitle>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{card.value}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Critical Sites */}
      {criticalSites.length > 0 && (
        <Card className="bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertCircle className="h-5 w-5" />
              Site Kondisi Kritis ({criticalSites.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Site</TableHead>
                  <TableHead>Jenis BBM</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Kapasitas</TableHead>
                  <TableHead>Ketersediaan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {criticalSites.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{item.site.siteName}</TableCell>
                    <TableCell>{item.record.fuelData[0]?.fuelType || '-'}</TableCell>
                    <TableCell>{item.record.fuelData[0]?.totalStock.toFixed(0) || 0} L</TableCell>
                    <TableCell>{item.record.fuelData[0]?.tankCapacity.toFixed(0) || 0} L</TableCell>
                    <TableCell>{item.availability.toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Kritis</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Warning Sites */}
      {warningSites.length > 0 && (
        <Card className="bg-card/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-600 dark:text-yellow-500">
              <AlertTriangle className="h-5 w-5" />
              Site Kondisi Waspada ({warningSites.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama Site</TableHead>
                  <TableHead>Jenis BBM</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead>Kapasitas</TableHead>
                  <TableHead>Ketersediaan</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {warningSites.map((item, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="font-medium">{item.site.siteName}</TableCell>
                    <TableCell>{item.record.fuelData[0]?.fuelType || '-'}</TableCell>
                    <TableCell>{item.record.fuelData[0]?.totalStock.toFixed(0) || 0} L</TableCell>
                    <TableCell>{item.record.fuelData[0]?.tankCapacity.toFixed(0) || 0} L</TableCell>
                    <TableCell>{item.availability.toFixed(1)}%</TableCell>
                    <TableCell>
                      <Badge className="bg-yellow-600 hover:bg-yellow-700">Waspada</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
