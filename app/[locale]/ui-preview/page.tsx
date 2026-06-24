"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import {
  Bell,
  CreditCard,
  FileText,
  Home,
  ImageIcon,
  Loader2,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogShell,
  DialogTrigger,
} from "@/components/ui/dialog";
import { FileUpload, type UploadedFile } from "@/components/ui/file-upload";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PaginationControls } from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { Switch } from "@/components/ui/switch";
import {
  DataTable,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { toast } from "@/components/ui/sonner";

type PreviewFormValues = {
  email: string;
  project: string;
};

const fileUploadLabels = {
  title: "Drop files here or browse",
  imageOnly: "Only image files are accepted in this mode.",
  maxFiles: "The maximum file count has been reached.",
  remove: "Remove file",
  preview: "Preview image",
};

const sampleImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='300' viewBox='0 0 480 300'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1' y1='0' y2='1'%3E%3Cstop stop-color='%232dd4bf'/%3E%3Cstop offset='1' stop-color='%23818cf8'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='480' height='300' rx='28' fill='%230f172a'/%3E%3Ccircle cx='354' cy='82' r='88' fill='url(%23g)' opacity='.75'/%3E%3Cpath d='M78 202c62-76 120-72 172 10 28 44 74 36 132-24' fill='none' stroke='%23e0f2fe' stroke-width='18' stroke-linecap='round'/%3E%3C/svg%3E";

function PreviewSection({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-t border-border py-8">
      <div className="mb-5 max-w-2xl">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function PreviewGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </h3>
      {children}
    </div>
  );
}

function FormPreview() {
  const form = useForm<PreviewFormValues>({
    defaultValues: {
      email: "support@researchmaster.ai",
      project: "",
    },
  });

  return (
    <Form {...form}>
      <form className="grid max-w-xl gap-6 sm:grid-cols-2">
        <FormField
          control={form.control}
          name="email"
          rules={{ required: "Email is required" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" size="md" placeholder="founder@example.com" {...field} />
              </FormControl>
              <FormDescription>Used for account and billing notifications.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="project"
          rules={{ required: "Project name is required" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Project</FormLabel>
              <FormControl>
                <Input size="md" placeholder="Acme AI" aria-invalid {...field} />
              </FormControl>
              <FormDescription>Shown in generated metadata.</FormDescription>
              <FormMessage>Project name is required</FormMessage>
            </FormItem>
          )}
        />
      </form>
    </Form>
  );
}

function FileUploadPreview() {
  const [images, setImages] = React.useState<UploadedFile[]>([
    {
      id: "sample-image",
      name: "generation-preview.svg",
      type: "image/svg+xml",
      dataUrl: sampleImage,
      kind: "image",
    },
  ]);
  const [files, setFiles] = React.useState<UploadedFile[]>([
    {
      id: "sample-file",
      name: "subscription-ledger.csv",
      type: "text/csv",
      dataUrl: "data:text/csv;base64,cGxhbiwjLGFtb3VudA==",
      kind: "file",
    },
  ]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <PreviewGroup label="Image mode">
        <FileUpload
          value={images}
          onChange={setImages}
          mode="image"
          accept="image/*"
          maxFiles={3}
          labels={fileUploadLabels}
        />
      </PreviewGroup>
      <PreviewGroup label="File mode">
        <FileUpload
          value={files}
          onChange={setFiles}
          mode="file"
          maxFiles={3}
          labels={fileUploadLabels}
        />
      </PreviewGroup>
    </div>
  );
}

function SidebarPreview() {
  const items = [
    { icon: Home, label: "Overview", active: true },
    { icon: Sparkles, label: "AI Tools" },
    { icon: CreditCard, label: "Billing" },
    { icon: Settings, label: "Settings" },
  ];

  return (
    <div className="max-w-sm overflow-hidden rounded-lg border border-border">
      <Sidebar className="static h-auto min-h-[320px] w-full">
        <SidebarHeader>
          <div className="flex items-center gap-2 font-semibold">
            <ShieldCheck className="size-5 text-primary" />
            FireKit
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {items.map((item) => (
              <SidebarMenuItem key={item.label}>
                <SidebarMenuButton isActive={item.active}>
                  <item.icon className="size-4" />
                  <span>{item.label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
    </div>
  );
}

export default function Page() {
  const [checked, setChecked] = React.useState(true);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <header className="max-w-3xl pb-8">
        <Badge>Component gallery</Badge>
        <h1 className="mt-6 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          UI component preview
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          A local reference page for checking shared UI components, sizes, variants, states,
          and common composition patterns.
        </p>
      </header>

      <PreviewSection
        title="Button"
        description="Variants, sizes, disabled states, icon buttons, and asChild link composition."
      >
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            {(["primary", "outline", "secondary", "ghost", "destructive", "link"] as const).map(
              (variant) => (
                <Button key={variant} variant={variant}>
                  {variant}
                </Button>
              ),
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {(["sm", "md", "lg", "icon"] as const).map((size) => (
              <Button key={size} size={size}>
                {size === "icon" ? <Bell className="size-4" /> : size}
              </Button>
            ))}
            <Button disabled>
              <Loader2 className="size-4 animate-spin" />
              Disabled
            </Button>
            <Button asChild variant="outline">
              <a href="#inputs">Anchor button</a>
            </Button>
          </div>
        </div>
      </PreviewSection>

      <PreviewSection title="Badge" description="Compact call-to-action badge with hover affordance.">
        <div className="flex flex-wrap items-center gap-3">
          <Badge>New release</Badge>
          <Badge>AI SaaS Starter</Badge>
          <Badge disabled>Disabled badge</Badge>
        </div>
      </PreviewSection>

      <PreviewSection
        title="Input And Label"
        description="Native input wrapper with size options, placeholder, disabled, and invalid state."
      >
        <div id="inputs" className="grid gap-5 md:grid-cols-3">
          <PreviewGroup label="Sizes">
            <div className="space-y-3">
              <Input size="sm" placeholder="Small input" />
              <Input placeholder="Implicit md input" />
              <Input size="md" placeholder="Medium input" />
            </div>
          </PreviewGroup>
          <PreviewGroup label="States">
            <div className="space-y-3">
              <Input value="Disabled value" disabled readOnly />
              <Input placeholder="Invalid input" aria-invalid />
              <Input type="file" />
            </div>
          </PreviewGroup>
          <PreviewGroup label="Icon">
            <Input startIcon={Search} placeholder="Search users" />
          </PreviewGroup>
          <PreviewGroup label="Label">
            <div className="space-y-2">
              <Label htmlFor="preview-email">Email address</Label>
              <Input id="preview-email" type="email" placeholder="team@example.com" />
            </div>
          </PreviewGroup>
        </div>
      </PreviewSection>

      <PreviewSection
        title="Select"
        description="Radix select wrapper with trigger sizes, grouped options, disabled items, and separators."
      >
        <div className="flex flex-wrap items-center gap-4">
          {(["sm", "md"] as const).map((size) => (
            <Select key={size} defaultValue="pro">
              <SelectTrigger size={size} className="w-48">
                <SelectValue placeholder="Choose plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectLabel>Plans</SelectLabel>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="pro">Pro</SelectItem>
                  <SelectSeparator />
                  <SelectItem value="enterprise" disabled>
                    Enterprise
                  </SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          ))}
        </div>
      </PreviewSection>

      <PreviewSection title="Switch" description="Animated binary toggle state.">
        <div className="flex items-center gap-4">
          <Switch checked={checked} setChecked={setChecked} />
          <span className="text-sm text-muted-foreground">
            {checked ? "Enabled" : "Disabled"}
          </span>
        </div>
      </PreviewSection>

      <PreviewSection
        title="Dialog"
        description="Modal shell with header, description, footer actions, and close control."
      >
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">Open dialog</Button>
          </DialogTrigger>
          <DialogShell
            useRoot={false}
            title="Confirm credit adjustment"
            description="This preview shows the default dialog composition with an action footer."
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <Button>Confirm</Button>
              </>
            }
          >
            <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
              User balance will be updated after the server action succeeds.
            </div>
          </DialogShell>
        </Dialog>
      </PreviewSection>

      <PreviewSection
        title="File Upload"
        description="Image mode shows thumbnail previews; file mode shows compact document rows."
      >
        <FileUploadPreview />
      </PreviewSection>

      <PreviewSection
        title="Pagination"
        description="Previous, numbered pages, active state, ellipsis, and next controls."
      >
        <PaginationControls
          total={12}
          current={6}
          onPageChange={() => undefined}
          pageLabel="Preview pagination"
        />
      </PreviewSection>

      <PreviewSection title="Sidebar" description="Navigation shell, active item, and menu button states.">
        <SidebarPreview />
      </PreviewSection>

      <PreviewSection title="Table" description="Header, body, footer, caption, hover rows, and numeric columns.">
        <DataTable
          caption="Recent credit ledger events."
          columns={[
            {
              id: "event",
              header: "Event",
              cell: (row) => row.event,
              cellClassName: "font-medium",
            },
            { id: "user", header: "User", cell: (row) => row.user },
            { id: "type", header: "Type", cell: (row) => row.type },
            {
              id: "credits",
              header: "Credits",
              cell: (row) => row.credits,
              align: "right",
            },
          ]}
          data={[
            {
              event: "Registration bonus",
              user: "ada@example.com",
              type: "grant",
              credits: "+2,000",
            },
            {
              event: "AI generation",
              user: "lin@example.com",
              type: "deduct",
              credits: "-80",
            },
            {
              event: "Provider refund",
              user: "sam@example.com",
              type: "refund",
              credits: "+80",
            },
          ]}
          footer={
            <TableRow>
              <TableCell colSpan={3}>Visible total</TableCell>
              <TableCell className="text-right">+2,000</TableCell>
            </TableRow>
          }
          getRowKey={(row) => `${row.event}-${row.user}`}
        />
      </PreviewSection>

      <PreviewSection
        title="Form"
        description="React Hook Form integration with label, control, description, and message slots."
      >
        <FormPreview />
      </PreviewSection>

      <PreviewSection title="Sonner" description="Toast helpers with configured icons and theme tokens.">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => toast.success("Generation completed")}>Success toast</Button>
          <Button variant="outline" onClick={() => toast.info("Credits refreshed")}>
            Info toast
          </Button>
          <Button variant="destructive" onClick={() => toast.error("Upload failed")}>
            Error toast
          </Button>
          <Button variant="secondary" onClick={() => toast.loading("Uploading file...")}>
            Loading toast
          </Button>
        </div>
      </PreviewSection>

      <PreviewSection title="Icon Composition" description="Common icon and text button pairings.">
        <div className="flex flex-wrap gap-3">
          <Button>
            <Upload className="size-4" />
            Upload
          </Button>
          <Button variant="outline">
            <ImageIcon className="size-4" />
            Preview
          </Button>
          <Button variant="secondary">
            <FileText className="size-4" />
            Export
          </Button>
          <Button variant="ghost">
            <User className="size-4" />
            Account
          </Button>
        </div>
      </PreviewSection>
    </div>
  );
}
