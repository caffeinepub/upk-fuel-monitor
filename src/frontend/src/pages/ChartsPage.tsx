import { useState, useMemo } from 'react';
import { useGetAllSites, useGetAllDailyFuelRecords } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ChartsPage() {
  const { data: sites } = useGetAllSites();
  const { data: records } = useGetAllDailyFuelRecords();
  
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredRecords = useMemo(() => {
    if (!records) return [];
    
    let filtered = records;
    
    if (selectedSite !== 'all') {
      filtered = filtered.filter(r => r.siteId.toString() === selectedSite);
    }
    
    if (startDate) {
      filtered = filtered.filter(r => r.day >= startDate);
    }
    
    if (endDate) {
      filtered = filtered.filter(r => r.day <= endDate);
    }
    
    return filtered.sort((a, b) => a.day.localeCompare(b.day));
  }, [records, selectedSite, startDate, endDate]);

  const stockTrendData = useMemo(() => {
    return filteredRecords.map(record => ({
      date: record.day,
      stock: record.fuelData.reduce((sum, fuel) => sum + fuel.totalStock, 0),
      hop: record.fuelData.reduce((sum, fuel) => sum + fuel.dailyHOP, 0) / (record.fuelData.length || 1),
    }));
  }, [filteredRecords]);

  const statusDistribution = useMemo(() => {
    const counts = { critical: 0, warning: 0, safe: 0 };
    
    filteredRecords.forEach(record => {
      record.fuelData.forEach(fuel => {
        if (fuel.tankCapacity > 0) {
          const availability = (fuel.totalStock / fuel.tankCapacity) * 100;
          if (availability < 25) counts.critical++;
          else if (availability < 50) counts.warning++;
          else counts.safe++;
        }
      });
    });
    
    return [
      { name: 'Kritis', value: counts.critical, color: 'oklch(var(--destructive))' },
      { name: 'Waspada', value: counts.warning, color: '#ca8a04' },
      { name: 'Aman', value: counts.safe, color: 'oklch(var(--chart-5))' },
    ];
  }, [filteredRecords]);

  const fuelTypeData = useMemo(() => {
    const typeMap = new Map<string, number>();
    
    filteredRecords.forEach(record => {
      record.fuelData.forEach(fuel => {
        const current = typeMap.get(fuel.fuelType) || 0;
        typeMap.set(fuel.fuelType, current + fuel.totalStock);
      });
    });
    
    return Array.from(typeMap.entries()).map(([type, stock]) => ({
      type,
      stock,
    }));
  }, [filteredRecords]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Grafik & Visualisasi</h1>
        <p className="text-muted-foreground">Analisis data BBM dengan grafik modern</p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Filter Data</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>Site</Label>
              <Select value={selectedSite} onValueChange={setSelectedSite}>
                <SelectTrigger>
                  <SelectValue placeholder="Pilih site" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Site</SelectItem>
                  {sites?.map(([id, site]) => (
                    <SelectItem key={id.toString()} value={id.toString()}>
                      {site.siteName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Tanggal Mulai</Label>
              <Input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Tanggal Akhir</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stock Trend Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Tren Stock BBM</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={stockTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
              <XAxis dataKey="date" stroke="oklch(var(--muted-foreground))" />
              <YAxis stroke="oklch(var(--muted-foreground))" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'oklch(var(--card))',
                  border: '1px solid oklch(var(--border))',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="stock" 
                stroke="oklch(var(--chart-1))" 
                strokeWidth={2}
                name="Stock (L)"
                dot={{ fill: 'oklch(var(--chart-1))' }}
              />
              <Line 
                type="monotone" 
                dataKey="hop" 
                stroke="oklch(var(--chart-3))" 
                strokeWidth={2}
                name="Rata-rata HOP (jam)"
                dot={{ fill: 'oklch(var(--chart-3))' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Distribusi Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'oklch(var(--card))',
                    border: '1px solid oklch(var(--border))',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Fuel Type Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Stock per Jenis BBM</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={fuelTypeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(var(--border))" />
                <XAxis dataKey="type" stroke="oklch(var(--muted-foreground))" />
                <YAxis stroke="oklch(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'oklch(var(--card))',
                    border: '1px solid oklch(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="stock" fill="oklch(var(--chart-2))" name="Stock (L)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
