import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { FaArrowLeft, FaPlus, FaHome, FaUserMd, FaShoppingCart, FaEdit, FaTrash } from "react-icons/fa";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function SavedDestinations() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newDestination, setNewDestination] = useState({
    name: "",
    address: "",
    icon: "map-marker",
  });

  const { data: destinations = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/destinations/user", user?.id],
    enabled: !!user?.id,
  });

  const addMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/destinations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to add destination");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/destinations/user"] });
      setIsAddDialogOpen(false);
      setNewDestination({ name: "", address: "", icon: "map-marker" });
      toast({
        title: "Sucesso!",
        description: "Destino adicionado com sucesso",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/destinations/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete destination");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/destinations/user"] });
      toast({
        title: "Sucesso!",
        description: "Destino removido com sucesso",
      });
    },
  });

  const handleAddDestination = () => {
    if (!newDestination.name || !newDestination.address) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    addMutation.mutate({
      ...newDestination,
      userId: user?.id,
    });
  };

  const getIconComponent = (icon: string) => {
    switch (icon) {
      case "home": return <FaHome className="text-xl text-green-600" />;
      case "user-md": return <FaUserMd className="text-xl text-red-600" />;
      case "shopping-cart": return <FaShoppingCart className="text-xl text-blue-600" />;
      default: return <i className="fas fa-map-marker-alt text-xl text-primary"></i>;
    }
  };

  const getIconBackground = (icon: string) => {
    switch (icon) {
      case "home": return "bg-green-100";
      case "user-md": return "bg-red-100";
      case "shopping-cart": return "bg-blue-100";
      default: return "bg-primary/10";
    }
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
          <h2 className="text-2xl font-bold">Destinos Salvos</h2>
        </div>
      </div>

      <div className="p-6">
        {/* Add New Destination */}
        <button
          onClick={() => setIsAddDialogOpen(true)}
          className="w-full bg-secondary border-2 border-dashed border-primary/30 rounded-xl p-6 mb-6 hover:bg-primary/5 transition-colors"
          data-testid="button-add-destination"
        >
          <div className="flex items-center justify-center space-x-3">
            <FaPlus className="text-2xl text-primary" />
            <span className="text-lg font-semibold text-primary">Adicionar Novo Destino</span>
          </div>
        </button>

        {/* Saved Destinations List */}
        {isLoading ? (
          <div className="text-center py-8">Carregando...</div>
        ) : destinations.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhum destino salvo ainda
          </div>
        ) : (
          <div className="space-y-4">
            {destinations.map((destination: any) => (
              <div
                key={destination.id}
                className="bg-card border border-border rounded-xl p-4 flex items-center space-x-4"
                data-testid={`destination-${destination.id}`}
              >
                <div className={`w-12 h-12 ${getIconBackground(destination.icon)} rounded-full flex items-center justify-center`}>
                  {getIconComponent(destination.icon)}
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-semibold" data-testid={`text-name-${destination.id}`}>
                    {destination.name}
                  </h4>
                  <p className="text-muted-foreground" data-testid={`text-address-${destination.id}`}>
                    {destination.address}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <button
                    className="w-10 h-10 bg-muted rounded-lg flex items-center justify-center hover:bg-accent transition-colors"
                    data-testid={`button-edit-${destination.id}`}
                  >
                    <FaEdit className="text-sm" />
                  </button>
                  <button
                    onClick={() => deleteMutation.mutate(destination.id)}
                    className="w-10 h-10 bg-destructive/10 text-destructive rounded-lg flex items-center justify-center hover:bg-destructive/20 transition-colors"
                    data-testid={`button-delete-${destination.id}`}
                  >
                    <FaTrash className="text-sm" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Destination Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl">Adicionar Destino</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="dest-name" className="text-lg">Nome</Label>
              <Input
                id="dest-name"
                value={newDestination.name}
                onChange={(e) => setNewDestination({ ...newDestination, name: e.target.value })}
                placeholder="Ex: Casa, Médico, Mercado"
                className="text-lg p-4"
                data-testid="input-destination-name"
              />
            </div>
            <div>
              <Label htmlFor="dest-address" className="text-lg">Endereço</Label>
              <Input
                id="dest-address"
                value={newDestination.address}
                onChange={(e) => setNewDestination({ ...newDestination, address: e.target.value })}
                placeholder="Digite o endereço completo"
                className="text-lg p-4"
                data-testid="input-destination-address"
              />
            </div>
            <div>
              <Label className="text-lg mb-2 block">Ícone</Label>
              <div className="grid grid-cols-4 gap-2">
                <button
                  type="button"
                  onClick={() => setNewDestination({ ...newDestination, icon: "home" })}
                  className={`p-3 rounded-lg border ${newDestination.icon === "home" ? "border-primary bg-primary/10" : "border-border"}`}
                  data-testid="icon-home"
                >
                  <FaHome className="text-2xl mx-auto text-green-600" />
                </button>
                <button
                  type="button"
                  onClick={() => setNewDestination({ ...newDestination, icon: "user-md" })}
                  className={`p-3 rounded-lg border ${newDestination.icon === "user-md" ? "border-primary bg-primary/10" : "border-border"}`}
                  data-testid="icon-doctor"
                >
                  <FaUserMd className="text-2xl mx-auto text-red-600" />
                </button>
                <button
                  type="button"
                  onClick={() => setNewDestination({ ...newDestination, icon: "shopping-cart" })}
                  className={`p-3 rounded-lg border ${newDestination.icon === "shopping-cart" ? "border-primary bg-primary/10" : "border-border"}`}
                  data-testid="icon-market"
                >
                  <FaShoppingCart className="text-2xl mx-auto text-blue-600" />
                </button>
              </div>
            </div>
            <Button
              onClick={handleAddDestination}
              disabled={addMutation.isPending}
              className="w-full text-lg py-4 h-auto"
              data-testid="button-save-destination"
            >
              Salvar Destino
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
