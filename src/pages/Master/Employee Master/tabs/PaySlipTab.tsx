import { forwardRef, useImperativeHandle, useState } from "react";
import { Input } from "@/components/ui/input";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Receipt, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

interface FieldOption {
    value: string;
    label: string;
}

interface PaySlipRecord {
    id: string;
    flag: string;
    category: string;
    hrCompany: string;
    branch: string;
    accountCompany: string;
    department: string;
    incrementDt: string;
    designation: string;
    promotionDt: string;
    grade: string;
    reasonOfChange: string;
    incrementTemplate: string;
    fromDt: string;
    incrementTemplCounter: string;
    tillDate: string;
    active: boolean;
    isSaved: boolean;
}

export interface PaySlipTabHandle {
    saveRecords: () => void;
}

type PaySlipDataKey = keyof Omit<PaySlipRecord, "id" | "isSaved">;
type PaySlipStringField = Exclude<PaySlipDataKey, "active">;

interface FieldConfig {
    key: PaySlipDataKey;
    type: "text" | "number" | "date" | "checkbox" | "select";
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    options?: FieldOption[];
}

const createEmptyRecord = (): PaySlipRecord => ({
    id: `payslip-${Date.now()}`,
    flag: "",
    category: "",
    hrCompany: "",
    branch: "",
    accountCompany: "",
    department: "",
    incrementDt: "",
    designation: "",
    promotionDt: "",
    grade: "",
    reasonOfChange: "",
    incrementTemplate: "",
    fromDt: "",
    incrementTemplCounter: "",
    tillDate: "",
    active: false,
    isSaved: false,
});

const isRecordEmpty = (record: PaySlipRecord): boolean => {
    return (
        !record.flag &&
        !record.category &&
        !record.hrCompany &&
        !record.branch &&
        !record.accountCompany &&
        !record.department &&
        !record.incrementDt &&
        !record.designation &&
        !record.promotionDt &&
        !record.grade &&
        !record.reasonOfChange &&
        !record.incrementTemplate &&
        !record.fromDt &&
        !record.incrementTemplCounter.trim() &&
        !record.tillDate &&
        !record.active
    );
};

interface PaySlipTabProps {
    readOnly?: boolean;
}

