
/*
  IMPORTANT: TO FIX "FAILED TO FETCH" ERRORS & SAVE ALL DATA
  You must update your Google Apps Script to handle GET requests and the new fields.
  
  Copy and paste the following code into your Google Apps Script editor:

  ```javascript
  function doGet(e) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var rows = sheet.getDataRange().getValues();
    var data = [];
    
    // Skip header row (i = 1)
    for (var i = 1; i < rows.length; i++) {
      var row = rows[i];
      if (row[0]) { // Ensure ID exists
        data.push({
          id: row[0],
          created_at: row[1],
          input_text: row[2],
          hindi: row[3],
          hinglish: row[4],
          casual_hinglish: row[5] || "",
          tamil: row[6],
          english_gloss: row[7],
          dissection: row[8],
          isStarred: row[9]
        });
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  }

  function doPost(e) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var rawData = e.postData.contents;
    var jsonData = JSON.parse(rawData);
    
    if (jsonData.action === "add_row") {
      var d = jsonData.data;
      // Appending row: ID, Date, Input, Hindi, Hinglish, Casual, Tamil, Gloss, JSON, Starred
      sheet.appendRow([
        d.id, 
        d.created_at, 
        d.input_text, 
        d.hindi, 
        d.hinglish,
        d.casual_hinglish || "", // Added Casual Hinglish field
        d.tamil, 
        d.english_gloss, 
        d.dissection, 
        d.is_starred
      ]);
      return ContentService.createTextOutput("Success");
    }
    
    return ContentService.createTextOutput("Unknown Action");
  }
  ```
  
  After pasting, click "Deploy" > "New Deployment" > Ensure "Anyone" has access > "Deploy".
*/

import { LanguageEntry } from "../types";

const LOCAL_STORAGE_KEY = 'linguist_flow_entries';
const SHEETS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzad49cwKIkwNgzbFVk4CerHuKhy2Xuv9_vJUDzpweb_5iEk7pI4pOsjWj_uMKA1TlU/exec';

// --- Local Storage Helpers ---

export const getLocalEntries = (): LanguageEntry[] => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  if (!data) return [];
  
  try {
    const parsed = JSON.parse(data);
    // Sanitize data on load to ensure dissection is an array
    return Array.isArray(parsed) ? parsed.map(sanitizeEntry) : [];
  } catch (e) {
    console.error("Local storage corrupted", e);
    return [];
  }
};

export const saveLocalEntry = (entry: LanguageEntry) => {
  const entries = getLocalEntries();
  const updated = [sanitizeEntry(entry), ...entries];
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
  return updated;
};

export const updateLocalEntry = (updatedEntry: LanguageEntry) => {
  const entries = getLocalEntries();
  const index = entries.findIndex(e => e.id === updatedEntry.id);
  if (index !== -1) {
    entries[index] = sanitizeEntry(updatedEntry);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(entries));
  }
  return entries;
};

// Helper to ensure data integrity
const sanitizeEntry = (e: any): LanguageEntry => {
  let safeDissection = [];
  if (Array.isArray(e.dissection)) {
    safeDissection = e.dissection;
  } else if (typeof e.dissection === 'string') {
    try {
      const parsed = JSON.parse(e.dissection);
      safeDissection = Array.isArray(parsed) ? parsed : [];
    } catch {
      safeDissection = [];
    }
  }

  return {
    ...e,
    dissection: safeDissection,
    // Ensure boolean
    isStarred: e.isStarred === true || e.isStarred === 'true' || e.isStarred === 1
  };
};

// --- Google Sheets API Helpers ---

// FETCH all entries from Sheets
export const fetchEntriesFromSheets = async (): Promise<LanguageEntry[]> => {
  try {
    const response = await fetch(SHEETS_SCRIPT_URL, {
        method: 'GET',
        redirect: 'follow'
    });
    
    if (!response.ok) {
        console.warn("Sheets fetch status not OK:", response.status);
        throw new Error("Network response was not ok");
    }
    
    const text = await response.text();
    let data;
    try {
        data = JSON.parse(text);
    } catch (e) {
        console.warn("Failed to parse Sheets response as JSON.", text.slice(0, 100));
        return [];
    }
    
    // The Apps Script should return an array or { data: [...] }
    const entries = Array.isArray(data) ? data : (data?.data || []);
    
    return entries.map(sanitizeEntry);
  } catch (error) {
    console.error("Failed to fetch from sheets:", error);
    return [];
  }
};

// SAVE entry to Sheets
export const syncEntryToSheets = async (entry: LanguageEntry): Promise<boolean> => {
  try {
    const payload = JSON.stringify({
      action: 'add_row',
      data: {
        id: entry.id,
        created_at: entry.created_at,
        input_text: entry.input_text,
        hindi: entry.hindi,
        hinglish: entry.hinglish,
        casual_hinglish: entry.casual_hinglish || '',
        tamil: entry.tamil,
        english_gloss: entry.english_gloss,
        dissection: JSON.stringify(entry.dissection),
        is_starred: entry.isStarred
      }
    });

    await fetch(SHEETS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors', 
      headers: {
        'Content-Type': 'application/json',
      },
      body: payload,
    });

    return true;
  } catch (error) {
    console.error("Sheets Sync Error:", error);
    return false;
  }
};
