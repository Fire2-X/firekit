import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NavBar } from "@/components/navigation/navbar";
import { getActiveSessionUser } from "@/modules/auth";
import { ApiCode } from "@/modules/client-api/errors";

export default async function ProtectedLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }
) {
  const params = await props.params;

  const {
    locale
  } = params;

  const {
    children
  } = props;

  const access = await getActiveSessionUser(await headers());
  if (access.code !== ApiCode.OK) {
    redirect(`/${locale}?auth=login`);
  }

  return (
    <main className="min-h-screen">
      <NavBar />
      {children}
    </main>
  );
}
