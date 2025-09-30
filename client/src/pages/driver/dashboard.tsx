import { useAuth } from "@/contexts/auth-context";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { FaCircle, FaMapMarkerAlt, FaClock, FaChevronRight } from "react-icons/fa";
import { useToast } from "@/hooks/use-toast";

export default function DriverDashboard() {
  const { driver } = useAuth();
  const { toast } = useToast();

  const { data: pendingTrips = [] } = useQuery<any[]>({
    queryKey: ["/api/trips/pending"],
  });

  const updateDriverMutation = useMutation({
    mutationFn: async (updates: any) => {
      const response = await fetch(`/api/drivers/${driver?.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error("Failed to update driver");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/drivers"] });
    },
  });

  const acceptTripMutation = useMutation({
    mutationFn: async (tripId: string) => {
      const response = await fetch(`/api/trips/${tripId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          driverId: driver?.id,
          status: "accepted",
        }),
      });
      if (!response.ok) throw new Error("Failed to accept trip");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips/pending"] });
      toast({
        title: "Sucesso!",
        description: "Corrida aceita com sucesso",
      });
    },
  });

  const rejectTripMutation = useMutation({
    mutationFn: async (tripId: string) => {
      const response = await fetch(`/api/trips/${tripId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "rejected",
        }),
      });
      if (!response.ok) throw new Error("Failed to reject trip");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trips/pending"] });
      toast({
        title: "Corrida recusada",
      });
    },
  });

  const toggleAvailability = (available: boolean) => {
    updateDriverMutation.mutate({ isAvailable: available });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold" data-testid="text-driver-name">
              {driver?.userId || "Motorista"}
            </h2>
            <p className="text-lg opacity-90">
              Status: {driver?.isAvailable ? "Disponível" : "Indisponível"}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm opacity-75">Ganhos do dia</p>
            <p className="text-xl font-bold" data-testid="text-earnings">
              R$ {driver?.dailyEarnings || "0.00"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Status Toggle */}
        <div className="bg-card border border-border rounded-xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Status do Motorista</h3>
              <p className="text-muted-foreground">Altere para receber corridas</p>
            </div>
            <Switch
              checked={driver?.isAvailable}
              onCheckedChange={toggleAvailability}
              data-testid="switch-availability"
            />
          </div>
        </div>

        {/* Ride Request */}
        {pendingTrips.length > 0 && (
          <div className="bg-accent border border-border rounded-xl p-6 mb-6">
            {pendingTrips.map((trip: any) => (
              <div key={trip.id} data-testid={`trip-request-${trip.id}`}>
                <div className="text-center mb-4">
                  <h3 className="text-xl font-bold text-primary">Nova Solicitação de Corrida</h3>
                  <p className="text-muted-foreground">Passageiro</p>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center space-x-3">
                    <FaCircle className="text-green-500" />
                    <span className="text-lg" data-testid={`text-origin-${trip.id}`}>{trip.origin}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FaMapMarkerAlt className="text-primary" />
                    <span className="text-lg" data-testid={`text-destination-${trip.id}`}>{trip.destination}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <FaClock className="text-muted-foreground" />
                    <span className="text-lg">Estimativa de viagem</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Button
                    variant="destructive"
                    onClick={() => rejectTripMutation.mutate(trip.id)}
                    disabled={rejectTripMutation.isPending}
                    className="py-3 px-6 rounded-xl text-lg font-semibold h-auto"
                    data-testid={`button-reject-${trip.id}`}
                  >
                    Recusar
                  </Button>
                  <Button
                    onClick={() => acceptTripMutation.mutate(trip.id)}
                    disabled={acceptTripMutation.isPending}
                    className="py-3 px-6 rounded-xl text-lg font-semibold h-auto"
                    data-testid={`button-accept-${trip.id}`}
                  >
                    Aceitar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <h4 className="text-2xl font-bold text-primary" data-testid="text-today-trips">
              {driver?.todayTrips || "0"}
            </h4>
            <p className="text-muted-foreground">Viagens hoje</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-4 text-center">
            <h4 className="text-2xl font-bold text-primary" data-testid="text-driver-rating">
              {driver?.rating || "5.0"}
            </h4>
            <p className="text-muted-foreground">Avaliação</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-trip-history"
          >
            <span className="text-lg font-medium">Histórico de Corridas</span>
            <FaChevronRight className="text-muted-foreground" />
          </button>
          
          <button
            className="w-full bg-card border border-border rounded-xl p-4 flex items-center justify-between hover:bg-muted transition-colors"
            data-testid="button-driver-profile"
          >
            <span className="text-lg font-medium">Meu Perfil</span>
            <FaChevronRight className="text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}
