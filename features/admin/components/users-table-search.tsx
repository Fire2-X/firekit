"use client";

import { type FormEvent } from "react";
import { Search } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UsersTableSearchProps = {
  query: string;
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  onClearSearch: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

export function UsersTableSearch({
  query,
  searchTerm,
  setSearchTerm,
  onClearSearch,
  onSubmit,
}: UsersTableSearchProps) {
  const t = useTranslations("Admin.users");

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex-1 max-w-md">
        <Input
          type="text"
          size="md"
          startIcon={Search}
          placeholder={t("searchPlaceholder")}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          className="bg-background pr-4 text-foreground"
        />
      </div>
      <div className="flex items-center gap-2">
        <Button type="submit" size="md" variant="outline">
          {t("searchAction")}
        </Button>
        {query ? (
          <Button type="button" size="sm" variant="ghost" onClick={onClearSearch}>
            {t("clearSearch")}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
