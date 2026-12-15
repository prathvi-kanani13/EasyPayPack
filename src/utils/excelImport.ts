const CRC_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        }
        table[i] = c >>> 0;
    }
    return table;
})();

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
    }
    return (crc ^ 0xffffffff) >>> 0;
}

function escapeXml(value: string): string {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function columnIndexToLetters(index: number): string {
    let col = "";
    let n = index + 1;
    while (n > 0) {
        const rem = (n - 1) % 26;
        col = String.fromCharCode(65 + rem) + col;
        n = Math.floor((n - 1) / 26);
    }
    return col;
}

function columnLettersToIndex(letters: string): number {
    let index = 0;
    for (let i = 0; i < letters.length; i++) {
        index = index * 26 + (letters.charCodeAt(i) - 64);
    }
    return index - 1;
}

function buildZipStore(files: Array<{ name: string; data: Uint8Array }>): Uint8Array {
    const encoder = new TextEncoder();
    const localParts: Uint8Array[] = [];
    const centralParts: Uint8Array[] = [];
    let offset = 0;

    for (const file of files) {
        const nameBytes = encoder.encode(file.name);
        const crc = crc32(file.data);
        const size = file.data.length;

        const localHeader = new Uint8Array(30 + nameBytes.length);
        const ldv = new DataView(localHeader.buffer);
        ldv.setUint32(0, 0x04034b50, true);
        ldv.setUint16(4, 20, true);
        ldv.setUint16(6, 0x0800, true); // UTF-8 filename flag
        ldv.setUint16(8, 0, true); // STORE (no compression)
        ldv.setUint16(10, 0, true);
        ldv.setUint16(12, 0x0021, true);
        ldv.setUint32(14, crc, true);
        ldv.setUint32(18, size, true);
        ldv.setUint32(22, size, true);
        ldv.setUint16(26, nameBytes.length, true);
        ldv.setUint16(28, 0, true);
        localHeader.set(nameBytes, 30);

        localParts.push(localHeader, file.data);

        const centralHeader = new Uint8Array(46 + nameBytes.length);
        const cdv = new DataView(centralHeader.buffer);
        cdv.setUint32(0, 0x02014b50, true);
        cdv.setUint16(4, 20, true);
        cdv.setUint16(6, 20, true);
        cdv.setUint16(8, 0x0800, true);
        cdv.setUint16(10, 0, true);
        cdv.setUint16(12, 0, true);
        cdv.setUint16(14, 0x0021, true);
        cdv.setUint32(16, crc, true);
        cdv.setUint32(20, size, true);
        cdv.setUint32(24, size, true);
        cdv.setUint16(28, nameBytes.length, true);
        cdv.setUint16(30, 0, true);
        cdv.setUint16(32, 0, true);
        cdv.setUint16(34, 0, true);
        cdv.setUint16(36, 0, true);
        cdv.setUint32(38, 0, true);
        cdv.setUint32(42, offset, true);
        centralHeader.set(nameBytes, 46);

        centralParts.push(centralHeader);
        offset += localHeader.length + size;
    }

    const centralOffset = offset;
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);

    const eocd = new Uint8Array(22);
    const edv = new DataView(eocd.buffer);
    edv.setUint32(0, 0x06054b50, true);
    edv.setUint16(4, 0, true);
    edv.setUint16(6, 0, true);
    edv.setUint16(8, files.length, true);
    edv.setUint16(10, files.length, true);
    edv.setUint32(12, centralSize, true);
    edv.setUint32(16, centralOffset, true);
    edv.setUint16(20, 0, true);

    const totalSize = offset + centralSize + eocd.length;
    const output = new Uint8Array(totalSize);
    let pos = 0;
    for (const part of localParts) {
        output.set(part, pos);
        pos += part.length;
    }
    for (const part of centralParts) {
        output.set(part, pos);
        pos += part.length;
    }
    output.set(eocd, pos);
    return output;
}

