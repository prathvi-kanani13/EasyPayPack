import { useRef, useState } from "react";
import { Upload, FileSpreadsheet, Download, X } from "lucide-react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { downloadSampleExcel, parseExcelOrCsvFile } from "@/utils/excelImport";

interface ImportDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description?: string;
    sampleFileName?: string;
    sampleHeaders: string[];
    sampleRows?: string[][];
    onImport: (rows: Record<string, string>[], fileName: string) => void;
}

export function ImportDialog({
    open,
    onOpenChange,
    title,
    description = "A sample Excel (.xlsx) template has been downloaded. Fill in your records and upload the file below.",
    sampleFileName = "sample-import.xlsx",
    sampleHeaders,
    sampleRows = [],
    onImport,
}: ImportDialogProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [parsedRows, setParsedRows] = useState<Record<string, string>[]>([]);
    const [parseError, setParseError] = useState<string>("");
    const [isParsing, setIsParsing] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (!open) {
            setSelectedFile(null);
            setParsedRows([]);
            setParseError("");
            setIsParsing(false);
            setIsDragging(false);
        }
    }

    const handleFileSelect = async (file?: File) => {
        if (!file) return;
        setSelectedFile(file);
        setParseError("");
        setParsedRows([]);
        setIsParsing(true);

        try {
            const rows = await parseExcelOrCsvFile(file);
            setParsedRows(rows);
            if (rows.length === 0) {
                setParseError("No data rows found in file. Please add at least one record row below the column headers.");
            }
        } catch {
            setParseError("Unable to read this file. Please upload a valid .xlsx Excel file using the sample template.");
        } finally {
            setIsParsing(false);
        }
    };

    const handleClearFile = () => {
        setSelectedFile(null);
        setParsedRows([]);
        setParseError("");
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    const handleSubmit = () => {
        if (!selectedFile || parsedRows.length === 0 || isParsing) return;
        onImport(parsedRows, selectedFile.name);
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] sm:max-w-lg rounded-xl p-5 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="border-b border-gray-100 dark:border-zinc-800 pb-3">
                    <DialogTitle className="text-lg font-bold text-[#202C4B] dark:text-white">
                        {title}
                    </DialogTitle>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{description}</p>
                </DialogHeader>

                <div className="space-y-4 py-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".xlsx,.csv"
                        className="hidden"
                        onChange={(e) => void handleFileSelect(e.target.files?.[0])}
                    />

                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            void handleFileSelect(e.dataTransfer.files?.[0]);
                        }}
                        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
                            isDragging
                                ? "border-theme bg-theme/5"
                                : "border-gray-200 dark:border-zinc-800 hover:border-theme/60 bg-gray-50/50 dark:bg-zinc-900/30"
                        }`}
                    >
                        <div className="mx-auto w-11 h-11 rounded-full bg-theme/10 text-theme flex items-center justify-center mb-3">
                            <Upload className="w-5 h-5" />
                        </div>
                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                            Click to upload or drag &amp; drop your filled Excel file
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            Supports Excel (.xlsx) files
                        </p>
                    </div>

                    {selectedFile && (
                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-3 p-3 rounded-lg border border-gray-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-900/50">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <FileSpreadsheet className="w-5 h-5 text-theme shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                            {selectedFile.name}
                                        </p>
                                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                                            {(selectedFile.size / 1024).toFixed(1)} KB
                                            {isParsing
                                                ? " • Reading file..."
                                                : ` • ${parsedRows.length} record${parsedRows.length === 1 ? "" : "s"} detected`}
                                        </p>
                                    </div>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={handleClearFile}
                                    className="h-7 w-7 text-gray-400 hover:text-red-600 shrink-0"
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                            {parseError && (
                                <p className="text-xs text-red-600 dark:text-red-400">{parseError}</p>
                            )}
                        </div>
                    )}

                    <div className="rounded-lg bg-slate-50/70 dark:bg-zinc-900/40 border border-gray-200/70 dark:border-zinc-800 px-3 py-2.5 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                Excel Columns ({sampleHeaders.length})
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => downloadSampleExcel(sampleFileName, sampleHeaders, sampleRows)}
                                className="h-7 px-2.5 text-xs font-semibold border-theme text-theme hover:bg-theme/10 gap-1"
                            >
                                <Download className="w-3.5 h-3.5" />
                                Download Sample Excel
                            </Button>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                            {sampleHeaders.join(", ")}
                        </p>
                    </div>
                </div>

                <DialogFooter className="justify-end gap-2 pt-3 border-t border-gray-100 dark:border-zinc-800">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="h-9 px-4 rounded-lg text-xs font-semibold"
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        disabled={!selectedFile || parsedRows.length === 0 || isParsing}
                        onClick={handleSubmit}
                        className="h-9 px-4 rounded-lg text-xs font-semibold bg-theme hover:bg-theme/90 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Upload &amp; Import
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
