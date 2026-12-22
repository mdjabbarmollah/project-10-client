"use client";

import { Button } from "./button";
import { Select } from "./field";

export function Pagination({ page, totalPages, onChange, pageSize, onPageSizeChange }: {
  page: number;
  totalPages: number;
  onChange: (p: number) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
}) {
  if (totalPages <= 1 && !onPageSizeChange) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3.5 text-[11px] text-muted sm:px-5">
      <span>Page {page} of {totalPages}</span>
      <div className="flex items-center gap-2">
        {pageSize !== undefined && onPageSizeChange && (
          <label className="flex items-center gap-1.5 text-[11px]">
            Rows
            <Select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 w-[70px] rounded-full border-line px-3 pr-7 text-[11px] font-semibold text-ink"
            >
              {[5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          </label>
        )}
        <Button variant="outline" size="sm" className="h-8 rounded-lg px-3 text-[11px] font-semibold" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</Button>
        <Button variant="outline" size="sm" className="h-8 rounded-lg px-3 text-[11px] font-semibold" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next</Button>
      </div>
    </div>
  );
}