export function normalizeImportKey(key: string): string {
    return key.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function downloadSampleExcel(
    sampleFileName: string,
    sampleHeaders: string[],
    sampleRows: string[][] = []
) {
    const encoder = new TextEncoder();
    const allRows = [sampleHeaders, ...sampleRows];

    const sheetRowsXml = allRows
        .map((row, rowIndex) => {
            const rowNum = rowIndex + 1;
            const cellsXml = row
                .map((cell, colIndex) => {
                    const ref = `${columnIndexToLetters(colIndex)}${rowNum}`;
                    return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(cell ?? ""))}</t></is></c>`;
                })
                .join("");
            return `<row r="${rowNum}">${cellsXml}</row>`;
        })
        .join("");

    const contentTypesXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
        `<Default Extension="xml" ContentType="application/xml"/>` +
        `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
        `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` +
        `<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>` +
        `</Types>`;

    const rootRelsXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
        `</Relationships>`;

    const workbookXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets>` +
        `</workbook>`;

    const workbookRelsXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` +
        `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>` +
        `</Relationships>`;

    const stylesXml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts>` +
        `<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>` +
        `<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>` +
        `<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>` +
        `<cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs>` +
        `</styleSheet>`;

    const sheet1Xml =
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<sheetData>${sheetRowsXml}</sheetData>` +
        `</worksheet>`;

    const zipBytes = buildZipStore([
        { name: "[Content_Types].xml", data: encoder.encode(contentTypesXml) },
        { name: "_rels/.rels", data: encoder.encode(rootRelsXml) },
        { name: "xl/workbook.xml", data: encoder.encode(workbookXml) },
        { name: "xl/_rels/workbook.xml.rels", data: encoder.encode(workbookRelsXml) },
        { name: "xl/styles.xml", data: encoder.encode(stylesXml) },
        { name: "xl/worksheets/sheet1.xml", data: encoder.encode(sheet1Xml) },
    ]);

    const normalizedName = sampleFileName.toLowerCase().endsWith(".xlsx")
        ? sampleFileName
        : `${sampleFileName.replace(/\.[^.]+$/, "")}.xlsx`;

    const blobBuffer = zipBytes.buffer.slice(
        zipBytes.byteOffset,
        zipBytes.byteOffset + zipBytes.byteLength
    ) as ArrayBuffer;

    const blob = new Blob([blobBuffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = normalizedName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function inflateRaw(compressed: Uint8Array): Promise<Uint8Array> {
    const bufferSlice = compressed.buffer.slice(
        compressed.byteOffset,
        compressed.byteOffset + compressed.byteLength
    ) as ArrayBuffer;
    const stream = new Blob([bufferSlice])
        .stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
    const decompressedBuffer = await new Response(stream).arrayBuffer();
    return new Uint8Array(decompressedBuffer);
}

async function readZipEntries(buffer: ArrayBuffer): Promise<Map<string, string>> {
    const bytes = new Uint8Array(buffer);
    const view = new DataView(buffer);
    const decoder = new TextDecoder("utf-8");
    const entries = new Map<string, string>();

    let eocdOffset = -1;
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
            eocdOffset = i;
            break;
        }
    }
    if (eocdOffset === -1) {
        throw new Error("Invalid Excel (.xlsx) file.");
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true);
    let cdOffset = view.getUint32(eocdOffset + 16, true);

    for (let i = 0; i < totalEntries; i++) {
        if (view.getUint32(cdOffset, true) !== 0x02014b50) break;

        const method = view.getUint16(cdOffset + 10, true);
        const compressedSize = view.getUint32(cdOffset + 20, true);
        const nameLen = view.getUint16(cdOffset + 28, true);
        const extraLen = view.getUint16(cdOffset + 30, true);
        const commentLen = view.getUint16(cdOffset + 32, true);
        const localOffset = view.getUint32(cdOffset + 42, true);

        const entryName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
        cdOffset += 46 + nameLen + extraLen + commentLen;

        if (!entryName.toLowerCase().endsWith(".xml") && !entryName.toLowerCase().endsWith(".rels")) {
            continue;
        }

        const localNameLen = view.getUint16(localOffset + 26, true);
        const localExtraLen = view.getUint16(localOffset + 28, true);
        const dataStart = localOffset + 30 + localNameLen + localExtraLen;
        const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

        let contentBytes: Uint8Array;
        if (method === 0) {
            contentBytes = rawSlice;
        } else if (method === 8) {
            contentBytes = await inflateRaw(rawSlice);
        } else {
            continue;
        }

        entries.set(entryName, decoder.decode(contentBytes));
    }

    return entries;
}

function formatExcelSerialDate(serial: number): string {
    // Excel epoch starts at 1899-12-30 (accounting for Excel's 1900 leap year bug)
    const utcDays = Math.floor(serial) - 25569;
    const date = new Date(utcDays * 86400 * 1000);
    if (isNaN(date.getTime())) return String(serial);
    const dd = String(date.getUTCDate()).padStart(2, "0");
    const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
    const yyyy = date.getUTCFullYear();
    return `${dd}-${mm}-${yyyy}`;
}

function getDateStyleIndexes(stylesXml: string | undefined): Set<number> {
    const dateStyles = new Set<number>();
    if (!stylesXml) return dateStyles;

    const parser = new DOMParser();
    const doc = parser.parseFromString(stylesXml, "application/xml");

    const customDateFmtIds = new Set<number>();
    const numFmts = doc.getElementsByTagName("numFmt");
    for (let i = 0; i < numFmts.length; i++) {
        const id = Number(numFmts[i].getAttribute("numFmtId"));
        const code = (numFmts[i].getAttribute("formatCode") || "").toLowerCase();
        if (/[dmy]/.test(code) && !/\[h\]/.test(code)) {
            customDateFmtIds.add(id);
        }
    }

    const cellXfs = doc.getElementsByTagName("cellXfs")[0];
    if (!cellXfs) return dateStyles;

    const xfs = cellXfs.getElementsByTagName("xf");
    for (let i = 0; i < xfs.length; i++) {
        const numFmtId = Number(xfs[i].getAttribute("numFmtId"));
        const isBuiltInDate = (numFmtId >= 14 && numFmtId <= 22) || (numFmtId >= 45 && numFmtId <= 47);
        if (isBuiltInDate || customDateFmtIds.has(numFmtId)) {
            dateStyles.add(i);
        }
    }

    return dateStyles;
}

function parseSharedStrings(xml: string | undefined): string[] {
    if (!xml) return [];
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    const items = doc.getElementsByTagName("si");
    const strings: string[] = [];

    for (let i = 0; i < items.length; i++) {
        const tNodes = items[i].getElementsByTagName("t");
        let text = "";
        for (let j = 0; j < tNodes.length; j++) {
            text += tNodes[j].textContent ?? "";
        }
        strings.push(text);
    }

    return strings;
}

function resolveFirstWorksheetPath(entries: Map<string, string>): string {
    const workbookXml = entries.get("xl/workbook.xml");
    const relsXml = entries.get("xl/_rels/workbook.xml.rels");

    if (workbookXml && relsXml) {
        const wbDoc = new DOMParser().parseFromString(workbookXml, "application/xml");
        const relsDoc = new DOMParser().parseFromString(relsXml, "application/xml");
        const firstSheet = wbDoc.getElementsByTagName("sheet")[0];
        const rId =
            firstSheet?.getAttribute("r:id") ||
            firstSheet?.getAttributeNS(
                "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
                "id"
            );

        if (rId) {
            const rels = relsDoc.getElementsByTagName("Relationship");
            for (let i = 0; i < rels.length; i++) {
                if (rels[i].getAttribute("Id") === rId) {
                    const target = (rels[i].getAttribute("Target") || "").replace(/^\/?/, "");
                    const fullTarget = target.startsWith("xl/") ? target : `xl/${target}`;
                    if (entries.has(fullTarget)) return fullTarget;
                }
            }
        }
    }

    for (const key of entries.keys()) {
        if (key.startsWith("xl/worksheets/sheet") && key.endsWith(".xml")) {
            return key;
        }
    }

    return "xl/worksheets/sheet1.xml";
}

function parseCsvLine(line: string): string[] {
    const result: string[] = [];
    let current = "";
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i++;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (char === "," && !inQuotes) {
            result.push(current.trim());
            current = "";
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

function rowsMatrixToRecords(matrix: string[][]): Record<string, string>[] {
    if (matrix.length < 2) return [];
    const headers = matrix[0].map(normalizeImportKey);

    return matrix
        .slice(1)
        .map((row) => {
            const record: Record<string, string> = {};
            headers.forEach((header, idx) => {
                if (header) {
                    record[header] = (row[idx] ?? "").trim();
                }
            });
            return record;
        })
        .filter((record) => Object.values(record).some((val) => val !== ""));
}

export async function parseExcelOrCsvFile(file: File): Promise<Record<string, string>[]> {
    const lowerName = file.name.toLowerCase();

    if (lowerName.endsWith(".csv")) {
        const text = (await file.text()).replace(/^\uFEFF/, "");
        const lines = text
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
        return rowsMatrixToRecords(lines.map(parseCsvLine));
    }

    const buffer = await file.arrayBuffer();
    const entries = await readZipEntries(buffer);
    const sharedStrings = parseSharedStrings(entries.get("xl/sharedStrings.xml"));
    const dateStyles = getDateStyleIndexes(entries.get("xl/styles.xml"));
    const sheetPath = resolveFirstWorksheetPath(entries);
    const sheetXml = entries.get(sheetPath);

    if (!sheetXml) return [];

    const doc = new DOMParser().parseFromString(sheetXml, "application/xml");
    const rowElements = doc.getElementsByTagName("row");
    const matrix: string[][] = [];

    for (let r = 0; r < rowElements.length; r++) {
        const cellElements = rowElements[r].getElementsByTagName("c");
        const rowValues: string[] = [];

        for (let c = 0; c < cellElements.length; c++) {
            const cell = cellElements[c];
            const ref = cell.getAttribute("r") || "";
            const colMatch = ref.match(/^[A-Z]+/);
            const colIndex = colMatch ? columnLettersToIndex(colMatch[0]) : c;
            const cellType = cell.getAttribute("t") || "";
            const styleIdx = cell.getAttribute("s");

            let value = "";
            if (cellType === "inlineStr") {
                const tNodes = cell.getElementsByTagName("t");
                for (let k = 0; k < tNodes.length; k++) {
                    value += tNodes[k].textContent ?? "";
                }
            } else {
                const vNode = cell.getElementsByTagName("v")[0];
                const rawVal = vNode?.textContent ?? "";
                if (cellType === "s") {
                    const strIdx = Number(rawVal);
                    value = sharedStrings[strIdx] ?? "";
                } else if (cellType === "b") {
                    value = rawVal === "1" ? "true" : "false";
                } else if (
                    rawVal &&
                    styleIdx !== null &&
                    dateStyles.has(Number(styleIdx)) &&
                    !isNaN(Number(rawVal))
                ) {
                    value = formatExcelSerialDate(Number(rawVal));
                } else {
                    value = rawVal;
                }
            }

            rowValues[colIndex] = value;
        }

        if (rowValues.some((v) => v && v.trim() !== "")) {
            matrix.push(rowValues);
        }
    }

    return rowsMatrixToRecords(matrix);
}
