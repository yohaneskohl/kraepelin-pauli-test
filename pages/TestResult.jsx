
import '../styles/TestResult.css';

function getColumnStats(result) {
  if (result.columnStats) {
    return result.columnStats.filter(
      (column) => column.totalAnswered > 0
    );
  }

  return Array.from(
    { length: result.columnsCompleted || 0 },
    (_, index) => {
      const columnAnswers = (result.answers || []).filter(
        (answer) => answer.column === index + 1
      );

      return {
        column: index + 1,
        totalAnswered: columnAnswers.length,
        correctCount: columnAnswers.filter(
          (answer) => answer.isCorrect
        ).length,
        incorrectCount: columnAnswers.filter(
          (answer) => !answer.isCorrect
        ).length,
      };
    }
  ).filter((column) => column.totalAnswered > 0);
}

function calculateConsistency(columns) {
  if (columns.length < 2) return null;

  const values = columns.map((column) => column.totalAnswered);
  const average =
    values.reduce((sum, value) => sum + value, 0) / values.length;

  if (average === 0) return null;

  const variance =
    values.reduce(
      (sum, value) => sum + (value - average) ** 2,
      0
    ) / values.length;

  const coefficientVariation = Math.sqrt(variance) / average;

  return Math.max(0, 100 - coefficientVariation * 100);
}

function calculateEndurance(columns) {
  if (columns.length < 3) return null;

  const groupSize = Math.max(1, Math.floor(columns.length / 3));

  const firstGroup = columns.slice(0, groupSize);
  const lastGroup = columns.slice(-groupSize);

  const firstAverage =
    firstGroup.reduce(
      (sum, column) => sum + column.totalAnswered,
      0
    ) / firstGroup.length;

  const lastAverage =
    lastGroup.reduce(
      (sum, column) => sum + column.totalAnswered,
      0
    ) / lastGroup.length;

  if (firstAverage === 0) return null;

  return (lastAverage / firstAverage) * 100;
}

