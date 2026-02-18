import { useState, useMemo } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useGetAllSites, useGetAllDailyFuelRecords } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Search, ArrowUpDown, Edit } from 'lucide-react';

export default function RecordsTablePage() {
  const navigate = useNavigate();
  const { data: sites } = useGetAllSites();
  const { data: records } = useGetAllDailyFuelRecords();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSite, setSelectedSite] = useState<string>('all');
  const [sortField, setSortField] = useState<'day' | 'stock' | 'hop'>('day');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const siteMap = useMemo(() => {
    if (!sites) return new Map();
    return new Map(sites.map(([id, site]) => [id.toString(), site.siteName]));
  }, [sites]);

  const filteredAndSortedRecords = useMemo(() => {
    if (!records) return [];
    
    let filtered = records;
    
    if (selectedSite !== 'all') {
      filtered = filtered.filter(r => r.siteId.toString() === selectedSite);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(r => {
        const siteName = siteMap.get(r.siteId.toString()) || '';
        return siteName.toLowerCase().includes(searchTerm.toLowerCase()) ||
               r.day.includes(searchTerm);
      });
    }
    
    const sorted = [...filtered].sort((a, b) => {
      let comparison = 0;
      
      if (sortField === 'day') {
        comparison = a.day.localeCompare(b.day);
      } else if (sortField === 'stock') {
        const aStock = a.fuelData.reduce((sum, f) => sum + f.totalStock, 0);
        const bStock = b.fuelData.reduce((sum, f) => sum + f.totalStock, 0);
        comparison = aStock - bStock;
      } else if (sortField === 'hop') {
        const aHop = a.fuelData.reduce((sum, f) => sum + f.dailyHOP, 0) / (a.fuelData.length || 1);
        const bHop = b.fuelData.reduce((sum, f) => sum + f.dailyHOP, 0) / (b.fuelData.length || 1);
        comparison = aHop - bHop;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return sorted;
  }, [records, selectedSite, searchTerm, sortField, sortOrder, siteMap]);

  const toggleSort = (field: 'day' | 'stock' | 'hop') => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const getStatus = (availability: number) => {
    if (availability < 25) return { label: 'Kritis', variant: 'destructive' as const };
    if (availability < 50) return { label: 'Waspada', variant: 'default' as const };
    return { label: 'Aman', variant: 'default' as const };
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Data Tabel BBM</h1>
        <p className="text-muted-foreground">Kelola dan lihat data harian BBM</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter & Pencarian</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Cari</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Cari site atau tanggal..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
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
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Harian ({filteredAndSortedRecords.length} record)</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('day')}
                      className="gap-1 font-semibold"
                    >
                      Tanggal
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Site</TableHead>
                  <TableHead>Jenis BBM</TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('stock')}
                      className="gap-1 font-semibold"
                    >
                      Stock
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Kapasitas</TableHead>
                  <TableHead>Ketersediaan</TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleSort('hop')}
                      className="gap-1 font-semibold"
                    >
                      HOP
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedRecords.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                      Tidak ada data
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAndSortedRecords.map((record) => {
                    const siteName = siteMap.get(record.siteId.toString()) || 'Unknown';
                    const fuel = record.fuelData[0];
                    const availability = fuel?.tankCapacity > 0 
                      ? (fuel.totalStock / fuel.tankCapacity) * 100 
                      : 0;
                    const status = getStatus(availability);
                    
                    return (
                      <TableRow key={`${record.siteId.toString()}-${record.day}`}>
                        <TableCell className="font-medium">{record.day}</TableCell>
                        <TableCell>{siteName}</TableCell>
                        <TableCell>{fuel?.fuelType || '-'}</TableCell>
                        <TableCell>{fuel?.totalStock.toFixed(0) || 0} L</TableCell>
                        <TableCell>{fuel?.tankCapacity.toFixed(0) || 0} L</TableCell>
                        <TableCell>{availability.toFixed(1)}%</TableCell>
                        <TableCell>{fuel?.dailyHOP.toFixed(1) || 0} jam</TableCell>
                        <TableCell>
                          <Badge 
                            variant={status.variant}
                            className={status.label === 'Waspada' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}
                          >
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate({ 
                              to: '/input',
                              search: { 
                                siteId: record.siteId.toString(),
                                day: record.day 
                              } 
                            })}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
