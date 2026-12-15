import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface PolicyDetail {
    edilNo: string;
    edilPolicyNo: string;
    licNo: string;
    licPolicyNo: string;
    gratuityNo: string;
    gratuityPolicyNo: string;
}

interface PolicyDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    policy: PolicyDetail;
    onSave: (policy: PolicyDetail) => void;
}

export function PolicyDetailsDialog({ open, onOpenChange, policy, onSave }: PolicyDetailsDialogProps) {
    const [draftPolicy, setDraftPolicy] = useState<PolicyDetail>(policy);
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftPolicy(policy);
        }
    }

    const updateField = (field: keyof PolicyDetail, value: string) => {
        setDraftPolicy((prev) => ({ ...prev, [field]: value }));
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftPolicy);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-3xl rounded-sm p-4 overflow-hidden flex flex-col bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-2">
                    <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                        Policy Details
                    </DialogTitle>
                </DialogHeader>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 py-2">
                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            EDIL No
                        </Label>
                        <Input
                            value={draftPolicy.edilNo}
                            onChange={(e) => updateField("edilNo", e.target.value)}
                            placeholder="Enter EDIL No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            EDIL Policy No
                        </Label>
                        <Input
                            value={draftPolicy.edilPolicyNo}
                            onChange={(e) => updateField("edilPolicyNo", e.target.value)}
                            placeholder="Enter EDIL Policy No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            LIC No
                        </Label>
                        <Input
                            value={draftPolicy.licNo}
                            onChange={(e) => updateField("licNo", e.target.value)}
                            placeholder="Enter LIC No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            LIC Policy No
                        </Label>
                        <Input
                            value={draftPolicy.licPolicyNo}
                            onChange={(e) => updateField("licPolicyNo", e.target.value)}
                            placeholder="Enter LIC Policy No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Gratuity No
                        </Label>
                        <Input
                            value={draftPolicy.gratuityNo}
                            onChange={(e) => updateField("gratuityNo", e.target.value)}
                            placeholder="Enter Gratuity No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
                        />
                    </div>

                    <div className="flex flex-col gap-1.5">
                        <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                            Gratuity Policy No
                        </Label>
                        <Input
                            value={draftPolicy.gratuityPolicyNo}
                            onChange={(e) => updateField("gratuityPolicyNo", e.target.value)}
                            placeholder="Enter Gratuity Policy No"
                            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg"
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
