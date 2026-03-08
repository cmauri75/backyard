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
    .addItem('Apri cronometro gara', 'showGaraSidebar')
    .addToUi();
}

/**
 * Apre il cronometro gara come dialog modale.
 * Il dialog (a differenza della sidebar) riceve il permesso microfono dal browser.
 */
function showGaraSidebar() {
  const html = HtmlService.createHtmlOutputFromFile('Gara')
    .setTitle('🏁 Cronometro Gara')
    .setWidth(400)
    .setHeight(700);
  SpreadsheetApp.getUi().showModalDialog(html, '🏁 Cronometro Backyard');
}

// ============================================================
//  Funzioni MODALITÀ GARA
// ============================================================

/**
 * Restituisce le intestazioni delle colonne (riga 1) per capire
 * quante tappe ci sono e quali sono già configurate.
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
