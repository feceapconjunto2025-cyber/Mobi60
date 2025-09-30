import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaArrowLeft, FaUser, FaChevronRight, FaExternalLinkAlt } from "react-icons/fa";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function UserProfile() {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const [profileData, setProfileData] = useState({
    phone: user?.phone || "",
    address: user?.address || "",
    emergencyContact: user?.emergencyContact || "",
  });

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch(`/api/users/${user?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update profile");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Sucesso!",
        description: "Perfil atualizado com sucesso",
      });
    },
  });

  const handleLogout = () => {
    logout();
    setLocation("/login");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setLocation("/dashboard")}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            data-testid="button-back"
          >
            <FaArrowLeft className="text-lg" />
          </button>
          <h2 className="text-2xl font-bold">Meu Perfil</h2>
        </div>
      </div>

      <div className="p-6">
        {/* Profile Header */}
        <div className="text-center mb-8">
          <div className="w-24 h-24 bg-muted rounded-full mx-auto mb-4 flex items-center justify-center">
            <FaUser className="text-3xl text-muted-foreground" />
          </div>
          <h3 className="text-2xl font-bold" data-testid="text-name">{user?.name}</h3>
          <p className="text-muted-foreground" data-testid="text-email">{user?.email}</p>
        </div>

        {/* Profile Options */}
        <div className="space-y-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-4">
            <Label className="block text-sm font-medium text-muted-foreground mb-2">Telefone</Label>
            <Input
              type="tel"
              value={profileData.phone}
              onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
              className="w-full text-lg bg-transparent border-none outline-none"
              placeholder="(11) 99999-9999"
              data-testid="input-phone"
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <Label className="block text-sm font-medium text-muted-foreground mb-2">Endereço Principal</Label>
            <Input
              type="text"
              value={profileData.address}
              onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
              className="w-full text-lg bg-transparent border-none outline-none"
              placeholder="Seu endereço"
              data-testid="input-address"
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <Label className="block text-sm font-medium text-muted-foreground mb-2">Contato de Emergência</Label>
            <Input
              type="text"
              value={profileData.emergencyContact}
              onChange={(e) => setProfileData({ ...profileData, emergencyContact: e.target.value })}
              className="w-full text-lg bg-transparent border-none outline-none"
              placeholder="Nome e telefone"
              data-testid="input-emergency"
            />
          </div>
        </div>

        <Button
          onClick={() => updateMutation.mutate(profileData)}
          disabled={updateMutation.isPending}
          className="w-full mb-8 text-lg py-4 h-auto"
          data-testid="button-save"
        >
          Salvar Alterações
        </Button>

        {/* Action Buttons */}
        <div className="space-y-4 mb-8">
          <button
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-change-password"
          >
            <span className="text-lg font-medium">Alterar Senha</span>
            <FaChevronRight className="text-muted-foreground" />
          </button>

          <button
            onClick={() => setLocation("/trip-history")}
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-trip-history"
          >
            <span className="text-lg font-medium">Histórico de Viagens</span>
            <FaChevronRight className="text-muted-foreground" />
          </button>

          <button
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-notifications"
          >
            <span className="text-lg font-medium">Configurações de Notificação</span>
            <FaChevronRight className="text-muted-foreground" />
          </button>

          <button
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-terms"
          >
            <span className="text-lg font-medium">Termos de Uso e Privacidade</span>
            <FaExternalLinkAlt className="text-muted-foreground" />
          </button>
        </div>

        {/* Logout Button */}
        <Button
          variant="destructive"
          onClick={handleLogout}
          className="w-full py-4 px-6 rounded-xl text-lg font-semibold h-auto"
          data-testid="button-logout"
        >
          Sair da Conta
        </Button>
      </div>
    </div>
  );
}
