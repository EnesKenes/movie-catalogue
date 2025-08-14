import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Pagination({ page, totalPages, fetchMovies, pageSize, setPageSize }) {
  const maxVisiblePages = 5;
  const pageNumbers = [];

  let startPage = Math.max(0, page - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(0, endPage - maxVisiblePages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }

  const pageSizeOptions = [5, 10, 20, 50];

  return (
    <div className="flex justify-center items-center gap-2 mt-4 mb-4 flex-wrap">
      {/* First */}
      <Button variant="outline" disabled={page === 0} onClick={() => fetchMovies(0)}>
        &lt;&lt;
      </Button>

      {/* Prev */}
      <Button variant="outline" disabled={page === 0} onClick={() => fetchMovies(page - 1)}>
        &lt;
      </Button>

      {/* Ellipsis before */}
      {startPage > 0 && (
        <>
          <Button variant="outline" onClick={() => fetchMovies(0)}>
            1
          </Button>
          {startPage > 1 && <span className="px-2">…</span>}
        </>
      )}

      {/* Numbered pages */}
      {pageNumbers.map((p) => (
        <Button
          key={p}
          variant={p === page ? "default" : "outline"}
          onClick={() => fetchMovies(p)}
        >
          {p + 1}
        </Button>
      ))}

      {/* Ellipsis after */}
      {endPage < totalPages - 1 && (
        <>
          {endPage < totalPages - 2 && <span className="px-2">…</span>}
          <Button variant="outline" onClick={() => fetchMovies(totalPages - 1)}>
            {totalPages}
          </Button>
        </>
      )}

      {/* Next */}
      <Button
        variant="outline"
        disabled={page + 1 >= totalPages}
        onClick={() => fetchMovies(page + 1)}
      >
        &gt;
      </Button>

      {/* Last */}
      <Button
        variant="outline"
        disabled={page + 1 >= totalPages}
        onClick={() => fetchMovies(totalPages - 1)}
      >
        &gt;&gt;
      </Button>

      {/* Page selector */}
      <Select value={String(page)} onValueChange={(val) => fetchMovies(Number(val))}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder="Select page" />
        </SelectTrigger>
        <SelectContent>
          {Array.from({ length: totalPages }, (_, i) => (
            <SelectItem key={i} value={String(i)}>
              Page {i + 1}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/*/!* Page size selector *!/*/}
      {/*<Select value={String(pageSize)} onValueChange={(val) => setPageSize(Number(val))}>*/}
      {/*  <SelectTrigger className="w-[160px]">*/}
      {/*    <SelectValue placeholder="Page size" />*/}
      {/*  </SelectTrigger>*/}
      {/*  <SelectContent>*/}
      {/*    {[5, 10, 20, 50].map((size) => (*/}
      {/*      <SelectItem key={size} value={String(size)}>*/}
      {/*        {size} / page*/}
      {/*      </SelectItem>*/}
      {/*    ))}*/}
      {/*  </SelectContent>*/}
      {/*</Select>*/}


    </div>
  );
}
