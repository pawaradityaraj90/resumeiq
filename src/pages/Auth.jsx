import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, User, Sparkles, ArrowLeft } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

export default function Auth() {
  const [mode, setMode] = useState("login"); // login | signup | forgot
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const { login, signup, resetPassword } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        if (!form.name || !form.email || !form.password) throw new Error("Fill all fields");
        if (form.password !== form.confirm) throw new Error("Passwords don't match");
        if (form.password.length < 6) throw new Error("Password must be 6+ characters");
        signup(form.name, form.email, form.password);
        toast.success("Account created!");
        navigate("/dashboard");
      } else if (mode === "login") {
        if (!form.email || !form.password) throw new Error("Fill all fields");
        login(form.email, form.password);
        toast.success("Welcome back!");
        navigate("/dashboard");
      } else if (mode === "forgot") {
        if (!form.email || !form.password) throw new Error("Enter email and new password");
        resetPassword(form.email, form.password);
        toast.success("Password reset! Please login.");
        setMode("login");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            ResumeIQ
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-2">AI-Powered Resume & Career Assistant</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-700 p-8">
          {mode !== "login" && (
            <button
              onClick={() => setMode("login")}
              className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 mb-4 hover:text-blue-600"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          )}

          <h2 className="text-2xl font-bold mb-1">
            {mode === "login" && "Welcome Back"}
            {mode === "signup" && "Create Account"}
            {mode === "forgot" && "Reset Password"}
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
            {mode === "login" && "Sign in to continue your journey"}
            {mode === "signup" && "Start building your dream career"}
            {mode === "forgot" && "Enter email and new password"}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <InputField icon={User} name="name" placeholder="Full Name" value={form.name} onChange={handleChange} />
            )}
            <InputField icon={Mail} type="email" name="email" placeholder="Email" value={form.email} onChange={handleChange} />
            <InputField icon={Lock} type="password" name="password" placeholder={mode === "forgot" ? "New Password" : "Password"} value={form.password} onChange={handleChange} />
            {mode === "signup" && (
              <InputField icon={Lock} type="password" name="confirm" placeholder="Confirm Password" value={form.confirm} onChange={handleChange} />
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:opacity-90 transition disabled:opacity-50"
            >
              {loading ? "Please wait..." : mode === "login" ? "Sign In" : mode === "signup" ? "Sign Up" : "Reset Password"}
            </button>
          </form>

          {mode === "login" && (
            <div className="mt-4 flex justify-between text-sm">
              <button onClick={() => setMode("forgot")} className="text-blue-600 hover:underline">Forgot password?</button>
              <button onClick={() => setMode("signup")} className="text-blue-600 hover:underline">Create account</button>
            </div>
          )}

          {mode === "signup" && (
            <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <button onClick={() => setMode("login")} className="text-blue-600 hover:underline font-medium">Sign in</button>
            </p>
          )}
        </div>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-6">
          © 2026 ResumeIQ — Built by{" "}
          <span className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Aditya Shivaji Pawar
          </span>
        </p>
      </div>
    </div>
  );
}

function InputField({ icon: Icon, ...props }) {
  return (
    <div className="relative">
      <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
      <input
        {...props}
        className="w-full pl-11 pr-4 py-3 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
    </div>
  );
}