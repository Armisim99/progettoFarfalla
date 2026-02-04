import { BaselineInsert } from "@/types/baseline";

export type Separator = ',' | ';';

// Utility per convertire un array di oggetti in una stringa CSV
export const convertToCsv = (data: any[], columns: string[], separator: Separator = ','): string => {
  if (data.length === 0) return "";

  // Crea l'intestazione
  const header = columns.join(separator);
  
  // Crea le righe
  const rows = data.map(row => 
    columns.map(col => {
      let value = row[col] === null || row[col] === undefined ? "" : String(row[col]);
      // Escape delle doppie virgolette e wrapping se necessario
      value = value.replace(/"/g, '""');
      // Check if wrapping is needed based on the chosen separator
      if (value.includes(separator) || value.includes('\n') || value.includes('"')) {
        value = `"${value}"`;
      }
      return value;
    }).join(separator)
  );

  return [header, ...rows].join("\n");
};

// Utility per avviare il download del file CSV
export const downloadCsv = (csvString: string, filename: string) => {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

// Utility per parsare una stringa CSV in un array di oggetti BaselineInsert
export const parseCsv = (csvString: string, separator: Separator = ','): BaselineInsert[] => {
  const lines = csvString.trim().split('\n');
  if (lines.length < 2) return [];

  // Intestazione: normalizza per la corrispondenza
  const header = lines[0].split(separator).map(h => h.trim().toLowerCase().replace(/ /g, '_'));
  const data: BaselineInsert[] = [];

  // Chiavi attese (devono corrispondere a BaselineInsert)
  const expectedKeys: (keyof BaselineInsert)[] = [
    "company", "hostname", "service", "ip_address", "operating_system", 
    "site", "env", "patch_owner", "patch_policy", "patch_frequency", 
    "patch_day", "patch_timeframe", "asset_id"
  ];

  // Mappa le chiavi attese agli indici delle colonne CSV
  const headerIndices = new Map<keyof BaselineInsert, number>();
  expectedKeys.forEach(key => {
      const normalizedKey = key.toLowerCase().replace(/_/g, '');
      const headerIndex = header.findIndex(h => h.toLowerCase().replace(/_/g, '') === normalizedKey);
      if (headerIndex !== -1) {
          headerIndices.set(key, headerIndex);
      }
  });

  if (headerIndices.size !== expectedKeys.length) {
      const missingKeys = expectedKeys.filter(key => !headerIndices.has(key));
      throw new Error("Il file CSV non contiene tutte le colonne richieste. Mancanti: " + missingKeys.join(', '));
  }

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // Parsing: split per il separatore fornito
    const values = line.split(separator); 
    
    const row: Partial<BaselineInsert> = {};
    let isValidRow = true;

    expectedKeys.forEach((key) => {
        const csvIndex = headerIndices.get(key);
        
        if (csvIndex !== undefined && values[csvIndex] !== undefined) {
            let value = values[csvIndex].trim();
            // Rimuovi le virgolette esterne se presenti (gestione base)
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.substring(1, value.length - 1).replace(/""/g, '"');
            }
            (row as any)[key] = value;
        } else {
            // Se un campo richiesto è mancante, la riga non è valida
            isValidRow = false;
        }
    });

    if (isValidRow && Object.keys(row).length === expectedKeys.length) {
        data.push(row as BaselineInsert);
    } else {
        // Ignora righe non valide
        console.warn(`Skipping invalid row ${i + 1}:`, row);
    }
  }

  return data;
};