"use client";

import { useState, useEffect } from "react";
import { FolderIcon } from "@heroicons/react/24/outline";
import * as XLSX from "xlsx";

export default function Home() {
  const [fileName, setFileName] = useState<string | null>(null);
  const [outputFormat, setOutputFormat] = useState<"json" | "sql" | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<any[]>([]);
  const [hasConverted, setHasConverted] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string | null>(null);


  function parseCSV(text: string) {
    const lines = text.split("\n").filter(Boolean);
    if (lines.length < 2) return [];

    const headers = lines[0].split(",");

    return lines.slice(1).map((line) => {
      const values = line.split(",");
      const row: any = {};

      headers.forEach((h, i) => {
        row[h.trim()] = values[i]?.trim() ?? "";
      });

      return row;
    });
  }

  function parseXLSX(arrayBuffer: ArrayBuffer, sheetName?: string) {
    const workbook = XLSX.read(arrayBuffer, { type: "array" });

    const names = workbook.SheetNames;
    setSheetNames(names);

    const targetSheet = sheetName ?? names[0];
    setSelectedSheet(targetSheet);

    const worksheet = workbook.Sheets[targetSheet];
    return XLSX.utils.sheet_to_json(worksheet);
  }


  function downloadFile(content: string, fileName: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  }

  function generateSQL(data: any[]) {
    if (!data.length) return "";

    const columns = Object.keys(data[0]);

    const createTable = `
CREATE TABLE data (
${columns.map((c) => `  ${c} VARCHAR(255)`).join(",\n")}
);
`;

    const values = data
      .map(
        (row) =>
          `(${columns.map((c) => `'${row[c]}'`).join(", ")})`
      )
      .join(",\n");

    return (
      createTable +
      `
INSERT INTO data (${columns.join(", ")})
VALUES
${values};
`
    );
  }

  function handleDroppedFile(droppedFile: File) {
    setFile(droppedFile);
    setFileName(droppedFile.name);

    setParsedData([]);
    setHasConverted(false);
    setOutputFormat(null);
    setError(null);
  }

  useEffect(() => {
    if (!file) return;
    if (!file.name.endsWith(".xlsx")) return;
    if (!selectedSheet) return;

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const rows = parseXLSX(
          e.target?.result as ArrayBuffer,
          selectedSheet
        );

        if (!rows.length) return;

        setParsedData(rows);
        setHasConverted(true);
      } catch (err) {
        console.error(err);
      }
    };

    reader.readAsArrayBuffer(file);
  }, [selectedSheet]);

  return (
    <main className="min-h-screen bg-black text-white flex flex-col">
      <header className="p-6 m-10">
        <h1 className="text-5xl font-semibold text-center">SheetShift</h1>
        <p className="text-xl text-center text-zinc-400">
          Convert your spreadsheets to JSON or SQL
        </p>
      </header>

      <div className="flex items-center justify-center">
        <div className="bg-zinc-900 rounded-xl p-8 w-full border border-zinc-300 max-w-md text-center">

          <h2 className="text-2xl font-semibold mb-2 flex items-center justify-center gap-2">
            <FolderIcon className="w-7 h-7" />
            Upload files
          </h2>

          <p className="text-sm text-zinc-400 mb-4">
            Select and upload the files of your choice
          </p>

          <label
            className="border-2 border-dashed border-zinc-700 rounded-lg p-6 cursor-pointer hover:border-zinc-300 transition block"
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();

              const droppedFile = e.dataTransfer.files?.[0];
              if (droppedFile) {
                handleDroppedFile(droppedFile);
              }
            }}
          >
            <input
              type="file"
              accept=".csv,.xlsx"
              className="hidden"
              onChange={(e) => {
                const selectedFile = e.target.files?.[0];
                if (selectedFile) {
                  handleDroppedFile(selectedFile);
                }
              }}
            />


            <p className="text-sm text-zinc-300">
              Drag and drop files here or click to browse
            </p>
            <p className="text-xs text-zinc-500 mt-2">
              Supported format: CSV, XLSX
            </p>

            {fileName && (
              <p className="text-sm text-zinc-400 mt-4">
                Selected file: <span className="text-white">{fileName}</span>
              </p>
            )}
          </label>

          {file?.name.endsWith(".xlsx") && sheetNames.length > 0 && (
            <div className="mt-4 text-left">
              <label className="text-sm text-zinc-400 mb-1 block">
                Select sheet
              </label>
              <select
                value={selectedSheet ?? ""}
                onChange={(e) => setSelectedSheet(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm"
              >
                {sheetNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {fileName && (
            <div className="flex gap-4 mt-6 justify-center">
              <button
                onClick={() => setOutputFormat("json")}
                className={`px-4 py-2 rounded-lg border text-sm transition ${
                  outputFormat === "json"
                    ? "bg-white text-black"
                    : "border-zinc-600 hover:bg-zinc-700"
                }`}
              >
                JSON
              </button>

              <button
                onClick={() => setOutputFormat("sql")}
                className={`px-4 py-2 rounded-lg border text-sm transition ${
                  outputFormat === "sql"
                    ? "bg-white text-black"
                    : "border-zinc-600 hover:bg-zinc-700"
                }`}
              >
                SQL
              </button>
            </div>
          )}

          {fileName && outputFormat && (
            <div className="mt-6 flex justify-center">
              <button
                disabled={isConverting}
                onClick={() => {
                  if (!file) return;

                  setIsConverting(true);
                  setError(null);

                  const reader = new FileReader();

                  reader.onload = (e) => {
                    try {
                      let rows: any[] = [];

                      if (file.name.endsWith(".csv")) {
                        rows = parseCSV(e.target?.result as string);
                      } else {
                        rows = parseXLSX(e.target?.result as ArrayBuffer);
                      }

                      if (!rows.length) throw new Error("No data found");

                      setParsedData(rows);
                      setHasConverted(true);
                    } catch (err: any) {
                      setError(err.message);
                    } finally {
                      setIsConverting(false);
                    }
                  };

                  if (file.name.endsWith(".xlsx")) {
                    reader.readAsArrayBuffer(file);
                  } else {
                    if (file.name.endsWith(".xlsx")) {
                    reader.readAsArrayBuffer(file);
                  } else {
                    reader.readAsText(file);
                  }
                  }
                }}
                className={`px-6 py-2 rounded-lg font-medium transition
                  ${isConverting
                    ? "bg-zinc-600 cursor-not-allowed"
                    : "bg-white text-black hover:bg-zinc-300"}
                `}
              >
                {isConverting ? "Converting..." : "Convert"}
              </button>
            </div>
          )}

          {hasConverted && (
            <div className="mt-4 flex justify-center gap-4">
              {outputFormat === "json" && (
                <button
                  onClick={() =>
                    downloadFile(
                      JSON.stringify(parsedData, null, 2),
                      "sheetshift.json",
                      "application/json"
                    )
                  }
                  className="px-4 py-2 rounded bg-zinc-700 hover:bg-zinc-600"
                >
                  Download JSON
                </button>
              )}

              {outputFormat === "sql" && (
                <button
                  onClick={() =>
                    downloadFile(
                      generateSQL(parsedData),
                      "sheetshift.sql",
                      "text/sql"
                    )
                  }
                  className="px-4 py-2 rounded bg-zinc-700 hover:bg-zinc-600"
                >
                  Download SQL
                </button>
              )}
            </div>
          )}

          {parsedData.length > 0 && outputFormat === "json" && (
            <div className="mt-6 text-left">
              <p className="text-sm text-zinc-400 mb-2">Preview (JSON)</p>
              <pre className="text-xs bg-black/40 p-3 rounded overflow-x-auto">
                {JSON.stringify(parsedData.slice(0, 10), null, 2)}
              </pre>
            </div>
          )}

          {parsedData.length > 0 && outputFormat === "sql" && (
            <div className="mt-6 text-left">
              <p className="text-sm text-zinc-400 mb-2">Preview (SQL)</p>
              <pre className="text-xs bg-black/40 p-3 rounded overflow-x-auto">
{`CREATE TABLE data (
${Object.keys(parsedData[0]).map((k) => `  ${k} VARCHAR(255)`).join(",\n")}
);

INSERT INTO data (${Object.keys(parsedData[0]).join(", ")})
VALUES
${parsedData.slice(0, 10).map(
(row) => `(${Object.values(row).map(v => `'${v}'`).join(", ")})`
).join(",\n")};`}
              </pre>
            </div>
          )}

        </div>
      </div>
    </main>
  );
}
