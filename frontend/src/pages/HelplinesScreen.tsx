import { ArrowLeft, Phone, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Helpline {
  name: string;
  number: string;
  description: string;
  category: string;
}

const helplines: Helpline[] = [
  {
    name: 'Women Helpline',
    number: '181',
    description: 'National Women Helpline for distress',
    category: 'Women Safety',
  },
  {
    name: 'Police Emergency',
    number: '100',
    description: 'Immediate police assistance',
    category: 'Emergency',
  },
  {
    name: 'Women Safety (Delhi)',
    number: '1091',
    description: 'Delhi Police Women Safety',
    category: 'Women Safety',
  },
  {
    name: 'Ambulance',
    number: '102',
    description: 'Medical emergency services',
    category: 'Emergency',
  },
  {
    name: 'Child Helpline',
    number: '1098',
    description: 'Child protection services',
    category: 'Protection',
  },
  {
    name: 'Domestic Violence',
    number: '7827-170-170',
    description: 'NCW Domestic Violence Helpline',
    category: 'Women Safety',
  },
  {
    name: 'Cyber Crime',
    number: '1930',
    description: 'Report cyber crimes',
    category: 'Cyber Safety',
  },
  {
    name: 'Senior Citizen',
    number: '14567',
    description: 'Elder abuse helpline',
    category: 'Protection',
  },
];

const HelplinesScreen = () => {
  const handleCall = (number: string) => {
    window.open(`tel:${number}`, '_self');
  };

  const categories = [...new Set(helplines.map((h) => h.category))];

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
          <h1 className="text-white font-display font-bold text-xl">Emergency Helplines</h1>
          <p className="text-white/70 text-sm">Important numbers to call</p>
        </div>
      </div>

      {/* Helplines */}
      <div className="p-4 space-y-6">
        {categories.map((category) => (
          <div key={category}>
            <h2 className="font-display font-semibold text-lg mb-3 text-foreground">
              {category}
            </h2>
            <div className="space-y-3">
              {helplines
                .filter((h) => h.category === category)
                .map((helpline) => (
                  <Card key={helpline.number}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center">
                          <Phone className="w-6 h-6 text-destructive" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold truncate">{helpline.name}</p>
                          <p className="text-lg font-mono text-primary font-bold">
                            {helpline.number}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {helpline.description}
                          </p>
                        </div>
                        <Button
                          size="icon"
                          className="gradient-sos text-white h-12 w-12 rounded-full"
                          onClick={() => handleCall(helpline.number)}
                        >
                          <Phone className="w-5 h-5" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </div>
        ))}

        {/* Note */}
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4">
            <p className="text-sm text-center text-muted-foreground">
              These helplines are available 24/7. Don't hesitate to call in case of emergency.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default HelplinesScreen;
