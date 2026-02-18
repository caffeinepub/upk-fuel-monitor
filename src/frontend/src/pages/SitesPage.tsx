import { useState } from 'react';
import { Principal } from '@dfinity/principal';
import { useGetAllSites, useCreateSite, useUpdateSite, useDeleteSite, useIsCallerAdmin } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Plus, Pencil, Trash2, AlertCircle, Loader2 } from 'lucide-react';
import type { Site } from '../backend';

interface SiteFormData {
  siteId: string;
  siteName: string;
  address: string;
  region: string;
  isActive: boolean;
}

export default function SitesPage() {
  const { data: sites, isLoading: sitesLoading } = useGetAllSites();
  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const createSite = useCreateSite();
  const updateSite = useUpdateSite();
  const deleteSite = useDeleteSite();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedSiteId, setSelectedSiteId] = useState<Principal | null>(null);
  const [formData, setFormData] = useState<SiteFormData>({
    siteId: '',
    siteName: '',
    address: '',
    region: '',
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  const [mutationError, setMutationError] = useState<string | null>(null);

  const isLoading = sitesLoading || adminLoading;

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.siteId.trim()) {
      errors.siteId = 'Site ID is required';
    } else {
      try {
        Principal.fromText(formData.siteId.trim());
      } catch {
        errors.siteId = 'Invalid Principal format';
      }
    }

    if (!formData.siteName.trim()) {
      errors.siteName = 'Site name is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleOpenCreateDialog = () => {
    setEditMode(false);
    setSelectedSiteId(null);
    setFormData({
      siteId: '',
      siteName: '',
      address: '',
      region: '',
      isActive: true,
    });
    setFormErrors({});
    setMutationError(null);
    setDialogOpen(true);
  };

  const handleOpenEditDialog = (siteId: Principal, site: Site) => {
    setEditMode(true);
    setSelectedSiteId(siteId);
    setFormData({
      siteId: siteId.toString(),
      siteName: site.siteName,
      address: site.address,
      region: site.region,
      isActive: site.isActive,
    });
    setFormErrors({});
    setMutationError(null);
    setDialogOpen(true);
  };

  const handleOpenDeleteDialog = (siteId: Principal) => {
    setSelectedSiteId(siteId);
    setMutationError(null);
    setDeleteDialogOpen(true);
  };

  const handleCloseDialog = () => {
    if (!createSite.isPending && !updateSite.isPending) {
      setDialogOpen(false);
      setFormData({
        siteId: '',
        siteName: '',
        address: '',
        region: '',
        isActive: true,
      });
      setFormErrors({});
      setMutationError(null);
    }
  };

  const handleCloseDeleteDialog = () => {
    if (!deleteSite.isPending) {
      setDeleteDialogOpen(false);
      setSelectedSiteId(null);
      setMutationError(null);
    }
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setMutationError(null);

    try {
      const siteId = Principal.fromText(formData.siteId.trim());
      const site: Site = {
        siteName: formData.siteName.trim(),
        address: formData.address.trim(),
        region: formData.region.trim(),
        isActive: formData.isActive,
      };

      if (editMode) {
        await updateSite.mutateAsync({ siteId, site });
      } else {
        await createSite.mutateAsync({ siteId, site });
      }

      handleCloseDialog();
    } catch (error: any) {
      console.error('Site mutation error:', error);
      setMutationError(error.message || 'An error occurred. Please try again.');
    }
  };

  const handleDelete = async () => {
    if (!selectedSiteId) return;

    setMutationError(null);

    try {
      await deleteSite.mutateAsync(selectedSiteId);
      handleCloseDeleteDialog();
    } catch (error: any) {
      console.error('Delete site error:', error);
      setMutationError(error.message || 'An error occurred. Please try again.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="max-w-2xl mx-auto py-12">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Access Denied: Only administrators can manage sites.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Building2 className="h-8 w-8" />
            Sites / Units Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage all fuel monitoring sites and units
          </p>
        </div>
        <Button onClick={handleOpenCreateDialog} className="gap-2">
          <Plus className="h-4 w-4" />
          Add Site
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Site ID</TableHead>
              <TableHead>Site Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Region</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sites && sites.length > 0 ? (
              sites.map(([siteId, site]) => (
                <TableRow key={siteId.toString()}>
                  <TableCell className="font-mono text-xs">
                    {siteId.toString().slice(0, 12)}...
                  </TableCell>
                  <TableCell className="font-medium">{site.siteName}</TableCell>
                  <TableCell>{site.address || '-'}</TableCell>
                  <TableCell>{site.region || '-'}</TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        site.isActive
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                      }`}
                    >
                      {site.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenEditDialog(siteId, site)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleOpenDeleteDialog(siteId)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  No sites found. Click "Add Site" to create your first site.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={handleCloseDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editMode ? 'Edit Site' : 'Add New Site'}</DialogTitle>
            <DialogDescription>
              {editMode
                ? 'Update the site information below.'
                : 'Enter the details for the new site.'}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {mutationError && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{mutationError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="siteId">
                Site ID (Principal) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="siteId"
                value={formData.siteId}
                onChange={(e) => setFormData({ ...formData, siteId: e.target.value })}
                placeholder="e.g., aaaaa-aa"
                disabled={editMode || createSite.isPending || updateSite.isPending}
                className={formErrors.siteId ? 'border-destructive' : ''}
              />
              {formErrors.siteId && (
                <p className="text-sm text-destructive">{formErrors.siteId}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="siteName">
                Site Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="siteName"
                value={formData.siteName}
                onChange={(e) => setFormData({ ...formData, siteName: e.target.value })}
                placeholder="e.g., Jayapura Main Station"
                disabled={createSite.isPending || updateSite.isPending}
                className={formErrors.siteName ? 'border-destructive' : ''}
              />
              {formErrors.siteName && (
                <p className="text-sm text-destructive">{formErrors.siteName}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="e.g., Jl. Raya Sentani"
                disabled={createSite.isPending || updateSite.isPending}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="region">Region</Label>
              <Input
                id="region"
                value={formData.region}
                onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                placeholder="e.g., Papua"
                disabled={createSite.isPending || updateSite.isPending}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="isActive">Active Status</Label>
              <Switch
                id="isActive"
                checked={formData.isActive}
                onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                disabled={createSite.isPending || updateSite.isPending}
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCloseDialog}
              disabled={createSite.isPending || updateSite.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createSite.isPending || updateSite.isPending}
            >
              {createSite.isPending || updateSite.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {editMode ? 'Updating...' : 'Creating...'}
                </>
              ) : (
                <>{editMode ? 'Update Site' : 'Create Site'}</>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={handleCloseDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the site and may affect
              related fuel records and tank capacities.
            </AlertDialogDescription>
          </AlertDialogHeader>

          {mutationError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{mutationError}</AlertDescription>
            </Alert>
          )}

          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteSite.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleteSite.isPending}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteSite.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                'Delete Site'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
