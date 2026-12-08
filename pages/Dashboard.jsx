import { useState } from 'react';
import '../styles/Dashboard.css';

const testOptions = [
  {
    value: 'Kraepelin',
    title: 'Kraepelin Test',
    description: 'Mengukur kecepatan berhitung dan konsentrasi.',
  },
  {
    value: 'Pauli',
    title: 'Pauli Test',
    description: 'Mengukur ketahanan kerja, konsistensi, dan ketelitian.',
  },
];

const durationOptions = [5, 10, 15, 30];

function Dashboard({ onStart }) {
  const [selectedTest, setSelectedTest] = useState('Kraepelin');
  const [duration, setDuration] = useState(10);

  function handleSubmit(event) {
    event.preventDefault();

    onStart({
      type: selectedTest,
      duration,
    });
  }

  return (
    <main className="dashboard-content">
      <header className="dashboard-header">
        <span className="dashboard-eyebrow">SELAMAT DATANG</span>
        <h1>Mulai Latihan Tes</h1>
        <p>
          Pilih jenis tes dan tentukan durasi pengerjaan sebelum memulai.
        </p>
      </header>

      <form className="test-setup-card" onSubmit={handleSubmit}>
        <section className="form-section">
          <div className="section-heading">
            <span className="section-number">01</span>
            <div>
              <h2>Pilih Jenis Tes</h2>
              <p>Pilih salah satu jenis tes yang ingin dikerjakan.</p>
            </div>
          </div>

          <fieldset className="test-options">
            <legend className="visually-hidden">Jenis tes</legend>

            {testOptions.map((test) => (
              <label
                key={test.value}
                className={`test-option ${
                  selectedTest === test.value ? 'selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="testType"
                  value={test.value}
                  checked={selectedTest === test.value}
                  onChange={() => setSelectedTest(test.value)}
                />

                <span className="radio-indicator" aria-hidden="true" />

                <span className="option-content">
                  <strong>{test.title}</strong>
                  <span>{test.description}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </section>

        <section className="form-section duration-section">
          <div className="section-heading">
            <span className="section-number">02</span>
            <div>
              <h2>Tentukan Durasi</h2>
              <p>Berapa lama tes akan berlangsung?</p>
            </div>
          </div>

          <div className="duration-options">
            {durationOptions.map((minutes) => (
              <button
                key={minutes}
                type="button"
                className={`duration-option ${
                  duration === minutes ? 'selected' : ''
                }`}
                aria-pressed={duration === minutes}
                onClick={() => setDuration(minutes)}
              >
                <strong>{minutes}</strong>
                <span>Menit</span>
              </button>
            ))}
          </div>
        </section>

        <section className="test-summary" aria-label="Ringkasan konfigurasi">
          <div>
            <span>Jenis tes</span>
            <strong>{selectedTest}</strong>
          </div>

          <div>
            <span>Durasi</span>
            <strong>{duration} Menit</strong>
          </div>
        </section>

        <div className="form-footer">
          <p>Pastikan pilihan sudah sesuai sebelum memulai.</p>

          <button type="submit" className="start-test-button">
            Mulai Tes
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </form>
    </main>
  );
}

export default Dashboard;