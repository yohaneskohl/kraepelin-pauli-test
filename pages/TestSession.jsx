
import { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/TestSession.css';

const INTERVAL_SECONDS = 30;
const DIGITS_PER_COLUMN = 21;
const TOTAL_ANSWERS_PER_COLUMN = DIGITS_PER_COLUMN - 1;

function generateColumn() {
  return Array.from(
    { length: DIGITS_PER_COLUMN },
    () => Math.floor(Math.random() * 10)
  );
}

function playBeep(audioContext) {
  if (!audioContext || audioContext.state !== 'running') return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.value = 880;

  gain.gain.setValueAtTime(0.2, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + 0.25
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start();
  oscillator.stop(audioContext.currentTime + 0.25);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return `${String(minutes).padStart(2, '0')}:${String(
    remainingSeconds
  ).padStart(2, '0')}`;
}

function TestSession({ settings, onFinish }) {
  const isKraepelin = settings.type.toLowerCase() === 'kraepelin';

  const direction = isKraepelin ? -1 : 1;
  const startRow = isKraepelin ? DIGITS_PER_COLUMN - 1 : 0;
  const lastRow = isKraepelin ? 0 : DIGITS_PER_COLUMN - 1;

  const [columns, setColumns] = useState(() => [generateColumn()]);
  const [currentColumn, setCurrentColumn] = useState(0);
  const [currentRow, setCurrentRow] = useState(startRow);
  const [answers, setAnswers] = useState({});
  const [pendingAnswer, setPendingAnswer] = useState(null);
  const [timeLeft, setTimeLeft] = useState(settings.duration * 60);
  const [intervalLeft, setIntervalLeft] = useState(INTERVAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);

  const audioContextRef = useRef(null);
  const answersRef = useRef({});
  const timeLeftRef = useRef(timeLeft);
  const intervalLeftRef = useRef(intervalLeft);
  const onFinishRef = useRef(onFinish);
  const currentColumnRef = useRef(currentColumn);
  const finishedRef = useRef(false);

  const numberColumnRef = useRef(null);
  const activeAnswerRef = useRef(null);

  // Memperbarui nilai ref setelah proses render selesai.
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    intervalLeftRef.current = intervalLeft;
  }, [intervalLeft]);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    currentColumnRef.current = currentColumn;
  }, [currentColumn]);

  const currentNumbers = columns[currentColumn];
  const isColumnComplete = currentRow === lastRow;

  // Mengikuti posisi jawaban aktif.
  useEffect(() => {
    if (
      !isRunning ||
      !numberColumnRef.current ||
      !activeAnswerRef.current
    ) {
      return;
    }

    const container = numberColumnRef.current;
    const activeAnswer = activeAnswerRef.current;

    const targetPosition =
      activeAnswer.offsetTop -
      container.offsetTop -
      container.clientHeight / 2 +
      activeAnswer.offsetHeight / 2;

    container.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: 'smooth',
    });
  }, [currentRow, currentColumn, isRunning, columns]);

  // Timer utama dan perpindahan kolom setiap 30 detik.
  useEffect(() => {
    if (!isRunning) return undefined;

    const timer = setInterval(() => {
      if (timeLeftRef.current <= 1) {
        setTimeLeft(0);
        setIsRunning(false);

        if (!finishedRef.current) {
          finishedRef.current = true;

          const finalAnswers = Object.values(answersRef.current);
          const correctCount = finalAnswers.filter(
            (answer) => answer.isCorrect
          ).length;

          onFinishRef.current({
            type: settings.type,
            duration: settings.duration,
            answers: finalAnswers,
            totalAnswered: finalAnswers.length,
            correctCount,
            incorrectCount: finalAnswers.length - correctCount,
            columnsCompleted: currentColumnRef.current + 1,
          });
        }

        return;
      }

      setTimeLeft((previous) => previous - 1);

      if (intervalLeftRef.current <= 1) {
        playBeep(audioContextRef.current);

        // Jika interval habis, buat kolom baru.
        setColumns((previous) => [...previous, generateColumn()]);
        setCurrentColumn((previous) => previous + 1);
        setCurrentRow(startRow);
        setPendingAnswer(null);
        setIntervalLeft(INTERVAL_SECONDS);
      } else {
        setIntervalLeft((previous) => previous - 1);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isRunning, settings.type, settings.duration, startRow]);

  // Membersihkan audio ketika komponen ditutup.
  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  function handleStart() {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (AudioContextClass && !audioContextRef.current) {
      audioContextRef.current = new AudioContextClass();
    }

    if (audioContextRef.current?.state === 'suspended') {
      audioContextRef.current.resume();
    }

    finishedRef.current = false;
    setIsRunning(true);
  }

  const handleSelectNumber = useCallback(
    (number) => {
      if (!isRunning || isColumnComplete) return;

      setPendingAnswer(number);
    },
    [isRunning, isColumnComplete]
  );

  const handleDelete = useCallback(() => {
    if (!isRunning) return;

    setPendingAnswer(null);
  }, [isRunning]);

  const handleSubmitAnswer = useCallback(() => {
    if (
      !isRunning ||
      pendingAnswer === null ||
      isColumnComplete
    ) {
      return;
    }

    const nextRow = currentRow + direction;

    const firstNumber = currentNumbers[currentRow];
    const secondNumber = currentNumbers[nextRow];
    const correctAnswer = (firstNumber + secondNumber) % 10;

    const answerKey = `${currentColumn}-${currentRow}`;

    const newAnswer = {
      column: currentColumn + 1,
      row: currentRow + 1,
      firstNumber,
      secondNumber,
      userAnswer: pendingAnswer,
      correctAnswer,
      isCorrect: pendingAnswer === correctAnswer,
    };

    const updatedAnswers = {
      ...answersRef.current,
      [answerKey]: newAnswer,
    };

    answersRef.current = updatedAnswers;

    setAnswers(updatedAnswers);
    setPendingAnswer(null);

    if (nextRow === lastRow) {
      // Kolom selesai: langsung buat kolom baru.
      // Tidak perlu menunggu bunyi beep.
      setColumns((previous) => [...previous, generateColumn()]);
      setCurrentColumn((previous) => previous + 1);
      setCurrentRow(startRow);
    } else {
      setCurrentRow(nextRow);
    }
  }, [
    isRunning,
    pendingAnswer,
    isColumnComplete,
    currentRow,
    direction,
    currentNumbers,
    currentColumn,
    lastRow,
    startRow,
  ]);

  // Input menggunakan keyboard laptop.
  useEffect(() => {
    if (!isRunning) return undefined;

    function handleKeyDown(event) {
      if (/^\d$/.test(event.key)) {
        event.preventDefault();
        handleSelectNumber(Number(event.key));
      }

      if (event.key === 'Enter') {
        event.preventDefault();
        handleSubmitAnswer();
      }

      if (event.key === 'Backspace') {
        event.preventDefault();
        handleDelete();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [
    isRunning,
    handleSelectNumber,
    handleSubmitAnswer,
    handleDelete,
  ]);

  const progress =
    ((settings.duration * 60 - timeLeft) /
      (settings.duration * 60)) *
    100;

  const answeredInColumn = Object.keys(answers).filter((key) =>
    key.startsWith(`${currentColumn}-`)
  ).length;

  return (
    <main className="test-session">
      <header className="session-header">
        <div>
          <span className="session-eyebrow">SESI PENGERJAAN</span>
          <h1>{settings.type} Test</h1>
          <p>
            {isKraepelin
              ? 'Kerjakan penjumlahan dari bawah ke atas.'
              : 'Kerjakan penjumlahan dari atas ke bawah.'}
          </p>
        </div>

        <div className="session-timer">
          <span>Sisa Waktu</span>
          <strong>{formatTime(timeLeft)}</strong>
        </div>
      </header>

      <div className="session-progress">
        <div
          className="session-progress-bar"
          style={{ width: `${progress}%` }}
        />
      </div>

      {!isRunning && timeLeft === settings.duration * 60 ? (
        <section className="session-start-card">
          <h2>Siap Memulai Tes?</h2>

          <p>
            {isKraepelin
              ? 'Pengerjaan dimulai dari angka paling bawah menuju ke atas.'
              : 'Pengerjaan dimulai dari angka paling atas menuju ke bawah.'}
          </p>

          <button
            type="button"
            className="session-start-button"
            onClick={handleStart}
          >
            Mulai Pengerjaan
          </button>
        </section>
      ) : (
        <div className="session-main-layout">
          <section className="session-workspace">
            <div className="workspace-heading">
              <div>
                <span>KOLOM PENGERJAAN</span>
                <h2>Kolom {currentColumn + 1}</h2>
              </div>

              <div className="interval-counter">
                <span>Beep berikutnya</span>
                <strong>{formatTime(intervalLeft)}</strong>
              </div>
            </div>

            <div className="column-instruction">
              Jumlahkan dua angka yang berdekatan, lalu masukkan
              digit terakhir hasil penjumlahan.
            </div>

            <div className="number-column" ref={numberColumnRef}>
              {currentNumbers.map((number, index) => {
                // Urutan tampilan selalu dari atas ke bawah.
                // Perbedaan Kraepelin dan Pauli ada pada posisi jawaban aktif.
                const answerIndex = isKraepelin ? index + 1 : index;
                const hasAnswerSlot = index < DIGITS_PER_COLUMN - 1;

                const answerKey = `${currentColumn}-${answerIndex}`;
                const savedAnswer = answers[answerKey];

                const isCurrent = answerIndex === currentRow;

                return (
                  <div className="number-row" key={index}>
                    <span className="column-number">{number}</span>

                    {hasAnswerSlot && (
                      <span
                        ref={isCurrent ? activeAnswerRef : null}
                        className={`column-answer ${
                          isCurrent ? 'answer-active' : ''
                        } ${savedAnswer ? 'answer-locked' : ''}`}
                      >
                        {savedAnswer?.userAnswer ?? ''}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="workspace-status">
              <span>
                Jawaban kolom ini: {answeredInColumn} dari{' '}
                {TOTAL_ANSWERS_PER_COLUMN}
              </span>

              <strong>
                {isKraepelin
                  ? 'Arah pengerjaan: bawah ke atas'
                  : 'Arah pengerjaan: atas ke bawah'}
              </strong>
            </div>
          </section>

          <section className="numpad-section">
            <div className="numpad-heading">
              <h2>Numpad</h2>
              <span>Gunakan numpad atau keyboard laptop</span>
            </div>

            <div className="numpad-display">
              <span>Jawaban dipilih</span>
              <strong>
                {pendingAnswer === null ? '-' : pendingAnswer}
              </strong>
            </div>

            <div className="virtual-numpad">
              {[7, 8, 9, 4, 5, 6, 1, 2, 3].map((number) => (
                <button
                  type="button"
                  key={number}
                  className="numpad-key"
                  disabled={!isRunning || isColumnComplete}
                  onClick={() => handleSelectNumber(number)}
                >
                  {number}
                </button>
              ))}

              <button
                type="button"
                className="numpad-key numpad-delete"
                disabled={
                  !isRunning ||
                  isColumnComplete ||
                  pendingAnswer === null
                }
                onClick={handleDelete}
              >
                Hapus
              </button>

              <button
                type="button"
                className="numpad-key"
                disabled={!isRunning || isColumnComplete}
                onClick={() => handleSelectNumber(0)}
              >
                0
              </button>

              <button
                type="button"
                className="numpad-key numpad-submit"
                disabled={
                  !isRunning ||
                  isColumnComplete ||
                  pendingAnswer === null
                }
                onClick={handleSubmitAnswer}
              >
                Kirim
              </button>
            </div>

            <div className="keyboard-instruction">
              <span><kbd>0–9</kbd> Pilih angka</span>
              <span><kbd>Enter</kbd> Kirim</span>
              <span><kbd>Backspace</kbd> Hapus</span>
            </div>
          </section>
        </div>
      )}

      <footer className="session-footer">
        <span>Kolom dikerjakan: {currentColumn + 1}</span>
        <span>Jawaban dikerjakan: {Object.keys(answers).length}</span>
      </footer>
    </main>
  );
}

export default TestSession;
