|| SheetShiftSheetShift is a lightweight, client-side web utility designed to bridge the gap between spreadsheets and development-ready data. It converts CSV and XLSX files into JSON or SQL formats instantly.The core philosophy of SheetShift is privacy and speed: your data never leaves your browser. No backend, no server uploads, no privacy concerns.

|| Features
Zero Server Latency: Processing happens entirely in the browser using SheetJS.
Drag & Drop: Intuitive file upload interface.
Multi-Sheet Support: Seamlessly toggle between different sheets in an .xlsx workbook.
Live Preview: Inspect your converted data before hitting the download button.
Format Flexibility: \* JSON: Clean object-based output.
--------------------\* SQL: Generates CREATE TABLE and INSERT INTO statements.
Auto-Reparsing: Switching sheets or formats updates the preview in real-time.

|| Supported Conversions
Input Format----------------Output Format---------------Ideal Use Case
.csv------------------------JSON, SQL-------------------Quick data migrations & API mocking.
.xlsx-----------------------JSON, SQL-------------------Handling complex enterprise workbooks.

|| Getting Started
Prerequisites
. Node.js (Latest LTS recommended)
. npm or yarn

Installation
Clone the repository: git clone https://github.com/Faithful-Andre/sheetshift.git
cd sheetshift

Install dependencies: npm install

Run the development server: npm run dev

Open in browser: Visit http://localhost:3000 to see the app in action.

|| How It Works
Upload: Click the upload area or drag your .csv or .xlsx file into the zone.

Configure:
. Select your target output (JSON or SQL).
. If using an Excel file with multiple sheets, use the dropdown menu to select the specific sheet you need.

Convert: The app parses the data immediately.

Review: Use the scrollable preview window to verify the data structure.

Download: Click Download to save your new file.

|| Project Structure
Plaintextapp/
└─ page.tsx-------# Core logic: Parsing, state management, and UI
public/-----------# Static assets
components/-------# (Optional) Future UI components

|| Current LimitationsTo keep the project lightweight and educational, the following limitations currently apply:
. Basic CSV Parsing: Does not currently support complex escaped values or quoted commas.

Static SQL Types: SQL generation defaults to VARCHAR(255) for all columns.

No File Size Caps: Large files (e.g., 50MB+) may cause browser performance lag.

|| Future Roadmap
[ ] Advanced CSV parsing (quoted value support).
[ ] Intelligent column type detection for SQL (INT, BOOLEAN, etc.).
[ ] Custom table name inputs for SQL generation.
[ ] Bulk download for multi-sheet workbooks.

|| License
Distributed under the MIT License. See LICENSE for more information.
