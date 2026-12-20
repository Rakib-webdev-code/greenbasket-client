"use client";

import { useState, type InputHTMLAttributes } from "react";

type PasswordFieldProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type"
> & { error?: string };

export function PasswordField({
  error,
  className,
  ...inputProps
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          {...inputProps}
          type={visible ? "text" : "password"}
          className={`${className ?? ""} pr-12`}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((current) => !current)}
          className="absolute inset-y-0 right-0 grid min-h-10 min-w-10 place-items-center rounded-r-md text-light-on-surface-variant hover:bg-light-surface-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary"
        >
          <span aria-hidden="true" className="material-symbols-outlined">
            {visible ? "visibility_off" : "visibility"}
          </span>
        </button>
      </div>
      {error && (
        <span className="block text-body-md text-light-error">{error}</span>
      )}
    </div>
  );
}
