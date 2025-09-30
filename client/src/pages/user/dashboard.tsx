import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";
import { FaCar, FaBookmark, FaHome, FaUserMd, FaShoppingCart, FaExclamationTriangle } from "react-icons/fa";

export default function UserDashboard() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold" data-testid="text-greeting">
              Olá, {user?.name || "Usuário"}
            </h2>
            <p className="text-lg opacity-90">Para onde vamos hoje?</p>
          </div>
          <button
            onClick={() => setLocation("/profile")}
            className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center"
            data-testid="button-profile"
          >
            <i className="fas fa-user text-xl"></i>
          </button>
        </div>
      </div>

      <div className="p-6">
        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mb-8">
          <button
            onClick={() => setLocation("/trip-request")}
            className="bg-card border border-border rounded-xl p-6 hover:bg-muted transition-colors"
            data-testid="button-request-trip"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaCar className="text-2xl text-primary" />
              </div>
              <p className="text-lg font-semibold">Pedir uma Viagem</p>
            </div>
          </button>
          
          <button
            onClick={() => setLocation("/destinations")}
            className="bg-card border border-border rounded-xl p-6 hover:bg-muted transition-colors"
            data-testid="button-saved-destinations"
          >
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <FaBookmark className="text-2xl text-primary" />
              </div>
              <p className="text-lg font-semibold">Destino Salvo</p>
            </div>
          </button>
        </div>

        {/* Quick Destinations */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold mb-4">Viagens Rápidas</h3>
          <div className="grid grid-cols-3 gap-4">
            <button
              className="bg-card border border-border rounded-xl p-4 hover:bg-muted transition-colors"
              data-testid="button-quick-home"
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <FaHome className="text-xl text-green-600" />
                </div>
                <p className="text-sm font-medium">Casa</p>
              </div>
            </button>
            
            <button
              className="bg-card border border-border rounded-xl p-4 hover:bg-muted transition-colors"
              data-testid="button-quick-doctor"
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <FaUserMd className="text-xl text-red-600" />
                </div>
                <p className="text-sm font-medium">Médico</p>
              </div>
            </button>
            
            <button
              className="bg-card border border-border rounded-xl p-4 hover:bg-muted transition-colors"
              data-testid="button-quick-market"
            >
              <div className="text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <FaShoppingCart className="text-xl text-blue-600" />
                </div>
                <p className="text-sm font-medium">Mercado</p>
              </div>
            </button>
          </div>
        </div>

        {/* Emergency Button */}
        <Button
          variant="destructive"
          className="w-full py-4 px-6 rounded-xl text-lg font-semibold flex items-center justify-center space-x-3 h-auto"
          data-testid="button-emergency"
        >
          <FaExclamationTriangle className="text-xl" />
          <span>Botão de Emergência</span>
        </Button>
      </div>
    </div>
  );
}
