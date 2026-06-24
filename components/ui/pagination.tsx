import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const defaultSiblingCount = 2;
const paginationControlClassName =
  "border border-border text-muted-foreground hover:bg-hover disabled:cursor-not-allowed disabled:opacity-40";
const paginationPageClassName =
  "text-muted-foreground hover:bg-hover data-[active=true]:border-border data-[active=true]:bg-foreground data-[active=true]:text-background";

type PaginationPageItem = number | "ellipsis";

function getPaginationItems({
  current,
  total,
  siblingCount = defaultSiblingCount,
}: {
  current: number;
  total: number;
  siblingCount?: number;
}): PaginationPageItem[] {
  if (total <= 0) {
    return [];
  }

  const normalizedCurrent = Math.min(Math.max(current, 1), total);
  const maxVisiblePages = siblingCount * 2 + 1;

  if (total <= maxVisiblePages) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const start = Math.max(
    1,
    Math.min(
      normalizedCurrent - siblingCount,
      total - maxVisiblePages + 1
    )
  );
  const end = Math.min(total, start + maxVisiblePages - 1);
  const pages: PaginationPageItem[] = [];

  if (start > 1) {
    pages.push(1);
  }

  if (start > 2) {
    pages.push("ellipsis");
  }

  for (let pageNumber = start; pageNumber <= end; pageNumber += 1) {
    pages.push(pageNumber);
  }

  if (end < total - 1) {
    pages.push("ellipsis");
  }

  if (end < total) {
    pages.push(total);
  }

  return pages;
}

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex items-center gap-0.5", className)}
      {...props}
    />
  );
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"button">;

function PaginationLink({
  className,
  isActive,
  size = "icon",
  type = "button",
  ...props
}: PaginationLinkProps) {
  return (
    <Button
      type={type}
      variant={isActive ? "outline" : "ghost"}
      size={size}
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(className)}
      {...props}
    />
  );
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label={text}
      size="md"
      className={cn("gap-1.5 pl-2", className)}
      {...props}
    >
      <ChevronLeftIcon data-icon="inline-start" className="size-4" />
      <span>{text}</span>
    </PaginationLink>
  );
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label={text}
      size="md"
      className={cn("gap-1.5 pr-2", className)}
      {...props}
    >
      <span>{text}</span>
      <ChevronRightIcon data-icon="inline-end" className="size-4" />
    </PaginationLink>
  );
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-8 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

type PaginationControlsProps = {
  total: number;
  current: number;
  onPageChange: (page: number) => void;
  siblingCount?: number;
  previousText?: string;
  nextText?: string;
  pageLabel?: string;
  className?: string;
  contentClassName?: string;
  controlClassName?: string;
  pageClassName?: string;
  ellipsisClassName?: string;
} & Omit<React.ComponentProps<"nav">, "onChange">;

function PaginationControls({
  total,
  current,
  onPageChange,
  siblingCount,
  previousText = "Previous",
  nextText = "Next",
  pageLabel,
  className,
  contentClassName,
  controlClassName,
  pageClassName,
  ellipsisClassName,
  ...props
}: PaginationControlsProps) {
  if (total <= 0) {
    return null;
  }

  const normalizedCurrent = Math.min(Math.max(current, 1), total);
  const pages = getPaginationItems({
    current: normalizedCurrent,
    total,
    siblingCount,
  });

  const handlePageChange = (page: number) => {
    if (page < 1 || page > total || page === normalizedCurrent) {
      return;
    }

    onPageChange(page);
  };

  return (
    <Pagination
      aria-label={pageLabel}
      className={cn(
        "items-center justify-between px-6 py-4 border-t border-border bg-secondary",
        className
      )}
      {...props}
    >
      <PaginationPrevious
        text={previousText}
        onClick={() => handlePageChange(normalizedCurrent - 1)}
        disabled={normalizedCurrent === 1}
        className={cn(paginationControlClassName, controlClassName)}
      />

      <PaginationContent className={cn("gap-2", contentClassName)}>
        {pages.map((page, index) =>
          page === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis
                className={cn("text-muted-foreground", ellipsisClassName)}
              />
            </PaginationItem>
          ) : (
            <PaginationItem key={page}>
              <PaginationLink
                onClick={() => handlePageChange(page)}
                isActive={normalizedCurrent === page}
                className={cn(paginationPageClassName, pageClassName)}
              >
                {page}
              </PaginationLink>
            </PaginationItem>
          )
        )}
      </PaginationContent>

      <PaginationNext
        text={nextText}
        onClick={() => handlePageChange(normalizedCurrent + 1)}
        disabled={normalizedCurrent === total}
        className={cn(paginationControlClassName, controlClassName)}
      />
    </Pagination>
  );
}

export {
  Pagination,
  PaginationContent,
  PaginationControls,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
};
