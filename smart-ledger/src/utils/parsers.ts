import * as XLSX from 'xlsx';
import { createWorker } from 'tesseract.js';
import type { Transaction } from '../types';

// PDF.js worker setup
// Using CDN for worker to avoid complex bundler setup in SPA
const pdfjsWorkerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';

// Auto-categorize helper
export function autoCategorize(description: string, type: 'income' | 'expense'): string {
  const desc = description.toLowerCase();
  
  if (type === 'income') {
    if (desc.includes('급여') || desc.includes('월급') || desc.includes('pay')) return '급여';
    if (desc.includes('상여') || desc.includes('보너스')) return '보너스';
    if (desc.includes('이자') || desc.includes('배당') || desc.includes('주식')) return '금융소득';
    if (desc.includes('알바') || desc.includes('당근') || desc.includes('중고')) return '부업';
    return '기타 수입';
  } else {
    if (desc.includes('마트') || desc.includes('편의점') || desc.includes('식당') || desc.includes('푸드') || desc.includes('딜리버리') || desc.includes('배달') || desc.includes('카페') || desc.includes('스타벅스') || desc.includes('커피') || desc.includes('베이커리') || desc.includes('요리')) return '식비';
    if (desc.includes('버스') || desc.includes('지하철') || desc.includes('택시') || desc.includes('주유') || desc.includes('오일') || desc.includes('하이패스') || desc.includes('철도') || desc.includes('ktx') || desc.includes('대리')) return '교통비';
    if (desc.includes('쿠팡') || desc.includes('네이버페이') || desc.includes('11번가') || desc.includes('쇼핑') || desc.includes('백화점') || desc.includes('아울렛') || desc.includes('옷') || desc.includes('의류') || desc.includes('패션')) return '쇼핑';
    if (desc.includes('월세') || desc.includes('관리비') || desc.includes('전기') || desc.includes('가스') || desc.includes('수도') || desc.includes('인터넷') || desc.includes('통신') || desc.includes('sk텔레콤') || desc.includes('kt') || desc.includes('lgu')) return '주거/통신';
    if (desc.includes('병원') || desc.includes('약국') || desc.includes('치과') || desc.includes('내과') || desc.includes('의원') || desc.includes('헬스') || desc.includes('피트니스')) return '의료/건강';
    if (desc.includes('보험') || desc.includes('적금') || desc.includes('대출') || desc.includes('수수료')) return '금융/보험';
    if (desc.includes('영화') || desc.includes('넷플릭스') || desc.includes('유튜브') || desc.includes('티켓') || desc.includes('게임') || desc.includes('노래방') || desc.includes('여행') || desc.includes('호텔') || desc.includes('콘서트')) return '문화/여가';
    return '기타 지출';
  }
}

