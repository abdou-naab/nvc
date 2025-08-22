type MWProps = {
  children: React.ReactNode;
  as?: "div" | "section" | "article";
  className?: string;
};

/**
 * Max Width Wrapper
 * @param as - "div" | "section" | "article". Defaults to "div".
 * @param className - Additional custom classes.
 */
export default function MW({
  children,
  as: Component = "div",
  className = "",
}: MWProps) {
  return (
    <Component className={`w-full px-4 sm:px-6 lg:px-8 ${className}`}>
      {children}
    </Component>
  );
}
