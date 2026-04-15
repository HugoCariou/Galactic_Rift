'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import {
  Swords,
  Layers,
  PackageOpen,
  User,
  Home,
  BookOpen,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { sfx } from '@/lib/sounds';

const NAV_ITEMS = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/collection', label: 'Cartes', icon: Layers },
  { href: '/deckbuilder', label: 'Decks', icon: BookOpen },
  { href: '/battle', label: 'Combat', icon: Swords },
  { href: '/packs', label: 'Packs', icon: PackageOpen },
  { href: '/profile', label: 'Profil', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    setSoundOn(sfx.isEnabled());
  }, []);

  const toggleSound = () => {
    const newState = !soundOn;
    setSoundOn(newState);
    sfx.setEnabled(newState);
    if (newState) sfx.click();
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-glass border-t border-[var(--border-subtle)]"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => sfx.click()}
              className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-200 min-w-[44px] ${
                isActive
                  ? 'text-blue-400 scale-105'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
              }`}
            >
              <Icon size={18} strokeWidth={isActive ? 2.5 : 1.5} />
              <span className="text-[9px] font-medium tracking-wide font-display">
                {item.label}
              </span>
              {isActive && (
                <div className="absolute -bottom-0 w-8 h-0.5 bg-blue-400 rounded-full" />
              )}
            </Link>
          );
        })}

        {/* Sound toggle */}
        <button
          onClick={toggleSound}
          className={`flex flex-col items-center justify-center gap-0.5 px-2 py-1 rounded-xl transition-all duration-200 min-w-[44px] ${
            soundOn
              ? 'text-yellow-400'
              : 'text-[var(--text-muted)]'
          }`}
          title={soundOn ? 'Couper le son' : 'Activer le son'}
        >
          {soundOn ? <Volume2 size={18} strokeWidth={1.5} /> : <VolumeX size={18} strokeWidth={1.5} />}
          <span className="text-[9px] font-medium tracking-wide font-display">
            Son
          </span>
        </button>
      </div>
    </nav>
  );
}
