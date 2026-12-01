import {
  Activity,
  Baby,
  BedDouble,
  Bone,
  Brain,
  Eye,
  FlaskConical,
  HeartHandshake,
  HeartPulse,
  Scan,
  Siren,
  Sparkles,
  Stethoscope,
  Video,
} from "lucide-react";

const ICON_MAP = {
  HeartPulse,
  Baby,
  Bone,
  Brain,
  HeartHandshake,
  Sparkles,
  Stethoscope,
  Eye,
  Siren,
  Scan,
  FlaskConical,
  Activity,
  Video,
  BedDouble,
} as const;

export function SpecialtyIcon({
  name,
  className = "h-5 w-5",
}: {
  name: string;
  className?: string;
}) {
  const Icon = ICON_MAP[name as keyof typeof ICON_MAP] ?? Stethoscope;
  return <Icon className={className} aria-hidden="true" />;
}
