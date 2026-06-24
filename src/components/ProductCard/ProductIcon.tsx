import React from 'react';
import { Cpu, Wifi, Thermometer } from 'lucide-react';

interface ProductIconProps {
  name: string;
  size?: number;
  className?: string;
}

export const ProductIcon: React.FC<ProductIconProps> = ({ name, size = 48, className }) => {
  const getIcon = () => {
    switch (name) {
      case 'arduino_uno':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            <rect x="8" y="12" width="48" height="40" rx="4" fill="#0b1a30" stroke="#00e5ff" strokeWidth="2" />
            {/* Main Processor chip */}
            <rect x="36" y="24" width="12" height="20" rx="1" fill="#1e293b" stroke="#94a3b8" strokeWidth="1" />
            <line x1="32" y1="26" x2="36" y2="26" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="32" y1="30" x2="36" y2="30" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="32" y1="34" x2="36" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="32" y1="38" x2="36" y2="38" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="32" y1="42" x2="36" y2="42" stroke="#94a3b8" strokeWidth="1.5" />
            
            <line x1="48" y1="26" x2="52" y2="26" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="48" y1="30" x2="52" y2="30" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="48" y1="34" x2="52" y2="34" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="48" y1="38" x2="52" y2="38" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="48" y1="42" x2="52" y2="42" stroke="#94a3b8" strokeWidth="1.5" />

            {/* USB connector */}
            <rect x="4" y="20" width="10" height="12" rx="1" fill="#475569" stroke="#94a3b8" strokeWidth="1" />
            {/* Power jack */}
            <rect x="6" y="38" width="12" height="10" rx="1" fill="#000" stroke="#475569" strokeWidth="1" />
            
            {/* Headers pins */}
            <rect x="14" y="14" width="36" height="4" fill="#000" />
            <rect x="14" y="46" width="36" height="4" fill="#000" />
            {/* Reset button */}
            <circle cx="50" cy="18" r="3" fill="#ef4444" />
            <circle cx="30" cy="20" r="2" fill="#00e5ff" />
          </svg>
        );

      case 'esp32':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            <rect x="14" y="10" width="36" height="44" rx="2" fill="#18181b" stroke="#a855f7" strokeWidth="2" />
            {/* Gold antenna tracing */}
            <path d="M 20 14 L 44 14 L 44 20 L 38 20 L 38 17 L 32 17 L 32 20 L 26 20 L 26 17 L 20 17 Z" fill="#eab308" />
            {/* Metal shield */}
            <rect x="20" y="24" width="24" height="22" rx="1" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
            <rect x="24" y="28" width="16" height="14" rx="0.5" fill="#94a3b8" />
            {/* Side pins */}
            {Array.from({ length: 10 }).map((_, i) => (
              <React.Fragment key={i}>
                <rect x="10" y={14 + i * 4} width="4" height="2" fill="#e2e8f0" />
                <rect x="50" y={14 + i * 4} width="4" height="2" fill="#e2e8f0" />
              </React.Fragment>
            ))}
            <Wifi size={14} className="pulse-glow" style={{ position: 'absolute', color: '#a855f7' }} x="25" y="27" />
          </svg>
        );

      case 'dht22':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            {/* Blue plastic grill body */}
            <rect x="20" y="10" width="24" height="40" rx="3" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            {/* Horizontal vents */}
            <line x1="24" y1="16" x2="40" y2="16" stroke="#38bdf8" strokeWidth="2" />
            <line x1="24" y1="22" x2="40" y2="22" stroke="#38bdf8" strokeWidth="2" />
            <line x1="24" y1="28" x2="40" y2="28" stroke="#38bdf8" strokeWidth="2" />
            <line x1="24" y1="34" x2="40" y2="34" stroke="#38bdf8" strokeWidth="2" />
            <line x1="24" y1="40" x2="40" y2="40" stroke="#38bdf8" strokeWidth="2" />
            {/* Pins */}
            <line x1="24" y1="50" x2="24" y2="58" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="29" y1="50" x2="29" y2="58" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="35" y1="50" x2="35" y2="58" stroke="#cbd5e1" strokeWidth="2" />
            <line x1="40" y1="50" x2="40" y2="58" stroke="#cbd5e1" strokeWidth="2" />
            <Thermometer size={14} style={{ color: '#fff' }} x="25" y="42" />
          </svg>
        );

      case 'servo_sg90':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            {/* Blue servo body */}
            <rect x="14" y="24" width="36" height="24" rx="2" fill="#1d4ed8" stroke="#3b82f6" strokeWidth="2" />
            {/* Mounting ears */}
            <rect x="6" y="28" width="8" height="4" rx="0.5" fill="#1d4ed8" />
            <rect x="50" y="28" width="8" height="4" rx="0.5" fill="#1d4ed8" />
            <circle cx="10" cy="30" r="1" fill="#fff" />
            <circle cx="54" cy="30" r="1" fill="#fff" />
            
            {/* Brass gear column */}
            <rect x="36" y="16" width="8" height="8" fill="#d97706" />
            {/* Output horn (white rotating lever) */}
            <rect x="22" y="10" width="30" height="6" rx="3" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1" />
            <circle cx="37" cy="13" r="3" fill="#94a3b8" />
            <circle cx="26" cy="13" r="1.5" fill="#475569" />
            <circle cx="48" cy="13" r="1.5" fill="#475569" />
            
            {/* Wire connection */}
            <path d="M 32 48 L 32 58 L 24 58" stroke="#ea580c" strokeWidth="2" />
            <path d="M 34 48 L 34 60 L 26 60" stroke="#dc2626" strokeWidth="2" />
            <path d="M 30 48 L 30 56 L 22 56" stroke="#9a3412" strokeWidth="2" />
          </svg>
        );

      case 'oled_096':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            {/* Blue PCB board */}
            <rect x="6" y="12" width="52" height="40" rx="3" fill="#1e3a8a" stroke="#3b82f6" strokeWidth="1.5" />
            {/* Screen bezel */}
            <rect x="10" y="18" width="44" height="28" rx="2" fill="#000" stroke="#1e293b" strokeWidth="1" />
            {/* Glowing pixels mock */}
            <rect x="14" y="22" width="36" height="20" fill="#030712" />
            <text x="18" y="32" fill="#00e5ff" fontSize="6" fontWeight="bold" fontFamily="monospace">OLED 0.96"</text>
            <text x="18" y="39" fill="#eab308" fontSize="5" fontFamily="monospace">I2C: 0x3C</text>
            {/* Headers pins */}
            <rect x="24" y="8" width="16" height="4" fill="#000" />
            <line x1="26" y1="12" x2="26" y2="8" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="30" y1="12" x2="30" y2="8" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="34" y1="12" x2="34" y2="8" stroke="#cbd5e1" strokeWidth="1.5" />
            <line x1="38" y1="12" x2="38" y2="8" stroke="#cbd5e1" strokeWidth="1.5" />
          </svg>
        );

      case 'l298n':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            {/* Green board */}
            <rect x="8" y="10" width="48" height="44" rx="4" fill="#15803d" stroke="#22c55e" strokeWidth="2" />
            {/* Giant Red Heatsink */}
            <rect x="18" y="14" width="28" height="18" fill="#be123c" rx="1" />
            <line x1="22" y1="14" x2="22" y2="32" stroke="#9f1239" strokeWidth="3" />
            <line x1="26" y1="14" x2="26" y2="32" stroke="#9f1239" strokeWidth="3" />
            <line x1="30" y1="14" x2="30" y2="32" stroke="#9f1239" strokeWidth="3" />
            <line x1="34" y1="14" x2="34" y2="32" stroke="#9f1239" strokeWidth="3" />
            <line x1="38" y1="14" x2="38" y2="32" stroke="#9f1239" strokeWidth="3" />
            <line x1="42" y1="14" x2="42" y2="32" stroke="#9f1239" strokeWidth="3" />
            
            {/* L298N Chip under heatsink */}
            <rect x="22" y="32" width="20" height="4" fill="#1e293b" />
            {/* Terminal Blocks */}
            <rect x="12" y="44" width="10" height="8" fill="#1d4ed8" />
            <circle cx="17" cy="48" r="1.5" fill="#f8fafc" />
            
            <rect x="42" y="44" width="10" height="8" fill="#1d4ed8" />
            <circle cx="47" cy="48" r="1.5" fill="#f8fafc" />
            
            <rect x="26" y="44" width="12" height="8" fill="#1d4ed8" />
            <circle cx="30" cy="48" r="1.5" fill="#f8fafc" />
            <circle cx="34" cy="48" r="1.5" fill="#f8fafc" />

            {/* Capacitor cylinder */}
            <circle cx="48" cy="38" r="4" fill="#000" stroke="#94a3b8" />
            <rect x="47" y="34" width="2" height="8" fill="#cbd5e1" />
          </svg>
        );

      case 'resistor_kit':
        return (
          <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className}>
            {/* Box */}
            <rect x="10" y="14" width="44" height="36" rx="3" fill="#1e293b" stroke="#475569" strokeWidth="2" />
            <rect x="14" y="20" width="36" height="24" fill="#334155" rx="1" />
            {/* Resistor symbol */}
            <line x1="16" y1="32" x2="48" y2="32" stroke="#94a3b8" strokeWidth="2" />
            <rect x="24" y="27" width="16" height="10" rx="2" fill="#fed7aa" stroke="#ea580c" strokeWidth="1" />
            {/* Color bands */}
            <rect x="27" y="27" width="2" height="10" fill="#dc2626" />
            <rect x="31" y="27" width="2" height="10" fill="#0284c7" />
            <rect x="34" y="27" width="2" height="10" fill="#dc2626" />
            <rect x="37" y="27" width="2" height="10" fill="#ca8a04" />
          </svg>
        );

      default:
        // Generic fallback icon wrapper
        return (
          <div style={{
            width: size,
            height: size,
            background: 'radial-gradient(circle, #1a233a 0%, #0b0f19 100%)',
            borderRadius: '8px',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-primary)'
          }} className={className}>
            <Cpu size={size * 0.5} />
          </div>
        );
    }
  };

  return <div style={{ display: 'inline-flex' }}>{getIcon()}</div>;
};
