export const iconPaths = {
  sales: "M3 4h2l2 12h11l2-8H6M9 20h.01M17 20h.01",
  rx: "M7 3h8l4 4v14H7zM11 12h4M11 16h4M11 8h2",
  inv: "M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10",
  buy: "M4 7h16l-1 12H5zM8 7a4 4 0 0 1 8 0",
  pat: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-4",
  rep: "M3 3v18h18M7 15l4-4 3 3 5-6",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7zM7 7l7 7",
  key: "M14 10a5 5 0 1 1-2-4M12 12l9 9M17 17l3-3",
  menu: "M4 7h16M4 12h16M4 17h16",
  settings: "M4 6h16M4 12h16M4 18h16M9 6h.01M15 12h.01M11 18h.01",
  sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5",
  moon: "M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z",
};

export function renderIcon(name) {
  const path = iconPaths[name];
  if (!path) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
}
