// components/Text.tsx

import React from "react";

interface CheckBoxProps {
  onChange: (event: { target: { name: string; value: boolean } }) => void;
  name: string;
  message: string;
  label: string;
  required: boolean;
  value: boolean;
  disabled: boolean;
}

export default function CheckBox({
  onChange,
  name,
  message,
  label,
  required,
  value,
  disabled
}: CheckBoxProps) {
  const handleCheckBoxChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    // Envia o estado marcado; event.target.value seria sempre "on" e impediria desmarcar
    const { name, checked } = event.target;
    onChange({ target: { name, value: checked } });
  };

  return (
    // Checkbox e label lado a lado; mt-auto/mb-2.5 alinha com o centro dos inputs vizinhos na mesma linha
    <div className="flex items-center gap-2 mt-2 md:mt-auto md:mb-2.5">
      <input
        type="checkbox"
        id={name}
        name={name}
        className="w-4 h-4 border-gray-300 rounded cursor-pointer"
        title={message}
        checked={value}
        onChange={handleCheckBoxChange}
        disabled={disabled}
        required={required}
      />
      <label htmlFor={name} className="text-gray-700 uppercase cursor-pointer">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
    </div>
  );
}
