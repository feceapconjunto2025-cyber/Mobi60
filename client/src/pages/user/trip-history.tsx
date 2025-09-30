import { useLocation } from "wouter";
import { useAuth } from "@/contexts/auth-context";
import { useQuery } from "@tanstack/react-query";
import { FaArrowLeft, FaStar } from "react-icons/fa";

export default function TripHistory() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const { data: trips = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/trips/user", user?.id],
    enabled: !!user?.id,
  });

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-primary text-primary-foreground p-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setLocation("/profile")}
            className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center"
            data-testid="button-back"
          >
            <FaArrowLeft className="text-lg" />
          </button>
          <h2 className="text-2xl font-bold">Histórico de Viagens</h2>
        </div>
      </div>

      <div className="p-6">
        {isLoading ? (
          <div className="text-center py-8">Carregando...</div>
        ) : trips.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Nenhuma viagem realizada ainda
          </div>
        ) : (
          <div className="space-y-4">
            {trips.map((trip: any) => (
              <div
                key={trip.id}
                className="bg-card border border-border rounded-xl p-4"
                data-testid={`trip-${trip.id}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold" data-testid={`text-destination-${trip.id}`}>
                      {trip.destination}
                    </h4>
                    <p className="text-muted-foreground" data-testid={`text-origin-${trip.id}`}>
                      {trip.origin}
                    </p>
                  </div>
                  <span className="text-sm text-muted-foreground" data-testid={`text-date-${trip.id}`}>
                    {formatDate(trip.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FaStar className="text-yellow-400" />
                    <span className="text-sm" data-testid={`text-rating-${trip.id}`}>
                      {trip.rating || "N/A"}
                    </span>
                  </div>
                  <span className="text-lg font-semibold" data-testid={`text-price-${trip.id}`}>
                    {trip.price ? `R$ ${trip.price}` : "Pendente"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
