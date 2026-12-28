import { createSalesViews } from "./sales-views.jsx";
import { createInventoryViews } from "./inventory-views.jsx";
import { createPurchasingViews } from "./purchasing-views.jsx";
import { createPrescriptionViews } from "./prescription-views.jsx";
import { createPatientViews } from "./patient-views.jsx";
import { createDayCloseViews } from "./day-close-views.jsx";
import { createRoleViews } from "./role-views.jsx";
import { createDialogViews } from "./dialog-views.jsx";
import { createHeaderView } from "./header-view.jsx";
import { createActivityViews } from "./activity-views.jsx";
import { createSettingsViews } from "./settings-views.jsx";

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
