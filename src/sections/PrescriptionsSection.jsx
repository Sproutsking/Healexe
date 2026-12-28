export function PrescriptionsSection({ prescriptions, patients, products, stages }) {
  return (
    <section className="app-section-content">
      <div className="box">
        <h2>Prescription queue</h2>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Rx</th>
                <th>Patient</th>
                <th>Medicine</th>
                <th>Doctor</th>
                <th>Stage</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {prescriptions.map((prescription, index) => {
                const patient = patients[prescription.pt];
                const product = products[prescription.sku];
                return (
                  <tr key={prescription.id}>
                    <td><strong className="mono">{prescription.id}</strong></td>
                    <td>
                      {patient.n}
                      <small className="cell-subtext">Allergies: {patient.al.join(", ") || "none"}</small>
                    </td>
                    <td>{product.n} ×{prescription.q}</td>
                    <td>{prescription.doc}</td>
                    <td>
                      <span className={`c ${prescription.st === 3 ? "ok" : prescription.st === 2 ? "wn" : ""}`}>
                        {stages[prescription.st]}
                      </span>
                    </td>
                    <td>
                      {prescription.st < 3 && (
                        <div className="prescription-actions">
                          <button className="p" data-rxa={index}>
                            Mark {stages[prescription.st + 1]}
                          </button>
                          {prescription.st >= 1 && (
                            <button data-rxs={index}>Take to till</button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
