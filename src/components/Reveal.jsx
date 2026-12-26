import { useScrollReveal } from "../hooks/useScrollReveal";

export default function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "up",
  as: Tag = "div",
}) {
  const [ref, isVisible] = useScrollReveal();
  const baseClass = variant === "scale" ? "reveal-scale" : "reveal-up";

  return (
    <Tag
      ref={ref}
      className={`${baseClass} ${isVisible ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
