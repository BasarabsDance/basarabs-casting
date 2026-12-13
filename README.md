# Basarab's Dance · Înscrieri

Formular de înscriere (casting și alte formulare) cu identitatea vizuală Basarab's Dance.
Next.js pe Vercel, datele ajung în Airtable, dansatorul primește SMS prin sms.md.

## Pornire locală

```bash
npm install
cp .env.example .env.local   # completează valorile
npm run setup:airtable       # creează tabelul "Casting" cu toate coloanele (o singură dată)
npm run dev                  # http://localhost:3000
```

## Variabile de mediu

| Variabilă | Ce este |
|---|---|
| `AIRTABLE_TOKEN` | Personal Access Token Airtable (scopes: `data.records:read`, `data.records:write`, `schema.bases:read`, `schema.bases:write`) |
| `AIRTABLE_BASE_ID` | ID-ul bazei, `app...` din URL |
| `SMS_MD_TOKEN` | sms.md → Setări → API. Fără el nu se trimit SMS-uri (coloana SMS = „Neconfigurat”) |
| `SMS_MD_SENDER` | Numele expeditorului aprobat de operatori |

Pe Vercel se pun în Project → Settings → Environment Variables.

## Cum nu se pierde nicio cerere

- răspunsurile se salvează pe telefonul dansatorului la fiecare tastă; dacă închide pagina, continuă de unde a rămas;
- dacă trimiterea eșuează (internet, Airtable căzut), cererea rămâne în așteptare și se retrimite automat la următoarea vizită sau din butonul „Încearcă din nou”;
- serverul reîncearcă Airtable de 4 ori; fiecare cerere are un `ID cerere` unic, deci o retrimitere nu creează un rând dublu;
- datele sunt validate și în browser, și pe server; boții sunt opriți de un câmp invizibil și de o limită de cereri.

## SMS

După salvarea în Airtable se trimite SMS-ul din `src/forms/casting.ts` (`sms`), în limba aleasă.
Rezultatul se scrie în coloana **SMS**: `Trimis`, `Eșuat`, `Număr străin` (sms.md are numerele internaționale dezactivate implicit) sau `Neconfigurat`.
Pentru `Eșuat` / `Număr străin` scrieți-le pe Instagram (coloana Link Instagram).

## Un formular nou

1. Copiază `src/forms/casting.ts` → `src/forms/workshop.ts`, schimbă `slug`, `airtableTable`, pașii și textele.
2. Înregistrează-l în `src/forms/index.ts`.
3. Creează tabelul în Airtable (coloanele = câmpurile `airtable` din config + `ID cerere`, `Formular`, `Limba`, `Status`, `Data înscrierii`, `SMS`).
4. Formularul apare la `/workshop`.

## Domeniu

Vercel → Project → Settings → Domains → `inscriere-basarabs-dance.basatech.md`, apoi în DNS-ul `basatech.md`:

```
CNAME  inscriere-basarabs-dance  →  cname.vercel-dns.com
```
