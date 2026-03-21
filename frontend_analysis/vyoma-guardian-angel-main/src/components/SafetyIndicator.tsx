import { Shield, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { SafetyAssessment } from '@/types';
import { getStatusColor } from '@/lib/ai-safety';

interface SafetyIndicatorProps {
  assessment: SafetyAssessment | null;
}

const SafetyIndicator = ({ assessment }: SafetyIndicatorProps) => {
  if (!assessment) {
    return (
      <Card className="bg-muted">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-muted-foreground/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-muted-foreground" />
          </div>
          <div>
            <p className="font-medium text-muted-foreground">Analyzing...</p>
            <p className="text-sm text-muted-foreground">Checking your safety status</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const Icon = assessment.status === 'safe' ? Shield : AlertTriangle;
  const statusColor = getStatusColor(assessment.status);

  return (
    <Card style={{ borderColor: statusColor, borderWidth: 2 }}>
      <CardContent className="p-4 flex items-center gap-3">
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ backgroundColor: `${statusColor}20`, color: statusColor }}
        >
          <Icon className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="font-medium capitalize" style={{ color: statusColor }}>
            {assessment.status} Zone
          </p>
          <p className="text-sm text-muted-foreground">{assessment.message}</p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold" style={{ color: statusColor }}>
            {assessment.riskScore}
          </p>
          <p className="text-xs text-muted-foreground">Risk</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default SafetyIndicator;
