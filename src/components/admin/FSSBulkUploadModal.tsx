import React, { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { Download, FileSpreadsheet, Loader2, Upload, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { adminBulkCreateFSSContacts } from "@/utils/apis/adminFullStackContactApi";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface Row {
  name: string;
  phone: string;
  location: string;
  selected: boolean;
}

const MAX_ROWS = 2000;
const phoneDigits = (p: string) => p.replace(/\D/g, "");

// Column detection: a header row is used when present, otherwise columns are Name | Phone | Location
const HEADER_PATTERNS = {
  name: /^(company|business|client|customer|shop|firm)?\s*name$|^company$|^business$|^client$/i,
  phone: /phone|mobile|contact|number|whatsapp/i,
  location: /location|place|city|address|area|district/i,
};

const cellText = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();

const parseSheet = (data: ArrayBuffer): Row[] => {
  const wb = XLSX.read(data, { type: "array" });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  if (!sheet) return [];
  // raw:false keeps phone numbers as displayed ("99471 22125") instead of numbers
  const grid = XLSX.utils.sheet_to_json<unknown[]>(sheet, { header: 1, raw: false, defval: "" });
  const rows = grid.map((r) => r.map(cellText)).filter((r) => r.some(Boolean));
  if (!rows.length) return [];

  let cols = { name: 0, phone: 1, location: 2 };
  const first = rows[0];
  const findCol = (re: RegExp) => first.findIndex((c) => re.test(c));
  const headerName = findCol(HEADER_PATTERNS.name);
  const headerPhone = findCol(HEADER_PATTERNS.phone);
  const hasHeader = headerPhone !== -1 && !phoneDigits(first[headerPhone] || "");
  if (hasHeader) {
    const headerLocation = findCol(HEADER_PATTERNS.location);
    cols = {
      name: headerName !== -1 ? headerName : 0,
      phone: headerPhone,
      location: headerLocation,
    };
    rows.shift();
  }

  return rows.map((r) => {
    const name = r[cols.name] || "";
    const phone = r[cols.phone] || "";
    const location = cols.location >= 0 ? r[cols.location] || "" : "";
    return { name, phone, location, selected: !!name && phoneDigits(phone).length >= 6 };
  });
};

const downloadTemplate = () => {
  const ws = XLSX.utils.aoa_to_sheet([
    ["Name", "Phone", "Location"],
    ["Bright Metals & Glasses", "99471 22125", "Chingavanam, Kottayam"],
  ]);
  ws["!cols"] = [{ wch: 36 }, { wch: 16 }, { wch: 30 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Contacts");
  XLSX.writeFile(wb, "fss-contacts-template.xlsx");
};

const FSSBulkUploadModal: React.FC<Props> = ({ open, onOpenChange }) => {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [rows, setRows] = useState<Row[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [reading, setReading] = useState(false);

  const reset = () => {
    setFileName("");
    setRows([]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const close = () => {
    onOpenChange(false);
    reset();
  };

  const handleFile = async (file?: File) => {
    if (!file) return;
    if (!/\.(xlsx|xls|csv)$/i.test(file.name)) {
      toast.error("Please choose an Excel (.xlsx, .xls) or CSV file");
      return;
    }
    setReading(true);
    try {
      const parsed = parseSheet(await file.arrayBuffer());
      if (!parsed.length) {
        toast.warn("No rows found in the file");
        return;
      }
      if (parsed.length > MAX_ROWS) {
        toast.error(`The file has ${parsed.length} rows. Upload at most ${MAX_ROWS} at a time.`);
        return;
      }
      setFileName(file.name);
      setRows(parsed);
    } catch {
      toast.error("Could not read the file");
    } finally {
      setReading(false);
    }
  };

  const uploadMutation = useMutation({
    mutationFn: () =>
      adminBulkCreateFSSContacts(
        rows
          .filter((r) => r.selected)
          .map((r) => ({ name: r.name, phone: r.phone, city: r.location })),
      ),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["fss-contacts"] });
      queryClient.invalidateQueries({ queryKey: ["adminFSSPendingTodayCount"] });
      const parts = [`${res.created} contact${res.created === 1 ? "" : "s"} imported`];
      if (res.duplicates) parts.push(`${res.duplicates} already existed`);
      if (res.skippedNoPhone) parts.push(`${res.skippedNoPhone} skipped (no name or phone)`);
      (res.created ? toast.success : toast.info)(parts.join(", "));
      close();
    },
    onError: (err: any) => toast.error(err?.response?.data?.message || "Upload failed"),
  });

  const selectedCount = rows.filter((r) => r.selected).length;
  const allSelected = rows.length > 0 && rows.every((r) => r.selected);
  const toggleRow = (i: number) =>
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, selected: !r.selected } : r)));

  return (
    <Dialog open={open} onOpenChange={(v) => (v ? onOpenChange(true) : close())}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
            Bulk Upload Contacts
          </DialogTitle>
          <DialogDescription>
            Upload an Excel or CSV file with columns <b>Name</b>, <b>Phone</b>, <b>Location</b> (a header row is
            optional). Numbers that already exist are skipped. New contacts are added as Pending, scheduled for today.
          </DialogDescription>
        </DialogHeader>

        {!rows.length ? (
          <div className="space-y-3">
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`cursor-pointer rounded-xl border-2 border-dashed px-6 py-10 flex flex-col items-center gap-2 text-center transition-colors ${
                dragOver
                  ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/30"
                  : "border-gray-300 hover:border-indigo-400 hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-900"
              }`}
            >
              {reading ? (
                <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
              ) : (
                <Upload className="w-8 h-8 text-indigo-500" />
              )}
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                Click to choose a file, or drag it here
              </p>
              <p className="text-xs text-gray-500">.xlsx, .xls or .csv</p>
              <input
                ref={fileRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </div>
            <button
              type="button"
              onClick={downloadTemplate}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              <Download className="w-3.5 h-3.5" />
              Download template
            </button>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600 shrink-0" />
              <span className="font-medium truncate">{fileName}</span>
              <span className="shrink-0">
                · {selectedCount} of {rows.length} selected
              </span>
              <button
                type="button"
                onClick={reset}
                className="ml-auto inline-flex items-center gap-1 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 shrink-0"
              >
                <X className="w-3.5 h-3.5" /> Choose another file
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-auto rounded-lg border border-gray-200 dark:border-gray-800">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-gray-50 dark:bg-gray-900 text-gray-500 uppercase tracking-wide">
                  <tr>
                    <th className="w-8 px-2 py-2">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={() => setRows((prev) => prev.map((r) => ({ ...r, selected: !allSelected })))}
                        aria-label="Select all rows"
                      />
                    </th>
                    <th className="px-2 py-2 text-left font-semibold">Name</th>
                    <th className="px-2 py-2 text-left font-semibold">Phone</th>
                    <th className="px-2 py-2 text-left font-semibold">Location</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {rows.map((r, i) => {
                    const invalid = !r.name || phoneDigits(r.phone).length < 6;
                    return (
                      <tr
                        key={i}
                        className={invalid ? "bg-rose-50/60 dark:bg-rose-950/20" : r.selected ? "" : "opacity-50"}
                        title={invalid ? "Missing name or phone; this row will be skipped" : undefined}
                      >
                        <td className="px-2 py-1.5 text-center">
                          <input
                            type="checkbox"
                            checked={r.selected}
                            disabled={invalid}
                            onChange={() => toggleRow(i)}
                            aria-label={`Select ${r.name || "row"}`}
                          />
                        </td>
                        <td className="px-2 py-1.5 text-gray-800 dark:text-gray-200">
                          {r.name || <span className="text-rose-500">Missing</span>}
                        </td>
                        <td className="px-2 py-1.5 font-mono text-gray-700 dark:text-gray-300 whitespace-nowrap">
                          {r.phone || <span className="text-rose-500 font-sans">Missing</span>}
                        </td>
                        <td className="px-2 py-1.5 text-gray-600 dark:text-gray-400">{r.location}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <DialogFooter>
          <button
            type="button"
            onClick={close}
            className="h-9 px-4 rounded-lg border border-gray-200 text-sm text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-900"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!selectedCount || uploadMutation.isPending}
            onClick={() => uploadMutation.mutate()}
            className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploadMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            Import {selectedCount || ""} contact{selectedCount === 1 ? "" : "s"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default FSSBulkUploadModal;
