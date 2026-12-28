import { Icon } from "../components/Icon.jsx";

export function createHeaderView(context) {
  const { S, NAV, TOP, sees, STF } = context;

  function head() {
    const activeStaff = STF[S.user];
    const staffLabel = activeStaff?.n || "Store setup";
    return (
      <>
        <span className="hex" title="Pharmacy">
          <Icon name="pill" />
        </span>
        <nav aria-label="Sections">
          {NAV.filter((item) => TOP.includes(item[0]) && sees(item[0])).map(([name, icon]) => (
            <button
              key={name}
              data-pg={name}
              data-tip={name}
              aria-label={name}
              aria-current={S.page === name ? "page" : undefined}
            >
              <Icon name={icon} />
              <span>{name}</span>
            </button>
          ))}
          <button data-a="more" data-tip="More" aria-label="More sections">
            <Icon name="menu" />
            <span>More</span>
          </button>
        </nav>
        <div className="who">
          <button className="ub" data-a="um" aria-expanded={S.um}>
            <span className="av">{activeStaff?.i || "•"}</span>
            <span className="nm">{staffLabel}</span>
          </button>
          {S.um && (
            <div className="um box">
              <b>{staffLabel}</b>
              {activeStaff ? (
                <>
                  <small>Signed in at checkout {S.user + 1}</small>
                  <button
                    className="role-pill"
                    data-a="role"
                    disabled={!sees("Roles & Access")}
                  >
                    Role: {activeStaff.r}
                  </button>
                  <button data-a="lo">Switch staff</button>
                  <button className="p" data-a="es">End session</button>
                </>
              ) : (
                <>
                  <small>No staff accounts are set up.</small>
                  <button className="p" data-a="setup-staff">
                    Set up the first staff account
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </>
    );
  }

  return {
    head: head
  };
}
