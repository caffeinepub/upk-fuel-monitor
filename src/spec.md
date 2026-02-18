# Specification

## Summary
**Goal:** Add an admin-facing Sites / Units management section with a dedicated route, navigation entry, and full CRUD UI for sites.

**Planned changes:**
- Register a new TanStack Router route (e.g., `/sites`) that renders a Sites / Units management page for authenticated admins.
- Add a new AppShell header navigation item (desktop + mobile) linking to the Sites / Units page, using a lucide-react icon and matching active-route styling.
- Build a Sites / Units table view powered by the existing `getAllSites` query, displaying at least: Site ID/Principal, siteName, address, region, isActive.
- Add shadcn UI dialogs/modals for Add, Edit, and Delete site actions, with safe-delete confirmation.
- Implement React Query mutation hooks (`createSite`, `updateSite`, `deleteSite`) in `frontend/src/hooks/useQueries.ts` and invalidate/refetch the sites list after successful mutations.
- Add basic form validation (required Site ID + siteName; Site ID must parse as a Principal) and display mutation/authorization errors in English.

**User-visible outcome:** Admin users can navigate to “Sites / Units”, view all sites, and create, edit, or delete sites from the UI with validation and confirmation prompts.
