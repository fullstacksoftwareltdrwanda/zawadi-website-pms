import React from 'react'
import {
  ParkingCircle,
  Droplet,
  Zap,
  ShieldCheck,
  Trees,
  Wifi,
  Fence,
  BatteryCharging,
  Sun,
  Armchair,
  Lock,
  Waves,
  Check,
} from 'lucide-react'

const ICONS: Record<string, React.ComponentType<any>> = {
  'parking-circle': ParkingCircle,
  droplet: Droplet,
  zap: Zap,
  'shield-check': ShieldCheck,
  trees: Trees,
  wifi: Wifi,
  fence: Fence,
  'battery-charging': BatteryCharging,
  sun: Sun,
  armchair: Armchair,
  lock: Lock,
  waves: Waves,
}

export function FeatureIcon({ name }: { name?: string }) {
  const Icon = (name && ICONS[name]) || Check
  return <Icon className="w-4 h-4 text-primary shrink-0" strokeWidth={1.75} aria-hidden="true" />
}