// 1. Excel Parser
export async function parseExcelFile(file: File): Promise<Partial<Transaction>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        // Convert to JSON array of arrays or objects
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        if (jsonData.length === 0) {
          resolve([]);
          return;
        }

        // Find headers
        const headerRowIndex = 0; // Assume first row contains headers
        const headers = jsonData[headerRowIndex].map(h => String(h).trim().toLowerCase());

        let dateIdx = -1;
        let descIdx = -1;
        let amountIdx = -1;
        let typeIdx = -1;
        let incomeIdx = -1; // Specific column for incomes
        let expenseIdx = -1; // Specific column for expenses

        headers.forEach((header, index) => {
          if (header.includes('날짜') || header.includes('일자') || header.includes('date') || header.includes('일시')) {
            if (dateIdx === -1) dateIdx = index;
          }
          if (header.includes('내역') || header.includes('적요') || header.includes('내용') || header.includes('가맹점') || header.includes('사용처') || header.includes('description') || header.includes('상호') || header.includes('구분')) {
            if (descIdx === -1) descIdx = index;
          }
          if (header.includes('금액') || header.includes('amount') || header.includes('거래금액') || header.includes('원')) {
            if (amountIdx === -1) amountIdx = index;
          }
          if (header.includes('출금') || header.includes('지출') || header.includes('expense') || header.includes('쓴돈')) {
            expenseIdx = index;
          }
          if (header.includes('입금') || header.includes('수입') || header.includes('income') || header.includes('번돈')) {
            incomeIdx = index;
          }
          if (header.includes('유형') || header.includes('분류') || header.includes('type') || header.includes('수지')) {
            typeIdx = index;
          }
        });

        // Fallback index mappings if not matched
        if (dateIdx === -1) dateIdx = 0;
        if (descIdx === -1) descIdx = Math.min(1, headers.length - 1);
        if (amountIdx === -1) {
          if (expenseIdx !== -1) amountIdx = expenseIdx;
          else if (incomeIdx !== -1) amountIdx = incomeIdx;
          else amountIdx = Math.min(2, headers.length - 1);
        }

        const transactions: Partial<Transaction>[] = [];

        // Parse data rows
        for (let i = headerRowIndex + 1; i < jsonData.length; i++) {
          const row = jsonData[i];
          if (!row || row.length === 0) continue;

          let rawDate = row[dateIdx];
          let rawDesc = row[descIdx];
          let rawAmount = 0;
          let type: 'income' | 'expense' = 'expense';

          if (!rawDate || !rawDesc) continue;

          // Process Date
          let dateStr = '';
          if (typeof rawDate === 'number') {
            // Excel serial date number
            const dateObj = XLSX.SSF.parse_date_code(rawDate);
            const y = dateObj.y;
            const m = String(dateObj.m).padStart(2, '0');
            const d = String(dateObj.d).padStart(2, '0');
            dateStr = `${y}-${m}-${d}`;
          } else {
            // String date: clean and try to format YYYY-MM-DD
            const cleaned = String(rawDate).replace(/[^0-9\-./\s]/g, '').trim();
            const parts = cleaned.split(/[-./\s]+/);
            if (parts.length >= 3) {
              let y = parts[0];
              if (y.length === 2) y = '20' + y;
              const m = parts[1].padStart(2, '0');
              const d = parts[2].padStart(2, '0');
              dateStr = `${y}-${m}-${d}`;
            } else {
              dateStr = new Date().toISOString().split('T')[0]; // fallback to today
            }
          }

          // Process Amount & Type
          if (expenseIdx !== -1 && row[expenseIdx] !== undefined && row[expenseIdx] !== null && String(row[expenseIdx]).trim() !== '') {
            rawAmount = Math.abs(parseFloat(String(row[expenseIdx]).replace(/[^0-9.-]/g, '')) || 0);
            type = 'expense';
          } else if (incomeIdx !== -1 && row[incomeIdx] !== undefined && row[incomeIdx] !== null && String(row[incomeIdx]).trim() !== '') {
            rawAmount = Math.abs(parseFloat(String(row[incomeIdx]).replace(/[^0-9.-]/g, '')) || 0);
            type = 'income';
          } else {
            const val = parseFloat(String(row[amountIdx]).replace(/[^0-9.-]/g, '')) || 0;
            rawAmount = Math.abs(val);
            if (val < 0) {
              type = 'expense';
            } else if (typeIdx !== -1 && row[typeIdx]) {
              const typeStr = String(row[typeIdx]).toLowerCase();
              if (typeStr.includes('수입') || typeStr.includes('입금') || typeStr.includes('income')) {
                type = 'income';
              }
            }
          }

          if (rawAmount === 0) continue; // Skip zero transactions

          const description = String(rawDesc).trim();
          transactions.push({
            date: dateStr,
            description,
            amount: rawAmount,
            type,
            category: autoCategorize(description, type),
            paymentMethod: type === 'expense' ? '체크카드' : '계좌이체',
            sourceFile: file.name
          });
        }

        resolve(transactions);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

