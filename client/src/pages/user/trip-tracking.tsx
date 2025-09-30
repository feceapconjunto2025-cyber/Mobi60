import { useLocation, useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { FaArrowLeft, FaUser, FaStar, FaPhone, FaComment, FaExclamationTriangle } from "react-icons/fa";
import MapView from "@/components/map-view";

export default function TripTracking() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const tripId = params.id;

  const { data: trip } = useQuery({
    queryKey: ["/api/trips", tripId],
    enabled: !!tripId,
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Map Area */}
      <div className="h-2/3 bg-muted relative">
        <MapView />
        
        {/* Back Button */}
        <button
          onClick={() => setLocation("/dashboard")}
          className="absolute top-6 left-6 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center shadow-lg"
          data-testid="button-back"
        >
          <FaArrowLeft className="text-lg" />
        </button>
      </div>

      {/* Trip Info */}
      <div className="h-1/3 bg-background p-6">
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-primary mb-2">Motorista a caminho</h3>
          <p className="text-lg text-muted-foreground">Chegada estimada: 5 minutos</p>
        </div>

        {/* Driver Info */}
        <div className="bg-card border border-border rounded-xl p-4 mb-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center">
              <FaUser className="text-2xl text-muted-foreground" />
            </div>
            <div className="flex-1">
              <h4 className="text-lg font-semibold" data-testid="text-driver-name">João Silva</h4>
              <p className="text-muted-foreground" data-testid="text-vehicle">Honda Civic Branco - ABC-1234</p>
              <div className="flex items-center space-x-1 mt-1">
                <FaStar className="text-yellow-400 text-sm" />
                <span className="text-sm" data-testid="text-driver-rating">4.9</span>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center"
                data-testid="button-call-driver"
              >
                <FaPhone />
              </button>
              <button
                className="w-12 h-12 bg-muted rounded-full flex items-center justify-center"
                data-testid="button-message-driver"
              >
                <FaComment />
              </button>
            </div>
          </div>
        </div>

        {/* Emergency Button */}
        <Button
          variant="destructive"
          className="w-full py-3 px-6 rounded-xl text-lg font-semibold flex items-center justify-center space-x-3 h-auto"
          data-testid="button-emergency"
        >
          <FaExclamationTriangle />
          <span>Emergência</span>
        </Button>
      </div>
    </div>
  );
}
