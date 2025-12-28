import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GraduationCap, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const REMEMBER_ME_KEY = "remembered_credentials";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { login, isLoading, isAuthenticated } = useAuth();

  // Load remembered credentials on mount
  useEffect(() => {
    const remembered = localStorage.getItem(REMEMBER_ME_KEY);
    if (remembered) {
      try {
        const credentials = JSON.parse(remembered);
        setEmail(credentials.email || "");
        setPassword(credentials.password || "");
        setRememberMe(true);
      } catch (e) {
        // Invalid stored data, clear it
        localStorage.removeItem(REMEMBER_ME_KEY);
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    try {
      const identifier = email.trim();
      
      // Detect if input is email (contains @) or username
      // Send only the appropriate field to avoid backend validation errors
      const credentials = identifier.includes("@")
        ? { email: identifier, password }
        : { username: identifier, password };
      
      await login(credentials);
      
      // Handle remember me
      if (rememberMe) {
        localStorage.setItem(REMEMBER_ME_KEY, JSON.stringify({ email: identifier, password }));
      } else {
        localStorage.removeItem(REMEMBER_ME_KEY);
      }
      
      navigate("/dashboard");
    } catch (err: any) {
      // Handle different error formats from backend
      let message = "Unable to sign in. Please check your credentials and try again.";
      
      if (err?.response?.data) {
        const errorData = err.response.data;
        
        // Handle FastAPI validation errors (array of error objects)
        if (Array.isArray(errorData.detail)) {
          message = errorData.detail.map((e: any) => e.msg || e.message || String(e)).join(", ");
        } 
        // Handle single error object
        else if (errorData.detail && typeof errorData.detail === "object") {
          message = errorData.detail.msg || errorData.detail.message || JSON.stringify(errorData.detail);
        }
        // Handle string error
        else if (typeof errorData.detail === "string") {
          message = errorData.detail;
        }
        // Handle error message field
        else if (errorData.message) {
          message = errorData.message;
        }
      } else if (err?.message) {
        message = err.message;
      }
      
      setError(message);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-gradient-to-tr from-accent/5 to-transparent rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-fade-in">
        {/* Login Card */}
        <div className="bg-card rounded-3xl shadow-elevated border border-border/50 p-8 md:p-10">
          {/* Logo & Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mx-auto mb-4 shadow-lg">
              <GraduationCap className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Welcome Back</h1>
            <p className="text-muted-foreground">Sign in to your teacher portal</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <p className="text-sm text-red-500 bg-red-500/5 border border-red-500/40 rounded-md px-3 py-2">
                {error}
              </p>
            )}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Email or Username</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="email@school.edu or username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-12"
                  autoComplete="username"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-12 pr-12"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary focus:ring-primary"
                />
                <span className="text-muted-foreground">Remember me</span>
              </label>
              <button type="button" className="text-primary hover:underline">
                Forgot password?
              </button>
            </div>

            <Button type="submit" variant="gradient" size="lg" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-sm text-muted-foreground mt-8">
            Need help?{" "}
            <button className="text-primary hover:underline">Contact support</button>
          </p>
        </div>

        {/* Bottom Text */}
        <p className="text-center text-xs text-muted-foreground mt-6">
          © 2024 EduDash. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default Login;
