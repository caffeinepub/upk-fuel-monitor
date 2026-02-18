import { useState, useMemo } from 'react';
import { useGetAllSites, useGetAllDailyFuelRecords } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Printer, Download } from 'lucide-react';
import { exportToCSV } from '../utils/csv';

export default function PTTReportPage() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const { data: sites } = useGetAllSites();
  const { data: records } = useGetAllDailyFuelRecords();

  const siteMap = useMemo(() => {
    if (!sites) return new Map();
    return new Map(sites.map(([id, site]) => [id.toString(), site]));
  }, [sites]);

  const reportData = useMemo(() => {
    if (!records) return [];
    
    return records
      .filter(r => r.day === selectedDate)
      .map(record => {
        const site = siteMap.get(record.siteId.toString());
        const fuel = record.fuelData[0];
        const availability = fuel?.tankCapacity > 0 
          ? (fuel.totalStock / fuel.tankCapacity) * 100 
          : 0;
        
        let status = 'Aman';
        if (availability < 25) status = 'Kritis';
        else if (availability < 50) status = 'Waspada';
        
        return {
          siteName: site?.siteName || 'Unknown',
          region: site?.region || '-',
          fuelType: fuel?.fuelType || '-',
          stock: fuel?.totalStock || 0,
          capacity: fuel?.tankCapacity || 0,
          availability: availability.toFixed(1),
          hop: fuel?.dailyHOP || 0,
          status,
          isActive: site?.isActive ? 'Aktif' : 'Off',
        };
      });
  }, [records, selectedDate, siteMap]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const csvData = reportData.map(row => ({
      'Nama Site': row.siteName,
      'Region': row.region,
      'Jenis BBM': row.fuelType,
      'Stock (L)': row.stock,
      'Kapasitas (L)': row.capacity,
      'Ketersediaan (%)': row.availability,
      'HOP (jam)': row.hop,
      'Status': row.status,
      'Kondisi': row.isActive,
    }));
    
    exportToCSV(csvData, `PTT_Report_${selectedDate}.csv`);
  };

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <h1 className="text-3xl font-bold">Laporan PTT Harian</h1>
        <p className="text-muted-foreground">Laporan Pemakaian, Transaksi, dan Tangki per hari</p>
      </div>

      <Card className="print:hidden">
        <CardHeader>
          <CardTitle>Pilih Tanggal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="space-y-2 flex-1">
              <Label htmlFor="date">Tanggal Laporan</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handlePrint} variant="outline" className="gap-2">
                <Printer className="h-4 w-4" />
                Cetak
              </Button>
              <Button onClick={handleExportCSV} variant="outline" className="gap-2">
                <Download className="h-4 w-4" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader className="print:text-center">
          <CardTitle className="print:text-2xl">
            Laporan PTT Harian - {selectedDate}
          </CardTitle>
          <p className="text-sm text-muted-foreground print:text-foreground">
            UPK Papua dan Papua Barat
          </p>
        </CardHeader>
        <CardContent>
          {reportData.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              Tidak ada data untuk tanggal {selectedDate}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="print:border">No</TableHead>
                  <TableHead className="print:border">Nama Site</TableHead>
                  <TableHead className="print:border">Region</TableHead>
                  <TableHead className="print:border">Jenis BBM</TableHead>
                  <TableHead className="print:border">Stock (L)</TableHead>
                  <TableHead className="print:border">Kapasitas (L)</TableHead>
                  <TableHead className="print:border">Ketersediaan</TableHead>
                  <TableHead className="print:border">HOP (jam)</TableHead>
                  <TableHead className="print:border">Status</TableHead>
                  <TableHead className="print:border">Kondisi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportData.map((row, idx) => (
                  <TableRow key={idx}>
                    <TableCell className="print:border">{idx + 1}</TableCell>
                    <TableCell className="font-medium print:border">{row.siteName}</TableCell>
                    <TableCell className="print:border">{row.region}</TableCell>
                    <TableCell className="print:border">{row.fuelType}</TableCell>
                    <TableCell className="print:border">{row.stock.toFixed(0)}</TableCell>
                    <TableCell className="print:border">{row.capacity.toFixed(0)}</TableCell>
                    <TableCell className="print:border">{row.availability}%</TableCell>
                    <TableCell className="print:border">{row.hop.toFixed(1)}</TableCell>
                    <TableCell className="print:border">{row.status}</TableCell>
                    <TableCell className="print:border">{row.isActive}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
