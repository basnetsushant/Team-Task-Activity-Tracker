export const STATUS_COLORS = {
  TODO: { border: "border-yellow-500", text: "text-yellow-600" },
  IN_PROGRESS: { border: "border-blue-500", text: "text-blue-600" },
  DONE: { border: "border-green-500", text: "text-green-600" },
} as const;

export const PRIORITY_COLORS = {
  HIGH: { border: "border-red-500", text: "text-red-600" },
  MEDIUM: { border: "border-yellow-500", text: "text-yellow-600" },
  LOW: { border: "border-green-500", text: "text-green-600" },
} as const;

export const STATUS_OPTIONS = [
  { value: "TODO", label: "Todo" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "DONE", label: "Done" },
] as const;

export const PRIORITY_OPTIONS = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
] as const;

export const SELECT_CLASS =
  "h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm";

export const LIMIT = 10;
export const DEFAULT_PAGE_SIZE = 10;
export const DEFAULT_PAGE = 1;
export const DEBOUNCE_DELAY = 300;
