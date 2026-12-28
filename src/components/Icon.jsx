import { iconPaths } from "./iconMarkup.js";

export function Icon({ name }) {
  const path = iconPaths[name];
  if (!path) throw new Error(`Unknown icon: ${name}`);

  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
