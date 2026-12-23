import { useState, useMemo, useCallback } from "react";
import { Card, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { DatePickerInput } from "@/components/DatePickerInput";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupText } from "@/components/ui/input-group";
import { Plus, Trash2, Users } from "lucide-react";
import { getCoreRowModel, useReactTable, type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/DataTable";

// Nominee interface defines the structure of each nominee row in the table
export interface Nominee {
  id: string;
  name: string;
  relation: string;
  gender: string;
  dob: string;
  age: number | "";
  nomineeSeq: string;
  decFormPrint: "Yes" | "No";
  pfApplicable: boolean;
  gratuityApplicable: boolean;
  percentage: number;
  gratuityPercentage: number;
  bloodGroup: string;
  education: string;
}

const BLOOD_GROUP_OPTIONS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

// Helper function to calculate age based on date of birth string in dd/MM/yyyy format
const calculateAge = (dobString: string): number | "" => {
  if (!dobString) return "";

  // Support both dash (-) and slash (/) separators
  const separator = dobString.includes("-") ? "-" : "/";
  const parts = dobString.split(separator);
  if (parts.length !== 3) return "";

  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  const year = parseInt(parts[2], 10);

  if (isNaN(day) || isNaN(month) || isNaN(year)) return "";

  const birthDate = new Date(year, month, day);
  const today = new Date();

  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }

  return age >= 0 ? age : "";
};

// Initial state data matching the screenshot values
const initialNominees: Nominee[] = [
  {
    id: "1",
    name: "JIGNESHKUMAR PATEL",
    relation: "Father",
    gender: "Male",
    dob: "12/05/1956",
    age: 68,
    nomineeSeq: "1",
    decFormPrint: "Yes",
    pfApplicable: true,
    gratuityApplicable: true,
    percentage: 60,
    gratuityPercentage: 60,
    bloodGroup: "O+",
    education: "Graduate",
  },
  {
    id: "2",
    name: "KANTABEN PATEL",
    relation: "Mother",
    gender: "Female",
    dob: "15/08/1960",
    age: 63,
    nomineeSeq: "2",
    decFormPrint: "No",
    pfApplicable: true,
    gratuityApplicable: true,
    percentage: 30,
    gratuityPercentage: 30,
    bloodGroup: "B+",
    education: "12th Pass",
  },
  {
    id: "3",
    name: "DHRUV PATEL",
    relation: "Son",
    gender: "Male",
    dob: "20/11/1990",
    age: 32,
    nomineeSeq: "3",
    decFormPrint: "No",
    pfApplicable: false,
    gratuityApplicable: true,
    percentage: 10,
    gratuityPercentage: 10,
    bloodGroup: "A+",
    education: "Post Graduate",
  },
];