// 2. PDF Parser (Loads pdfjs-dist asynchronously to avoid bundler issues)
export async function parsePdfFile(file: File): Promise<Partial<Transaction>[]> {
  // Dynamic import pdfjsLib from global window or import it
  const pdfjsLib = (window as any)['pdfjs-dist/build/pdf'];
  if (!pdfjsLib) {
    throw new Error('PDF.js library is not loaded properly. Please try again.');
  }
  
  pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorkerSrc;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const typedarray = new Uint8Array(e.target?.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument({ data: typedarray }).promise;
        const transactions: Partial<Transaction>[] = [];
        let allTextLines: string[] = [];

        // Loop pages
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          const textContent = await page.getTextContent();
          
          // Join elements line by line or string by string
          // We can group text items by their Y coordinate to construct lines
          const items = textContent.items as any[];
          const linesMap: { [y: number]: any[] } = {};
          
          items.forEach(item => {
            const y = Math.round(item.transform[5]); // Y coordinate
            if (!linesMap[y]) linesMap[y] = [];
            linesMap[y].push(item);
          });

          // Sort lines from top to bottom
          const sortedY = Object.keys(linesMap).map(Number).sort((a, b) => b - a);
          const lines = sortedY.map(y => {
            // Sort items in a line from left to right
            return linesMap[y]
              .sort((a, b) => a.transform[4] - b.transform[4])
              .map(item => item.str)
              .join(' ');
          });

          // Clean empty lines
          const textLines = lines.filter(l => l.trim().length > 0);
          allTextLines = allTextLines.concat(textLines);

          // Standard parsing using RegEx on lines
          // Standard Receipt/Bank statement lines typically contain:
          // [Date YYYY.MM.DD or MM.DD] [Merchant/Desc] [Amount with comma]
          const dateRegex = /(\d{4}[-/.]\d{2}[-/.]\d{2})|(\d{2}[-/.]\d{2})/;

          textLines.forEach(line => {
            const dateMatch = line.match(dateRegex);
            if (!dateMatch) return;

            // Extract Date
            let dateStr = dateMatch[0].replace(/\./g, '-'); // YYYY.MM.DD -> YYYY-MM-DD
            if (dateStr.length === 5) { // MM-DD
              dateStr = `${new Date().getFullYear()}-${dateStr}`;
            }

            // Find all numbers that look like currency (3 digits or more with optional commas)
            // Skip the date part to avoid matching year/month/day
            const lineWithoutDate = line.replace(dateMatch[0], '');
            const numbers = lineWithoutDate.match(/\b\d{1,3}(,\d{3})+\b|\b\d{4,9}\b/g) || [];
            
            if (numbers.length > 0) {
              // Usually the last or second to last number is the transaction amount (excluding balance)
              // Let's filter out numbers that matches times like 14:32:00
              const cleanNumbers = numbers.filter(num => {
                const val = parseInt(num.replace(/,/g, ''));
                return val > 100 && val < 50000000; // sensible amount ranges
              });

              if (cleanNumbers.length > 0) {
                // In typical bank statements, 출금액(Expense) or 입금액(Income) comes first
                // Let's assume the first matching sensible number is the primary amount
                const amountVal = parseInt(cleanNumbers[0].replace(/,/g, ''));
                
                // Deduce description: remove date and numbers from the line
                let desc = lineWithoutDate;
                cleanNumbers.forEach(n => { desc = desc.replace(n, ''); });
                desc = desc.replace(/원|KRW|USD/g, '').replace(/[:\-]/g, '').replace(/\s+/g, ' ').trim();
                
                // Basic Income/Expense check
                let type: 'income' | 'expense' = 'expense';
                if (line.includes('입금') || line.includes('이자') || line.includes('급여')) {
                  type = 'income';
                }

                if (desc.length > 1 && amountVal > 0) {
                  transactions.push({
                    date: dateStr,
                    description: desc,
                    amount: amountVal,
                    type,
                    category: autoCategorize(desc, type),
                    paymentMethod: type === 'expense' ? '계좌이체' : '계좌이체',
                    sourceFile: file.name
                  });
                }
              }
            }
          });
        }

        // If simple regex line parsing failed, return single fallback entry from whole text
        if (transactions.length === 0) {
          const fullText = allTextLines.join('\n');
          // Try to search for single receipt structures
          const totalMatch = fullText.match(/(합계|결제금액|합계금액|대상금액|결제원금)\s*[:]*\s*([0-9,]+)/i);
          const dateMatch = fullText.match(/일\s*시|일\s*자|날\s*짜|거래일\s*[:]*\s*(\d{4}[-/.]\d{2}[-/.]\d{2})/i);
          const titleMatch = allTextLines[0] || 'PDF 가계부 내역';

          if (totalMatch) {
            const amount = parseInt(totalMatch[2].replace(/,/g, ''));
            const dateStr = dateMatch ? dateMatch[1].replace(/\./g, '-') : new Date().toISOString().split('T')[0];
            
            transactions.push({
              date: dateStr,
              description: titleMatch.substring(0, 30).trim(),
              amount,
              type: 'expense',
              category: autoCategorize(titleMatch, 'expense'),
              paymentMethod: '체크카드',
              sourceFile: file.name
            });
          }
        }

        resolve(transactions);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(file);
  });
}

