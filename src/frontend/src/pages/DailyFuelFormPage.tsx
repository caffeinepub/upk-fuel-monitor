import { useState, useEffect } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { useGetAllSites, useGetDailyFuelRecord, useCreateDailyFuelRecord, useUpdateDailyFuelRecord } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Save, ArrowLeft } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import type { DailyFuelRecord, FuelData } from '../backend';
import { getFuelTypeOptions } from '../constants/fuelTypes';

export default function DailyFuelFormPage() {
  const navigate = useNavigate();
  const search = useSearch({ strict: false }) as { siteId?: string; day?: string };
  const { data: sites } = useGetAllSites();
  
  const [selectedSiteId, setSelectedSiteId] = useState<string>(search.siteId || '');
  const [day, setDay] = useState<string>(search.day || new Date().toISOString().split('T')[0]);
  
  const { data: existingRecord } = useGetDailyFuelRecord(selectedSiteId, day);
  
  const createMutation = useCreateDailyFuelRecord();
  const updateMutation = useUpdateDailyFuelRecord();
  
  const [formData, setFormData] = useState<FuelData>({
    fuelType: 'B0',
    tankCapacity: 0,
    dailyStock: 0,
    dailyReceived: 0,
    dailyOutput: 0,
    stockAtTimeInput: 0,
    stockBeforeTankCar: 0,
    dailySales: 0,
    dailyDifference: 0,
    dailySalesRevenue: 0,
    dailyHOP: 0,
    inflowDuration: 0,
    startInputTime: 0,
    endInputTime: 0,
    totalStock: 0,
    comments: '',
  });
  
  const [inputPerson, setInputPerson] = useState('');
  const [comments, setComments] = useState('');

  useEffect(() => {
    if (existingRecord && existingRecord.fuelData.length > 0) {
      const loadedData = existingRecord.fuelData[0];
      // Ensure dailyStock is always a number
      setFormData({
        ...loadedData,
        dailyStock: typeof loadedData.dailyStock === 'number' ? loadedData.dailyStock : 0,
      });
      setInputPerson(existingRecord.inputPerson);
      setComments(existingRecord.comments);
    }
  }, [existingRecord]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSiteId || !day || !inputPerson.trim()) {
      return;
    }

    // Ensure dailyStock is always included as a number
    const recordData: FuelData = {
      ...formData,
      dailyStock: typeof formData.dailyStock === 'number' ? formData.dailyStock : 0,
    };

    const record: DailyFuelRecord = {
      siteId: selectedSiteId,
      day,
      fuelData: [recordData],
      inputPerson: inputPerson.trim(),
      inputStartTime: BigInt(Date.now()),
      comments: comments.trim(),
      createdBy: Principal.anonymous(), // Will be set by backend
    };

    try {
      if (existingRecord) {
        await updateMutation.mutateAsync(record);
      } else {
        await createMutation.mutateAsync(record);
      }
      navigate({ to: '/records' });
    } catch (error) {
      console.error('Failed to save record:', error);
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;
  const error = createMutation.error || updateMutation.error;

  // Get fuel type options, including legacy value if editing existing record
  const fuelTypeOptions = getFuelTypeOptions(formData.fuelType);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate({ to: '/records' })}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>
        <div>
          <h1 className="text-3xl font-bold">
            {existingRecord ? 'Edit Data BBM' : 'Input Data BBM Harian'}
          </h1>
          <p className="text-muted-foreground">Masukkan data BBM per hari</p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error instanceof Error ? error.message : 'Gagal menyimpan data'}
          </AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Informasi Dasar</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="site">Site *</Label>
                <Select value={selectedSiteId} onValueChange={setSelectedSiteId} required>
                  <SelectTrigger id="site">
                    <SelectValue placeholder="Pilih site" />
                  </SelectTrigger>
                  <SelectContent>
                    {sites?.map(([id, site]) => (
                      <SelectItem key={id} value={id}>
                        {site.siteName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="day">Tanggal *</Label>
                <Input
                  id="day"
                  type="date"
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inputPerson">Nama Petugas Input *</Label>
                <Input
                  id="inputPerson"
                  value={inputPerson}
                  onChange={(e) => setInputPerson(e.target.value)}
                  placeholder="Nama petugas"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fuelType">Jenis BBM *</Label>
                <Select 
                  value={formData.fuelType} 
                  onValueChange={(value) => setFormData({ ...formData, fuelType: value })}
                >
                  <SelectTrigger id="fuelType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fuelTypeOptions.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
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
            <CardTitle>Data Stock & Kapasitas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="tankCapacity">Kapasitas Tangki (L) *</Label>
                <Input
                  id="tankCapacity"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.tankCapacity}
                  onChange={(e) => setFormData({ ...formData, tankCapacity: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="totalStock">Total Stock (L) *</Label>
                <Input
                  id="totalStock"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.totalStock}
                  onChange={(e) => setFormData({ ...formData, totalStock: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Data Operasional</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="dailyReceived">Penerimaan Harian (L)</Label>
                <Input
                  id="dailyReceived"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.dailyReceived}
                  onChange={(e) => setFormData({ ...formData, dailyReceived: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailyOutput">Output Harian (L)</Label>
                <Input
                  id="dailyOutput"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.dailyOutput}
                  onChange={(e) => setFormData({ ...formData, dailyOutput: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailySales">Penjualan Harian (L)</Label>
                <Input
                  id="dailySales"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.dailySales}
                  onChange={(e) => setFormData({ ...formData, dailySales: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailyHOP">HOP Harian (jam) *</Label>
                <Input
                  id="dailyHOP"
                  type="number"
                  step="0.1"
                  min="0"
                  max="24"
                  value={formData.dailyHOP}
                  onChange={(e) => setFormData({ ...formData, dailyHOP: parseFloat(e.target.value) || 0 })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inflowDuration">Durasi Inflow (jam)</Label>
                <Input
                  id="inflowDuration"
                  type="number"
                  step="0.1"
                  min="0"
                  value={formData.inflowDuration}
                  onChange={(e) => setFormData({ ...formData, inflowDuration: parseFloat(e.target.value) || 0 })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dailySalesRevenue">Pendapatan Harian</Label>
                <Input
                  id="dailySalesRevenue"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.dailySalesRevenue}
                  onChange={(e) => setFormData({ ...formData, dailySalesRevenue: parseFloat(e.target.value) || 0 })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Catatan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label htmlFor="comments">Komentar / Catatan</Label>
              <Textarea
                id="comments"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Tambahkan catatan atau komentar..."
                rows={4}
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate({ to: '/records' })}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting} className="gap-2">
            {isSubmitting ? (
              <>
                <Save className="h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                {existingRecord ? 'Update Data' : 'Simpan Data'}
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