function formatDate(dateString) {
  if (!dateString) return '-';

  return new Date(dateString).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getEnduranceDescription(value) {
  if (value === null) {
    return 'Belum cukup data untuk membandingkan performa awal dan akhir.';
  }

  if (value >= 100) {
    return 'Kecepatan pengerjaan pada bagian akhir sama atau lebih tinggi dibandingkan bagian awal.';
  }

  return 'Kecepatan pengerjaan pada bagian akhir lebih rendah dibandingkan bagian awal.';
}

function getConsistencyDescription(value) {
  if (value === null) {
    return 'Belum cukup data untuk mengukur kestabilan antar-kolom.';
  }

  if (value >= 90) {
    return 'Jumlah jawaban antar-kolom menunjukkan fluktuasi yang relatif rendah.';
  }

  if (value >= 75) {
    return 'Terdapat beberapa perubahan jumlah jawaban antar-kolom.';
  }

  return 'Jumlah jawaban antar-kolom menunjukkan fluktuasi yang cukup besar.';
}

function PerformanceChart({ columns }) {
  if (columns.length === 0) {
    return (
      <div className="result-chart-empty">
        Belum tersedia data performa per kolom.
      </div>
    );
  }

  const width = 760;
  const height = 250;
  const paddingLeft = 42;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 35;

  const maxValue = Math.max(
    5,
    ...columns.map((column) => column.totalAnswered)
  );

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  const getX = (index) =>
    columns.length === 1
      ? paddingLeft + chartWidth / 2
      : paddingLeft + (index / (columns.length - 1)) * chartWidth;

  const getY = (value) =>
    paddingTop + chartHeight - (value / maxValue) * chartHeight;

  const points = columns
    .map(
      (column, index) =>
        `${getX(index)},${getY(column.totalAnswered)}`
    )
    .join(' ');

  const areaPoints = [
    `${getX(0)},${height - paddingBottom}`,
    ...columns.map(
      (column, index) =>
        `${getX(index)},${getY(column.totalAnswered)}`
    ),
    `${getX(columns.length - 1)},${height - paddingBottom}`,
  ].join(' ');

  const gridValues = [0, 0.25, 0.5, 0.75, 1].map(
    (fraction) => maxValue * fraction
  );

  return (
    <div className="result-chart-wrapper">
      <svg
        className="result-performance-svg"
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Grafik jumlah jawaban pada setiap kolom"
      >
        {gridValues.map((value, index) => {
          const y = getY(value);

          return (
            <g key={index}>
              <line
                x1={paddingLeft}
                y1={y}
                x2={width - paddingRight}
                y2={y}
                stroke="#e9eef5"
                strokeDasharray="4 5"
              />
              <text
                x={paddingLeft - 10}
                y={y + 4}
                textAnchor="end"
                fill="#91a0b2"
                fontSize="10"
              >
                {Math.round(value)}
              </text>
            </g>
          );
        })}

        <polygon
          points={areaPoints}
          fill="#2474d2"
          opacity="0.09"
        />

        <polyline
          points={points}
          fill="none"
          stroke="#2474d2"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {columns.map((column, index) => (
          <g key={column.column}>
            <circle
              cx={getX(index)}
              cy={getY(column.totalAnswered)}
              r="4"
              fill="#ffffff"
              stroke="#2474d2"
              strokeWidth="2.5"
            />

            <text
              x={getX(index)}
              y={height - 12}
              textAnchor="middle"
              fill="#91a0b2"
              fontSize="10"
            >
              {column.column}
            </text>
          </g>
        ))}
      </svg>

      <div className="result-chart-legend">
        <span className="legend-dot" />
        <span>Jumlah jawaban per kolom</span>
      </div>
    </div>
  );
}

function AssessmentCard({
  code,
  title,
  value,
  unit,
  description,
  color,
}) {
  return (
    <article className={`assessment-card ${color}`}>
      <div className="assessment-card-top">
        <span className="assessment-code">{code}</span>
        <span className="assessment-indicator" />
      </div>

      <h3>{title}</h3>

      <div className="assessment-number">
        <strong>{value}</strong>
      </div>

      <span className="assessment-unit">{unit}</span>

      <p>{description}</p>
    </article>
  );
}

function TestResult({ result, onBack, onRetry }) {
  const accuracy =
    result.totalAnswered > 0
      ? (result.correctCount / result.totalAnswered) * 100
      : 0;

  const speed =
    result.duration > 0
      ? result.totalAnswered / result.duration
      : 0;

  const columns = getColumnStats(result);
  const consistency = calculateConsistency(columns);
  const endurance = calculateEndurance(columns);

  const incorrectRate =
    result.totalAnswered > 0
      ? (result.incorrectCount / result.totalAnswered) * 100
      : 0;

  return (
    <main className="result-page">
      <header className="result-page-header">
        <div>
          <span className="result-eyebrow">TEST PERFORMANCE REPORT</span>
          <h1>Hasil Evaluasi {result.type}</h1>
          <p>
            Laporan performa dan evaluasi pengerjaan tes berdasarkan
            empat aspek utama penilaian.
          </p>
        </div>

        <div className="result-completed-status">
          <span className="result-status-dot" />
          Tes Selesai
        </div>
      </header>

      <section className="result-overview">
        <div className="result-overview-main">
          <div className="overview-label">
            <span>RINGKASAN PERFORMA</span>
            <span className="overview-divider" />
            <span>{result.duration} MENIT</span>
          </div>

          <div className="overview-total">
            <strong>{result.totalAnswered}</strong>
            <span>Total jawaban dikerjakan</span>
          </div>

          <div className="overview-progress">
            <div className="overview-progress-heading">
              <span>Tingkat akurasi</span>
              <strong>{accuracy.toFixed(1)}%</strong>
            </div>

            <div className="overview-progress-track">
              <div
                className="overview-progress-fill"
                style={{ width: `${accuracy}%` }}
              />
            </div>
          </div>
        </div>

        <div className="result-overview-side">
          <div className="overview-side-item">
            <span className="overview-side-icon correct-icon">✓</span>
            <div>
              <strong>{result.correctCount}</strong>
              <span>Jawaban benar</span>
            </div>
          </div>

          <div className="overview-side-item">
            <span className="overview-side-icon incorrect-icon">×</span>
            <div>
              <strong>{result.incorrectCount}</strong>
              <span>Jawaban salah</span>
            </div>
          </div>

          <div className="overview-side-item">
            <span className="overview-side-icon speed-icon">↗</span>
            <div>
              <strong>{speed.toFixed(1)}</strong>
              <span>Jawaban per menit</span>
            </div>
          </div>
        </div>
      </section>

      <section className="result-assessment-section">
        <div className="result-section-heading">
          <div>
            <span className="result-section-eyebrow">PERFORMANCE ANALYSIS</span>
            <h2>Aspek Penilaian</h2>
            <p>
              Evaluasi kecepatan, ketelitian, keajegan, dan ketahanan kerja.
            </p>
          </div>
        </div>

        <div className="assessment-grid">
          <AssessmentCard
            code="01 / PANKER"
            title="Kecepatan Kerja"
            value={speed.toFixed(1)}
            unit="jawaban per menit"
            description="Rata-rata jumlah penjumlahan yang berhasil dikerjakan setiap menit."
            color="assessment-blue"
          />

          <AssessmentCard
            code="02 / TIANKER"
            title="Ketelitian Kerja"
            value={`${accuracy.toFixed(1)}%`}
            unit={`${result.correctCount} benar · ${result.incorrectCount} salah`}
            description="Proporsi jawaban benar dibandingkan dengan seluruh jawaban yang diberikan."
            color="assessment-green"
          />

          <AssessmentCard
            code="03 / JANKER"
            title="Keajegan Kerja"
            value={consistency === null ? '—' : consistency.toFixed(1)}
            unit={
              consistency === null
                ? 'data belum mencukupi'
                : 'indeks konsistensi'
            }
            description={getConsistencyDescription(consistency)}
            color="assessment-purple"
          />

          <AssessmentCard
            code="04 / HANKER"
            title="Ketahanan Kerja"
            value={endurance === null ? '—' : `${endurance.toFixed(1)}%`}
            unit={
              endurance === null
                ? 'data belum mencukupi'
                : 'retensi kecepatan'
            }
            description={getEnduranceDescription(endurance)}
            color="assessment-orange"
          />
        </div>
      </section>

      <section className="result-chart-card">
        <div className="result-section-heading">
          <div>
            <span className="result-section-eyebrow">WORK PERFORMANCE</span>
            <h2>Grafik Performa Pengerjaan</h2>
            <p>
              Pergerakan jumlah jawaban yang berhasil dikerjakan
              pada setiap kolom.
            </p>
          </div>

          <div className="chart-total-badge">
            {columns.length} Kolom
          </div>
        </div>

        <PerformanceChart columns={columns} />
      </section>

      <section className="result-analysis-grid">
        <article className="result-analysis-card">
          <span className="analysis-card-label">KETELITIAN</span>
          <h3>Distribusi Jawaban</h3>

          <div className="answer-distribution">
            <div className="distribution-row">
              <span>Benar</span>
              <div className="distribution-track">
                <div
                  className="distribution-fill distribution-correct"
                  style={{ width: `${accuracy}%` }}
                />
              </div>
              <strong>{accuracy.toFixed(1)}%</strong>
            </div>

            <div className="distribution-row">
              <span>Salah</span>
              <div className="distribution-track">
                <div
                  className="distribution-fill distribution-incorrect"
                  style={{ width: `${incorrectRate}%` }}
                />
              </div>
              <strong>{incorrectRate.toFixed(1)}%</strong>
            </div>
          </div>
        </article>

        <article className="result-analysis-card">
          <span className="analysis-card-label">KETAHANAN KERJA</span>
          <h3>Perbandingan Performa</h3>

          <div className="endurance-comparison">
            <div>
              <span>Rata-rata awal</span>
              <strong>
                {columns.length
                  ? (
                      columns
                        .slice(
                          0,
                          Math.max(1, Math.floor(columns.length / 3))
                        )
                        .reduce(
                          (sum, column) => sum + column.totalAnswered,
                          0
                        ) /
                      Math.max(1, Math.floor(columns.length / 3))
                    ).toFixed(1)
                  : '—'}
              </strong>
            </div>

            <div className="comparison-arrow">→</div>

            <div>
              <span>Rata-rata akhir</span>
              <strong>
                {columns.length
                  ? (
                      columns
                        .slice(-Math.max(1, Math.floor(columns.length / 3)))
                        .reduce(
                          (sum, column) => sum + column.totalAnswered,
                          0
                        ) /
                      Math.max(1, Math.floor(columns.length / 3))
                    ).toFixed(1)
                  : '—'}
              </strong>
            </div>
          </div>

          <p className="analysis-note">
            Perbandingan menggunakan jumlah jawaban pada sepertiga
            awal dan sepertiga akhir kolom yang memiliki jawaban.
          </p>
        </article>
      </section>

      <section className="result-detail-card">
        <div className="result-section-heading">
          <div>
            <span className="result-section-eyebrow">SESSION INFORMATION</span>
            <h2>Detail Pengerjaan</h2>
          </div>
        </div>

        <div className="result-detail-grid">
          <div className="result-detail-item">
            <span>Jenis Tes</span>
            <strong>{result.type}</strong>
          </div>

          <div className="result-detail-item">
            <span>Tanggal Pengerjaan</span>
            <strong>{formatDate(result.completedAt)}</strong>
          </div>

          <div className="result-detail-item">
            <span>Durasi Tes</span>
            <strong>{result.duration} Menit</strong>
          </div>

          <div className="result-detail-item">
            <span>Kolom Dikerjakan</span>
            <strong>{result.columnsCompleted || columns.length}</strong>
          </div>
        </div>
      </section>

      <div className="result-disclaimer">
        <strong>Catatan Penilaian</strong>
        <p>
          Hasil ini merupakan indikator performa berdasarkan aktivitas
          pengerjaan digital, bukan norma psikometri terstandar.
          Pengukuran ketelitian belum mencakup metode koreksi manual,
          sedangkan Janker dan Hanker merupakan indeks operasional
          berdasarkan data per kolom.
        </p>
      </div>

      <footer className="result-footer">
        <button
          type="button"
          className="result-back-button"
          onClick={onBack}
        >
          Kembali
        </button>

        <button
          type="button"
          className="result-retry-button"
          onClick={onRetry}
        >
          Ulangi Tes
        </button>
      </footer>
    </main>
  );
}

export default TestResult;
