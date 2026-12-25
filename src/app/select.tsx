import type { ReactNode } from 'react';

export type SelectOption = {
  value: string;
  label: string;
  group?: string;
  type?: string;
  meta?: string;
  disabled?: boolean;
};

type Props = {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
  variant?: 'pill' | 'field' | 'type';
  leadingIcon?: ReactNode;
  placeholder?: string;
};

function renderOption(opt: SelectOption) {
  const text = opt.meta ? `${opt.label} · ${opt.meta}` : opt.label;
  return (
    <option
      key={opt.value + '::' + opt.label}
      value={opt.value}
      disabled={opt.disabled}
      data-type={opt.type || undefined}
    >
      {text}
    </option>
  );
}

export function Select({
  options,
  value,
  defaultValue = '',
  onChange,
  name,
  ariaLabel,
  disabled = false,
  className = '',
  variant = 'pill',
  leadingIcon,
  placeholder,
}: Props) {
  const groups: { label?: string; items: SelectOption[] }[] = [];
  for (const opt of options) {
    const last = groups[groups.length - 1];
    if (!last || last.label !== opt.group) {
      groups.push({ label: opt.group, items: [opt] });
    } else {
      last.items.push(opt);
    }
  }
  const hasLead = leadingIcon !== undefined;
  const controlled = value !== undefined;

  return (
    <span
      className={`pdSelect pdSelect--${variant}${hasLead ? ' pdSelect--hasLead' : ''}${className ? ' ' + className : ''}`}
    >
      {hasLead && (
        <span className="pdSelectLead" aria-hidden="true">
          {leadingIcon}
        </span>
      )}
      <select
        name={name}
        aria-label={ariaLabel}
        disabled={disabled}
        className="pdSelectTrigger"
        {...(controlled
          ? {
              value,
              onChange: (e) => onChange?.(e.target.value),
            }
          : {
              defaultValue,
            })}
      >
        {!options.length && placeholder && <option value="">{placeholder}</option>}
        {groups.map((group, gi) =>
          group.label ? (
            <optgroup key={group.label + '-' + gi} label={group.label}>
              {group.items.map(renderOption)}
            </optgroup>
          ) : (
            group.items.map(renderOption)
          ),
        )}
      </select>
    </span>
  );
}
