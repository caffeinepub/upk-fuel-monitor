# Specification

## Summary
**Goal:** Change Site ID across the application from a `Principal` to a free-text code (`Text`/`string`) while preserving existing data where applicable.

**Planned changes:**
- Update backend data model and storage to use `siteId : Text` (free-text code) for all site-related entities, including map keys and composite key logic.
- Update backend canister APIs to accept/return `siteId : Text` for all relevant site, tank capacity, daily fuel record, PTT report, and status count methods.
- Add conditional upgrade migration (only if existing stable state uses `Principal` site IDs) to convert stored `Principal` IDs to their textual representation so existing data remains accessible.
- Update Sites / Units Management UI to treat Site ID as a free-text code: remove Principal parsing/validation, and update label/placeholder text in English.
- Update React Query hooks and all frontend pages to use `siteId: string` end-to-end (queries, mutations, filters, routing params, and forms) without requiring `@dfinity/principal` for site selection.

**User-visible outcome:** Admins can create and manage sites using readable code-based Site IDs (e.g., `PLTMG-MPP-50MW`), and all site-based views (sites list, dashboard, charts, records, PTT, tank capacity, forms) continue to work with the new string Site IDs.