// NomineesTab displays an editable nominee summary table, allowing HR users to
// add, modify, and delete nominees for an employee with integrated form validation.
export default function NomineesTab({
  readOnly = false,
  isAddMode = false,
}: {
  readOnly?: boolean;
  isAddMode?: boolean;
}) {
  const [nominees, setNominees] = useState<Nominee[]>(() => (isAddMode ? [] : initialNominees));

  // Add a new empty row to the nominee table list
  const handleAddRow = () => {
    const newRow: Nominee = {
      id: `nominee-${Date.now()}`,
      name: "",
      relation: "",
      gender: "",
      dob: "",
      age: "",
      nomineeSeq: "",
      decFormPrint: "No",
      pfApplicable: false,
      gratuityApplicable: false,
      percentage: 0,
      gratuityPercentage: 0,
      bloodGroup: "",
      education: "",
    };
    setNominees((prev) => [...prev, newRow]);
  };

  // Delete a specific nominee row by its ID
  const handleDeleteRow = useCallback((id: string) => {
    setNominees((prev) => prev.filter((n) => n.id !== id));
  }, []);

  // Handle changes for any input fields within a row
  const handleInputChange = useCallback(<K extends keyof Nominee>(
    id: string,
    field: K,
    value: Nominee[K]
  ) => {
    setNominees((prev) =>
      prev.map((n) => {
        if (n.id === id) {
          const updated = { ...n, [field]: value };
          // Auto-calculate the age field if date of birth has changed
          if (field === "dob") {
            updated.age = calculateAge(value as string);
          }
          return updated;
        }
        return n;
      })
    );
  }, []);

  const columns = useMemo<ColumnDef<Nominee>[]>(
    () => [
      {
        id: "srNo",
        header: "Sr. No.",
        cell: ({ row }) => (
          <div className="w-10 h-9 mx-auto flex items-center justify-center border border-gray-200 dark:border-zinc-800 rounded bg-[#FAF9FC] dark:bg-zinc-900 font-semibold text-gray-700 dark:text-gray-300 text-sm">
            {row.index + 1}
          </div>
        ),
      },
      {
        accessorKey: "name",
        header: () => (
          <span>
            Nominee Name <span className="text-red-500">*</span>
          </span>
        ),
        cell: ({ row }) => (
          <Input
            value={row.original.name}
            onChange={(e) => handleInputChange(row.original.id, "name", e.target.value.toUpperCase())}
            placeholder="Enter Nominee Name"
            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg font-medium uppercase min-w-[200px]"
          />
        ),
      },
      {
        accessorKey: "relation",
        header: () => (
          <span>
            Relation <span className="text-red-500">*</span>
          </span>
        ),
        cell: ({ row }) => (
          <Select
            value={row.original.relation}
            onValueChange={(val) => handleInputChange(row.original.id, "relation", val)}
          >
            <SelectTrigger size="default" className="h-9 w-full border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none min-w-[120px]">
              <SelectValue placeholder="Relation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Father">Father</SelectItem>
              <SelectItem value="Mother">Mother</SelectItem>
              <SelectItem value="Spouse">Spouse</SelectItem>
              <SelectItem value="Son">Son</SelectItem>
              <SelectItem value="Daughter">Daughter</SelectItem>
              <SelectItem value="Brother">Brother</SelectItem>
              <SelectItem value="Sister">Sister</SelectItem>
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "gender",
        header: () => (
          <span>
            Gender <span className="text-red-500">*</span>
          </span>
        ),
        cell: ({ row }) => (
          <Select
            value={row.original.gender}
            onValueChange={(val) => handleInputChange(row.original.id, "gender", val)}
          >
            <SelectTrigger size="default" className="h-9 w-full border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none min-w-[100px]">
              <SelectValue placeholder="Gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Male">Male</SelectItem>
              <SelectItem value="Female">Female</SelectItem>
              <SelectItem value="Other">Other</SelectItem>
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "dob",
        header: () => (
          <span>
            Date of Birth <span className="text-red-500">*</span>
          </span>
        ),
        cell: ({ row }) => (
          <DatePickerInput
            value={row.original.dob}
            onChange={(val) => handleInputChange(row.original.id, "dob", val)}
            valueFormat="dd/MM/yyyy"
            displayFormat="dd/MM/yyyy"
            className="h-9 w-full border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg min-w-[140px]"
          />
        ),
      },
      {
        accessorKey: "age",
        header: "Age",
        cell: ({ row }) => (
          <Input
            type="number"
            value={row.original.age}
            onChange={(e) =>
              handleInputChange(
                row.original.id,
                "age",
                e.target.value === "" ? "" : Number(e.target.value)
              )
            }
            placeholder="Age"
            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg font-medium w-18"
          />
        ),
      },
      {
        accessorKey: "nomineeSeq",
        header: "Nominee Seq.",
        cell: ({ row }) => (
          <Input
            type="number"
            value={row.original.nomineeSeq}
            onChange={(e) => handleInputChange(row.original.id, "nomineeSeq", e.target.value)}
            placeholder="Seq."
            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg font-medium w-20"
          />
        ),
      },
      {
        accessorKey: "decFormPrint",
        header: "Dec.Form Print",
        cell: ({ row }) => (
          <Select
            value={row.original.decFormPrint}
            onValueChange={(val) => handleInputChange(row.original.id, "decFormPrint", val as "Yes" | "No")}
          >
            <SelectTrigger size="default" className="h-9 w-full border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none min-w-[90px]">
              <SelectValue placeholder="No" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="No">No</SelectItem>
              <SelectItem value="Yes">Yes</SelectItem>
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "pfApplicable",
        header: () => <div className="text-center">P.F</div>,
        cell: ({ row }) => (
          <div className="flex justify-center items-center pt-2">
            <Checkbox
              checked={row.original.pfApplicable}
              onCheckedChange={(checked) =>
                handleInputChange(row.original.id, "pfApplicable", !!checked)
              }
            />
          </div>
        ),
      },
      {
        accessorKey: "gratuityApplicable",
        header: () => <div className="text-center">Gratuity</div>,
        cell: ({ row }) => (
          <div className="flex justify-center items-center pt-2">
            <Checkbox
              checked={row.original.gratuityApplicable}
              onCheckedChange={(checked) =>
                handleInputChange(row.original.id, "gratuityApplicable", !!checked)
              }
            />
          </div>
        ),
      },
      {
        accessorKey: "percentage",
        header: () => (
          <span>
            P.F Per(%) <span className="text-red-500">*</span>
          </span>
        ),
        cell: ({ row }) => (
          <InputGroup className="h-9 w-[115px] border-[#EAE6F3] dark:border-zinc-800 rounded-lg overflow-hidden">
            <InputGroupInput
              type="number"
              value={row.original.percentage || ""}
              onChange={(e) =>
                handleInputChange(
                  row.original.id,
                  "percentage",
                  e.target.value === "" ? 0 : Number(e.target.value)
                )
              }
              min={0}
              max={100}
              placeholder="0.00"
              className="h-full"
            />
            <InputGroupAddon align="inline-end" className="bg-muted px-2 border-l h-full shrink-0">
              <InputGroupText className="text-xs">%</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        ),
      },
      {
        accessorKey: "gratuityPercentage",
        header: "Gratuity Per(%)",
        cell: ({ row }) => (
          <InputGroup className="h-9 w-[115px] border-[#EAE6F3] dark:border-zinc-800 rounded-lg overflow-hidden">
            <InputGroupInput
              type="number"
              value={row.original.gratuityPercentage || ""}
              onChange={(e) =>
                handleInputChange(
                  row.original.id,
                  "gratuityPercentage",
                  e.target.value === "" ? 0 : Number(e.target.value)
                )
              }
              min={0}
              max={100}
              placeholder="0.00"
              className="h-full"
            />
            <InputGroupAddon align="inline-end" className="bg-muted px-2 border-l h-full shrink-0">
              <InputGroupText className="text-xs">%</InputGroupText>
            </InputGroupAddon>
          </InputGroup>
        ),
      },
      {
        accessorKey: "bloodGroup",
        header: "Blood Grp.",
        cell: ({ row }) => (
          <Select
            value={row.original.bloodGroup}
            onValueChange={(val) => handleInputChange(row.original.id, "bloodGroup", val)}
          >
            <SelectTrigger size="default" className="h-9 w-full border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg shadow-none min-w-[100px]">
              <SelectValue placeholder="Blood Grp." />
            </SelectTrigger>
            <SelectContent>
              {BLOOD_GROUP_OPTIONS.map((bg) => (
                <SelectItem key={bg} value={bg}>
                  {bg}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ),
      },
      {
        accessorKey: "education",
        header: "Nominee Education",
        cell: ({ row }) => (
          <Input
            value={row.original.education}
            onChange={(e) => handleInputChange(row.original.id, "education", e.target.value)}
            placeholder="Education Details"
            className="h-9 px-3 border-[#EAE6F3] dark:border-zinc-800 bg-white dark:bg-zinc-950 text-gray-900 dark:text-white rounded-lg font-medium min-w-[160px]"
          />
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-center">Actions</div>,
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={readOnly}
              onClick={() => handleDeleteRow(row.original.id)}
              className="h-9 w-9 rounded-lg text-red-700 hover:text-red-700 transition-all cursor-pointer disabled:opacity-40"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleDeleteRow, handleInputChange, readOnly]
  );

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data: nominees,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  // Compute total allocation percentage sums
  const totalPfPercentage = nominees.reduce((sum, n) => sum + (Number(n.percentage) || 0), 0);
  const totalGratuityPercentage = nominees.reduce((sum, n) => sum + (Number(n.gratuityPercentage) || 0), 0);
  const isPfSumValid = totalPfPercentage === 100;
  const isGratuitySumValid = totalGratuityPercentage === 100;

  return (
    <div className="flex flex-col gap-4">
      <Card className="p-4 gap-4 rounded-sm shadow-sm bg-white dark:bg-background border dark:border-gray-700 overflow-hidden">
        {/* Title, Icon, and Add Button on top */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-theme/10 rounded-lg">
              <Users className="w-5 h-5 text-theme" />
            </div>
            <h2 className="text-base font-bold text-[#202C4B] dark:text-white">
              Nominee Details
            </h2>
          </div>

          {!readOnly && (
            <Button
              type="button"
              variant="outline"
              onClick={handleAddRow}
              className="border-theme text-theme hover:bg-theme/5 hover:text-theme rounded-xl px-4 py-2 h-10 font-semibold flex items-center gap-2 cursor-pointer transition-all"
            >
              <Plus className="h-4 w-4 stroke-[3px]" />
              Add New Nominee
            </Button>
          )}
        </div>

        {/* TanStack Table with DataTable styling wrapper */}
        <div className={`border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-white dark:bg-zinc-950 ${readOnly ? "pointer-events-none select-none opacity-95" : ""}`}>
          <DataTable
            table={table}
            isLoading={false}
            isError={false}
            columnCount={columns.length}
            errorMessage="No Nominees Found"
            className="w-full min-w-[1500px]"
            emptyState={
              <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">No nominee records added yet.</p>
                {!readOnly && (
                  <Button
                    type="button"
                    variant="link"
                    onClick={handleAddRow}
                    className="text-theme font-semibold mt-1 hover:text-theme/80"
                  >
                    Add your first nominee
                  </Button>
                )}
              </div>
            }
          />
        </div>

        {/* Card Footer matching the requested layout */}
        <CardFooter className="flex flex-wrap gap-4 items-center justify-between border-t border-border px-0 pt-3">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#202C4B] dark:text-white">Total P.F %</span>
              <span className={`px-3 py-1 text-sm font-semibold rounded-md border ${isPfSumValid
                ? "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/50"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50"
                }`}>
                {totalPfPercentage.toFixed(2)} %
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[#202C4B] dark:text-white">Total Gratuity %</span>
              <span className={`px-3 py-1 text-sm font-semibold rounded-md border ${isGratuitySumValid
                ? "bg-green-500/10 text-green-700 dark:text-green-400 border-green-200 dark:border-green-900/50"
                : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-900/50"
                }`}>
                {totalGratuityPercentage.toFixed(2)} %
              </span>
            </div>
          </div>
          <div className="text-sm font-semibold text-[#202C4B] dark:text-gray-300">
            Note: P.F and Gratuity percentage must be equal to 100%.
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}