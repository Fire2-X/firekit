"use client";

import { type FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "@/components/ui/sonner";
import { PaginationControls } from "@/components/ui/pagination";
import {
  DataTable,
} from "@/components/ui/table";
import { banUser, updateUserRole } from "@/features/admin/actions/user-actions";
import { UserCreditsModal } from "@/features/admin/components/user-credits-modal";
import { UserDetailModal } from "@/features/admin/components/user-detail-modal";
import { UserSubscriptionModal } from "@/features/admin/components/user-subscription-modal";
import { UsersTableRow } from "@/features/admin/components/users-table-row";
import { UsersTableSearch } from "@/features/admin/components/users-table-search";
import type { AdminUserListItem } from "@/features/admin/types";

type User = AdminUserListItem;

interface UsersTableProps {
  users: User[];
  query: string;
  currentPage: number;
  pageSize: number;
  totalPages: number;
  totalUsers: number;
}

export function UsersTable({
  users: initialUsers,
  query,
  currentPage,
  pageSize,
  totalPages,
  totalUsers,
}: UsersTableProps) {
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations("Admin.users");

  const [users, setUsers] = useState(initialUsers);
  const [searchTerm, setSearchTerm] = useState(query);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isCreditsModalOpen, setIsCreditsModalOpen] = useState(false);
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false);

  const hasResults = users.length > 0;
  const pageStart = totalUsers === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const pageEnd = totalUsers === 0 ? 0 : Math.min(totalUsers, pageStart + users.length - 1);

  useEffect(() => {
    setUsers(initialUsers);
  }, [initialUsers]);

  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  const createUsersUrl = (nextQuery: string, nextPage: number) => {
    const params = new URLSearchParams();

    if (nextQuery) {
      params.set("query", nextQuery);
    }

    if (nextPage > 1) {
      params.set("page", String(nextPage));
    }

    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedSearchTerm = searchTerm.trim();
    router.replace(createUsersUrl(normalizedSearchTerm, 1), { scroll: false });
  };

  const handleClearSearch = () => {
    setSearchTerm("");
    router.replace(pathname, { scroll: false });
  };

  const handlePageChange = (pageNumber: number) => {
    if (pageNumber < 1 || pageNumber > totalPages || pageNumber === currentPage) {
      return;
    }

    router.push(createUsersUrl(query, pageNumber), { scroll: false });
  };

  const handleUpdateRole = async (userId: string, newRole: string) => {
    try {
      await updateUserRole(userId, newRole);
      setUsers((currentUsers) =>
        currentUsers.map((existingUser) =>
          existingUser.id === userId ? { ...existingUser, role: newRole } : existingUser
        )
      );
      toast.success(t("roleUpdated"));
    } catch {
      toast.error(t("roleUpdateFailed"));
    }
  };

  const handleBanUser = async (userId: string, banned: boolean, reason?: string) => {
    try {
      await banUser(userId, banned, reason);
      setUsers((currentUsers) =>
        currentUsers.map((existingUser) =>
          existingUser.id === userId
            ? { ...existingUser, banned, banReason: reason || null }
            : existingUser
        )
      );
      toast.success(banned ? t("userBanned") : t("userUnbanned"));
    } catch {
      toast.error(t("banFailed"));
    }
  };

  const closeSelectedUserModal = () => {
    setIsDetailModalOpen(false);
    setIsCreditsModalOpen(false);
    setIsSubscriptionModalOpen(false);
    setSelectedUser(null);
  };

  return (
    <div className="space-y-4">
      <UsersTableSearch
        query={query}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        onClearSearch={handleClearSearch}
        onSubmit={handleSearchSubmit}
      />

      <div className="text-sm text-muted-foreground">
        {query
          ? t("matchingUsers", { count: totalUsers, query })
          : t("totalUsers", { count: totalUsers })}
        {hasResults
          ? ` | ${t("pageSummary", { from: pageStart, to: pageEnd, total: totalUsers })}`
          : ""}
      </div>

      <div className="bg-background rounded-lg border border-border overflow-hidden">
        <DataTable
          columns={[
            { id: "user", header: t("user") },
            { id: "role", header: t("role") },
            { id: "subscription", header: t("subscription") },
            { id: "credits", header: t("credits") },
            { id: "status", header: t("status") },
            { id: "joined", header: t("joined") },
            { id: "actions", header: t("actions") },
          ]}
          data={users}
          getRowKey={(user) => user.id}
          emptyText={query ? t("emptySearchState") : t("emptyState")}
          renderRow={(user) => (
              <UsersTableRow
                key={user.id}
                user={user}
                onBanUser={handleBanUser}
                onOpenCredits={(nextUser) => {
                  setSelectedUser(nextUser);
                  setIsCreditsModalOpen(true);
                }}
                onOpenDetails={(nextUser) => {
                  setSelectedUser(nextUser);
                  setIsDetailModalOpen(true);
                }}
                onOpenSubscription={(nextUser) => {
                  setSelectedUser(nextUser);
                  setIsSubscriptionModalOpen(true);
                }}
                onUpdateRole={handleUpdateRole}
              />
          )}
        />

        {totalUsers > 0 ? (
          <PaginationControls
            total={totalPages}
            current={currentPage}
            onPageChange={handlePageChange}
            previousText={t("pagination.previous")}
            nextText={t("pagination.next")}
            pageLabel={t("pagination.page", { current: currentPage, total: totalPages })}
          />
        ) : null}
      </div>

      {isDetailModalOpen && selectedUser ? (
        <UserDetailModal user={selectedUser} onClose={closeSelectedUserModal} />
      ) : null}

      {isCreditsModalOpen && selectedUser ? (
        <UserCreditsModal
          user={selectedUser}
          onClose={closeSelectedUserModal}
          onUpdate={(userId, newCredits) => {
            setUsers((currentUsers) =>
              currentUsers.map((existingUser) =>
                existingUser.id === userId
                  ? { ...existingUser, credits: newCredits }
                  : existingUser
              )
            );
          }}
        />
      ) : null}

      {isSubscriptionModalOpen && selectedUser ? (
        <UserSubscriptionModal
          user={selectedUser}
          onClose={closeSelectedUserModal}
          onUpdate={(userId, newPlan) => {
            setUsers((currentUsers) =>
              currentUsers.map((existingUser) =>
                existingUser.id === userId
                  ? { ...existingUser, planKey: newPlan }
                  : existingUser
              )
            );
          }}
        />
      ) : null}
    </div>
  );
}
