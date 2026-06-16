import { Bluetooth, Link2Off } from "lucide-react";

import Box from "./Box";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";

//Por enquanto o nivél da bateria não está sendo informado pelo firmaware, então o componente de bateria está comentado, mas a estrutura foi mantida para facilitar a implementação futura

interface DeviceStatusProps {
  //batteryLevel: number;
  isConnected: boolean;
  className?: string;
  deviceName?: string;
  lastCalibration?: string | null;
}

const DeviceStatus = ({
  //batteryLevel,
  isConnected,
  className,
  deviceName,
  lastCalibration,
}: DeviceStatusProps) => {
  const getConnectionIcon = () => {
    if (!isConnected) return <Link2Off />;
    return <Bluetooth />;
  };

  const getConnectionText = () => {
    if (!isConnected) return "Desconectado";
    return deviceName || "Bluetooth";
  };

  return (
    <Box className={className}>
      <h3 className="font-semibold text-muted-foreground mb-4">Status</h3>

      <div className="space-y-4">
        {/*typeof batteryLevel === "number" ? (
          <div className="space-y-1">
            <p className="text-sm text-foreground/80">Bateria {batteryLevel}%</p>
            <Progress value={batteryLevel} className="h-2.5" />
          </div>
        ) : null*/}

        <div className="space-y-1">
          <p className="text-sm text-foreground/80">Conexão</p>
          <Badge
            data-isconnected={isConnected ? "true" : "false"}
            className="rounded-full w-full h-6 data-[isconnected=true]:bg-success data-[isconnected=false]:bg-destructive"
          >
            {getConnectionIcon()}
            {getConnectionText()}
          </Badge>
        </div>

        {lastCalibration ? (
          <div className="space-y-1">
            <p className="text-sm text-foreground/80">Última calibração</p>
            <Badge
              className="rounded-full w-full h-6 bg-secondary"
            >
              {(() => {
                try {
                  return new Date(lastCalibration).toLocaleString();
                } catch {
                  return lastCalibration;
                }
              })()}
            </Badge>
          </div>
        ) : null}
      </div>
    </Box>
  );
};

export default DeviceStatus;
