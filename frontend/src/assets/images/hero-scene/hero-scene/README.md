# Hero sekcija – 5 placeva u 3D (React + three.js)

## Šta je u paketu
```
src/HeroScene.jsx        React komponenta (tekst, dugmad, kartice, traka faza)
src/HeroScene.css        stilovi (sve klase počinju sa .hs-)
src/data/phases.js       tekst i linkovi za 5 faza – ovde menjate sadržaj
src/engine/              3D scena (three.js): world.js, builders.js, excavator.js, utils.js
public/models/           excavator.glb, truck.glb, hall.glb, house.glb
```

## Ugradnja
1. Instalirajte zavisnosti (React već imate):
   ```
   npm i three
   ```
2. Kopirajte `src/` u projekat (npr. `src/components/hero/`) i **`public/models/` u `public/models/`** vašeg projekta,
   tako da se modeli otvaraju na `/models/excavator.glb`. Ako ih stavite drugde, prosledite `modelBase="/putanja/"`.
3. Fontovi (opciono, ali izgleda bolje): u `<head>` dodajte
   `https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;800&family=Barlow:wght@400;500;600&display=swap`
4. Upotreba:
   ```jsx
   import HeroScene from './components/hero/HeroScene';

   <HeroScene
     phone="+381601234567"
     phoneLabel="060 123 4567"
     ctaHref="/kontakt"
   />
   ```
   Next.js: komponenta već ima `'use client'`; u App Router-u je uvezite normalno, a u Pages Router-u preko
   `dynamic(() => import('./HeroScene'), { ssr: false })`.

## Podešavanje
- Naslov, opis, dugmad: props `title`, `lead`, `ctaLabel`, `ctaHref`.
- Faze (tekst, linkovi): `src/data/phases.js` ili prop `phases`.
- Ako vaš sajt već ima meni, ostavite `showHeader` isključen (podrazumevano). Ako hoćete meni u hero-u:
  `showHeader nav={[{label:'Usluge', href:'/usluge'}, ...]}`.
- Boje: CSS promenljive na `.hs` (`--y` žuta, `--ink` tekst, `--paper` kartica).
- Raspored objekata na placevima (pozicije bagera, kamiona, radnika): `src/engine/world.js`, po sekcijama „PLAC 1“ … „PLAC 5“.

## Modeli
- `excavator.glb` je smanjena verzija vašeg bagera (sa ~540.000 na ~83.000 trouglova, 1,2 MB), zglobovi su sačuvani.
- `truck.glb` je vaš kamion, nepromenjen.
- `hall.glb` i `house.glb` su vaši OBJ modeli (IBuilding49 i Modern House 05) pretvoreni u GLB.
