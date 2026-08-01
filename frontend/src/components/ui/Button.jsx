export default function Button({ 
  children, 
  type = 'button', 
  variant = 'primary', 
  loading = false, 
  disabled = false, 
  className = '', 
  ...props 
}) {
  const baseStyle = "w-full font-semibold py-2.5 px-4 rounded-lg text-sm transition duration-200 focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-emerald-600 hover:bg-emerald-700 text-white focus:ring-emerald-500 shadow-md",
    secondary: "bg-gray-100 hover:bg-gray-200 text-gray-800 focus:ring-gray-400",
    outline: "border border-emerald-600 text-emerald-600 hover:bg-emerald-50 focus:ring-emerald-500"
  };

  return (
    <button
      type={type}
      disabled={loading || disabled}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {loading ? 'Processing...' : children}
    </button>
  );
}