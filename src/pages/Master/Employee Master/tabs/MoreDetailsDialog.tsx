import { useState } from "react";
import { parse } from "date-fns";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface MoreDetail {
    previousCompanyName: string;
    previousCompanyAdd: string;
    experienceFrom: string;
    expTo: string;
    experienceInYear: string;
    previousDesignation: string;
    dispensary: string;
    educationalQualification: string;
    otherEduQualification: string;
    otherEarning: string;
    ifscCode: string;
    motherTongue: string;
    identificationMark: string;
    oldName: string;
    marriageDate: string;
    provisionalId: string;
    transportAllAmount: string;
    hraAccommodation: boolean;
    promotionDate: string;
    authSignatoryCode: string;
    sanctionedAuth1: string;
    appraisalLevel: string;
    sanctionedAuth2: string;
    referenceBy: string;
    authorizedBy: string;
    reportingPerson: string;
    probationNoticeDays: string;
    probationPeriod: string;
    noticePeriod: string;
}

interface MoreDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    moreDetail: MoreDetail;
    onSave: (moreDetail: MoreDetail) => void;
}

function calculateExperienceYears(fromDate: string, toDate: string): string | null {
    if (!fromDate || !toDate) return null;
    const start = parse(fromDate, "dd-MM-yyyy", new Date());
    const end = parse(toDate, "dd-MM-yyyy", new Date());
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return null;
    const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return years.toFixed(1);
}

