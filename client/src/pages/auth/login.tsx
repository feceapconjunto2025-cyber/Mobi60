import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { FaGoogle } from "react-icons/fa";

export default function Login() {
  const [, setLocation] = useLocation();
  const auth = useAuth();
  const { toast } = useToast();
  
  const [isLogin, setIsLogin] = useState(true);
  const [isDriver, setIsDriver] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    profilePhoto: "",
    cpf: "",
    cnh: "",
    vehicleType: "",
    vehiclePlate: "",
    vehicleModel: "",
    vehicleColor: "",
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A foto deve ter no máximo 5MB",
          variant: "destructive",
        });
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, profilePhoto: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Login mode
    if (isLogin) {
      try {
        // Login returns the user and driver data
        const response = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: formData.email, password: formData.password }),
        });
        
        if (!response.ok) {
          throw new Error("Invalid credentials");
        }
        
        const data = await response.json();
        
        // Update auth context
        await auth.login(formData.email, formData.password);
        
        toast({
          title: "Sucesso!",
          description: "Login realizado com sucesso",
        });
        
        // Redirect based on whether user is a driver (from response data, not auth state)
        setLocation(data.driver ? "/driver/dashboard" : "/dashboard");
      } catch (error) {
        toast({
          title: "Erro",
          description: error instanceof Error ? error.message : "Credenciais inválidas",
          variant: "destructive",
        });
      }
      return;
    }
    
    // Registration mode
    if (!termsAccepted) {
      toast({
        title: "Erro",
        description: "Você deve aceitar os Termos de Uso",
        variant: "destructive",
      });
      return;
    }

    try {
      const registerData: any = {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
        profilePhoto: formData.profilePhoto,
        isDriver,
      };

      if (isDriver) {
        registerData.driverData = {
          cpf: formData.cpf,
          cnh: formData.cnh,
          vehicleType: formData.vehicleType,
          vehiclePlate: formData.vehiclePlate,
          vehicleModel: formData.vehicleModel,
          vehicleColor: formData.vehicleColor,
        };
      }

      await auth.register(registerData);
      
      toast({
        title: "Sucesso!",
        description: "Cadastro realizado com sucesso",
      });
      
      setLocation(isDriver ? "/driver/dashboard" : "/dashboard");
    } catch (error) {
      toast({
        title: "Erro",
        description: error instanceof Error ? error.message : "Erro ao cadastrar",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex flex-col">
      <div className="flex-1 flex flex-col justify-center px-6 py-12 max-w-md mx-auto w-full">
        {/* Logo */}
        <div className="text-center mb-12">
          <h1 className="text-6xl font-bold text-primary mb-2">Mobi60</h1>
          <p className="text-lg text-muted-foreground">Mobilidade segura para você</p>
        </div>

        {/* Login/Register Toggle */}
        <div className="flex mb-6 bg-secondary rounded-xl p-2">
          <button
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold transition-all ${
              isLogin ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"
            }`}
            data-testid="toggle-login"
          >
            Entrar
          </button>
          <button
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-3 px-6 rounded-lg text-lg font-semibold transition-all ${
              !isLogin ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"
            }`}
            data-testid="toggle-register"
          >
            Cadastrar
          </button>
        </div>

        {/* User Type Toggle - Only show in register mode */}
        {!isLogin && (
          <div className="flex mb-8 bg-secondary rounded-xl p-2">
            <button
              type="button"
              onClick={() => setIsDriver(false)}
              className={`flex-1 py-4 px-6 rounded-lg text-lg font-semibold transition-all ${
                !isDriver ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"
              }`}
              data-testid="toggle-user"
            >
              Sou Usuário
            </button>
            <button
              type="button"
              onClick={() => setIsDriver(true)}
              className={`flex-1 py-4 px-6 rounded-lg text-lg font-semibold transition-all ${
                isDriver ? "bg-primary text-primary-foreground" : "bg-transparent text-foreground"
              }`}
              data-testid="toggle-driver"
            >
              Sou Motorista
            </button>
          </div>
        )}

        {/* Login/Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {!isLogin && (
            <div>
              <Label htmlFor="name" className="block text-lg font-medium text-foreground mb-3">
                Nome
              </Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full p-4 border border-input rounded-lg text-lg"
                placeholder="Digite seu nome completo"
                required
                data-testid="input-name"
              />
            </div>
          )}

          <div>
            <Label htmlFor="email" className="block text-lg font-medium text-foreground mb-3">
              E-mail
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full p-4 border border-input rounded-lg text-lg"
              placeholder="Digite seu e-mail"
              required
              data-testid="input-email"
            />
          </div>

          <div>
            <Label htmlFor="password" className="block text-lg font-medium text-foreground mb-3">
              Senha
            </Label>
            <Input
              id="password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full p-4 border border-input rounded-lg text-lg"
              placeholder="Digite sua senha"
              required
              data-testid="input-password"
            />
          </div>

          {/* Phone and Photo - Only in registration mode */}
          {!isLogin && (
            <>
              <div>
                <Label htmlFor="phone" className="block text-lg font-medium text-foreground mb-3">
                  Telefone
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 15);
                    setFormData({ ...formData, phone: value });
                  }}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="(11) 98765-4321"
                  maxLength={15}
                  data-testid="input-phone"
                />
              </div>

              <div>
                <Label htmlFor="photo" className="block text-lg font-medium text-foreground mb-3">
                  Foto de Perfil
                </Label>
                <div className="flex items-center space-x-4">
                  {formData.profilePhoto && (
                    <img 
                      src={formData.profilePhoto} 
                      alt="Preview" 
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  )}
                  <Input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="w-full p-4 border border-input rounded-lg text-lg"
                    data-testid="input-photo"
                  />
                </div>
                <p className="text-sm text-muted-foreground mt-2">Máximo 5MB</p>
              </div>
            </>
          )}

          {/* Driver-specific fields - Only in registration mode */}
          {!isLogin && isDriver && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="cpf" className="block text-lg font-medium text-foreground mb-3">
                  CPF
                </Label>
                <Input
                  id="cpf"
                  type="text"
                  value={formData.cpf}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="000.000.000-00"
                  required
                  data-testid="input-cpf"
                />
              </div>
              <div>
                <Label htmlFor="cnh" className="block text-lg font-medium text-foreground mb-3">
                  CNH
                </Label>
                <Input
                  id="cnh"
                  type="text"
                  value={formData.cnh}
                  onChange={(e) => setFormData({ ...formData, cnh: e.target.value })}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="Número da CNH"
                  required
                  data-testid="input-cnh"
                />
              </div>
              <div>
                <Label htmlFor="vehicleModel" className="block text-lg font-medium text-foreground mb-3">
                  Modelo do Veículo
                </Label>
                <Input
                  id="vehicleModel"
                  type="text"
                  value={formData.vehicleModel}
                  onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="Ex: Honda Civic"
                  required
                  data-testid="input-vehicle-model"
                />
              </div>
              <div>
                <Label htmlFor="vehicleColor" className="block text-lg font-medium text-foreground mb-3">
                  Cor do Veículo
                </Label>
                <Input
                  id="vehicleColor"
                  type="text"
                  value={formData.vehicleColor}
                  onChange={(e) => setFormData({ ...formData, vehicleColor: e.target.value })}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="Ex: Branco"
                  required
                  data-testid="input-vehicle-color"
                />
              </div>
              <div>
                <Label htmlFor="vehiclePlate" className="block text-lg font-medium text-foreground mb-3">
                  Placa do Veículo
                </Label>
                <Input
                  id="vehiclePlate"
                  type="text"
                  value={formData.vehiclePlate}
                  onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value })}
                  className="w-full p-4 border border-input rounded-lg text-lg"
                  placeholder="ABC-1234"
                  required
                  data-testid="input-vehicle-plate"
                />
              </div>
            </div>
          )}

          {!isLogin && (
            <div className="flex items-center space-x-3">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
                data-testid="checkbox-terms"
              />
              <Label htmlFor="terms" className="text-lg text-foreground cursor-pointer">
                Aceito os Termos de Uso
              </Label>
            </div>
          )}

          <Button
            type="submit"
            disabled={auth.isLoading}
            className="w-full bg-primary text-primary-foreground py-4 px-6 rounded-lg text-xl font-semibold hover:bg-primary/90 transition-colors h-auto"
            data-testid={isLogin ? "button-login" : "button-register"}
          >
            {isLogin ? "ENTRAR" : "CADASTRAR"}
          </Button>

          {/* Google login only for non-drivers */}
          {(isLogin || !isDriver) && (
            <>
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-background text-muted-foreground">OU</span>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full border border-border bg-background py-4 px-6 rounded-lg text-lg font-medium hover:bg-muted transition-colors flex items-center justify-center space-x-3 h-auto"
                data-testid="button-google"
              >
                <FaGoogle className="text-xl text-red-500" />
                <span>Continuar com Google</span>
              </Button>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
