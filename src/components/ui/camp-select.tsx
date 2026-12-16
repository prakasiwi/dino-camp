import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, ChevronDown } from "lucide-react";
import { Button } from "./button";
type Option = string | { value: string; text: string };
export function CampSelect({
  options,
  label,
  value,
  name,
  onValueChange,
  placeholder = "Pilih",
}: {
  options: readonly Option[];
  label: string;
  value?: string;
  name?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
}) {
  const choices = options.map((o) =>
    typeof o === "string" ? { text: o, value: o } : o,
  );
  const [internal, set] = useState(choices[0]?.value ?? "");
  const selected = value ?? internal;
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, toggle] = useState(false);
  const id = useId();
  return (
    <>
      <Button
        type="button"
        variant="gold"
        ref={trigger}
        className="camp-select"
        aria-label={label}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => toggle(true)}
      >
        {choices.find((o) => o.value === selected)?.text ?? placeholder}
        <ChevronDown size={18} aria-hidden />
      </Button>
      {name && <input type="hidden" name={name} value={selected} />}
      {open &&
        createPortal(
          <dialog
            className="camp-picker"
            aria-labelledby={id}
            ref={(node) => {
              dialog.current = node;
              if (node && !node.open) {
                node.showModal();
                (
                  node.querySelector<HTMLButtonElement>(
                    "[aria-selected=true]",
                  ) ?? node.querySelector<HTMLButtonElement>("[role=option]")
                )?.focus();
              }
            }}
            onClose={() => {
              toggle(false);
              trigger.current?.focus();
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <header className="picker-header">
              <h2 id={id}>{label}</h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => dialog.current?.close()}
              >
                <X size={20} aria-hidden />
              </button>
            </header>
            <div
              role="listbox"
              aria-label={label}
              onKeyDown={(e) => {
                const buttons = Array.from(
                  e.currentTarget.querySelectorAll<HTMLButtonElement>(
                    '[role="option"]',
                  ),
                );
                const index = buttons.indexOf(
                  document.activeElement as HTMLButtonElement,
                );
                const next = (
                  {
                    ArrowDown: index + 1,
                    ArrowUp: index - 1,
                    Home: 0,
                    End: buttons.length - 1,
                  } as Record<string, number>
                )[e.key];
                if (next !== undefined) {
                  e.preventDefault();
                  buttons[(next + buttons.length) % buttons.length]?.focus();
                }
              }}
            >
              {choices.map((o) => (
                <Button
                  type="button"
                  variant="gold"
                  key={o.value}
                  role="option"
                  aria-selected={o.value === selected}
                  onClick={() => {
                    dialog.current?.close();
                    set(o.value);
                    onValueChange?.(o.value);
                  }}
                >
                  {o.text}
                </Button>
              ))}
            </div>
          </dialog>,
          document.body,
        )}
    </>
  );
}
