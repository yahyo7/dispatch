interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "olive" | "amber" | "red";
  className?: string;
}

const variantStyles = {
  default: "bg-brown-100 text-brown-700",
  olive: "bg-olive-100 text-olive-700",
  amber: "bg-amber-100 text-amber-800",
  red: "bg-red-100 text-red-700",
};

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
