# Basarab's Dance · Înscrieri

Formular de înscriere (casting și alte formulare) cu identitatea vizuală Basarab's Dance.
Next.js pe Vercel, datele ajung în Airtable, dansatorul primește SMS prin sms.md.

## Pornire locală

```bash
npm install
cp .env.example .env.local   # completează valorile
npm run setup:airtable       # creează tabelul formularului "casting" (o singură dată)
npm run dev                  # http://localhost:3000
```

## Variabile de mediu

| Variabilă | Unde | Ce este |
|---|---|---|
| `AIRTABLE_TOKEN` | Vercel + local | Token Airtable cu **doar** `data.records:read` + `data.records:write`, acces doar la baza aceasta |
| `AIRTABLE_BASE_ID` | Vercel + local | ID-ul bazei, `app...` din URL |
| `AIRTABLE_SETUP_TOKEN` | **doar local** | Token cu `schema.bases:read` + `schema.bases:write`, pentru `npm run setup:airtable` |
| `SMS_MD_TOKEN` | Vercel | sms.md → Settings → API. Fără el nu se trimit SMS-uri |
| `SMS_MD_SENDER` | Vercel | Numele expeditorului aprobat de operatori |
| `SMS_DAILY_LIMIT` | Vercel, opțional | Plafon de siguranță: câte SMS-uri de confirmare pe 24h (implicit 200) |
| `ALERT_PHONE` | Vercel, opțional | Telefonul echipei (+373…): primește un SMS dacă înscrierile nu se pot salva în Airtable |

## Cum nu se pierde nicio cerere

- răspunsurile se salvează pe telefonul dansatorului la fiecare tastă (48 de ore); dacă închide pagina, continuă de unde a rămas;
- dacă trimiterea eșuează, cererea rămâne „în așteptare” și se retrimite singură: când revine internetul, la fiecare 30 de secunde cât e deschis ecranul de eroare și la următoarea vizită;
- scrierea în Airtable e idempotentă (upsert pe `ID cerere`), deci o retrimitere actualizează rândul existent în loc să facă unul nou;
- serverul reîncearcă Airtable de 3 ori; dacă Airtable refuză de tot (token expirat, coloană redenumită), `ALERT_PHONE` primește un SMS (cel mult o dată la 30 de minute);
- trimiterile care par de la boți (câmp ascuns completat, completat în sub 4 secunde) **se salvează** cu Status `Suspect` și fără SMS: verificați-le din când în când.

## Coloana SMS

| Valoare | Ce înseamnă | Ce faceți |
|---|---|---|
| `Trimis` | SMS-ul a plecat | nimic |
| `Eșuat` | sms.md a refuzat (număr greșit, sold, expeditor) | scrieți-i pe Instagram |
| `Număr străin` | număr din afara Moldovei (sms.md trimite doar în MD) | scrieți-i pe Instagram |
| `Dublură` | numărul s-a mai înscris; a primit deja SMS | verificați dacă e aceeași persoană |
| `Limită` | s-a atins `SMS_DAILY_LIMIT` în ultimele 24h (posibil abuz) | verificați înscrierile, scrieți pe Instagram |
| `Neconfigurat` | lipsește token-ul sms.md | configurați sms.md |
| *gol după câteva minute* | starea nu s-a putut salva | tratați ca necunoscut: scrieți pe Instagram |

## Un formular nou

1. Copiază `src/forms/casting.ts` → `src/forms/workshop.ts`; schimbă `slug`, `airtableTable`, pașii, textele, `statuses` și `privacy` (scopul și datele din politica de confidențialitate sunt ale fiecărui formular).
2. Înregistrează-l în `src/forms/index.ts`.
3. `npm run setup:airtable workshop` creează tabelul din configurație.
4. Formularul apare la `/workshop`, politica lui la `/confidentialitate/workshop`.

Textele SMS și de succes pot folosi orice câmp: `{firstName}`, `{phone}`, ... SMS-ul merge la primul câmp de tip `phone`.

## Domeniu

Vercel → Project → Settings → Domains → `inscriere-basarabs-dance.basatech.md`, apoi în DNS-ul `basatech.md`:

```
CNAME  inscriere-basarabs-dance  →  cname.vercel-dns.com
```
