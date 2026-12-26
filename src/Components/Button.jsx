function Button({ variant = "primary", icon: Icon, children, className = "", ...props }) {
  return (
    <button type="button" className={`btn btn-${variant} ${className}`} {...props}>
      {Icon ? <Icon size={17} strokeWidth={2.2} aria-hidden /> : null}
      {children}
    </button>
  );
}

export default Button;
