import { CashiersSection } from "../sections/CashiersSection.jsx";
import { DayCloseSection } from "../sections/DayCloseSection.jsx";
import { InventorySection } from "../sections/InventorySection.jsx";
import { LiveActivitySection } from "../sections/LiveActivitySection.jsx";
import { PatientsSection } from "../sections/PatientsSection.jsx";
import { PrescriptionsSection } from "../sections/PrescriptionsSection.jsx";
import { PurchasingSection } from "../sections/PurchasingSection.jsx";
import { RolesAccessSection } from "../sections/RolesAccessSection.jsx";
import { SalesSection } from "../sections/SalesSection.jsx";
import { SettingsSection } from "../sections/SettingsSection.jsx";

const sections = {
  Sales: SalesSection,
  Prescriptions: PrescriptionsSection,
  Inventory: InventorySection,
  "Live activity": LiveActivitySection,
  Purchasing: PurchasingSection,
  Patients: PatientsSection,
  "Day close": DayCloseSection,
  Cashiers: CashiersSection,
  "Roles & Access": RolesAccessSection,
  Settings: SettingsSection,
};

export function AppShell({ view, rootRef }) {
  const ActiveSection = sections[view?.activeSection] ?? SalesSection;
  const mainClassName =
    view?.activeSection === "Sales"
      ? "sales-page"
      : view?.activeSection === "Inventory" && view?.inventoryView === "operations"
        ? "inventory-operations-page"
        : view?.activeSection === "Roles & Access"
          ? "roles-page"
          : undefined;
  const sectionProps = view?.activeSection === "Prescriptions"
    ? view.prescriptionData
    : { children: view?.page ?? null };
  return (
    <div
      className="nx-root"
      ref={rootRef}
      onClick={view?.events?.onClick}
      onChange={view?.events?.onChange}
      onInput={view?.events?.onInput}
      onFocus={view?.events?.onFocus}
      onKeyDown={view?.events?.onKeyDown}
    >
      <header id="hd">{view?.header ?? null}</header>
      <main id="app" className={mainClassName}>
        <ActiveSection {...sectionProps} />
      </main>
      <div id="ov">{view?.overlay ?? null}</div>
    </div>
  );
}
