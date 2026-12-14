# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Pretežno obični ljudi (fizička lica) iz Beograda i okoline koji imaju kuću ili plac i treba im zemljani posao: iskop temelja, septičke jame, kanala, rušenje starog objekta, nasipanje prilaza, bunar, dovoz materijala. Najčešće to rade jednom ili dvaput u životu i ne znaju struku. Manji deo klijenata su firme (izvođači kojima treba podizvođač za zemljane radove).

Posledica za dizajn (potvrdio korisnik): tekst mora biti VELIK i lako čitljiv — publika nisu stručnjaci niti mladi korisnici navikli na sitan tekst.

## Product Purpose

Sajt porodične firme Iskop Komljenović: objasniti usluge, uliti poverenje i dovesti posetioca do poziva ili upita za ponudu. Uspeh = poziv telefonom ili poslat upit.

## Positioning

Porodična firma sa sopstvenom mehanizacijom (ne iznajmljenom), jedan izvođač i jedna odgovorna osoba za ceo posao — od iskopa do odvoza zemlje i dovoza materijala. Pismena ponuda sa rokom. Vlasnik lično dolazi na obilazak. Posao se širi preporukom.

## Operating Context

Placevi, dvorišta, gradilišta i putevi u Beogradu i okolini. Mašine: bageri, mini bageri, kamioni kiperi, oprema za bušenje bunara i nabijanje.

## Capabilities and Constraints

- React + Vite sajt, mnogo stranica (usluge, cenovnik, mehanizacija, galerija, o nama, kontakt…).
- Jezik: srpski (latinica), sa ispravnim č/ć/š/đ/ž.
- Kontakt telefon je još placeholder (src/data/contact.js) — ne izmišljati broj.

## Brand Commitments

- Paleta sajta je strogo 5 boja (potvrdio korisnik): crna #0b0b0c, bela #f4f1ea, žuta #ffcc00 (iz footera), tamno plava #1e3348, braon koji vuče na crvenu #8b3a22. Nijedna druga boja; samo mešavine i providnost ovih. Tokeni su u src/index.css.
- Ton: bez velikih reči, konkretno, kao u src/data/aboutUs.js („Ne prodajemo velike reči. Prodajemo urađen posao.“).

## Evidence on Hand

- Prave fotografije i video radova: src/assets/radovi/ (bager, iskop jame, kanali, kamioni, nasut plato, bunari).
- Tekstovi o firmi: src/data/aboutUs.js (priča, vrednosti, hronologija — godine su još TODO).
- Nema potvrđenih brojki (godine iskustva, broj projekata), recenzija ni sertifikata — ne izmišljati ih.

## Product Principles

1. Poverenje kroz konkretno: prava slika i jasna rečenica, ne slogan.
2. Čitljivost pre efekta: veliki tekst, jasna hijerarhija, za ljude koji nisu iz struke.
3. Svaki deo vodi ka pozivu ili upitu.
4. Ne tvrditi ono što firma ne može da potvrdi.

## Accessibility & Inclusion

Krupan tekst i jak kontrast za stariju i nestručnu publiku; animacije ne smeju da sakriju sadržaj (poštovati prefers-reduced-motion).
