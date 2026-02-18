# Specification

## Summary
**Goal:** Adjust fuel type selections, simplify Daily Fuel input by removing Daily Stock from the UI, and display/edit Tank Capacity in kL while keeping existing stored data compatible.

**Planned changes:**
- Update the “Fuel Type / Jenis BBM” dropdown options across relevant screens to: B0, B30, B35, B40, and every blend from B50 through B100 (inclusive).
- Ensure existing records with legacy fuel type strings (e.g., “Solar”, “Bensin”, “Pertamax”) still render safely in tables/reports/charts even though they are no longer selectable.
- Remove the “Daily Stock / Stock Harian” input field and related UI text from the Daily Fuel Input/Edit form, while still submitting `dailyStock` as a numeric value defaulting to 0.
- Update Tank Capacity page UI to show and edit capacity in kL (KL), converting to/from stored liters internally when loading and saving.

**User-visible outcome:** Users can select only biodiesel blend fuel types, no longer see a Daily Stock input when entering daily fuel data, and can view/edit tank capacity in kL while existing data continues to display correctly.
