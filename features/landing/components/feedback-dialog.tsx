"use client";

import React from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogFooter,
  DialogShell,
} from "@/components/ui/dialog";
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type FeedbackType = "suggestion" | "issue";

type FeedbackDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

const MAX_ATTACHMENTS = 5;

export function FeedbackDialog({ open, onOpenChange }: FeedbackDialogProps) {
  const t = useTranslations();
  const [type, setType] = React.useState<FeedbackType>("suggestion");
  const [description, setDescription] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [attachments, setAttachments] = React.useState<UploadedFile[]>([]);
  const [status, setStatus] = React.useState<"idle" | "submitting" | "success" | "error">("idle");
  const [messages, setMessages] = React.useState<string[]>([]);

  const reset = React.useCallback(() => {
    setType("suggestion");
    setDescription("");
    setEmail("");
    setAttachments([]);
    setStatus("idle");
    setMessages([]);
  }, []);

  const handleOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen);
    if (!nextOpen) {
      reset();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("submitting");
    setMessages([]);

    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type,
          description,
          email,
          attachments: attachments.map(({ name, type: attachmentType, dataUrl }) => ({
            name,
            type: attachmentType,
            dataUrl,
          })),
        }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || result?.code !== 0) {
        throw new Error(result?.msg ?? t("feedback.form.errors.submit"));
      }

      setStatus("success");
      setMessages([t("feedback.form.success")]);
    } catch (error) {
      setStatus("error");
      setMessages([error instanceof Error ? error.message : t("feedback.form.errors.submit")]);
    }
  };

  return (
    <DialogShell
      open={open}
      onOpenChange={handleOpenChange}
      title={t("feedback.form.title")}
      description={t("feedback.form.description")}
      className="max-h-[calc(100vh-1.5rem)] w-[500px] max-w-[calc(100%-2rem)] overflow-y-auto rounded-2xl border-0 p-5 shadow-2xl sm:p-7"
    >
        <form className="mt-2 space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {t("feedback.form.type")}
            </Label>
            <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
              {(["suggestion", "issue"] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  className={cn(
                    "min-h-10 rounded-lg px-3 text-sm font-semibold transition",
                    type === option
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                  onClick={() => setType(option)}
                >
                  {t(`feedback.form.types.${option}`)}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              htmlFor="feedback-description"
            >
              {t("feedback.form.descriptionLabel")}
            </Label>
            <Textarea
              required
              id="feedback-description"
              className="min-h-24 resize-y rounded-xl border-transparent bg-muted px-4 py-3 text-sm"
              placeholder={t("feedback.form.descriptionPlaceholder")}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              htmlFor="feedback-email"
            >
              {t("feedback.form.email")}
            </Label>
            <Input
              required
              id="feedback-email"
              size="md"
              type="email"
              className="h-10 rounded-xl border-transparent bg-muted px-4 text-sm"
              placeholder={t("feedback.form.emailPlaceholder")}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label
              className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
            >
              {t("feedback.form.attachments")}
            </Label>
            <FileUpload
              accept="image/*"
              labels={{
                title: t("feedback.form.upload"),
                imageOnly: t("feedback.form.errors.imageOnly"),
                maxFiles: t("feedback.form.errors.maxImages"),
                remove: t("feedback.form.removeAttachment"),
                preview: t("feedback.form.previewAttachment"),
              }}
              maxFiles={MAX_ATTACHMENTS}
              mode="image"
              value={attachments}
              onChange={setAttachments}
            />
          </div>

          {messages.length ? (
            <div
              className={cn(
                "space-y-1 text-sm leading-5",
                status === "success" ? "text-green-600" : "text-destructive",
              )}
            >
              {messages.map((item) => (
                <p key={item}>{item}</p>
              ))}
            </div>
          ) : null}

          <DialogFooter className="gap-3 sm:justify-between">
            <DialogClose asChild>
              <Button
                type="button"
                variant="secondary"
                className="h-10 min-w-32 rounded-full text-sm"
              >
                {t("feedback.form.cancel")}
              </Button>
            </DialogClose>
            <Button
              type="submit"
              className="h-10 min-w-44 rounded-full text-sm shadow-lg shadow-primary/20"
              disabled={status === "submitting"}
            >
              {status === "submitting" ? t("feedback.form.submitting") : t("feedback.form.submit")}
              <Send className="ml-2 size-4" />
            </Button>
          </DialogFooter>
        </form>
    </DialogShell>
  );
}
