// Google Apps Script 後端程式碼 (v2 - Fixes)
// 請將此程式碼複製到你的 Google Sheets > 擴充功能 > Apps Script 中 (覆蓋原本內容)

const SHEET_ID = SpreadsheetApp.getActiveSpreadsheet().getId();
const QUESTION_SHEET_NAME = '題目';
const ANSWER_SHEET_NAME = '回答';

function doGet(e) {
  const result = getQuestions(e.parameter.count || 5);
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const result = saveScore(data);
    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function getQuestions(count) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(QUESTION_SHEET_NAME);
  const rows = sheet.getDataRange().getValues();
  // Check if we have enough rows
  if (rows.length < 2) return { status: 'error', message: 'No questions found in sheet' };

  const headers = rows[0]; 
  const data = rows.slice(1); 
  
  // Randomly select 'count' questions
  const shuffled = data.sort(() => 0.5 - Math.random());
  const selected = shuffled.slice(0, count);
  
  const formatted = selected.map(row => ({
    id: row[0],
    question: row[1],
    options: {
      A: row[2],
      B: row[3],
      C: row[4],
      D: row[5]
    },
    answer: row[6] 
  }));
  
  return { status: 'success', questions: formatted };
}

function saveScore(data) {
  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(ANSWER_SHEET_NAME);
  
  // Using LockService to prevent race conditions during concurrent writes
  const lock = LockService.getScriptLock();
  try {
      lock.waitLock(10000); // Wait up to 10 seconds for other processes
  } catch (e) {
      return { status: 'error', message: 'Server busy, could not save score.' };
  }

  // Search for existing user
  const textFinder = sheet.createTextFinder(data.id);
  const match = textFinder.matchEntireCell(true).findNext();
  
  const timestamp = new Date();
  
  if (match) {
    // Update existing user
    const row = match.getRow();  
    const range = sheet.getRange(row, 1, 1, 7);
    const values = range.getValues()[0];
    
    // Indices (0-based in array, 1-based in Sheet columns):
    // 0: ID
    // 1: Play Count (Col 2)
    // 2: Total Score (Col 3)
    // 3: Max Score (Col 4)
    // 4: First Pass Score (Col 5)
    // 5: Attempts (Col 6)
    // 6: Time (Col 7)

    let playCount = (parseInt(values[1]) || 0) + 1;
    let totalScore = (parseFloat(values[2]) || 0) + data.score;
    let maxScore = Math.max((parseFloat(values[3]) || 0), data.score);
    let firstPassScore = values[4];
    let attemptsToPass = values[5];
    
    // Check if firstPassScore is empty (handle null, undefined, empty string)
    const isFirstPassEmpty = (firstPassScore === '' || firstPassScore === null || firstPassScore === undefined);

    // Logic for first pass: If passed NOW, and never passed before
    if (data.passed && isFirstPassEmpty) {
      firstPassScore = data.score;
      attemptsToPass = playCount;
    }

    // Update cells
    sheet.getRange(row, 2).setValue(playCount);
    sheet.getRange(row, 3).setValue(totalScore);
    sheet.getRange(row, 4).setValue(maxScore);
    
    // Only update these if they changed to avoid overwriting with empty
    if (data.passed && isFirstPassEmpty) {
        sheet.getRange(row, 5).setValue(firstPassScore);
        sheet.getRange(row, 6).setValue(attemptsToPass);
    }
    
    sheet.getRange(row, 7).setValue(timestamp);
    
  } else {
    // New user
    const newRow = [
      data.id,
      1,
      data.score,
      data.score,
      data.passed ? data.score : '',
      data.passed ? 1 : '',
      timestamp
    ];
    sheet.appendRow(newRow);
  }
  
  SpreadsheetApp.flush(); // Force write
  lock.releaseLock();
  
  return { status: 'success' };
}
