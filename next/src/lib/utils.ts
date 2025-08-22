import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export type IsEqualTypes<T, U> = T extends U
  ? U extends T
    ? true
    : false
  : false;

export function getRandomImageSrc(): string {
  return `https://picsum.photos/${Math.round(Math.random() * 100)}?random`;
}

export function debounce<T extends (...args: any[]) => void>(
  func: T,
  delay: number
): T {
  let timer: NodeJS.Timeout;
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), delay);
  }) as T;
}

export const generatePagination = (currentPage: number, totalPages: number) => {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, i) => i);
  }

  if (currentPage <= 2) {
    return [0, 1, 2, "...", totalPages - 1, totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [0, 1, "...", totalPages - 2, totalPages - 1, totalPages];
  }
  return [
    0,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
};
export function upCaseFirstLetterOnly(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

export function formatSize(size: number | string | null | undefined): string {
  if (!size) return "";
  size = Number(size);
  const units = ["bytes", "kb", "mb", "gb"];
  let formattedSize = size;
  let unitIndex = 0;
  while (formattedSize >= 1024 && unitIndex < units.length - 1) {
    formattedSize /= 1024;
    unitIndex++;
  }
  return `${formattedSize.toFixed(2)} ${units[unitIndex]}`;
}

const invalidChars = /[<>:"/\\|?*\x00-\x1F]/;
const reservedNames = new Set([
  "CON",
  "PRN",
  "AUX",
  "NUL",
  "COM1",
  "COM2",
  "COM3",
  "COM4",
  "LPT1",
  "LPT2",
  "LPT3",
  "LPT4",
  "desktop.ini",
  "thumbs.db",
]);

export const isValidFileName = (
  name: string
): { valid: boolean; message?: string } => {
  const ic = name.match(invalidChars);
  if (name.match(invalidChars)) {
    return {
      valid: false,
      message: "Name contains invalid characters",
    };
  }

  if (reservedNames.has(name.toUpperCase())) {
    return {
      valid: false,
      message: "This name is reserved by the system",
    };
  }

  if (name.endsWith(".") || name.endsWith(" ")) {
    return {
      valid: false,
      message: "Name cannot end with a dot or space",
    };
  }

  return { valid: true };
};

export const scrollIntoElem = (scroll: boolean) => {
  if (scroll)
    return (el: HTMLTableRowElement | null) =>
      el?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
  else return null;
};

export const separateNameFromExtension = (fileName: string) => {
  const lastDotIndex = fileName.lastIndexOf(".");

  if (lastDotIndex === -1 || lastDotIndex === 0) {
    return { name: fileName, ext: "" };
  }

  return {
    name: fileName.slice(0, lastDotIndex),
    ext: fileName.slice(lastDotIndex + 1),
  };
};

export function isMappable(list: any): boolean {
  return (
    list !== undefined &&
    list !== null &&
    typeof list.map === "function" &&
    list.length > 0
  );
}
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export function formatDate(isoString: string) {
  const date = new Date(isoString);
  const frDate = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
  return frDate;
}
