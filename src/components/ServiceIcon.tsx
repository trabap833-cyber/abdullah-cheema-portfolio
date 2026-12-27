import {
  Code2,
  Database,
  Globe,
  Layers,
  LayoutDashboard,
  MonitorSmartphone,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { ServiceIconKey } from '../types/portfolio';

interface ServiceIconProps {
  iconKey: ServiceIconKey;
  className?: string;
}

export function ServiceIcon({ iconKey, className = 'w-5 h-5' }: ServiceIconProps) {
  switch (iconKey) {
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'smartphone':
      return <Smartphone className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'layout-dashboard':
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case 'database':
      return <Database className={className} aria-hidden="true" />;
    case 'monitor-smartphone':
      return <MonitorSmartphone className={className} aria-hidden="true" />;
    default:
      return <Code2 className={className} aria-hidden="true" />;
  }
}
