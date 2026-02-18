import { useState, useMemo } from 'react';
import { useGetAllSites, useGetAllTankCapacities, useUpdateTankCapacity } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertCircle, Edit, Loader2 } from 'lucide-react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import type { TankCapacity } from '../backend';
import { getFuelTypeOptions } from '../constants/fuelTypes';

export default function TankCapacityPage() {
  const { data: sites } = useGetAllSites();
  const { data: capacities } = useGetAllTankCapacities();
  const updateCapacity = useUpdateTankCapacity();
  const { identity } = useInternetIdentity();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<string>('');
  const [fuelType, setFuelType] = useState<string>('B0');
  const [capacityKL, setCapacityKL] = useState<string>('0');
  const [error, setError] = useState<string | null>(null);
  const [editingCapacity, setEditingCapacity] = useState<TankCapacity | undefined>(undefined);

  const siteMap = useMemo(() => {
    if (!sites) return new Map();
    return new Map(sites.map(([id, site]) => [id, site.siteName]));
  }, [sites]);

  const capacityBySite = useMemo(() => {
    if (!capacities) return new Map();
    const map = new Map<string, TankCapacity[]>();
    capacities.forEach(([_, cap]) => {
      const existing = map.get(cap.siteId) || [];
      map.set(cap.siteId, [...existing, cap]);
    });
    return map;
  }, [capacities]);

  const handleOpenEditDialog = (siteId: string, existingCapacity?: TankCapacity) => {
    setSelectedSiteId(siteId);
    setEditingCapacity(existingCapacity);
    if (existingCapacity) {
      setFuelType(existingCapacity.fuelType);
      // Convert from liters to KL for display
      setCapacityKL((existingCapacity.capacity / 1000).toString());
    } else {
      setFuelType('B0');
      setCapacityKL('0');
    }
    setError(null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (!updateCapacity.isPending) {
      setDialogOpen(false);
      setSelectedSiteId('');
      setFuelType('B0');
      setCapacityKL('0');
      setError(null);
      setEditingCapacity(undefined);
    }
  };

  const handleSubmit = async () => {
    if (!selectedSiteId || !identity) return;

    const capacityKLValue = parseFloat(capacityKL);
    if (isNaN(capacityKLValue) || capacityKLValue < 0) {
      setError('Masukkan nilai kapasitas yang valid');
      return;
    }

    setError(null);

    try {
      // Convert from KL to liters for storage
      const capacityInLiters = capacityKLValue * 1000;

      const tankCapacity: TankCapacity = {
        siteId: selectedSiteId,
        fuelType,
        capacity: capacityInLiters,
        lastUpdated: BigInt(Date.now()),
        updatedBy: identity.getPrincipal(),
      };

      await updateCapacity.mutateAsync(tankCapacity);
      handleCloseDialog();
    } catch (err: any) {
      console.error('Failed to update capacity:', err);
      setError(err.message || 'Gagal mengupdate kapasitas');
    }
  };

  // Get fuel type options, including legacy value if editing existing record
  const fuelTypeOptions = getFuelTypeOptions(editingCapacity?.fuelType);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Kapasitas Tangki</h1>
        <p className="text-muted-foreground">Kelola kapasitas tangki per site</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kapasitas Tangki per Site</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Site</TableHead>
                <TableHead>Jenis BBM</TableHead>
                <TableHead>Kapasitas (KL)</TableHead>
                <TableHead>Terakhir Diupdate</TableHead>
                <TableHead className="text-right">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sites && sites.length > 0 ? (
                sites.map(([siteId, site]) => {
                  const siteCaps = capacityBySite.get(siteId) || [];
                  if (siteCaps.length === 0) {
                    return (
                      <TableRow key={siteId}>
                        <TableCell className="font-medium">{site.siteName}</TableCell>
                        <TableCell colSpan={3} className="text-muted-foreground">
                          Belum ada data kapasitas
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEditDialog(siteId)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  }
                  return siteCaps.map((cap, idx) => (
                    <TableRow key={`${siteId}-${cap.fuelType}`}>
                      {idx === 0 && (
                        <TableCell className="font-medium" rowSpan={siteCaps.length}>
                          {site.siteName}
                        </TableCell>
                      )}
                      <TableCell>{cap.fuelType}</TableCell>
                      <TableCell>{(cap.capacity / 1000).toFixed(2)} KL</TableCell>
                      <TableCell>
                        {new Date(Number(cap.lastUpdated) / 1000000).toLocaleDateString('id-ID')}
                      </TableCell>
                      {idx === 0 && (
                        <TableCell className="text-right" rowSpan={siteCaps.length}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEditDialog(siteId, cap)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ));
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    Tidak ada data site
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Kapasitas Tangki</DialogTitle>
            <DialogDescription>
              Update kapasitas tangki untuk site yang dipilih
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="site">Site</Label>
              <Input
                id="site"
                value={siteMap.get(selectedSiteId) || ''}
                disabled
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fuelType">Jenis BBM</Label>
              <Select value={fuelType} onValueChange={setFuelType}>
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

            <div className="space-y-2">
              <Label htmlFor="capacity">Kapasitas (KL)</Label>
              <Input
                id="capacity"
                type="number"
                step="0.01"
                min="0"
                value={capacityKL}
                onChange={(e) => setCapacityKL(e.target.value)}
                disabled={updateCapacity.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCloseDialog}
              disabled={updateCapacity.isPending}
            >
              Batal
            </Button>
            <Button onClick={handleSubmit} disabled={updateCapacity.isPending}>
              {updateCapacity.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Menyimpan...
                </>
              ) : (
                'Simpan'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
