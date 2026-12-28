import { createSalesViews } from "./sales-views.js";
import { createInventoryViews } from "./inventory-views.js";
import { createPurchasingViews } from "./purchasing-views.js";
import { createPrescriptionViews } from "./prescription-views.js";
import { createPatientViews } from "./patient-views.js";
import { createDayCloseViews } from "./day-close-views.js";
import { createRoleViews } from "./role-views.js";
import { createDialogViews } from "./dialog-views.js";
import { createHeaderView } from "./header-view.js";
import { createActivityViews } from "./activity-views.js";
import { createSettingsViews } from "./settings-views.js";

export function createAppViews(context) {
  const SalesViews = createSalesViews(context);
  const InventoryViews = createInventoryViews({ ...context, ...SalesViews });
  const PurchasingViews = createPurchasingViews(context);
  const PrescriptionViews = createPrescriptionViews(context);
  const PatientViews = createPatientViews(context);
  const DayCloseViews = createDayCloseViews(context);
  const RoleViews = createRoleViews(context);
  const DialogViews = createDialogViews({ ...context, ...SalesViews });
  const HeaderView = createHeaderView(context);
  const ActivityViews = createActivityViews(context);
  const SettingsViews = createSettingsViews(context);
  return {
    ...SalesViews,
    ...InventoryViews,
    ...PurchasingViews,
    ...PrescriptionViews,
    ...PatientViews,
    ...DayCloseViews,
    ...RoleViews,
    ...DialogViews,
    ...HeaderView,
    ...ActivityViews,
    ...SettingsViews,
  };
}
