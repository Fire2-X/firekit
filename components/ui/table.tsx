import * as React from "react";

import { cn } from "@/lib/utils";

type TableColumn<TData> = {
  id: React.Key;
  header: React.ReactNode;
  cell?: (row: TData, index: number) => React.ReactNode;
  align?: "left" | "center" | "right";
  headerClassName?: string;
  cellClassName?: string | ((row: TData, index: number) => string | undefined);
};

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom text-sm", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "bg-secondary [&_tr]:border-b [&_tr]:hover:bg-transparent",
        className
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn(
        "divide-y divide-border [&_tr:last-child]:border-0 [&_tr]:hover:bg-hover/50",
        className
      )}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "border-t bg-muted/50 font-medium [&>tr]:last:border-b-0",
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b transition-colors has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "px-6 py-3 text-left align-middle text-xs font-medium uppercase tracking-wider whitespace-nowrap text-muted-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-6 py-4 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("mt-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

type DataTableProps<TData> = {
  columns: readonly TableColumn<TData>[];
  data: readonly TData[];
  getRowKey: (row: TData, index: number) => React.Key;
  caption?: React.ReactNode;
  emptyText?: React.ReactNode;
  footer?: React.ReactNode;
  renderRow?: (row: TData, index: number) => React.ReactNode;
  className?: string;
  headerClassName?: string;
  headerRowClassName?: string;
  bodyClassName?: string;
  rowClassName?: string | ((row: TData, index: number) => string | undefined);
  emptyCellClassName?: string;
};

function getTableAlignClassName(align?: TableColumn<unknown>["align"]) {
  if (align === "center") {
    return "text-center";
  }

  if (align === "right") {
    return "text-right";
  }

  return undefined;
}

function DataTable<TData>({
  columns,
  data,
  getRowKey,
  caption,
  emptyText,
  footer,
  renderRow,
  className,
  headerClassName,
  headerRowClassName,
  bodyClassName,
  rowClassName,
  emptyCellClassName,
}: DataTableProps<TData>) {
  return (
    <Table className={className}>
      {caption ? <TableCaption>{caption}</TableCaption> : null}
      <TableHeader className={headerClassName}>
        <TableRow className={cn("hover:bg-transparent", headerRowClassName)}>
          {columns.map((column) => (
            <TableHead
              key={column.id}
              className={cn(
                getTableAlignClassName(column.align),
                column.headerClassName
              )}
            >
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody className={bodyClassName}>
        {data.length > 0
          ? data.map((row, index) => {
              if (renderRow) {
                return renderRow(row, index);
              }

              const resolvedRowClassName =
                typeof rowClassName === "function"
                  ? rowClassName(row, index)
                  : rowClassName;

              return (
                <TableRow
                  key={getRowKey(row, index)}
                  className={resolvedRowClassName}
                >
                  {columns.map((column) => {
                    const resolvedCellClassName =
                      typeof column.cellClassName === "function"
                        ? column.cellClassName(row, index)
                        : column.cellClassName;

                    return (
                      <TableCell
                        key={column.id}
                        className={cn(
                          getTableAlignClassName(column.align),
                          resolvedCellClassName
                        )}
                      >
                        {column.cell?.(row, index)}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })
          : null}
        {data.length === 0 && emptyText ? (
          <TableRow>
            <TableCell
              colSpan={columns.length}
              className={cn(
                "py-12 text-center text-sm text-muted-foreground",
                emptyCellClassName
              )}
            >
              {emptyText}
            </TableCell>
          </TableRow>
        ) : null}
      </TableBody>
      {footer ? <TableFooter>{footer}</TableFooter> : null}
    </Table>
  );
}

export {
  DataTable,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  type TableColumn,
};
