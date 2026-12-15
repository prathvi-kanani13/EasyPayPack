import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Search, Sliders, Copy, Check } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DatePickerInput } from "@/components/DatePickerInput";
import { useAlert } from "@/context/AlertContext";

// Slab details structure
interface Slab {
  lowerLimit: number | "";
  upperLimit: number | "";
  ptaxAmount: number | "";
}

// Configuration details structure
interface PTAXConfig {
  id?: string;
  effectiveDate: string;
  active: boolean;
  formulaDescription: string;
  company: string;
  branch: string;
  salaryHead: string;
  gender: string;
  slabs: Slab[];
}

// Mock database to retrieve settings
const mockConfigs: PTAXConfig[] = [
  {
    id: "1",
    effectiveDate: "01-04-2026",
    active: true,
    formulaDescription: "'Basic'+'DA'",
    company: "EasyPay Pack Pvt Ltd",
    branch: "Maharashtra Branch",
    salaryHead: "Professional Tax",
    gender: "ALL",
    slabs: [
      { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
      { lowerLimit: 10001, upperLimit: 15000, ptaxAmount: 175 },
      { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 }
    ]
  },
  {
    id: "2",
    effectiveDate: "01-04-2026",
    active: true,
    formulaDescription: "'Basic'+'DA'",
    company: "EasyPay Pack Pvt Ltd",
    branch: "Gujarat Branch",
    salaryHead: "Professional Tax",
    gender: "ALL",
    slabs: [
      { lowerLimit: 1, upperLimit: 12000, ptaxAmount: 0 },
      { lowerLimit: 12001, upperLimit: 99999999, ptaxAmount: 200 }
    ]
  },
  {
    id: "3",
    effectiveDate: "01-04-2026",
    active: true,
    formulaDescription: "'Basic'+'DA'",
    company: "EasyPay Pack Pvt Ltd",
    branch: "Karnataka Branch",
    salaryHead: "Professional Tax",
    gender: "ALL",
    slabs: [
      { lowerLimit: 1, upperLimit: 15000, ptaxAmount: 0 },
      { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 }
    ]
  },
  {
    id: "4",
    effectiveDate: "01-04-2025",
    active: false,
    formulaDescription: "'Basic'",
    company: "EasyPay Pack Pvt Ltd",
    branch: "Maharashtra Branch",
    salaryHead: "Professional Tax",
    gender: "FEMALE",
    slabs: [
      { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
      { lowerLimit: 10001, upperLimit: 15000, ptaxAmount: 150 },
      { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 }
    ]
  },
  {
    id: "5",
    effectiveDate: "01-06-2026",
    active: true,
    formulaDescription: "'Basic'+'DA'+'HRA'",
    company: "EasyPay Pack Pvt Ltd",
    branch: "West Bengal Branch",
    salaryHead: "Professional Tax",
    gender: "ALL",
    slabs: [
      { lowerLimit: 1, upperLimit: 10000, ptaxAmount: 0 },
      { lowerLimit: 10001, upperLimit: 12500, ptaxAmount: 90 },
      { lowerLimit: 12501, upperLimit: 15000, ptaxAmount: 110 },
      { lowerLimit: 15001, upperLimit: 99999999, ptaxAmount: 200 }
    ]
  }
];

// Fallback value matching reference screenshot if ID is not found or is adding
const defaultViewValue: PTAXConfig = {
  effectiveDate: "01-01-2026",
  active: true,
  formulaDescription: "Basic + DA",
  company: "THE GANDHIDHAM MERCANTILE CO. OP.",
  branch: "Ahmedabad",
  salaryHead: "PTAX",
  gender: "ALL",
  slabs: [
    { lowerLimit: 1, upperLimit: 12000, ptaxAmount: 0 },
    { lowerLimit: 12001, upperLimit: 99999999, ptaxAmount: 200 }
  ]
};

// Target branches options (excluding source branch from select list)
const branchList = ["Surat", "Rajkot", "Vadodara", "Mumbai", "Gandhidham HO", "Adipur Branch", "Delhi Branch"];

// Branch groups options
const groupList = ["Gujarat Branches", "Maharashtra Branches", "South Branches", "HO & Corporate"];

export default function ViewConfig() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showAlert } = useAlert();

  // Retrieve matching config details
  const config = useMemo(() => {
    if (id) {
      const found = mockConfigs.find((c) => c.id === id);
      if (found) return found;
    }
    return defaultViewValue;
  }, [id]);

  // Replication State Variables
  const [activeTab, setActiveTab] = useState<string>("branches");
  const [branchSearch, setBranchSearch] = useState<string>("");
  const [selectedBranches, setSelectedBranches] = useState<string[]>(["Mumbai"]);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [applyToAll, setApplyToAll] = useState<boolean>(false);

  // Effective Date Selection State
  const [dateOption, setDateOption] = useState<"same" | "new">("same");
  const [newEffectiveDate, setNewEffectiveDate] = useState<string>("");

  // Calculate overall slabs coverage range (e.g. 1 - 9,99,99,999)
  const getSlabRangeString = (slabs: Slab[]) => {
    if (!slabs || slabs.length === 0) return "N/A";
    const minLimit = slabs[0].lowerLimit;
    const maxLimit = slabs[slabs.length - 1].upperLimit;

    const formatNumber = (num: number | "") => {
      if (num === "") return "";
      return num.toLocaleString("en-IN");
    };

    return `${formatNumber(minLimit)} - ${formatNumber(maxLimit)}`;
  };

  // Filter branches based on search query
  const filteredBranches = useMemo(() => {
    return branchList
      .filter((b) => b.toLowerCase() !== config.branch.toLowerCase())
      .filter((b) => b.toLowerCase().includes(branchSearch.toLowerCase()));
  }, [branchSearch, config.branch]);

  // Handle replication submit
  const handleApplyConfiguration = () => {
    if (activeTab === "branches" && selectedBranches.length === 0) {
      showAlert({
        title: "Validation Error",
        description: "Please select at least one branch to apply configuration.",
        variant: "error"
      });
      return;
    }
    if (activeTab === "groups" && selectedGroups.length === 0) {
      showAlert({
        title: "Validation Error",
        description: "Please select at least one branch group to apply configuration.",
        variant: "error"
      });
      return;
    }
    if (activeTab === "all" && !applyToAll) {
      showAlert({
        title: "Validation Error",
        description: "Please confirm applying to all branches by checking the option.",
        variant: "error"
      });
      return;
    }

    if (dateOption === "new" && !newEffectiveDate) {
      showAlert({
        title: "Validation Error",
        description: "Please specify a new effective date.",
        variant: "error"
      });
      return;
    }

    const targets =
      activeTab === "branches"
        ? `Branches: ${selectedBranches.join(", ")}`
        : activeTab === "groups"
          ? `Groups: ${selectedGroups.join(", ")}`
          : "All branches";

    const dateVal = dateOption === "same" ? config.effectiveDate : newEffectiveDate;

    console.log("Applying configuration settings:", {
      sourceBranch: config.branch,
      targets,
      effectiveDate: dateVal,
      configuration: config
    });

    showAlert({
      title: "Configuration Applied Successfully",
      description: `Configuration replicated to ${targets} starting ${dateVal}.`,
      variant: "success"
    });

    navigate("/ptax/master");
  };

  const summaryItems = [
    { label: "Company", value: config.company },
    { label: "Branch", value: config.branch },
    { label: "Salary Head", value: config.salaryHead },
    { label: "Gender", value: config.gender },
    { label: "Effective Date", value: config.effectiveDate },
    { label: "Formula", value: config.formulaDescription },
    { label: "No. of Slabs", value: String(config.slabs.length) },
    { label: "Slab Range", value: getSlabRangeString(config.slabs) },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Header matching Master pages */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate("/ptax/master")}
        >
          <ArrowLeft className="w-6 h-6 text-[#202C4B] dark:text-white mt-0.5" />
          <div className="flex flex-col">
            <h1 className="text-xl md:text-2xl font-bold text-[#202C4B] dark:text-white leading-tight">
              View PTAX Configuration
            </h1>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Master Data &gt; PTAX Master &gt; View Configuration
            </span>
          </div>
        </div>

        <div className="flex flex-1 justify-end items-center gap-2 ml-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/ptax/master")}
            className="h-9 px-4 text-xs font-semibold rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleApplyConfiguration}
            className="h-9 px-4 text-xs font-semibold bg-theme hover:bg-theme/90 text-white rounded-sm gap-1.5"
          >
            <Check className="w-4 h-4" />
            Apply Configuration
          </Button>
        </div>
      </div>

      {/* Card 1: Configuration Summary */}
      <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-theme/10 rounded-lg">
              <Sliders className="w-5 h-5 text-theme" />
            </div>
            <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
              Configuration Summary
            </h2>
          </div>

          <Badge
            className={`w-fit border-none px-2.5 py-0.5 text-xs ${
              config.active
                ? "bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-300"
                : "bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-300"
            }`}
          >
            {config.active ? "Active" : "Inactive"}
          </Badge>
        </div>

        <Separator variant="light" />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryItems.map((item) => (
            <div key={item.label} className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {item.label}
              </span>
              <div className="h-9 bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-gray-800 rounded-md px-3 flex items-center">
                <span className="text-xs text-slate-800 dark:text-slate-200 font-medium truncate">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>

        <Separator variant="light" />

        <div className="flex flex-wrap justify-between items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
          <div>
            <span className="font-medium mr-1.5">Last Modified By:</span>
            <span className="font-semibold text-[#202C4B] dark:text-gray-200">Shahid</span>
          </div>
          <div>
            <span className="font-medium mr-1.5">Last Modified On:</span>
            <span className="font-semibold text-[#202C4B] dark:text-gray-200">12/06/2026 11:30 AM</span>
          </div>
        </div>
      </Card>

      {/* Card 2: Apply Same Configuration To */}
      <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-theme/10 rounded-lg">
            <Copy className="w-5 h-5 text-theme" />
          </div>
          <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
            Apply Same Configuration To
          </h2>
        </div>

        <Separator variant="light" />

        <Tabs defaultValue="branches" onValueChange={setActiveTab} className="w-full flex flex-col gap-4">
          <TabsList className="bg-gray-100 dark:bg-zinc-900 p-1 rounded-sm h-10 border dark:border-gray-800 flex gap-1 w-full max-w-md">
            <TabsTrigger
              value="branches"
              className="flex-1 h-8 text-xs font-semibold rounded-sm cursor-pointer data-[state=active]:bg-theme data-[state=active]:text-white"
            >
              Branches
            </TabsTrigger>
            <TabsTrigger
              value="groups"
              className="flex-1 h-8 text-xs font-semibold rounded-sm cursor-pointer data-[state=active]:bg-theme data-[state=active]:text-white"
            >
              Branch Group
            </TabsTrigger>
            <TabsTrigger
              value="all"
              className="flex-1 h-8 text-xs font-semibold rounded-sm cursor-pointer data-[state=active]:bg-theme data-[state=active]:text-white"
            >
              All Branches
            </TabsTrigger>
          </TabsList>

          {/* Branches Tab Content */}
          <TabsContent value="branches" className="flex flex-col gap-3 mt-0 focus-visible:outline-none">
            <div className="relative w-full max-w-md">
              <Input
                placeholder="Search Branch"
                value={branchSearch}
                onChange={(e) => setBranchSearch(e.target.value)}
                className="pr-9 h-9 w-full"
              />
              <Search className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
            </div>

            <div className="border dark:border-gray-800 rounded-sm p-4 max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 bg-slate-50/40 dark:bg-zinc-900/30">
              {filteredBranches.length === 0 ? (
                <span className="text-sm italic text-gray-500">No matching branches found.</span>
              ) : (
                filteredBranches.map((br) => (
                  <div key={br} className="flex items-center gap-2.5">
                    <Checkbox
                      id={`branch-${br}`}
                      checked={selectedBranches.includes(br)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedBranches([...selectedBranches, br]);
                        } else {
                          setSelectedBranches(selectedBranches.filter((x) => x !== br));
                        }
                      }}
                      className="cursor-pointer data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                    />
                    <Label
                      htmlFor={`branch-${br}`}
                      className="text-sm font-medium cursor-pointer"
                    >
                      {br}
                    </Label>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Groups Tab Content */}
          <TabsContent value="groups" className="flex flex-col gap-3 mt-0 focus-visible:outline-none">
            <div className="border dark:border-gray-800 rounded-sm p-4 max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/40 dark:bg-zinc-900/30">
              {groupList.map((gp) => (
                <div key={gp} className="flex items-center gap-2.5">
                  <Checkbox
                    id={`group-${gp}`}
                    checked={selectedGroups.includes(gp)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setSelectedGroups([...selectedGroups, gp]);
                      } else {
                        setSelectedGroups(selectedGroups.filter((x) => x !== gp));
                      }
                    }}
                    className="cursor-pointer data-[state=checked]:bg-theme data-[state=checked]:border-theme"
                  />
                  <Label
                    htmlFor={`group-${gp}`}
                    className="text-sm font-medium cursor-pointer"
                  >
                    {gp}
                  </Label>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* All Branches Tab Content */}
          <TabsContent value="all" className="flex flex-col gap-3 mt-0 focus-visible:outline-none">
            <div className="border dark:border-gray-800 rounded-sm p-4 flex items-center gap-3 bg-slate-50/40 dark:bg-zinc-900/30">
              <Checkbox
                id="apply-all"
                checked={applyToAll}
                onCheckedChange={(checked) => setApplyToAll(!!checked)}
                className="cursor-pointer data-[state=checked]:bg-theme data-[state=checked]:border-theme"
              />
              <Label
                htmlFor="apply-all"
                className="text-sm font-medium cursor-pointer flex-1"
              >
                Apply this PTAX configuration to all other active branches (except {config.branch})
              </Label>
            </div>
          </TabsContent>
        </Tabs>

        <Separator variant="light" />

        {/* Date Selection Options */}
        <div className="flex flex-col gap-3">
          <span className="text-sm font-semibold text-[#202C4B] dark:text-white">
            Effective Date for New Branches
          </span>

          <RadioGroup
            value={dateOption}
            onValueChange={(val) => setDateOption(val as "same" | "new")}
            className="flex flex-col sm:flex-row sm:items-center gap-4"
          >
            <div className="flex items-center gap-2.5">
              <RadioGroupItem value="same" id="date-same" className="cursor-pointer" />
              <Label htmlFor="date-same" className="text-sm font-medium cursor-pointer">
                Same as Source ({config.effectiveDate})
              </Label>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
              <div className="flex items-center gap-2.5">
                <RadioGroupItem value="new" id="date-new" className="cursor-pointer" />
                <Label htmlFor="date-new" className="text-sm font-medium cursor-pointer">
                  Use New Date
                </Label>
              </div>
              <DatePickerInput
                value={newEffectiveDate}
                onChange={setNewEffectiveDate}
                disabled={dateOption === "same"}
                placeholder="DD-MM-YYYY"
                className="w-44 h-9"
              />
            </div>
          </RadioGroup>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-2 border-t dark:border-gray-700 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/ptax/master")}
            className="h-9 px-4 text-xs font-semibold rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleApplyConfiguration}
            className="h-9 px-4 text-xs font-semibold bg-theme hover:bg-theme/90 text-white rounded-sm gap-1.5"
          >
            <Check className="w-4 h-4" />
            Apply Configuration
          </Button>
        </div>
      </Card>
    </div>
  );
}
