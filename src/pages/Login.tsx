import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuth } from "@/contexts/AuthContext";
import { getDashboardPath } from "@/components/ProtectedRoute";
import { toast } from "sonner";
import logo from "@/assets/logo.png";

const Login = () => {
  const { language, setLanguage } = useLanguage();
  const { user, role, signIn, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user && role && !loading) {
      const from = location.state?.from?.pathname || getDashboardPath(role);
      navigate(from, { replace: true });
    }
  }, [user, role, loading, navigate, location]);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast.error(language === "en" ? error.message : "خطأ في تسجيل الدخول");
    }
    setIsSubmitting(false);
  };

  const text = {
    title: language === "en" ? "Time Management Portal" : "بوابة إدارة الوقت",
    subtitle: language === "en" ? "Sign in to your account" : "تسجيل الدخول إلى حسابك",
    signIn: language === "en" ? "Sign In" : "تسجيل الدخول",
    email: language === "en" ? "Email" : "البريد الإلكتروني",
    password: language === "en" ? "Password" : "كلمة المرور",
    signingIn: language === "en" ? "Signing in..." : "جاري تسجيل الدخول...",
    demoAccounts: language === "en" ? "Demo Accounts" : "حسابات تجريبية",
  };

  const demoAccounts = [
    { role: "admin", email: "admin@demo.com" },
    { role: "manager", email: "manager@demo.com" },
    { role: "employee", email: "employee@demo.com" },
    { role: "partner", email: "partner@demo.com" },
    { role: "regional-partner", email: "regional@demo.com" },
    { role: "admin-secretary", email: "secretary@demo.com" },
    { role: "admin-accounting", email: "accounting@demo.com" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <div className="flex justify-between items-center">
          <img src={logo} alt="Emad Alharbi CPA Logo" className="h-16 w-auto" />
          <LanguageSwitcher language={language} onLanguageChange={setLanguage} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{text.title}</CardTitle>
            <CardDescription>{text.subtitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSignIn} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">{text.email}</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">{text.password}</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? text.signingIn : text.signIn}
              </Button>
            </form>

            {/* Demo accounts info */}
            <div className="mt-6 p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">{text.demoAccounts}:</p>
              <div className="text-xs text-muted-foreground space-y-1">
                {demoAccounts.map((account) => (
                  <div key={account.role} className="flex justify-between">
                    <span className="capitalize">{account.role}:</span>
                    <span>{account.email}</span>
                  </div>
                ))}
                <p className="mt-2 text-xs italic">
                  {language === "en" 
                    ? "Password: demo123"
                    : "كلمة المرور: demo123"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
