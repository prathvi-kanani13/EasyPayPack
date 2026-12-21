import { useState } from "react";
import { Calculator } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useAlert } from "@/context/AlertContext";

const OPERATORS = ["+", "-", "/", "*", "(", ")"];

const AVAILABLE_HEADS = [
    { name: "Basic", code: "E0001" },
    { name: "PF", code: "D0010" },
    { name: "ITAX", code: "D0011" },
    { name: "HRA", code: "E0002" },
    { name: "DA", code: "E0003" },
    { name: "Conveyance", code: "E0004" },
];

interface FormulaBuilderDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    initialFormula: string;
    onApply: (formula: string) => void;
    title?: string;
    readOnly?: boolean;
}

export function FormulaBuilderDialog({
    open,
    onOpenChange,
    initialFormula,
    onApply,
    title = "Formula Builder",
    readOnly = false,
}: FormulaBuilderDialogProps) {
    const { showAlert } = useAlert();
    const [draftExpression, setDraftExpression] = useState<string | null>(null);
    const expression = draftExpression ?? initialFormula;

    const handleOpenChange = (nextOpen: boolean) => {
        if (!nextOpen) {
            setDraftExpression(null);
        }
        onOpenChange(nextOpen);
    };

    const appendToken = (token: string) => {
        if (readOnly) return;
        setDraftExpression((prev) => `${prev ?? initialFormula}${token}`);
    };

    const verifyFormula = (): boolean => {
        const trimmed = expression.trim();
        if (!trimmed) {
            showAlert({
                title: "Invalid Formula",
                description: "Please enter or build a formula expression first.",
                variant: "warning",
            });
            return false;
        }

        let balance = 0;
        for (const ch of trimmed) {
            if (ch === "(") balance++;
            if (ch === ")") balance--;
            if (balance < 0) break;
        }

        if (balance !== 0) {
            showAlert({
                title: "Invalid Formula",
                description: "Parentheses in the formula expression are unbalanced.",
                variant: "error",
            });
            return false;
        }

        showAlert({
            title: "Formula Verified",
            description: `Formula "${trimmed}" is valid.`,
            variant: "success",
        });
        return true;
    };

    const handleApply = () => {
        onApply(expression.trim());
        handleOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="max-w-[95vw] sm:max-w-2xl rounded-sm p-4 bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="border-b border-gray-100 dark:border-zinc-800 pb-3">
                    <DialogTitle className="flex items-center gap-2 text-lg font-bold text-[#202C4B] dark:text-white">
                        <Calculator className="w-5 h-5 text-theme" />
                        {title}
                    </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 py-2">
                    {/* Left Operators */}
                    <div className="sm:col-span-3 flex flex-col gap-2">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Operators
                        </Label>
                        <div className="grid grid-cols-3 sm:grid-cols-2 gap-2">
                            {OPERATORS.map((op) => (
                                <Button
                                    key={op}
                                    type="button"
                                    variant="outline"
                                    disabled={readOnly}
                                    onClick={() => appendToken(op)}
                                    className="h-9 font-bold text-sm border-slate-200 dark:border-zinc-800 cursor-pointer"
                                >
                                    {op}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Right Formula Expression & Available Heads */}
                    <div className="sm:col-span-9 flex flex-col gap-4">
                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Formula Expression
                            </Label>
                            <Textarea
                                rows={3}
                                value={expression}
                                disabled={readOnly}
                                onChange={(e) => setDraftExpression(e.target.value)}
                                placeholder="Click heads & operators or type e.g. Basic + DA"
                                className="text-sm font-medium border-slate-200 dark:border-zinc-800 resize-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Available Heads
                            </Label>
                            <div className="border border-slate-200 dark:border-zinc-800 rounded-lg divide-y dark:divide-zinc-800 max-h-48 overflow-y-auto">
                                {AVAILABLE_HEADS.map((head) => (
                                    <button
                                        key={head.code}
                                        type="button"
                                        disabled={readOnly}
                                        onClick={() => appendToken(head.name)}
                                        className="w-full px-3 py-2 flex items-center justify-between text-xs hover:bg-slate-50 dark:hover:bg-zinc-900 transition-colors text-left cursor-pointer disabled:opacity-50 disabled:cursor-default"
                                    >
                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                            {head.name}
                                        </span>
                                        <span className="text-slate-500 dark:text-slate-400 font-mono">
                                            {head.code}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <DialogFooter className="flex flex-wrap sm:justify-between gap-2 pt-3 border-t border-gray-100 dark:border-zinc-800">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={verifyFormula}
                        className="border-slate-200 dark:border-zinc-800 text-xs font-semibold cursor-pointer"
                    >
                        Verify
                    </Button>

                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenChange(false)}
                            className="text-xs font-semibold cursor-pointer"
                        >
                            Cancel
                        </Button>
                        {!readOnly && (
                            <Button
                                type="button"
                                onClick={handleApply}
                                className="bg-theme hover:bg-theme/90 text-white text-xs font-semibold cursor-pointer"
                            >
                                Apply Formula
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
