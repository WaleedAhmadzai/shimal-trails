import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClass } from "./FormField";

type Base = {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  className?: string;
};

export type FieldProps = Base &
  (
    | ({ as?: "input" } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "name" | "className">)
    | ({ as: "textarea" } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "name" | "className">)
    | ({ as: "select"; options: { value: string; label: string }[] } & Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "name" | "className">)
  );

/** Drop our own `as` prop before spreading the rest onto the HTML element. */
function omitAs<T extends { as?: string }>(props: T): Omit<T, "as"> {
  const copy = { ...props };
  delete copy.as;
  return copy;
}

/**
 * A labelled input for forms handled by Server Actions. Works without
 * JavaScript: the value travels in the form, and the error comes back from
 * the server in the action's state.
 */
export function Field(props: FieldProps) {
  const { label, name, error, hint, className, ...rest } = props;
  const id = `field-${name}`;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const classes = cn(inputClass, error ? "border-danger bg-danger-soft/40" : "border-line-strong");
  const shared = { id, name, "aria-invalid": error ? (true as const) : undefined, "aria-describedby": describedBy };

  let control: React.ReactNode;
  if (rest.as === "textarea") {
    const textarea = omitAs(rest);
    control = <textarea rows={4} {...textarea} {...shared} className={cn(classes, "h-auto py-3 leading-relaxed")} />;
  } else if (rest.as === "select") {
    const { options, ...select } = omitAs(rest);
    control = (
      <select {...select} {...shared} className={classes}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    );
  } else {
    const input = omitAs(rest);
    control = <input {...input} {...shared} className={classes} />;
  }

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
        {"required" in rest && rest.required && <span className="text-apricot" aria-hidden> *</span>}
      </label>
      {control}
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm text-danger">
          <AlertCircle className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export interface FormAlertProps {
  state: { ok?: boolean; message?: string };
  className?: string;
}

/** The message a Server Action sent back: green for success, red for errors. */
export function FormAlert({ state, className }: FormAlertProps) {
  if (!state.message) return null;
  const Icon = state.ok ? CheckCircle2 : AlertCircle;
  return (
    <p
      role={state.ok ? "status" : "alert"}
      className={cn(
        "flex items-start gap-2 rounded-2xl px-4 py-3 text-sm",
        state.ok ? "bg-pine-soft text-pine-deep" : "bg-danger-soft text-danger",
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      {state.message}
    </p>
  );
}
