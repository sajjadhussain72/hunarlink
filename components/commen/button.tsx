import { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

export function Button({ 
  variant = "primary", 
  size = "md", 
  loading = false,
  className = "", 
  children, 
  disabled,
  ...props 
}: ButtonProps) {
  const baseStyles = "inline-flex items-center justify-center font-semibold transition-all disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-[#55B7DC] focus:ring-offset-2";
  
  const variantStyles = {
    primary: "bg-[#55B7DC] text-white hover:bg-[#4A9FC2]",
    secondary: "bg-white text-[#455575] border border-[#DCE6EF] hover:bg-gray-50",
    outline: "border border-[#DCE6EF] bg-white text-[#172B4D] hover:bg-[#F5F9FC]",
    danger: "bg-[#DC5555] text-white hover:bg-[#C44D4D] focus:ring-[#DC5555]",
  };
  
  const sizeStyles = {
    sm: "px-3 py-2 text-sm rounded-lg",
    md: "px-5 py-3 text-sm rounded-xl",
    lg: "px-6 py-4 text-base rounded-xl",
  };

  return (
    <button
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 className="mr-2 size-4 animate-spin" />}
      {children}
    </button>
  );
}