export function MoreDetailsDialog({ open, onOpenChange, moreDetail, onSave }: MoreDetailsDialogProps) {
    const [draftDetail, setDraftDetail] = useState<MoreDetail>(moreDetail);
    const [prevOpen, setPrevOpen] = useState(open);

    if (open !== prevOpen) {
        setPrevOpen(open);
        if (open) {
            setDraftDetail(moreDetail);
        }
    }

    const updateField = <K extends keyof MoreDetail>(field: K, value: MoreDetail[K]) => {
        setDraftDetail((prev) => {
            const updated = { ...prev, [field]: value };
            if (field === "experienceFrom" || field === "expTo") {
                const calculated = calculateExperienceYears(updated.experienceFrom, updated.expTo);
                if (calculated !== null) {
                    updated.experienceInYear = calculated;
                }
            }
            return updated;
        });
    };

    const handleCancel = () => {
        onOpenChange(false);
    };

    const handleSaveChanges = () => {
        onSave(draftDetail);
    };

    const inputClass =
        "h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg";

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[95vw] md:max-w-5xl rounded-sm p-4 overflow-hidden flex flex-col max-h-[90vh] bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800">
                <DialogHeader className="flex flex-col gap-2 border-b border-gray-100 dark:border-zinc-800 pb-4 mb-2">
                    <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white">
                        More Detail
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto pr-1 space-y-6 py-2">
                    {/* Section 1: Previous Experience Detail */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-gray-100 dark:border-zinc-800 pb-2">
                            Previous Experience Detail
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Previous Company Name<span className="text-red-500 font-bold ml-0.5">*</span>
                                </Label>
                                <Input
                                    value={draftDetail.previousCompanyName}
                                    onChange={(e) => updateField("previousCompanyName", e.target.value)}
                                    placeholder="Enter Company Name"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Previous Company Add
                                </Label>
                                <Input
                                    value={draftDetail.previousCompanyAdd}
                                    onChange={(e) => updateField("previousCompanyAdd", e.target.value)}
                                    placeholder="Enter Company Address"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Experience From
                                </Label>
                                <DatePickerInput
                                    value={draftDetail.experienceFrom}
                                    onChange={(val) => updateField("experienceFrom", val)}
                                    placeholder="Select Date"
                                    className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Exp. To
                                </Label>
                                <DatePickerInput
                                    value={draftDetail.expTo}
                                    onChange={(val) => updateField("expTo", val)}
                                    placeholder="Select Date"
                                    className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Experience in Year
                                </Label>
                                <Input
                                    value={draftDetail.experienceInYear}
                                    onChange={(e) => updateField("experienceInYear", e.target.value)}
                                    placeholder="0.0"
                                    className={`${inputClass} text-right bg-gray-50 dark:bg-zinc-900`}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Other Detail */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-gray-100 dark:border-zinc-800 pb-2">
                            Other Detail
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Previous Designation
                                </Label>
                                <Input
                                    value={draftDetail.previousDesignation}
                                    onChange={(e) => updateField("previousDesignation", e.target.value)}
                                    placeholder="Enter Designation"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Dispensary
                                </Label>
                                <Input
                                    value={draftDetail.dispensary}
                                    onChange={(e) => updateField("dispensary", e.target.value)}
                                    placeholder="Enter Dispensary"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 lg:col-span-2">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Educational Qualification
                                </Label>
                                <Input
                                    value={draftDetail.educationalQualification}
                                    onChange={(e) => updateField("educationalQualification", e.target.value)}
                                    placeholder="Enter Educational Qualification"
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Other Edu. Qualification
                                </Label>
                                <Input
                                    value={draftDetail.otherEduQualification}
                                    onChange={(e) => updateField("otherEduQualification", e.target.value)}
                                    placeholder="Enter Qualification"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Other Earning(Add in Basic)
                                </Label>
                                <Input
                                    value={draftDetail.otherEarning}
                                    onChange={(e) => updateField("otherEarning", e.target.value)}
                                    placeholder="Enter Other Earning"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 lg:col-span-2">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    IFSC Code
                                </Label>
                                <Input
                                    value={draftDetail.ifscCode}
                                    onChange={(e) => updateField("ifscCode", e.target.value)}
                                    placeholder="Enter IFSC Code"
                                    className={`${inputClass} uppercase`}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Mother Tongue
                                </Label>
                                <Input
                                    value={draftDetail.motherTongue}
                                    onChange={(e) => updateField("motherTongue", e.target.value)}
                                    placeholder="Enter Mother Tongue"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Identification Mark
                                </Label>
                                <Input
                                    value={draftDetail.identificationMark}
                                    onChange={(e) => updateField("identificationMark", e.target.value)}
                                    placeholder="Enter Identification Mark"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 lg:col-span-2">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Old Name
                                </Label>
                                <Input
                                    value={draftDetail.oldName}
                                    onChange={(e) => updateField("oldName", e.target.value)}
                                    placeholder="Enter Old Name"
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Marriage Date
                                </Label>
                                <DatePickerInput
                                    value={draftDetail.marriageDate}
                                    onChange={(val) => updateField("marriageDate", val)}
                                    placeholder="Select Date"
                                    className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Provisional Id
                                </Label>
                                <Input
                                    value={draftDetail.provisionalId}
                                    onChange={(e) => updateField("provisionalId", e.target.value)}
                                    placeholder="Enter Provisional Id"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Transport All. Amount
                                </Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={draftDetail.transportAllAmount}
                                    onChange={(e) => updateField("transportAllAmount", e.target.value)}
                                    placeholder="0.00"
                                    className={`${inputClass} text-right`}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5 justify-center">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    HRA Accommodation
                                </Label>
                                <div className="flex items-center h-9">
                                    <Checkbox
                                        id="hraAccommodation"
                                        checked={draftDetail.hraAccommodation}
                                        onCheckedChange={(checked) => updateField("hraAccommodation", Boolean(checked))}
                                        className="h-4 w-4 data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Promotion Date
                                </Label>
                                <DatePickerInput
                                    value={draftDetail.promotionDate}
                                    onChange={(val) => updateField("promotionDate", val)}
                                    placeholder="Select Date"
                                    className="w-full h-9 border-[#EAE6F3] dark:border-zinc-800 rounded-lg"
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Auth. Signatory Code
                                </Label>
                                <Input
                                    value={draftDetail.authSignatoryCode}
                                    onChange={(e) => updateField("authSignatoryCode", e.target.value)}
                                    placeholder="Enter Code"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Sanctioned Auth 1
                                </Label>
                                <Input
                                    value={draftDetail.sanctionedAuth1}
                                    onChange={(e) => updateField("sanctionedAuth1", e.target.value)}
                                    placeholder="Enter Sanctioned Auth 1"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Appraisal Level
                                </Label>
                                <Input
                                    value={draftDetail.appraisalLevel}
                                    onChange={(e) => updateField("appraisalLevel", e.target.value)}
                                    placeholder="Level"
                                    className={inputClass}
                                />
                            </div>

                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Sanctioned Auth 2
                                </Label>
                                <Input
                                    value={draftDetail.sanctionedAuth2}
                                    onChange={(e) => updateField("sanctionedAuth2", e.target.value)}
                                    placeholder="Enter Sanctioned Auth 2"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Reference By
                                </Label>
                                <Input
                                    value={draftDetail.referenceBy}
                                    onChange={(e) => updateField("referenceBy", e.target.value)}
                                    placeholder="Enter Reference By"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Authorized By
                                </Label>
                                <Input
                                    value={draftDetail.authorizedBy}
                                    onChange={(e) => updateField("authorizedBy", e.target.value)}
                                    placeholder="Enter Authorized By"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Reporting Person
                                </Label>
                                <Input
                                    value={draftDetail.reportingPerson}
                                    onChange={(e) => updateField("reportingPerson", e.target.value)}
                                    placeholder="Enter Reporting Person"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Section 3: Notice Period Detail */}
                    <div className="space-y-3">
                        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 border-b border-gray-100 dark:border-zinc-800 pb-2">
                            Notice Period Detail
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Probation Notice Days
                                </Label>
                                <Input
                                    value={draftDetail.probationNoticeDays}
                                    onChange={(e) => updateField("probationNoticeDays", e.target.value)}
                                    placeholder="Enter Notice Days"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Probation Period
                                </Label>
                                <Input
                                    value={draftDetail.probationPeriod}
                                    onChange={(e) => updateField("probationPeriod", e.target.value)}
                                    placeholder="e.g. 6 Months"
                                    className={inputClass}
                                />
                            </div>
                            <div className="flex flex-col gap-1.5">
                                <Label className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                                    Notice Period
                                </Label>
                                <Input
                                    value={draftDetail.noticePeriod}
                                    onChange={(e) => updateField("noticePeriod", e.target.value)}
                                    placeholder="e.g. 1 Month"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                            Note : Please mention period after number. ex 3 days, 1 Month
                        </p>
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
