import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FaArrowLeft, FaCircle, FaMapMarkerAlt, FaCar, FaWheelchair } from "react-icons/fa";
import MapView from "@/components/map-view";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function TripRequest() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [vehicleType, setVehicleType] = useState<"standard" | "accessible">("standard");
  const [destination, setDestination] = useState("");
  const [currentLocation] = useState("Minha localização atual");

  const createTripMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/trips", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create trip");
      return response.json();
    },
    onSuccess: (trip) => {
      toast({
        title: "Sucesso!",
        description: "Viagem solicitada com sucesso",
      });
      setLocation(`/trip-tracking/${trip.id}`);
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Erro ao solicitar viagem",
        variant: "destructive",
      });
    },
  });

  const handleConfirmTrip = () => {
    if (!destination) {
      toast({
        title: "Erro",
        description: "Digite um destino",
        variant: "destructive",
      });
      return;
    }

    createTripMutation.mutate({
      userId: user?.id,
      origin: currentLocation,
      destination,
      vehicleType,
    });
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
          <h2 className="text-2xl font-bold">Solicitar Viagem</h2>
        </div>
      </div>

      <div className="p-6">
        {/* Location Fields */}
        <div className="space-y-4 mb-6">
          <div className="bg-card border border-border rounded-xl p-4">
            <Label className="block text-sm font-medium text-muted-foreground mb-2">Origem</Label>
            <div className="flex items-center space-x-3">
              <FaCircle className="text-green-500" />
              <span className="text-lg" data-testid="text-origin">{currentLocation}</span>
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <Label className="block text-sm font-medium text-muted-foreground mb-2">Destino</Label>
            <div className="flex items-center space-x-3">
              <FaMapMarkerAlt className="text-primary" />
              <Input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="flex-1 text-lg bg-transparent border-none outline-none"
                placeholder="Para onde você quer ir?"
                data-testid="input-destination"
              />
            </div>
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="bg-muted rounded-xl h-48 mb-6 overflow-hidden">
          <MapView />
        </div>

        {/* Vehicle Type Selection */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-4">Tipo de Veículo</h3>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setVehicleType("standard")}
              className={`bg-card rounded-xl p-4 transition-colors ${
                vehicleType === "standard"
                  ? "border-2 border-primary"
                  : "border border-border hover:bg-muted"
              }`}
              data-testid="button-vehicle-standard"
            >
              <div className="text-center">
                <FaCar className={`text-2xl mb-2 mx-auto ${vehicleType === "standard" ? "text-primary" : "text-muted-foreground"}`} />
                <h4 className="text-lg font-semibold">Carro Padrão</h4>
                <p className="text-sm text-muted-foreground">Veículo comum</p>
              </div>
            </button>
            
            <button
              onClick={() => setVehicleType("accessible")}
              className={`bg-card rounded-xl p-4 transition-colors ${
                vehicleType === "accessible"
                  ? "border-2 border-primary"
                  : "border border-border hover:bg-muted"
              }`}
              data-testid="button-vehicle-accessible"
            >
              <div className="text-center">
                <FaWheelchair className={`text-2xl mb-2 mx-auto ${vehicleType === "accessible" ? "text-primary" : "text-muted-foreground"}`} />
                <h4 className="text-lg font-semibold">Carro Acessível</h4>
                <p className="text-sm text-muted-foreground">Para cadeirantes</p>
              </div>
            </button>
          </div>
        </div>

        {/* Confirm Button */}
        <Button
          onClick={handleConfirmTrip}
          disabled={createTripMutation.isPending}
          className="w-full py-4 px-6 rounded-xl text-xl font-semibold h-auto"
          data-testid="button-confirm-trip"
        >
          Confirmar Viagem
        </Button>
      </div>
    </div>
  );
}
