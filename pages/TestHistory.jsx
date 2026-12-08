
import '../styles/TestHistory.css';

function formatDate(dateString) {
  return new Date(dateString).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function TestHistory({ history, onView, 
    // onDelete
 }) {
  return (
    <main className="history-page">
      <header className="history-header">
        <span className="history-eyebrow">REKAM JEJAK PENGERJAAN</span>
        <h1>Riwayat Tes</h1>
        <p>
          Lihat kembali hasil pengerjaan tes yang telah kamu selesaikan.
        </p>
      </header>

      <section className="history-summary">
        <div className="history-summary-card">
          <span>Total Tes</span>
          <strong>{history.length}</strong>
          <small>Tes yang telah diselesaikan</small>
        </div>
      </section>

      <section className="history-list-section">
        <div className="history-list-heading">
          <div>
            <h2>Daftar Riwayat</h2>
            <p>Riwayat tes tersimpan pada perangkat ini.</p>
          </div>
          <span className="history-count">
            {history.length} Riwayat
          </span>
        </div>

        {history.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">◷</div>
            <h3>Belum Ada Riwayat Tes</h3>
            <p>
              Hasil tes yang sudah diselesaikan akan muncul di halaman ini.
            </p>
          </div>
        ) : (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Tanggal Pengerjaan</th>
                  <th>Jenis Tes</th>
                  <th>Durasi</th>
                  <th>Total Jawaban</th>
                  <th>Akurasi</th>
                  <th>Aksi</th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => {
                  const accuracy =
                    item.totalAnswered > 0
                      ? (item.correctCount / item.totalAnswered) * 100
                      : 0;

                  return (
                    <tr key={item.id}>
                      <td>
                        <span className="history-date">
                          {formatDate(item.completedAt)}
                        </span>
                      </td>

                      <td>
                        <span className="history-test-type">
                          {item.type}
                        </span>
                      </td>

                      <td>{item.duration} menit</td>

                      <td>{item.totalAnswered}</td>

                      <td>
                        <span className="history-accuracy">
                          {accuracy.toFixed(1)}%
                        </span>
                      </td>

                      <td>
                        <div className="history-actions">
                          <button
                            type="button"
                            className="history-view-button"
                            onClick={() => onView(item)}
                          >
                            Detail
                          </button>

                          {/* <button
                            type="button"
                            className="history-delete-button"
                            onClick={() => onDelete(item.id)}
                            aria-label={`Hapus riwayat tes ${item.type}`}
                          >
                            Hapus
                          </button> */}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default TestHistory;
