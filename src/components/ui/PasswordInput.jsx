import { useState } from "react";
import Input from "./Input";

export default function PasswordInput({ id, label, error, ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        id={id}
        label={label}
        type={visible ? "text" : "password"}
        error={error}
        className="pr-16"
        {...props}
      />

      <button
        type="button"
        className="absolute right-3 top-[2.15rem] rounded-md px-2 py-1 text-xs font-semibold text-secondary transition hover:bg-secondary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        onClick={() => setVisible((current) => !current)}
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
        aria-pressed={visible}
      >
        {visible ? "Hide" : "Show"}
      </button>
    </div>
  );
}