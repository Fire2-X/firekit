"use client";

import * as React from "react";
import { Label as LabelPrimitive, Slot } from "radix-ui";
import {
  Controller,
  ControllerProps,
  FieldPath,
  FieldValues,
  FormProvider,
  UseFormReturn,
  useFormContext,
} from "react-hook-form";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Label } from "@/components/ui/label";

const Form = FormProvider;

type FormFieldContextValue<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> = {
  name: TName;
};

const FormFieldContext = React.createContext<FormFieldContextValue>(
  {} as FormFieldContextValue
);

const FormField = <
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  ...props
}: ControllerProps<TFieldValues, TName>) => {
  return (
    <FormFieldContext.Provider value={{ name: props.name }}>
      <Controller {...props} />
    </FormFieldContext.Provider>
  );
};

const useFormField = () => {
  const fieldContext = React.useContext(FormFieldContext);
  const itemContext = React.useContext(FormItemContext);
  const { getFieldState, formState } = useFormContext();

  const fieldState = getFieldState(fieldContext.name, formState);

  if (!fieldContext) {
    throw new Error("useFormField should be used within <FormField>");
  }

  const { id } = itemContext;

  return {
    id,
    name: fieldContext.name,
    formItemId: `${id}-form-item`,
    formDescriptionId: `${id}-form-item-description`,
    formMessageId: `${id}-form-item-message`,
    ...fieldState,
  };
};

type FormItemContextValue = {
  id: string;
};

const FormItemContext = React.createContext<FormItemContextValue>(
  {} as FormItemContextValue
);

const FormItem = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  const id = React.useId();

  return (
    <FormItemContext.Provider value={{ id }}>
      <div ref={ref} className={cn("relative space-y-2", className)} {...props} />
    </FormItemContext.Provider>
  );
});
FormItem.displayName = "FormItem";

const FormLabel = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root>
>(({ className, ...props }, ref) => {
  const { error, formItemId } = useFormField();

  return (
    <Label
      ref={ref}
      className={cn(
        "text-[#9393A3] pb-0 text-sm",
        error && "text-destructive",
        className
      )}
      htmlFor={formItemId}
      {...props}
    />
  );
});
FormLabel.displayName = "FormLabel";

const FormControl = React.forwardRef<
  React.ElementRef<typeof Slot.Root>,
  React.ComponentPropsWithoutRef<typeof Slot.Root>
>(({ ...props }, ref) => {
  const { error, formItemId, formDescriptionId, formMessageId } =
    useFormField();

  return (
    <Slot.Root
      ref={ref}
      id={formItemId}
      aria-describedby={
        !error
          ? `${formDescriptionId}`
          : `${formDescriptionId} ${formMessageId}`
      }
      aria-invalid={!!error}
      {...props}
    />
  );
});
FormControl.displayName = "FormControl";

const FormDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { formDescriptionId } = useFormField();

  return (
    <p
      ref={ref}
      id={formDescriptionId}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
});
FormDescription.displayName = "FormDescription";

const FormMessage = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, children, ...props }, ref) => {
  const { error, formMessageId } = useFormField();
  const body = error ? String(error?.message) : children;

  if (!body) {
    return null;
  }

  return (
    <p
      ref={ref}
      id={formMessageId}
      className={cn(
        "absolute left-0 top-full !mt-[4px] text-xs font-medium text-destructive",
        className
      )}
      {...props}
    >
      {body}
    </p>
  );
});
FormMessage.displayName = "FormMessage";

interface FormShellProps<TFieldValues extends FieldValues> {
  form?: UseFormReturn<TFieldValues>;
  title: string;
  description?: string;
  onSubmit?: (values: TFieldValues) => Promise<void> | void;
  children: React.ReactNode;
  submitText?: string;
  submitLoadingText?: string;
  isLoading?: boolean;
  error?: string | null;
  footer?: React.ReactNode;
  className?: string;
  headerSlot?: React.ReactNode;
  socialSlot?: React.ReactNode;
}

function FormShell<TFieldValues extends FieldValues>({
  form,
  title,
  description,
  onSubmit,
  children,
  submitText,
  submitLoadingText,
  isLoading,
  error,
  footer,
  className,
  headerSlot,
  socialSlot,
}: FormShellProps<TFieldValues>) {
  const t = useTranslations("auth.social");
  const content = (
    <div
      className={cn(
        "flex w-full items-center justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24",
        className
      )}
    >
      <div className="mx-auto w-full max-w-md">
        <div>
          {headerSlot ? <div className="flex">{headerSlot}</div> : null}
          <h2 className="text-xl font-bold leading-9 tracking-tight text-foreground">
            {title}
          </h2>
          {description ? (
            <p className="mt-2 text-sm text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>

        <div className="mt-6">
          {form && onSubmit ? (
            <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {children}

              {error ? (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-red-600">
                  {error}
                </div>
              ) : null}

              {submitText ? (
                <Button className="w-full" disabled={isLoading} type="submit">
                  {isLoading ? submitLoadingText ?? submitText : submitText}
                </Button>
              ) : null}

              {footer}
            </form>
          ) : (
            <div className="space-y-6">
              {children}

              {error ? (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-red-600">
                  {error}
                </div>
              ) : null}

              {footer}
            </div>
          )}
        </div>

        {socialSlot ? (
          <div className="mt-10">
            <div className="relative">
              <div className="absolute inset-0 flex items-center" aria-hidden="true">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-sm font-medium leading-6">
                <span className="bg-background px-6 text-muted-foreground">
                  {t("or")}
                </span>
              </div>
            </div>
            <div className="mt-6 space-y-3">{socialSlot}</div>
          </div>
        ) : null}
      </div>
    </div>
  );

  if (!form) {
    return content;
  }

  return <Form {...form}>{content}</Form>;
}

export {
  useFormField,
  Form,
  FormShell,
  FormItem,
  FormLabel,
  FormControl,
  FormDescription,
  FormMessage,
  FormField,
};
