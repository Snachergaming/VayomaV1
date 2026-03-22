import { useEffect } from 'react';
import { ArrowLeft, AlertTriangle, Shield, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useLocation } from '@/hooks/useLocation';
import { useSafety } from '@/hooks/useSafety';
import { getStatusColor } from '@/lib/ai-safety';
import LocationMap from '@/components/LocationMap';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useState } from 'react';

const ZonesScreen = () => {
  const { location, loading } = useLocation();
  const { assessment, checkSafety, shouldAlert } = useSafety();
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    if (location) {
      checkSafety(location);
    }
  }, [location, checkSafety]);

  useEffect(() => {
    if (shouldAlert) {
      setShowAlert(true);
    }
  }, [shouldAlert]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'safe':
        return <Shield className="w-6 h-6" />;
      case 'warning':
      case 'danger':
        return <AlertTriangle className="w-6 h-6" />;
      default:
        return <MapPin className="w-6 h-6" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'safe':
        return 'Safe Zone';
      case 'warning':
        return 'Caution Zone';
      case 'danger':
        return 'Danger Zone';
      default:
        return 'Unknown';
    }
  };

  return (
    <div className="min-h-screen bg-background safe-env-padding">
      {/* Header */}
      <div className="gradient-primary p-4 flex items-center gap-4">
        <Link to="/home">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-white font-display font-bold text-xl">Safe Zones</h1>
          <p className="text-white/70 text-sm">AI-powered danger detection</p>
        </div>
      </div>

      {/* Map */}
      <div className="h-[45vh]">
        <LocationMap location={location} assessment={assessment} showZones />
      </div>

      {/* Zone Status */}
      <div className="p-4 space-y-4">
        {assessment ? (
          <>
            <Card
              className="border-2"
              style={{ borderColor: getStatusColor(assessment.status) }}
            >
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-display flex items-center gap-2">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: `${getStatusColor(assessment.status)}20`,
                      color: getStatusColor(assessment.status),
                    }}
                  >
                    {getStatusIcon(assessment.status)}
                  </div>
                  <div>
                    <p className="font-semibold">{getStatusLabel(assessment.status)}</p>
                    <p className="text-sm font-normal text-muted-foreground">
                      Risk Score: {assessment.riskScore}/100
                    </p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-foreground">{assessment.message}</p>
              </CardContent>
            </Card>

            {/* Risk Factors */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-display">Risk Factors</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {assessment.factors.map((factor, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      {factor}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Legend */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-display">Zone Legend</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-safe" />
                    <span className="text-sm">Safe Zone (Risk &lt; 35)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-warning" />
                    <span className="text-sm">Warning Zone (Risk 35-65)</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-4 h-4 rounded-full bg-danger" />
                    <span className="text-sm">Danger Zone (Risk &gt; 65)</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        ) : loading ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Analyzing your location...</p>
            </CardContent>
          </Card>
        ) : null}
      </div>

      {/* Danger Alert Dialog */}
      <Dialog open={showAlert} onOpenChange={setShowAlert}>
        <DialogContent className="border-destructive">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="w-6 h-6" />
              Danger Zone Alert
            </DialogTitle>
            <DialogDescription className="text-foreground">
              {assessment?.message}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-sm">Risk factors detected:</p>
            <ul className="space-y-1">
              {assessment?.factors.map((factor, index) => (
                <li key={index} className="flex items-center gap-2 text-sm text-destructive">
                  <AlertTriangle className="w-4 h-4" />
                  {factor}
                </li>
              ))}
            </ul>
            <Button className="w-full mt-4" onClick={() => setShowAlert(false)}>
              I Understand
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ZonesScreen;
