// components/Password.tsx

import React, { useState } from "react";
import Image from "next/image";

interface PasswordProps {
  onChange: (event: { target: { name: string; value: string } }) => void;
  name: string;
  message: string;
  label: string;
  required: boolean;
  value: string;
  disabled: boolean;
}

export default function Password({
  onChange,
  name,
  message,
  label,
  required,
  value,
  disabled
}: PasswordProps) {
  const [mostrarSenha, setMostrarSenha] = useState(false);

  const handlePasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    onChange({ target: { name, value } });
  };

  return (
    <>
      <label htmlFor={name} className="block text-gray-700 uppercase">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      <div className="relative mt-1">
        <input
          type={mostrarSenha ? "text" : "password"}
          id={name}
          name={name}
          className="p-2 pr-10 w-full border rounded-md"
          placeholder={message}
          value={value}
          onChange={handlePasswordChange}
          disabled={disabled}
          required={required}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700"
          onClick={() => setMostrarSenha((v) => !v)}
          aria-label={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
          title={mostrarSenha ? "Ocultar senha" : "Mostrar senha"}
        >
          <Image
            src={mostrarSenha ? "/assets/icons/eyeOff.svg" : "/assets/icons/eyeOn.svg"}
            alt=""
            width={20}
            height={20}
          />
        </button>
      </div>
    </>
  );
}
