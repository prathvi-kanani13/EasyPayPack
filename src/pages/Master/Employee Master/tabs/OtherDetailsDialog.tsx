import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface OtherDetail {
    nextIncreDate: string;
    stagnantCounter: string;
    currentBasic: string;
    ltcDate: string;
}

interface OtherDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    otherDetail: OtherDetail;
    onSave: (otherDetail: OtherDetail) => void;
}

export function OtherDetailsDialog({ open, onOpenChange, otherDetail, onSave }: OtherDetailsDialogProps) {
    const [draftDetail, setDraftDetail] = useState<OtherDetail>(otherDetail);
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftDetail(otherDetail);
        }
    }

    const updateField = (field: keyof OtherDetail, value: string) => {
        setDraftDetail((prev) => ({ ...prev, [field]: value }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftDetail);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-3xl rounded-sm p-4 overflow-hidden flex flex-col bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-2">
                    <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                        Other Detail
                    </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 py-2">
                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Next Incre. Date
                        </Label>
                        <DatePickerInput
                            value={draftDetail.nextIncreDate}
                            onChange={(val) => updateField("nextIncreDate", val)}
                            placeholder="Select Date"
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Stagnant Counter
                        </Label>
                        <Input
                            value={draftDetail.stagnantCounter}
                            onChange={(e) => updateField("stagnantCounter", e.target.value)}
                            placeholder="Enter Counter"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Current Basic
                        </Label>
                        <Input
                            type="number"
                            step="0.01"
                            value={draftDetail.currentBasic}
                            onChange={(e) => updateField("currentBasic", e.target.value)}
                            placeholder="0.00"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg text-right"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            LTC Date
                        </Label>
                        <DatePickerInput
                            value={draftDetail.ltcDate}
                            onChange={(val) => updateField("ltcDate", val)}
                            placeholder="Select Date"
                            className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                        />
                    </div>
                </div>

                <DialogFooter className="justify-end gap-2 pt-4 mt-2 border-t border-gray-100 dark:border-zinc-800">
                    <Button
                        variant="outline"
                        onClick={handleCancel}
                        className="rounded-lg px-4 h-10 font-medium"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSaveChanges}
                        className="bg-theme hover:bg-theme/90 text-white shadow-sm rounded-lg px-5 h-10 font-medium"
                    >
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
