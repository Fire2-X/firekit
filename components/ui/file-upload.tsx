"use client";

/* eslint-disable @next/next/no-img-element */
import * as React from "react";
import { Eye, FileText, ImageIcon, Trash2, UploadCloud } from "lucide-react";
import { DialogShell } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export type UploadedFile = {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  kind: "image" | "file";
};

type FileUploadLabels = {
  title: string;
  imageOnly: string;
  maxFiles: string;
  remove: string;
  preview: string;
};

type FileUploadProps = {
  value: UploadedFile[];
  onChange: (value: UploadedFile[]) => void;
  mode: "image" | "file";
  accept?: string;
  maxFiles?: number;
  disabled?: boolean;
  labels: FileUploadLabels;
  className?: string;
};

function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function createFileId(file: File) {
  return `${file.name}-${file.lastModified}-${crypto.randomUUID()}`;
}

function getKind(file: File): UploadedFile["kind"] {
  return file.type.startsWith("image/") ? "image" : "file";
}

export function FileUpload({
  value,
  onChange,
  mode,
  accept,
  maxFiles = 5,
  disabled = false,
  labels,
  className,
}: FileUploadProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [messages, setMessages] = React.useState<string[]>([]);
  const [preview, setPreview] = React.useState<UploadedFile | null>(null);

  const handleFiles = async (files: FileList | File[]) => {
    if (disabled) {
      return;
    }

    const incoming = Array.from(files);
    const warnings: string[] = [];
    const accepted =
      mode === "image"
        ? incoming.filter((file) => file.type.startsWith("image/"))
        : incoming;

    if (mode === "image" && accepted.length !== incoming.length) {
      warnings.push(labels.imageOnly);
    }

    const availableSlots = Math.max(maxFiles - value.length, 0);
    const selected = accepted.slice(0, availableSlots);

    if (accepted.length > availableSlots) {
      warnings.push(labels.maxFiles);
    }

    const nextFiles = await Promise.all(
      selected.map(async (file) => ({
        id: createFileId(file),
        name: file.name,
        type: file.type,
        dataUrl: await readFileAsDataUrl(file),
        kind: mode === "image" ? "image" : getKind(file),
      })),
    );

    onChange([...value, ...nextFiles]);
    setMessages(warnings);
  };

  const removeFile = (fileId: string) => {
    onChange(value.filter((file) => file.id !== fileId));
  };

  const showImageGrid = mode === "image";

  return (
    <div className={cn("space-y-2", className)}>
      <button
        type="button"
        className="flex min-h-24 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-muted-foreground/40 bg-muted/40 px-4 text-center transition hover:border-primary/60 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void handleFiles(event.dataTransfer.files);
        }}
      >
        <UploadCloud className="size-6 text-primary" />
        <span className="text-sm font-semibold text-foreground">{labels.title}</span>
      </button>
      <input
        ref={inputRef}
        aria-label={labels.title}
        type="file"
        accept={accept}
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          if (event.target.files) {
            void handleFiles(event.target.files);
            event.target.value = "";
          }
        }}
      />

      {showImageGrid && value.length ? (
        <div className="grid gap-2 sm:grid-cols-2">
          {value.map((file) => (
            <div
              key={file.id}
              className="group relative overflow-hidden rounded-xl border border-border bg-background"
            >
              <img
                alt=""
                className="h-24 w-full object-cover"
                src={file.dataUrl}
              />
              <div className="flex items-center gap-2 p-2">
                <ImageIcon className="size-3.5 shrink-0 text-muted-foreground" />
                <div className="min-w-0 flex-1 truncate text-sm font-medium">
                  {file.name}
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/35 opacity-0 transition group-hover:opacity-100">
                <button
                  type="button"
                  className="rounded-full bg-background/95 p-2 text-foreground shadow-sm transition hover:bg-background"
                  aria-label={labels.preview}
                  onClick={() => setPreview(file)}
                >
                  <Eye className="size-4" />
                </button>
                <button
                  type="button"
                  className="rounded-full bg-background/95 p-2 text-foreground shadow-sm transition hover:bg-background"
                  aria-label={labels.remove}
                  onClick={() => removeFile(file.id)}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!showImageGrid && value.length ? (
        <div className="space-y-2">
          {value.map((file) => (
            <div
              key={file.id}
              className="group flex items-center gap-2 rounded-xl border border-border bg-background p-2"
              data-testid="uploaded-file-row"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-medium">{file.name}</div>
                <div className="truncate text-xs text-muted-foreground">{file.type}</div>
              </div>
              <button
                type="button"
                className="rounded-full p-1.5 text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground group-hover:opacity-100 focus-visible:opacity-100"
                aria-label={labels.remove}
                onClick={() => removeFile(file.id)}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {messages.length ? (
        <div className="space-y-1 text-sm leading-5 text-destructive">
          {messages.map((message) => (
            <p key={message}>{message}</p>
          ))}
        </div>
      ) : null}

      <DialogShell
        open={Boolean(preview)}
        onOpenChange={(open) => !open && setPreview(null)}
        title={preview?.name ?? labels.preview}
        description={labels.preview}
        descriptionClassName="sr-only"
        className="max-w-[calc(100%-2rem)] border-0 p-4 sm:max-w-3xl"
      >
        {preview ? (
          <img
            alt={preview.name}
            className="max-h-[75vh] w-full rounded-xl object-contain"
            src={preview.dataUrl}
          />
        ) : null}
      </DialogShell>
    </div>
  );
}
