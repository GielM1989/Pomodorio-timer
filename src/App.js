// App.js is de bedrijfsleider.
// Hij regelt niet zelf de timer of de taken —
// hij zorgt dat alles samenwerkt en houdt bij
// hoeveel werksessies je vandaag hebt afgerond.

import { useState, useEffect } from 'react';
import Timer from './Timer';
import TaakLijst from './TaakLijst';
import './App.css';

function App() {
  // Hoeveel pomodoro-sessies zijn er vandaag afgerond?
  const [sessies, setSessies] = useState(() => {
    // We koppelen sessies aan de datum van vandaag.
    // Zo begint de teller elke dag opnieuw op nul.
    const opgeslagen = JSON.parse(localStorage.getItem('pomodoro-sessies') || 'null');
    const vandaag = new Date().toLocaleDateString('nl-NL');

    if (opgeslagen && opgeslagen.datum === vandaag) {
      return opgeslagen.aantal;
    }
    return 0; // nieuwe dag → opnieuw beginnen
  });

  // Elke keer als sessies verandert → opslaan met datum van vandaag
  useEffect(() => {
    const vandaag = new Date().toLocaleDateString('nl-NL');
    localStorage.setItem('pomodoro-sessies', JSON.stringify({ datum: vandaag, aantal: sessies }));
  }, [sessies]);

  // De Timer roept deze functie aan als een sessie klaar is.
  // 'modus' is 'werk' of 'pauze' — we tellen alleen werksessies.
  function handleSessieKlaar(modus) {
    if (modus === 'werk') {
      setSessies((huidig) => huidig + 1);
    }
  }

  // Vier tomatenpompjes tonen op basis van aantal sessies
  function renderTomaten() {
    const tomaten = [];
    for (let i = 0; i < Math.max(sessies, 4); i++) {
      tomaten.push(
        <span key={i} className={i < sessies ? 'tomaat gedaan' : 'tomaat'}>
          🍅
        </span>
      );
    }
    return tomaten;
  }

  return (
    <div className="App">
      <h1>Pomodoro Timer</h1>

      {/* Sessie-teller bovenaan */}
      <div className="sessie-teller">
        <div className="tomaten">{renderTomaten()}</div>
        <p className="sessie-tekst">
          {sessies === 0
            ? 'Nog geen sessies vandaag — start de timer!'
            : `${sessies} werksessie${sessies === 1 ? '' : 's'} vandaag afgerond`}
        </p>
      </div>

      {/* Timer — we geven hem een briefje mee: bel ons als je klaar bent */}
      <Timer onSessieKlaar={handleSessieKlaar} />

      {/* TaakLijst */}
      <TaakLijst />
    </div>
  );
}

export default App;
