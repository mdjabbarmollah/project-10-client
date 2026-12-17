"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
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
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-muted">
      <span>Page {page} of {totalPages}</span>
      <div className="flex items-center gap-2">
        {pageSize !== undefined && onPageSizeChange && (
          <label className="flex items-center gap-2 text-[11px]">Rows
            <Select value={pageSize} onChange={(e) => onPageSizeChange(Number(e.target.value))} className="h-8 w-16 px-2 text-xs">
              {[5, 10, 20].map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
          </label>
        )}
        <Button variant="outline" size="sm" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft size={13} /> Previous</Button>
        <Button variant="outline" size="sm" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next <ChevronRight size={13} /></Button>
      </div>
    </div>
  );
}
