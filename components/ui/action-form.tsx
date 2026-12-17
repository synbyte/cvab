"use client";

import { useFormState } from "react-dom";
import { FormPendingBanner, FormSubmitButton } from "@/components/ui/form-submit";
import type { ButtonProps } from "@/components/ui/button";

export type ActionState = {
  error?: string;
  success?: string;
};

type FormAction = (
  prev: ActionState,
  formData: FormData
) => Promise<ActionState>;

/** Plain layout + useFormState; use when ActionForm’s fixed submit row is not enough. */
export function StatefulForm({
  action,
  className,
  children,
}: {
  action: FormAction;
  className?: string;
  children: React.ReactNode;
}) {
  const [state, formAction] = useFormState(action, {} as ActionState);

  return (
    <>
      <form action={formAction} className={className}>
        {children}
      </form>
      {state.error ? (
        <p className="text-xs text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-xs text-green-700" role="status">
          {state.success}
        </p>
      ) : null}
    </>
  );
}

export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel,
  pendingBanner,
  submitVariant = "default",
  submitSize = "default",
  extraFields,
}: {
  action: FormAction;
  children?: React.ReactNode;
  submitLabel: string;
  pendingLabel: string;
  pendingBanner?: string;
  submitVariant?: ButtonProps["variant"];
  submitSize?: ButtonProps["size"];
  extraFields?: React.ReactNode;
}) {
  const [state, formAction] = useFormState(action, {} as ActionState);

  return (
    <form action={formAction} className="space-y-1">
      {extraFields}
      {children}
      {pendingBanner ? <FormPendingBanner label={pendingBanner} /> : null}
      <FormSubmitButton
        variant={submitVariant}
        size={submitSize}
        pendingLabel={pendingLabel}
      >
        {submitLabel}
      </FormSubmitButton>
      {state.error ? (
        <p className="text-xs text-red-600" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-xs text-green-700" role="status">
          {state.success}
        </p>
      ) : null}
    </form>
  );
}