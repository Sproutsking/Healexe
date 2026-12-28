export function createPrescriptionViews(context) {
  const { PT, RX, RXF, PM } = context;

  function rx() {
    return (
      <div className="box">
        <h2>Prescription queue</h2>
        <table>
          <thead>
            <tr>
              <th>Rx</th><th>Patient</th><th>Medicine</th><th>Doctor</th><th>Stage</th><th />
            </tr>
          </thead>
          <tbody>
            {RX.length ? RX.map((prescription, index) => {
              const product = PM[prescription.sku];
              const patient = PT[prescription.pt];
              return (
                <tr key={prescription.id}>
                  <td>{prescription.id}</td>
                  <td>
                    {patient.n}
                    <small style={{ display: "block" }}>
                      Allergies: {patient.al.join(", ") || "none"}
                    </small>
                  </td>
                  <td>{product.n} ×{prescription.q}</td>
                  <td>{prescription.doc}</td>
                  <td>
                    <span className={`c ${prescription.st === 3 ? "ok" : prescription.st === 2 ? "wn" : ""}`}>
                      {RXF[prescription.st]}
                    </span>
                  </td>
                  <td>
                    {prescription.st < 3 && (
                      <>
                        <button className="p" data-rxa={index}>
                          Mark {RXF[prescription.st + 1]}
                        </button>
                        {prescription.st >= 1 && <button data-rxs={index}>Start sale</button>}
                      </>
                    )}
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan="6" className="mu">No prescriptions have been entered yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  return { rx };
}
