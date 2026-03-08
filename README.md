# 🏁 VoiceSheet — Cronometro Gara Vocale

Progetto Google Apps Script che registra i **tempi di arrivo al traguardo** dettando a voce il numero di pettorale del concorrente, scrivendo il tempo direttamente nel Google Sheet.

> ⚠️ **Richiede Google Chrome** — la Web Speech API non è disponibile su altri browser.

---

## 📁 Struttura del progetto

```
VoiceSheet/
├── Code.gs          ← Backend: logica server
├── Gara.html        ← Interfaccia cronometro con riconoscimento vocale (sidebar)
└── appsscript.json  ← Manifest del progetto
```

---

## 📊 Struttura del foglio Google Sheet

| Col A | Col B | Col C | Col D | … |
|---|---|---|---|---|
| Pettorale | Nome | Arrivo 1 | Arrivo 2 | … |
| 42 | Mario Rossi | 00:45 | | |
| 7 | Luca Bianchi | 00:47 | | |

- **Riga 1**: intestazioni (generate automaticamente quando si crea una tappa)
- **Col A**: numero di pettorale — usato per identificare il concorrente
- **Col B**: nome del concorrente — opzionale, mostrato nel feedback
- **Col C in poi**: una colonna per ogni tappa/traguardo

---

## 🚀 Installazione

1. Apri il tuo **Google Sheet**.
2. Dal menu: **Estensioni → Apps Script**.
3. Crea / aggiorna i file: `Code.gs`, `Gara.html`, `appsscript.json`.
4. **Salva tutto** (Cmd+S / Ctrl+S).
5. Torna al foglio e **ricarica la pagina** → comparirà il menu **🎙️ Voce**.

---

## 🎙️ Come usarlo

1. Nel foglio: **🎙️ Voce → Apri cronometro gara** — si apre la sidebar.
2. La prima volta Chrome potrebbe chiedere il permesso per il microfono → clicca **Consenti**.
3. Nella sidebar:
   - Seleziona la **tappa corrente** dal menu a discesa (oppure creane una con **+ Nuova**).
   - Premi **▶ Avvia** per far partire il cronometro.
   - Premi **Avvia ascolto pettorale** — il pulsante diventa rosso e il microfono è attivo.
   - Quando un concorrente arriva, **di' ad alta voce il numero di pettorale** (es. *"42"* o *"pettorale 42"*).
   - Il tempo viene scritto nel foglio e confermato a voce.
4. Premi **Ferma ascolto** per interrompere il riconoscimento.

---

## 🗣️ Comandi vocali riconosciuti

| Esempio | Effetto |
|---|---|
| `42` | Registra il tempo corrente per il pettorale 42 |
| `pettorale 42` | Identico a sopra |
| `numero 42` | Identico a sopra |

Il riconoscimento è **continuo**: puoi dire più pettorali in sequenza senza fermare e riavviare il microfono.

---

## 🛡️ Protezioni automatiche

- Se il pettorale ha già un tempo registrato, il sistema **avvisa senza sovrascrivere**.
- Se il pettorale non esiste nel foglio, viene segnalato l'errore.
- Il cronometro può essere messo in **pausa** e ripreso senza perdere il tempo accumulato.

---

## ⚙️ Architettura

```
Google Sheet
    │
    └──→ Sidebar (Gara.html — caricata da showGaraSidebar)
              │
              │  Web Speech API (it-IT) — riconoscimento vocale nel browser
              │  ↓ numero pettorale riconosciuto
              │
              └──→ google.script.run → registraArrivo()
                        │
                        ↓
              Apps Script Backend (Code.gs)
                        │
                        ↓
              Google Sheets API → scrive il tempo nella cella
```

- Il riconoscimento vocale avviene **nel browser** tramite la Web Speech API nativa.
- I dati **non lasciano mai Google** — nessuna API esterna richiesta.
- Il backend scrive nel foglio tramite le API native di Apps Script.

---

## 🛡️ Permessi richiesti

| Scope | Motivo |
|---|---|
| `spreadsheets` | Leggere/scrivere dati nel foglio |
| `script.container.ui` | Mostrare la sidebar |
