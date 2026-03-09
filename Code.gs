// ============================================================
//  VoiceSheet — Code.gs
//  Backend Apps Script collegato a Google Sheets
// ============================================================

/**
 * Aggiunge il menu "🎙️ Voce" alla barra degli strumenti del foglio.
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🎙️ Voce')
    .addItem('Apri cronometro gara', 'showLauncherDialog')
    .addToUi();
}

/**
 * Entry point della Web App (deploy → Distribuisci come app web).
 * Serve la pagina Gara.html direttamente nel browser, senza iframe sandbox,
 * così il microfono funziona correttamente.
 */
function doGet() {
  return HtmlService.createHtmlOutputFromFile('Gara')
    .setTitle('🏁 Cronometro Backyard')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * Apre un piccolo dialog con il link alla Web App.
 * L'utente clicca il link e si apre la pagina in una nuova tab del browser,
 * dove il microfono funziona senza restrizioni di Permissions-Policy.
 */
function showLauncherDialog() {
  const scriptId = ScriptApp.getScriptId();
  // URL della Web App deployata
  const webAppUrl = `https://script.google.com/macros/s/${scriptId}/exec`;

  const html = HtmlService.createHtmlOutput(`
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: 'Google Sans', Arial, sans-serif; padding: 24px; text-align: center; background: #f8f9fa; }
        h3 { color: #1a73e8; margin-bottom: 8px; }
        p  { color: #5f6368; font-size: 13px; margin-bottom: 20px; }
        a.btn {
          display: inline-block;
          background: #1a73e8; color: #fff;
          padding: 12px 28px; border-radius: 8px;
          text-decoration: none; font-weight: 700; font-size: 15px;
        }
        a.btn:hover { background: #1558b0; }
        .note { margin-top: 16px; font-size: 11px; color: #9aa0a6; }
      </style>
    </head>
    <body>
      <h3>🏁 Cronometro Backyard</h3>
      <p>Il cronometro si apre in una nuova scheda del browser<br>dove il microfono funziona correttamente.</p>
      <a class="btn" href="${webAppUrl}" target="_blank" onclick="google.script.host.close()">
        🎤 Apri cronometro
      </a>
      <div class="note">Assicurati che la Web App sia deployata come app pubblica.</div>
    </body>
    </html>
  `)
  .setWidth(320)
  .setHeight(220);

  SpreadsheetApp.getUi().showModalDialog(html, '�� Avvia cronometro');
}

// ============================================================
//  Funzioni MODALITÀ GARA
// ============================================================

/**
 * Restituisce le intestazioni delle colonne (riga 1).
 * Col A = pettorale, Col B = nome, Col C+ = tappe
 */
function getInfoGara() {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const lastCol = sheet.getLastColumn();
    const lastRow = sheet.getLastRow();

    if (lastCol < 1) return { ok: false, msg: 'Foglio vuoto.' };

    const headers = lastCol > 0
      ? sheet.getRange(1, 1, 1, lastCol).getValues()[0]
      : [];

    const tappe = [];
    for (let i = 2; i < headers.length; i++) {
      tappe.push({ indice: i + 1, nome: headers[i] || `Tappa ${i - 1}` });
    }

    return {
      ok: true,
      sheetName: sheet.getName(),
      totaleConcorrenti: lastRow > 1 ? lastRow - 1 : 0,
      tappe: tappe,
      ultimaColonna: lastCol
    };
  } catch (e) {
    return { ok: false, msg: e.message };
  }
}

/**
 * Aggiunge una nuova colonna tappa con l'intestazione fornita.
 */
function aggiuntaTappa(nomeTappa) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const newCol = sheet.getLastColumn() + 1;
    sheet.getRange(1, newCol).setValue(nomeTappa || `Tappa ${newCol - 2}`);
    return { ok: true, colonnaIndice: newCol, nome: nomeTappa };
  } catch (e) {
    return { ok: false, msg: e.message };
  }
}

/**
 * Registra il tempo di arrivo di un concorrente nella colonna della tappa corrente.
 * Cerca il pettorale nella colonna A e scrive il tempo (mm:ss) nella colonna indicata.
 */
function registraArrivo(pettorale, colonnaIndice, tempoStringa, timestampISO) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const lastRow = sheet.getLastRow();

    if (lastRow < 2) return { ok: false, msg: 'Nessun concorrente nel foglio.' };

    const colA = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    let rigaTrovata = -1;

    for (let i = 0; i < colA.length; i++) {
      if (String(colA[i][0]).trim() === String(pettorale).trim()) {
        rigaTrovata = i + 2;
        break;
      }
    }

    if (rigaTrovata === -1) {
      return { ok: false, msg: `Pettorale ${pettorale} non trovato.` };
    }

    const cellaTarget = sheet.getRange(rigaTrovata, colonnaIndice);
    const valoreEsistente = cellaTarget.getValue();
    if (valoreEsistente !== '' && valoreEsistente !== null) {
      return {
        ok: false,
        msg: `⚠️ Pettorale ${pettorale}: tempo già registrato (${valoreEsistente}).`
      };
    }

    cellaTarget.setValue(tempoStringa);

    const nome = sheet.getRange(rigaTrovata, 2).getValue() || '';

    return {
      ok: true,
      msg: `✅ Pettorale ${pettorale}${nome ? ' (' + nome + ')' : ''} → ${tempoStringa}`,
      riga: rigaTrovata,
      nome: nome
    };
  } catch (e) {
    return { ok: false, msg: `❌ Errore: ${e.message}` };
  }
}