// 3. Image OCR Parser (Tesseract.js)
export async function parseImageFileLocal(file: File): Promise<Partial<Transaction>[]> {
  const worker = await createWorker('kor+eng');
  
  try {
    const imageURL = URL.createObjectURL(file);
    const ret = await worker.recognize(imageURL);
    URL.revokeObjectURL(imageURL);
    
    const text = ret.data.text;
    const textLines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
    
    // Parse Receipt Text
    // Search for Date
    const dateRegex = /(\d{4}[-/.]\d{2}[-/.]\d{2})|(\d{2}[-/.]\d{2})/;
    let dateStr = new Date().toISOString().split('T')[0]; // default
    
    for (const line of textLines) {
      const match = line.match(dateRegex);
      if (match) {
        dateStr = match[0].replace(/\./g, '-');
        if (dateStr.length === 5) dateStr = `${new Date().getFullYear()}-${dateStr}`;
        break;
      }
    }

    // Search for Merchant (Usually in the first 3 lines)
    let merchant = '이미지 영수증';
    const invalidMerchants = ['영수증', '신용카드', '매출', '고객', '승인', '일시', '금액'];
    for (let i = 0; i < Math.min(4, textLines.length); i++) {
      const line = textLines[i];
      const isInvalid = invalidMerchants.some(word => line.includes(word));
      if (!isInvalid && line.length > 2 && line.length < 20) {
        merchant = line;
        break;
      }
    }

    // Search for Amount
    let amount = 0;
    // Common Korean keywords for Total Amount
    const amountKeywords = ['합계', '결제금액', '합계금액', '승인금액', '받을금액', '금액', 'total', 'amount', 'pay'];
    
    for (let i = 0; i < textLines.length; i++) {
      const line = textLines[i].toLowerCase();
      const hasKeyword = amountKeywords.some(kw => line.includes(kw));
      
      if (hasKeyword) {
        // Look for number in this line or next line
        const numbers = line.match(/\b\d{1,3}(,\d{3})+\b|\b\d{4,9}\b/g) || [];
        if (numbers.length > 0) {
          amount = parseInt(numbers[numbers.length - 1].replace(/,/g, ''));
          break;
        }
        
        // Check next line
        const nextLine = textLines[i + 1];
        if (nextLine) {
          const nextLineNumbers = nextLine.match(/\b\d{1,3}(,\d{3})+\b|\b\d{4,9}\b/g) || [];
          const firstNum = nextLineNumbers[0];
          if (firstNum) {
            amount = parseInt(firstNum.replace(/,/g, ''));
            break;
          }
        }
      }
    }

    // Fallback: search for largest number in the document (receipt totals are usually the largest)
    if (amount === 0) {
      let maxNum = 0;
      textLines.forEach(line => {
        const numbers = line.match(/\b\d{1,3}(,\d{3})+\b|\b\d{4,9}\b/g) || [];
        numbers.forEach(num => {
          const val = parseInt(num.replace(/,/g, ''));
          // Avoid matching zipcodes, phone numbers or card numbers
          if (val > maxNum && val < 10000000 && !line.includes('전화') && !line.includes('카드번호')) {
            maxNum = val;
          }
        });
      });
      amount = maxNum;
    }

    await worker.terminate();

    if (amount > 0) {
      return [{
        date: dateStr,
        description: merchant,
        amount,
        type: 'expense',
        category: autoCategorize(merchant, 'expense'),
        paymentMethod: '체크카드',
        sourceFile: file.name
      }];
    }
    
    return [];
  } catch (err) {
    await worker.terminate();
    throw err;
  }
}

// 4. Gemini AI OCR Parser
export async function parseImageFileGemini(file: File, apiKey: string): Promise<Partial<Transaction>[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        if (!reader.result) {
          reject(new Error('파일 읽기 결과가 비어있습니다.'));
          return;
        }
        const base64Data = (reader.result as string).split(',')[1];
        
        const prompt = `
          You are an expert OCR and receipt analyzing system. 
          Analyze the attached receipt image and extract transaction data.
          
          You MUST respond with a valid JSON array of transaction objects.
          Do NOT wrap the response in markdown blocks like \`\`\`json \`\`\`. Output ONLY the raw JSON string.
          Each transaction object in the array MUST contain:
          - date: String (format: "YYYY-MM-DD", search for date/time of payment. If year is missing, use ${new Date().getFullYear()})
          - description: String (the name of the merchant/store/place. Clean and natural name)
          - amount: Number (the total payment amount as a clean integer without commas or currency symbols)
          - type: String (either "expense" or "income". Receipts are usually "expense")
          - category: String (MUST be one of: "식비", "교통비", "쇼핑", "주거/통신", "의료/건강", "금융/보험", "문화/여가", "기타 지출")
          - paymentMethod: String (Choose one from: "신용카드", "체크카드", "계좌이체", "현금", "기타")
          
          If there are multiple individual receipts in one image, parse them into multiple objects. Otherwise, return a single object inside the array.
          If you cannot find any receipt data, return an empty array [].
        `;

        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: file.type,
                      data: base64Data
                    }
                  }
                ]
              }
            ],
            generationConfig: {
              responseMimeType: "application/json"
            }
          })
        });

        if (!response.ok) {
          const errText = await response.text();
          throw new Error(`Gemini API Error: ${response.status} - ${errText}`);
        }

        const resData = await response.json();
        const jsonText = resData.candidates?.[0]?.content?.parts?.[0]?.text;
        
        if (!jsonText) {
          throw new Error('Gemini API did not return any parseable content.');
        }

        // Clean JSON text just in case Gemini wrapped it
        const cleanJsonText = jsonText.trim().replace(/^```json\s*/i, '').replace(/```$/, '').trim();
        const result = JSON.parse(cleanJsonText);
        
        if (Array.isArray(result)) {
          resolve(result.map(t => ({
            ...t,
            sourceFile: file.name
          })));
        } else if (result && typeof result === 'object') {
          resolve([{
            ...result,
            sourceFile: file.name
          }]);
        } else {
          resolve([]);
        }
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
