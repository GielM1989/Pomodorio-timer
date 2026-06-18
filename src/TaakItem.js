// ============================================================
// TaakItem — één enkele taak op de lijst
//
// Waarom een aparte component voor één taakregel?
//
// Stel je hebt een boodschappenlijst op papier.
// Het vel papier = TaakLijst
// Elke losse regel = TaakItem
//
// Als je de opmaak van één regel wilt veranderen
// (bv. een icoontje toevoegen), doe je dat op één plek —
// hier in TaakItem — en alle regels veranderen meteen mee.
// ============================================================

function TaakItem({ taak, onGedaan, onVerwijder }) {
  // Deze component ontvangt drie briefjes (props):
  //   taak      → het taakovject zelf  { id, tekst, gedaan }
  //   onGedaan  → bel dit nummer als iemand het vinkje aanklikt
  //   onVerwijder → bel dit nummer als iemand op de prullenbak klikt

  return (
    <li className={`taak-item ${taak.gedaan ? 'gedaan' : ''}`}>

      {/* Vinkje — klikt de gebruiker? Dan roepen we onGedaan aan */}
      <button
        className="taak-vink"
        onClick={() => onGedaan(taak.id)}
        aria-label={taak.gedaan ? 'Markeer als niet gedaan' : 'Markeer als gedaan'}
      >
        {taak.gedaan ? '✅' : '⭕'}
      </button>

      {/* De tekst van de taak */}
      <span className="taak-tekst">{taak.tekst}</span>

      {/* Prullenbak */}
      <button
        className="taak-verwijder"
        onClick={() => onVerwijder(taak.id)}
        aria-label="Verwijder taak"
      >
        🗑️
      </button>

    </li>
  );
}

export default TaakItem;
