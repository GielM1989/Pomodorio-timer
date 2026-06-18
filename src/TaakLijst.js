import { useState, useEffect, useRef } from 'react';
import confetti from 'canvas-confetti';
import TaakItem from './TaakItem';

function TaakLijst() {
  const [taken, setTaken] = useState(() => {
    const opgeslagen = localStorage.getItem('pomodoro-taken');
    return opgeslagen ? JSON.parse(opgeslagen) : [];
  });

  const [invoer, setInvoer] = useState('');

  // useRef onthoudt de vorige waarde zonder een re-render te veroorzaken.
  // We gebruiken het om bij te houden of de lijst al eerder 'alles klaar'
  // was — zo schiet de confetti maar één keer af, niet bij elke render.
  const wasAllesKlaar = useRef(false);

  // Taken opslaan
  useEffect(() => {
    localStorage.setItem('pomodoro-taken', JSON.stringify(taken));
  }, [taken]);

  // Confetti als alle taken klaar zijn
  useEffect(() => {
    const allesKlaar = taken.length > 0 && taken.every((t) => t.gedaan);

    if (allesKlaar && !wasAllesKlaar.current) {
      // Gooi confetti! De opties bepalen kleur, hoeveelheid en richting.
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#e94560', '#4ecca3', '#f5a623', '#ffffff'],
      });
    }

    wasAllesKlaar.current = allesKlaar;
  }, [taken]);

  function handleVoegToe(e) {
    e.preventDefault();
    if (!invoer.trim()) return;
    setTaken([...taken, { id: Date.now(), tekst: invoer.trim(), gedaan: false }]);
    setInvoer('');
  }

  function handleGedaan(id) {
    setTaken(taken.map((taak) =>
      taak.id === id ? { ...taak, gedaan: !taak.gedaan } : taak
    ));
  }

  function handleVerwijder(id) {
    setTaken(taken.filter((taak) => taak.id !== id));
  }

  const aantalGedaan = taken.filter((t) => t.gedaan).length;
  const aantalTotaal = taken.length;
  const allesKlaar = aantalTotaal > 0 && aantalGedaan === aantalTotaal;

  return (
    <div className="taaklijst-container">
      <h2>Taken</h2>

      {aantalTotaal > 0 && (
        <p className="taak-teller">
          {allesKlaar
            ? '🎉 Alles gedaan!'
            : `${aantalGedaan} van ${aantalTotaal} gedaan`}
        </p>
      )}

      <form className="taak-formulier" onSubmit={handleVoegToe}>
        <input
          type="text"
          placeholder="Nieuwe taak..."
          value={invoer}
          onChange={(e) => setInvoer(e.target.value)}
        />
        <button type="submit">Voeg toe</button>
      </form>

      {taken.length === 0 ? (
        <p className="taak-leeg">Nog geen taken. Voeg er een toe!</p>
      ) : (
        <ul className="taak-lijst">
          {taken.map((taak) => (
            <TaakItem
              key={taak.id}
              taak={taak}
              onGedaan={handleGedaan}
              onVerwijder={handleVerwijder}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

export default TaakLijst;
