// ------------------------------------------------------------
// KONTAKT PODACI — jedno mesto za ceo sajt.
// Telefon se menja SAMO ovde — sve komponente ga uzimaju odavde.
// ------------------------------------------------------------
export const PHONE = "+38163582519"; // za tel: link, bez razmaka
export const PHONE_LABEL = "063 582 519"; // kako se prikazuje
export const PHONE_INTL = "38163582519"; // za Viber i WhatsApp (bez + i razmaka)
export const CONTACT_PAGE = "/kontakt/";

// Ostali kontakt podaci (stranica Kontakt, footer…)
export const EMAIL = "info@iskopkomljenovic.com"; // TODO: upiši pravi mejl (npr. Gmail)
// Dok je prazno, na sajtu se prikazuje samo mesto (bez "Ulica i broj").
export const ADDRESS_STREET = ""; // TODO: upiši ulicu i broj, npr. "Karađorđeva 12"
export const ADDRESS_CITY = "Stara Pazova"; // TODO: proveri mesto (i poštanski broj, npr. "22300 Stara Pazova")
export const WORK_HOURS = "Pon – Sub · 07 – 19h"; // TODO: proveri radno vreme
// Link za „Otvori u mapama“ — napravi se sam iz adrese
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  [ADDRESS_STREET, ADDRESS_CITY].filter(Boolean).join(", "),
)}`;

// Ključ za web3forms.com — upiti sa formi stižu na mejl vezan za ovaj ključ
export const WEB3FORMS_KEY = "3c03a1d7-002f-4007-848e-150b4ba5f10e";
