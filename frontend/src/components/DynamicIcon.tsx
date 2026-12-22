import React from 'react';
import {
  Award,
  Baby,
  BookOpen,
  Car,
  ExternalLink,
  FileBadge,
  FileCheck2,
  FileSignature,
  FileText,
  Globe,
  Heart,
  PlaneTakeoff,
  Scale,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  UserCheck,
  BookOpen,
  ScrollText,
  Scale,
  Award,
  Globe,
  ExternalLink,
  FileBadge,
  PlaneTakeoff,
  Baby,
  Heart,
  FileCheck2,
  ShieldCheck,
  FileSignature,
  Car,
  FileText,
};

export const DynamicIcon: React.FC<{ name?: string | null; className?: string }> = ({
  name,
  className = 'h-5 w-5',
}) => {
  const Icon = (name && ICON_MAP[name]) || FileText;
  return <Icon className={className} />;
};
