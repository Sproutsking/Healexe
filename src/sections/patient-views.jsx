import { Icon } from "../components/Icon.jsx";

export function createPatientViews(context) {
  const { fm, P, PM, KIND, PT, S, ini2, dt } = context;

  function plH(matches) {
    if (!matches.length) {
      return <p className="mu">{PT.length ? "No patient matches." : "No patient records yet."}</p>;
    }

    return matches.map(([patient, index]) => (
      <button className="pt2" data-pid={index} key={patient.id}>
        <span className="av">{ini2(patient.n)}</span>
        <span>
          <b>{patient.n}</b>
          <small>{patient.id} · {patient.age} · {patient.ph} · {patient.email}</small>
        </span>
        <span className="c">
          {patient.al.length ? `⛔ ${patient.al.join(", ")}` : "No allergies"}
        </span>
      </button>
    ));
  }

  function pats2() {
    if (S.pid == null) {
      const query = S.psq.toLowerCase();
      const patients = PT.map((patient, index) => [patient, index]).filter(([patient]) =>
        (patient.n + patient.id + patient.email + patient.ph).toLowerCase().includes(query),
      );
      return (
        <>
          <div className="box dots br">
            <h2>Patients</h2>
            <input
              id="ps"
              defaultValue={S.psq}
              placeholder="Search by name, ID, phone or email"
              aria-label="Search patients"
              style={{ width: "100%" }}
            />
            <div className="row">
              <input id="np_n" placeholder="Full name" aria-label="Full name" />
              <input id="np_a" placeholder="Age and sex, e.g. 34 F" aria-label="Age and sex" />
              <input id="np_p" placeholder="Phone" aria-label="Phone" />
              <input id="np_e" placeholder="Email" aria-label="Email" />
              <button className="p" data-a="npadd">Add patient</button>
            </div>
          </div>
          <div className="box" id="pls">{plH(patients)}</div>
        </>
      );
    }
    return pat();
  }

  function purch() {
    const patient = PT[S.pid];
    return (
      <div className="box">
        <h2>Everything {patient.n} has bought</h2>
        <small>Kept apart from the medical history.</small>
        {patient.buys.length ? patient.buys.map((sale) => (
          <div className="setr" key={sale.id}>
            <span>
              <b>{sale.id}</b> {sale.t} · {sale.pay}
              <small style={{ display: "block" }}>
                {sale.l.map(([id, quantity]) => `${PM[id].n} ×${quantity}`).join(", ")}
              </small>
            </span>
            <b className="mono">{fm(sale.tot)}</b>
          </div>
        )) : <p className="mu">No purchases recorded yet.</p>}
      </div>
    );
  }

  function hcard(record, all, depth) {
    const kind = KIND[record.k];
    const children = all.filter((item) => item.by == record.id);
    const isOpen = S.open.has(record.id);

    return (
      <div
        className="hc"
        style={{ "--c": kind.c, marginLeft: depth ? 18 : 0 }}
        key={record.id}
      >
        <button className="hh" data-ho={record.id} aria-expanded={isOpen}>
          <span className="hex2"><Icon name={kind.i} /></span>
          <span>
            <small>{kind.n} · {dt(record.s[0][1])}</small>
            <b>{record.t}</b>
            <em>{record.res}</em>
          </span>
        </button>
        {isOpen && (
          <>
            <ol className="trk">
              {kind.f.map((stage, index) => (
                <li className={index < record.s.length ? "on" : ""} key={stage}>
                  <i />{stage}
                </li>
              ))}
            </ol>
            {record.s.map((stage, index) => (
              <p className="nt" key={`${record.id}-${index}`}>
                <time>{stage[0]}, {dt(stage[1])}</time>
                {stage[2] || ""}
              </p>
            ))}
            {kind.f[record.s.length] && (
              <button className="p" data-hadv={record.id}>
                Mark: {kind.f[record.s.length]}
              </button>
            )}
          </>
        )}
        {record.why && <p className="why">{record.why}</p>}
        {children.map((child) => hcard(child, all, depth + 1))}
      </div>
    );
  }

  function pat() {
    const patient = PT[S.pid];
    const tabs = ["Profile", "Health", "Purchases", "Settings"];
    let content;

    if (S.pt === "Profile") {
      content = (
        <div className="split">
          <div className="box br">
            <h2>{patient.n}</h2>
            <p>
              {patient.age} · blood group {patient.blood}<br />
              {patient.ph}<br />
              <small>Emergency contact: {patient.em}</small>
            </p>
            <h2>Allergies</h2>
            {patient.al.length ? patient.al.map((allergy) => (
              <span className="tag" key={allergy}>⛔ {allergy}</span>
            )) : <small>None recorded</small>}
            <div className="row">
              <input id="nal" placeholder="Add an allergy" aria-label="New allergy" />
              <button className="p" data-a="aal">Add</button>
            </div>
            <small>Allergies set here are checked at checkout.</small>
          </div>
          <div className="box">
            <h2>Conditions</h2>
            {patient.co.length ? patient.co.map((condition) => (
              <span className="tag ok2" key={condition}>{condition}</span>
            )) : <small>None recorded</small>}
            <h2 style={{ marginTop: 12 }}>Current medicines</h2>
            {patient.med.length ? patient.med.map((medicine) => (
              <p style={{ margin: "4px 0" }} key={medicine}>
                <Icon name="pill" /> {medicine}
              </p>
            )) : <small>None recorded</small>}
            <div className="row">
              <button className="p" data-a="sell">
                Start a sale for {patient.n.split(" ")[0]}
              </button>
            </div>
          </div>
        </div>
      );
    } else if (S.pt === "Health") {
      const keeps = patient.h.filter((record) => record.keep);
      const roots = patient.h.filter(
        (record) => !patient.h.some((item) => item.id == record.by),
      );
      content = (
        <>
          {keeps.map((record) => (
            <div className="keep" key={`keep-${record.id}`}>
              <b>Keep in mind: {record.t}</b><br />{record.keep}
            </div>
          ))}
          <div className="row">
            <input
              id="ne"
              placeholder="Record a health event, e.g. Headache for two days"
              style={{ flex: 1 }}
              aria-label="New health event"
            />
            <button className="p" data-a="aev">Add event</button>
          </div>
          {roots.length ? roots.map((record) => hcard(record, patient.h, 0)) : (
            <p className="mu">No health history yet. Add the first event above.</p>
          )}
        </>
      );
    } else if (S.pt === "Purchases") {
      content = purch();
    } else {
      content = (
        <div className="box">
          <h2>Consent and reminders</h2>
          {Object.entries(patient.cons).map(([label, enabled]) => (
            <div className="setr toggle-row" key={label}>
              <span>{label}</span>
              <button
                className={`sw ${enabled ? "on" : ""}`}
                role="switch"
                aria-checked={!!enabled}
                aria-label={label}
                data-cons={label}
              />
            </div>
          ))}
          <small>Health history is only shown to the pharmacist when sharing is on.</small>
        </div>
      );
    }

    return (
      <>
        <div className="tabs">
          <button data-a="pback">← Patients</button>
          {tabs.map((tab) => (
            <button
              className={S.pt === tab ? "p" : ""}
              data-pt={tab}
              key={tab}
            >
              {tab}
            </button>
          ))}
        </div>
        {content}
      </>
    );
  }

  return { plH, pats2, purch, hcard, pat };
}