const PaySlipTab = forwardRef<PaySlipTabHandle, PaySlipTabProps>(function PaySlipTab(
    { readOnly = false },
    ref
) {
    const [records, setRecords] = useState<PaySlipRecord[]>([createEmptyRecord()]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const currentRecord = records[currentIndex];
    const hasUnsavedRecord = records.some((r) => !r.isSaved);

    const updateField = <K extends PaySlipDataKey>(key: K, value: PaySlipRecord[K]) => {
        setRecords((prev) =>
            prev.map((record, idx) => (idx === currentIndex ? { ...record, [key]: value } : record))
        );
    };

    useImperativeHandle(ref, () => ({
        saveRecords: () => {
            setRecords((prev) =>
                prev.map((record) =>
                    !record.isSaved && !isRecordEmpty(record)
                        ? { ...record, isSaved: true }
                        : record
                )
            );
        },
    }));

    const handleAdd = () => {
        if (hasUnsavedRecord) return;
        const nextRecord = createEmptyRecord();
        setRecords((prev) => [...prev, nextRecord]);
        setCurrentIndex(records.length);
    };

    const goToFirst = () => setCurrentIndex(0);
    const goToPrev = () => setCurrentIndex((prev) => Math.max(0, prev - 1));
    const goToNext = () => setCurrentIndex((prev) => Math.min(records.length - 1, prev + 1));
    const goToLast = () => setCurrentIndex(records.length - 1);

    const payslipFields: FieldConfig[] = [
        {
            key: "flag",
            type: "select",
            label: "Flag*",
            placeholder: "Select flag",
            options: [
                { value: "New", label: "New" },
                { value: "Old", label: "Old" },
                { value: "Transfer", label: "Transfer" },
            ],
        },

        {
            key: "category",
            type: "select",
            label: "Category*",
            placeholder: "Select category",
            options: [
                { value: "W", label: "W" },
                { value: "M", label: "M" },
                { value: "S", label: "S" },
            ],
        },

        {
            key: "hrCompany",
            type: "select",
            label: "HR Company*",
            placeholder: "Select HR company",
            options: [
                { value: "THE GANDHIDHAM MERCANTILE CO. OP.", label: "THE GANDHIDHAM MERCANTILE CO. OP." },
                { value: "BANKAI INFORMATICS PVT. LTD.", label: "BANKAI INFORMATICS PVT. LTD." },
            ],
        },

        {
            key: "branch",
            type: "select",
            label: "Branch*",
            placeholder: "Select branch",
            options: [
                { value: "Gandhidham HO", label: "Gandhidham HO" },
                { value: "Adipur Branch", label: "Adipur Branch" },
            ],
        },

        {
            key: "accountCompany",
            type: "select",
            label: "Account Company*",
            placeholder: "Select account company",
            options: [
                { value: "BANKAI INFORMATICS PVT. LTD.", label: "BANKAI INFORMATICS PVT. LTD." },
                { value: "THE GANDHIDHAM MERCANTILE CO. OP.", label: "THE GANDHIDHAM MERCANTILE CO. OP." },
            ],
        },

        {
            key: "department",
            type: "select",
            label: "Department*",
            placeholder: "Select department",
            options: [
                { value: "GENERAL", label: "GENERAL" },
                { value: "HR", label: "HR" },
                { value: "FINANCE", label: "FINANCE" },
                { value: "IT", label: "IT" },
            ],
        },

        {
            key: "incrementDt",
            type: "date",
            label: "Increment Dt.*",
            placeholder: "Select Date",
        },

        {
            key: "designation",
            type: "select",
            label: "Designation*",
            placeholder: "Select designation",
            options: [
                { value: "OFF", label: "OFF" },
                { value: "MGR", label: "MGR" },
                { value: "CLK", label: "CLK" },
            ],
        },

        {
            key: "promotionDt",
            type: "date",
            label: "Promotion Dt.",
            placeholder: "Select Date",
        },

        {
            key: "grade",
            type: "select",
            label: "Grade*",
            placeholder: "Select grade",
            options: [
                { value: "OFF", label: "OFF" },
                { value: "A", label: "A" },
                { value: "B", label: "B" },
            ],
        },

        {
            key: "reasonOfChange",
            type: "select",
            label: "Reason Of Change",
            placeholder: "Select reason",
            options: [
                { value: "Promotion", label: "Promotion" },
                { value: "Increment", label: "Increment" },
                { value: "Transfer", label: "Transfer" },
            ],
        },

        {
            key: "incrementTemplate",
            type: "select",
            label: "Increment Template*",
            placeholder: "Select template",
            options: [
                { value: "Template A", label: "Template A" },
                { value: "Template B", label: "Template B" },
            ],
        },

        {
            key: "fromDt",
            type: "date",
            label: "From Dt.*",
            placeholder: "Select Date",
        },

        {
            key: "incrementTemplCounter",
            type: "text",
            label: "Increment Templ. Counter*",
            placeholder: "Enter counter",
        },

        {
            key: "tillDate",
            type: "date",
            label: "Till Date",
            placeholder: "Select Date",
        },

        {
            key: "active",
            type: "checkbox",
            label: "Active*",
        },
    ];

    const isFirst = currentIndex === 0;
    const isLast = currentIndex >= records.length - 1;

    return (
        <div className="flex flex-col gap-4">
            <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
                {/* Title, Record Indicator, and Add Button */}
                <div className="flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2.5">
                        <div className="p-1.5 bg-theme/10 rounded-lg">
                            <Receipt className="w-5 h-5 text-theme" />
                        </div>
                        <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
                            Pay Slip Information
                        </h2>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
                            {currentIndex + 1} / {records.length}
                        </span>
                    </div>

                    {!readOnly && (
                        <Button
                            type="button"
                            onClick={handleAdd}
                            disabled={hasUnsavedRecord}
                            size="sm"
                            className="h-9 px-4 bg-theme hover:bg-theme/90 text-white gap-1.5 rounded-lg shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <Plus className="w-4 h-4" />
                            Add
                        </Button>
                    )}
                </div>

                {/* 4-Column Responsive Grid matching the screenshot */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 mb-6 gap-x-6 gap-y-4">
                    {payslipFields.map((field) => {
                        return (
                            <div key={field.key} className="flex flex-col gap-1.5">
                                {field.type === "checkbox" ? (
                                    <div className="flex flex-col gap-2 justify-end pb-1 h-full">
                                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            {field.label}
                                        </Label>
                                        <Checkbox
                                            id={field.key}
                                            checked={currentRecord.active}
                                            onCheckedChange={(checked) => updateField("active", Boolean(checked))}
                                            disabled={readOnly}
                                            className="w-5 h-5 border-gray-300 rounded data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                                        />
                                    </div>
                                ) : (
                                    <>
                                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                            {field.label}
                                        </Label>

                                        {field.type === "select" ? (
                                            <Select
                                                value={currentRecord[field.key as PaySlipStringField]}
                                                onValueChange={(val) => updateField(field.key as PaySlipStringField, val)}
                                                disabled={readOnly || field.disabled}
                                            >
                                                <SelectTrigger className="w-full rounded-lg shadow-none disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:cursor-default">
                                                    <SelectValue placeholder={field.placeholder} />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {field.options?.map((opt) => (
                                                        <SelectItem key={opt.value} value={opt.value}>
                                                            {opt.label}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        ) : field.type === "date" ? (
                                            <DatePickerInput
                                                value={currentRecord[field.key as PaySlipStringField]}
                                                onChange={(val) => updateField(field.key as PaySlipStringField, val)}
                                                placeholder={field.placeholder}
                                                className="w-full disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:cursor-default"
                                                disabled={readOnly || field.disabled}
                                            />
                                        ) : (
                                            <Input
                                                type={field.type}
                                                value={currentRecord[field.key as PaySlipStringField]}
                                                onChange={(e) => updateField(field.key as PaySlipStringField, e.target.value)}
                                                placeholder={field.placeholder}
                                                disabled={readOnly || field.disabled}
                                                className="w-full disabled:opacity-100 disabled:bg-[#FAF9FC] dark:disabled:bg-zinc-900/55 disabled:cursor-default disabled:caret-transparent"
                                            />
                                        )}
                                    </>
                                )}
                            </div>
                        );
                    })}
                </div>

                <Separator variant="light" />

                {/* Footer Navigation Buttons */}
                <div className="flex items-center justify-center gap-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={goToFirst}
                        disabled={isFirst}
                        className="w-10 h-10 border-gray-200 dark:border-zinc-800 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900 text-gray-600 dark:text-gray-400 cursor-pointer"
                    >
                        <ChevronsLeft className="w-5 h-5" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={goToPrev}
                        disabled={isFirst}
                        className="w-10 h-10 border-gray-200 dark:border-zinc-800 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900 text-gray-600 dark:text-gray-400 cursor-pointer"
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </Button>
                    <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 min-w-[48px] text-center">
                        {currentIndex + 1} / {records.length}
                    </span>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={goToNext}
                        disabled={isLast}
                        className="w-10 h-10 border-gray-200 dark:border-zinc-800 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900 text-gray-600 dark:text-gray-400 cursor-pointer"
                    >
                        <ChevronRight className="w-5 h-5" />
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={goToLast}
                        disabled={isLast}
                        className="w-10 h-10 border-gray-200 dark:border-zinc-800 rounded-lg hover:bg-gray-50 dark:hover:bg-zinc-900 text-gray-600 dark:text-gray-400 cursor-pointer"
                    >
                        <ChevronsRight className="w-5 h-5" />
                    </Button>
                </div>
            </Card>
        </div>
    );
});

export default PaySlipTab;