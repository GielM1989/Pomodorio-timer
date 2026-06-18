import { useState, useEffect } from 'react';

const RADIUS = 90;
const OMTREK = 2 * Math.PI * RADIUS; // lengte van de cirkel in pixels ≈ 565

function Timer({ onSessieKlaar }) {
  // ── Instelbare tijden (in minuten) ────────────────────────
  const [werkMinuten, setWerkMinuten] = useState(25);
  const [pauzeMinuten, setPauzeMinuten] = useState(5);
  const [instellingenOpen, setInstellingenOpen] = useState(false);
  // Tijdelijke waarden terwijl je aan het typen bent
  const [tijdelijkWerk, setTijdelijkWerk] = useState(25);
  const [tijdelijkPauze, setTijdelijkPauze] = useState(5);

  // ── Timer state ───────────────────────────────────────────
  const [seconden, setSeconden] = useState(werkMinuten * 60);
  const [isAan, setIsAan] = useState(false);
  const [modus, setModus] = useState('werk');
  const [flash, setFlash] = useState(false);

  // ── Interval: elke seconde aftellen ──────────────────────
  useEffect(() => {
    if (!isAan) return;

    const interval = setInterval(() => {
      setSeconden((vorigeSeconden) => {
        if (vorigeSeconden <= 1) {
          clearInterval(interval);
          setIsAan(false);
          triggerEinde();
          return 0;
        }
        return vorigeSeconden - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isAan]); // eslint-disable-line react-hooks/exhaustive-deps

  function triggerEinde() {
    setFlash(true);
    setTimeout(() => setFlash(false), 1500);
    speelPiep();

    // Wacht even tot de piep klaar is, dan pas de stem
    if (modus === 'werk') {
      setTimeout(() => spreekTekst('Giel, je hebt nu pauze. Laat je telefoon liggen en rust uit met een kop koffie.'), 900);
    } else {
      setTimeout(() => spreekTekst('Giel, pauze voorbij. Tijd om weer te focussen!'), 900);
    }

    if (onSessieKlaar) onSessieKlaar(modus);

    if (modus === 'werk') {
      setModus('pauze');
      setSeconden(pauzeMinuten * 60);
    } else {
      setModus('werk');
      setSeconden(werkMinuten * 60);
    }
  }

  function spreekTekst(tekst) {
    try {
      window.speechSynthesis.cancel(); // stop eventueel een vorige zin
      const zin = new SpeechSynthesisUtterance(tekst);
      zin.lang = 'nl-NL';
      zin.rate = 0.95;  // iets langzamer dan normaal
      zin.pitch = 1;
      zin.volume = 1;
      window.speechSynthesis.speak(zin);
    } catch (e) {}
  }

  function speelPiep() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

      // Drie tonen na elkaar: werk klaar = vrolijk omhoog, pauze klaar = rustig omlaag
      const tonen = modus === 'werk'
        ? [523, 659, 784]   // C5 → E5 → G5
        : [523, 494, 440];  // C5 → B4 → A4

      tonen.forEach((frequentie, index) => {
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        oscillator.frequency.value = frequentie;
        oscillator.type = 'sine';

        const startTijd = audioCtx.currentTime + index * 0.22;
        gainNode.gain.setValueAtTime(0, startTijd);
        gainNode.gain.linearRampToValueAtTime(0.4, startTijd + 0.02);
        gainNode.gain.exponentialRampToValueAtTime(0.001, startTijd + 0.4);

        oscillator.start(startTijd);
        oscillator.stop(startTijd + 0.4);
      });
    } catch (e) {}
  }

  // ── Knoppen ───────────────────────────────────────────────
  function handleStart() { setIsAan(true); }
  function handlePauze() { setIsAan(false); }

  function handleReset() {
    setIsAan(false);
    setSeconden(modus === 'werk' ? werkMinuten * 60 : pauzeMinuten * 60);
  }

  function wisselModus(nieuweModus) {
    setIsAan(false);
    setModus(nieuweModus);
    setSeconden(nieuweModus === 'werk' ? werkMinuten * 60 : pauzeMinuten * 60);
  }

  // ── Instellingen opslaan ──────────────────────────────────
  function handleInstellingenOpslaan() {
    const nieuwWerk = Math.max(1, Math.min(60, Number(tijdelijkWerk)));
    const nieuwPauze = Math.max(1, Math.min(30, Number(tijdelijkPauze)));
    setWerkMinuten(nieuwWerk);
    setPauzeMinuten(nieuwPauze);
    setIsAan(false);
    setSeconden(modus === 'werk' ? nieuwWerk * 60 : nieuwPauze * 60);
    setInstellingenOpen(false);
  }

  function handleInstellingenOpenen() {
    setTijdelijkWerk(werkMinuten);
    setTijdelijkPauze(pauzeMinuten);
    setInstellingenOpen(true);
  }

  // ── Cirkel berekening ────────────────────────────────────
  // De SVG-cirkel heeft een totale omtrek van ≈565 pixels.
  // Door de 'dashoffset' aan te passen, bepalen we hoeveel
  // van die omtrek zichtbaar is — als een taart die wordt opgegeten.
  const totaal = modus === 'werk' ? werkMinuten * 60 : pauzeMinuten * 60;
  const dashOffset = OMTREK * (1 - seconden / totaal);
  // dashOffset = 0   → volledige cirkel zichtbaar (begin)
  // dashOffset = 565 → cirkel helemaal weg (einde)

  function formatTijd(s) {
    const minuten = Math.floor(s / 60).toString().padStart(2, '0');
    const secs = (s % 60).toString().padStart(2, '0');
    return `${minuten}:${secs}`;
  }

  // ── JSX ───────────────────────────────────────────────────
  return (
    <div className={`timer-container ${modus} ${flash ? 'flash' : ''}`}>

      {/* Modus-knoppen + tandwiel */}
      <div className="timer-header">
        <div className="modus-indicator">
          <button
            className={`modus-knop ${modus === 'werk' ? 'actief' : ''}`}
            onClick={() => wisselModus('werk')}
          >
            Werken
          </button>
          <button
            className={`modus-knop ${modus === 'pauze' ? 'actief' : ''}`}
            onClick={() => wisselModus('pauze')}
          >
            Pauze
          </button>
        </div>
        <button className="tandwiel-knop" onClick={handleInstellingenOpenen} title="Tijden aanpassen">
          ⚙️
        </button>
      </div>

      {/* Instellingen-paneel */}
      {instellingenOpen && (
        <div className="instellingen-paneel">
          <p className="instellingen-titel">Tijden aanpassen</p>

          <div className="instelling-rij">
            <span className="instelling-label">Werken</span>
            <div className="instelling-teller">
              <button onClick={() => setTijdelijkWerk(Math.max(1, tijdelijkWerk - 1))}>−</button>
              <span className="instelling-waarde">{tijdelijkWerk} min</span>
              <button onClick={() => setTijdelijkWerk(Math.min(60, tijdelijkWerk + 1))}>+</button>
            </div>
          </div>

          <div className="instelling-rij">
            <span className="instelling-label">Pauze</span>
            <div className="instelling-teller">
              <button onClick={() => setTijdelijkPauze(Math.max(1, tijdelijkPauze - 1))}>−</button>
              <span className="instelling-waarde">{tijdelijkPauze} min</span>
              <button onClick={() => setTijdelijkPauze(Math.min(30, tijdelijkPauze + 1))}>+</button>
            </div>
          </div>

          <div className="instelling-knoppen">
            <button className="knop-opslaan" onClick={handleInstellingenOpslaan}>Opslaan</button>
            <button className="knop-annuleer" onClick={() => setInstellingenOpen(false)}>Annuleer</button>
          </div>
        </div>
      )}

      {/* Ronde cirkel-timer */}
      <div className="cirkel-wrapper">
        <svg viewBox="0 0 200 200" className="timer-cirkel">
          {/* Grijze achtergrond-cirkel */}
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke="#1a1a35"
            strokeWidth="10"
          />
          {/* Gekleurde voortgangs-cirkel */}
          <circle
            cx="100" cy="100" r={RADIUS}
            fill="none"
            stroke={modus === 'werk' ? '#e94560' : '#4ecca3'}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={OMTREK}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 100 100)"
            style={{ transition: isAan ? 'stroke-dashoffset 1s linear' : 'none' }}
          />
        </svg>
        {/* Tijd in het midden van de cirkel */}
        <div className="klok-overlay">
          <span className="klok">{formatTijd(seconden)}</span>
          <span className="modus-label">{modus === 'werk' ? 'FOCUS' : 'PAUZE'}</span>
        </div>
      </div>

      {/* Knoppen */}
      <div className="timer-knoppen">
        {!isAan ? (
          <button className="knop-start" onClick={handleStart}>▶ Start</button>
        ) : (
          <button className="knop-pauzeer" onClick={handlePauze}>⏸ Pauzeer</button>
        )}
        <button className="knop-reset" onClick={handleReset}>↺ Reset</button>
      </div>

      <p className="modus-tekst">
        {modus === 'werk'
          ? '⚡ Focustijd — zet je telefoon weg!'
          : '☕ Pauzetijd — even stretchen'}
      </p>
    </div>
  );
}

export default Timer;
