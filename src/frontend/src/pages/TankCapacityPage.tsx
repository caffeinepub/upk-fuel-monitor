import { useState } from 'react';
import { useGetAllSites, useGetAllTankCapacities, useUpdateTankCapacity } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Edit, AlertCircle } from 'lucide-react';
import { Principal } from '@dfinity/principal';
import type { TankCapacity } from '../backend';

export default function TankCapacityPage() {
  const { data: sites } = useGetAllSites();
  const { data: capacities } = useGetAllTankCapacities();
  const updateMutation = useUpdateTankCapacity();
  
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingSiteId, setEditingSiteId] = useState<string>('');
  const [editingFuelType, setEditingFuelType] = useState<string>('Solar');
  const [editingCapacity, setEditingCapacity] = useState<number>(0);

  const siteMap = new Map(sites?.map(([id, site]) => [id.toString(), site.siteName]) || []);

  const handleEdit = (capacity: TankCapacity) => {
    setEditingSiteId(capacity.siteId.toString());
    setEditingFuelType(capacity.fuelType);
    setEditingCapacity(capacity.capacity);
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingSiteId || editingCapacity <= 0) return;

    const capacity: TankCapacity = {
      siteId: Principal.fromText(editingSiteId),
      fuelType: editingFuelType,
      capacity: editingCapacity,
      lastUpdated: BigInt(Date.now()),
      updatedBy: Principal.anonymous(), // Will be set by backend
    };

    try {
      await updateMutation.mutateAsync(capacity);
      setEditDialogOpen(false);
    } catch (error) {
      console.error('Failed to update capacity:', error);
    }
  };

  const handleAddNew = () => {
    if (sites && sites.length > 0) {
      setEditingSiteId(sites[0][0].toString());
    }
    setEditingFuelType('Solar');
    setEditingCapacity(0);
    setEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Kapasitas Tangki</h1>
          <p className="text-muted-foreground">Kelola kapasitas tangki per site</p>
        </div>
        <Button onClick={handleAddNew}>Tambah Kapasitas</Button>
      </div>

      {updateMutation.isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {updateMutation.error instanceof Error ? updateMutation.error.message : 'Gagal menyimpan kapasitas'}
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Daftar Kapasitas Tangki</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nama Site</TableHead>
                <TableHead>Jenis BBM</TableHead>
                <TableHead>Kapasitas (L)</TableHead>
                <TableHead>Terakhir Diupdate</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!capacities || capacities.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                    Belum ada data kapasitas
                  </TableCell>
                </TableRow>
              ) : (
                capacities.map(([key, capacity]) => (
                  <TableRow key={key}>
                    <TableCell className="font-medium">
                      {siteMap.get(capacity.siteId.toString()) || 'Unknown'}
                    </TableCell>
                    <TableCell>{capacity.fuelType}</TableCell>
                    <TableCell>{capacity.capacity.toFixed(0)} L</TableCell>
                    <TableCell>
                      {new Date(Number(capacity.lastUpdated) / 1000000).toLocaleDateString('id-ID')}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(capacity)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Kapasitas Tangki</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="site">Site</Label>
              <Select value={editingSiteId} onValueChange={setEditingSiteId}>
                <SelectTrigger id="site">
                  <SelectValue placeholder="Pilih site" />
                </SelectTrigger>
                <SelectContent>
                  {sites?.map(([id, site]) => (
                    <SelectItem key={id.toString()} value={id.toString()}>
                      {site.siteName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="fuelType">Jenis BBM</Label>
              <Select value={editingFuelType} onValueChange={setEditingFuelType}>
                <SelectTrigger id="fuelType">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Solar">Solar</SelectItem>
                  <SelectItem value="Bensin">Bensin</SelectItem>
                  <SelectItem value="Pertamax">Pertamax</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="capacity">Kapasitas (Liter)</Label>
              <Input
                id="capacity"
                type="number"
                step="0.01"
                min="0"
                value={editingCapacity}
                onChange={(e) => setEditingCapacity(parseFloat(e.target.value) || 0)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={handleSave} disabled={updateMutation.isPending}>
              {updateMutation.isPending ? 'Menyimpan...' : 'Simpan'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
