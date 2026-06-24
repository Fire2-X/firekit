"use client";

import { useMemo, useState, useTransition } from "react";
import { Check, Copy, Loader2, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { generateXiaohongshuCopyAction } from "@/features/ai-tools/actions/xiaohongshu";
import {
  type AiGenerationHistoryItem,
  type XiaohongshuCopyInput,
  type XiaohongshuCopyOutput,
  xiaohongshuContentTypes,
  xiaohongshuLengthOptions,
  xiaohongshuToneStyles,
} from "@/features/ai-tools/types";
import { XIAOHONGSHU_COPYWRITER_CREDIT_COST } from "@/features/ai-tools/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

type XiaohongshuCopywriterProps = {
  history: AiGenerationHistoryItem[];
  locale: "en" | "zh";
};

const initialInput: XiaohongshuCopyInput = {
  topic: "",
  audience: "",
  contentType: "recommendation",
  keyPoints: "",
  tone: "friendly",
  length: "medium",
  mustInclude: "",
  avoid: "",
  conversionFocused: false,
};

export function XiaohongshuCopywriter({
  history,
  locale,
}: XiaohongshuCopywriterProps) {
  const t = useTranslations("tools.xiaohongshu");
  const [input, setInput] = useState<XiaohongshuCopyInput>(initialInput);
  const [output, setOutput] = useState<XiaohongshuCopyOutput | null>(
    history.find((item) => item.output)?.output ?? null,
  );
  const [selectedHistoryId, setSelectedHistoryId] = useState<string | null>(
    history.find((item) => item.output)?.id ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const canSubmit = useMemo(
    () =>
      input.topic.trim().length >= 2 &&
      input.audience.trim().length >= 2 &&
      input.keyPoints.trim().length >= 5,
    [input.audience, input.keyPoints, input.topic],
  );

  const updateInput = <Key extends keyof XiaohongshuCopyInput>(
    key: Key,
    value: XiaohongshuCopyInput[Key],
  ) => {
    setInput((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const handleGenerate = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateXiaohongshuCopyAction(input);
        setOutput(result.output);
        setSelectedHistoryId(result.generationId);
      } catch (generationError) {
        setError(
          generationError instanceof Error
            ? generationError.message
            : t("errors.generic"),
        );
      }
    });
  };

  const copyText = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1400);
  };

  const loadHistory = (item: AiGenerationHistoryItem) => {
    setInput(item.input);
    setOutput(item.output);
    setSelectedHistoryId(item.id);
    setError(null);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-6 2xl:grid-cols-[420px_minmax(0,1fr)]">
        <section className="rounded-lg border border-border bg-card p-5">
          <div className="mb-5">
            <h2 className="text-lg font-semibold">{t("form.title")}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("form.subtitle")}
            </p>
          </div>

          <div className="space-y-4">
            <Field label={t("fields.topic")}>
              <Input
                value={input.topic}
                onChange={(event) => updateInput("topic", event.target.value)}
                placeholder={t("placeholders.topic")}
              />
            </Field>

            <Field label={t("fields.audience")}>
              <Input
                value={input.audience}
                onChange={(event) => updateInput("audience", event.target.value)}
                placeholder={t("placeholders.audience")}
              />
            </Field>

            <Field label={t("fields.contentType")}>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                value={input.contentType}
                onChange={(event) =>
                  updateInput(
                    "contentType",
                    event.target.value as XiaohongshuCopyInput["contentType"],
                  )
                }
              >
                {xiaohongshuContentTypes.map((option) => (
                  <option key={option} value={option}>
                    {t(`contentTypes.${option}`)}
                  </option>
                ))}
              </select>
            </Field>

            <Field label={t("fields.keyPoints")}>
              <Textarea
                className="min-h-28 bg-background px-3"
                value={input.keyPoints}
                onChange={(event) => updateInput("keyPoints", event.target.value)}
                placeholder={t("placeholders.keyPoints")}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t("fields.tone")}>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={input.tone}
                  onChange={(event) =>
                    updateInput("tone", event.target.value as XiaohongshuCopyInput["tone"])
                  }
                >
                  {xiaohongshuToneStyles.map((option) => (
                    <option key={option} value={option}>
                      {t(`tones.${option}`)}
                    </option>
                  ))}
                </select>
              </Field>

              <Field label={t("fields.length")}>
                <select
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={input.length}
                  onChange={(event) =>
                    updateInput("length", event.target.value as XiaohongshuCopyInput["length"])
                  }
                >
                  {xiaohongshuLengthOptions.map((option) => (
                    <option key={option} value={option}>
                      {t(`lengths.${option}`)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label={t("fields.mustInclude")}>
              <Input
                value={input.mustInclude}
                onChange={(event) => updateInput("mustInclude", event.target.value)}
                placeholder={t("placeholders.mustInclude")}
              />
            </Field>

            <Field label={t("fields.avoid")}>
              <Input
                value={input.avoid}
                onChange={(event) => updateInput("avoid", event.target.value)}
                placeholder={t("placeholders.avoid")}
              />
            </Field>

            <label className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
              <span>
                <span className="block text-sm font-medium">
                  {t("fields.conversionFocused")}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {t("fields.conversionDescription")}
                </span>
              </span>
              <Switch
                checked={input.conversionFocused}
                setChecked={(checked) =>
                  updateInput("conversionFocused", checked)
                }
              />
            </label>

            {error ? (
              <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            ) : null}

            <Button
              className="w-full"
              disabled={!canSubmit || isPending}
              onClick={handleGenerate}
            >
              {isPending ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Sparkles className="mr-2 size-4" />
              )}
              {isPending
                ? t("form.generating")
                : t("form.generate", {
                    credits: XIAOHONGSHU_COPYWRITER_CREDIT_COST,
                  })}
            </Button>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card p-5">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">{t("result.title")}</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {t("result.subtitle")}
              </p>
            </div>
          </div>

          {output ? (
            <div className="space-y-5">
              <ResultBlock
                copied={copiedKey === "titles"}
                onCopy={() => copyText("titles", output.titles.join("\n"))}
                title={t("result.titles")}
              >
                <ol className="space-y-2">
                  {output.titles.map((title) => (
                    <li key={title} className="rounded-md bg-muted px-3 py-2 text-sm">
                      {title}
                    </li>
                  ))}
                </ol>
              </ResultBlock>

              <ResultBlock
                copied={copiedKey === "cover"}
                onCopy={() => copyText("cover", output.coverText)}
                title={t("result.cover")}
              >
                <p className="text-sm leading-6">{output.coverText}</p>
              </ResultBlock>

              <ResultBlock
                copied={copiedKey === "body"}
                onCopy={() => copyText("body", output.body)}
                title={t("result.body")}
              >
                <p className="whitespace-pre-wrap text-sm leading-7">{output.body}</p>
              </ResultBlock>

              <ResultBlock
                copied={copiedKey === "hashtags"}
                onCopy={() => copyText("hashtags", output.hashtags.join(" "))}
                title={t("result.hashtags")}
              >
                <div className="flex flex-wrap gap-2">
                  {output.hashtags.map((tag) => (
                    <span key={tag} className="rounded-full bg-muted px-3 py-1 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </ResultBlock>

              <ResultBlock
                copied={copiedKey === "comment"}
                onCopy={() => copyText("comment", output.commentGuide)}
                title={t("result.comment")}
              >
                <p className="text-sm leading-6">{output.commentGuide}</p>
              </ResultBlock>

              <ResultBlock
                copied={copiedKey === "strategy"}
                onCopy={() => copyText("strategy", output.strategyNote)}
                title={t("result.strategy")}
              >
                <p className="text-sm leading-6 text-muted-foreground">
                  {output.strategyNote}
                </p>
              </ResultBlock>
            </div>
          ) : (
            <div className="flex min-h-96 items-center justify-center rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              {t("result.empty")}
            </div>
          )}
        </section>
      </div>

      <aside className="rounded-lg border border-border bg-card p-5 xl:sticky xl:top-8 xl:max-h-[calc(100vh-4rem)] xl:overflow-auto">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">{t("history.title")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("history.subtitle")}
          </p>
        </div>

        {history.length ? (
          <div className="space-y-3">
            {history.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => loadHistory(item)}
                className={`w-full rounded-lg border p-3 text-left transition hover:bg-muted ${
                  selectedHistoryId === item.id
                    ? "border-primary bg-muted"
                    : "border-border bg-background"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="line-clamp-1 text-sm font-medium">
                    {item.input.topic}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    -{item.creditsCost}
                  </span>
                </div>
                <p className="line-clamp-2 text-xs leading-5 text-muted-foreground">
                  {item.input.audience}
                </p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {new Date(item.createdAt).toLocaleString(locale === "zh" ? "zh-CN" : "en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">
            {t("history.empty")}
          </div>
        )}
      </aside>
    </div>
  );
}

function Field({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function ResultBlock({
  children,
  copied,
  onCopy,
  title,
}: {
  children: React.ReactNode;
  copied: boolean;
  onCopy: () => void;
  title: string;
}) {
  return (
    <div className="rounded-lg border border-border p-4">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">{title}</h3>
        <Button size="icon" variant="ghost" onClick={onCopy} aria-label={`Copy ${title}`}>
          {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
        </Button>
      </div>
      {children}
    </div>
  );
}
