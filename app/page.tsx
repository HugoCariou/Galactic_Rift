'use client';

import Link from 'next/link';
import { Swords, Layers, Sparkles, Shield, Star, Coins, Rocket, Footprints, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { FACTIONS } from '@/data/factions';

const factionList = Object.values(FACTIONS);

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* Nebula background */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 blur-[100px]"
            style={{ background: 'radial-gradient(circle, #7c3aed, transparent)' }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-15 blur-[80px]"
            style={{ background: 'radial-gradient(circle, #dc2626, transparent)' }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10 blur-[120px]"
            style={{ background: 'radial-gradient(circle, #2563eb, transparent)' }}
          />
        </div>

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative z-10 text-center max-w-2xl mx-auto"
        >
          {/* Logo */}
          <div className="mb-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-[var(--text-secondary)] font-display tracking-wider mb-6">
              <Sparkles size={12} />
              SAISON 1 — DISPONIBLE
            </div>
          </div>

          <h1 className="font-display font-black text-5xl sm:text-7xl tracking-tight mb-2">
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-red-400 bg-clip-text text-transparent">
              GALACTIC
            </span>
          </h1>
          <h1 className="font-display font-black text-5xl sm:text-7xl tracking-tight mb-6">
            <span className="text-white text-glow" style={{ textShadow: '0 0 30px rgba(147, 51, 234, 0.5)' }}>
              RIFT
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-[var(--text-secondary)] max-w-lg mx-auto mb-8 leading-relaxed">
            Guerre de cartes stratégique. Planifiez vos ordres en secret.
            Dominez 3 théâtres de conflit. Contrôlez la galaxie.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/battle">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group relative px-8 py-4 rounded-xl font-display font-bold text-sm tracking-wider overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, #7c3aed, #2563eb)',
                  boxShadow: '0 0 30px rgba(124, 58, 237, 0.4)',
                }}
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                <span className="relative flex items-center gap-2">
                  <Swords size={18} />
                  ENTRER EN COMBAT
                  <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </span>
              </motion.button>
            </Link>

            <Link href="/collection">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="group px-8 py-4 rounded-xl font-display font-bold text-sm tracking-wider bg-white/5 border border-white/10 hover:bg-white/10 transition-all"
              >
                <span className="flex items-center gap-2 text-[var(--text-secondary)] group-hover:text-white transition-colors">
                  <Layers size={18} />
                  VOIR LA COLLECTION
                </span>
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <div className="w-5 h-8 rounded-full border border-white/20 flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-16 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-3">Un TCG pas comme les autres</h2>
          <p className="text-[var(--text-secondary)] max-w-md mx-auto">
            Oubliez le mana. Ici, c&apos;est la stratégie pure qui gagne.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              icon: <div className="flex gap-1"><Rocket size={20} className="text-blue-400" /><Footprints size={20} className="text-green-400" /><Sparkles size={20} className="text-purple-400" /></div>,
              title: '3 Théâtres de Guerre',
              desc: 'Espace, Sol, et Force — gérez 3 fronts simultanément. Chaque décision compte.',
              gradient: 'from-blue-600/20 to-purple-600/20',
            },
            {
              icon: <Swords size={28} className="text-red-400" />,
              title: 'Ordres Secrets',
              desc: 'Planifiez en secret, révélez ensemble. Bluff, anticipation, et retournements tactiques.',
              gradient: 'from-red-600/20 to-orange-600/20',
            },
            {
              icon: <Layers size={28} className="text-yellow-400" />,
              title: 'Collectionnez & Dominez',
              desc: '4 factions uniques. 48 cartes à collectionner. Des packs à ouvrir. Des decks à construire.',
              gradient: 'from-yellow-600/20 to-green-600/20',
            },
          ].map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className={`bg-glass-light rounded-2xl p-6 text-center bg-gradient-to-br ${feature.gradient}`}
            >
              <div className="flex justify-center mb-4">{feature.icon}</div>
              <h3 className="font-display font-bold text-base mb-2">{feature.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Factions Section */}
      <section className="px-4 py-16 max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-3">Choisissez votre camp</h2>
          <p className="text-[var(--text-secondary)] max-w-md mx-auto">
            4 factions, 4 styles de jeu radicalement différents.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {factionList.map((faction, i) => {
            const icons: Record<string, React.ReactNode> = {
              Shield: <Shield size={32} />,
              Star: <Star size={32} />,
              Sparkles: <Sparkles size={32} />,
              Coins: <Coins size={32} />,
            };
            return (
              <motion.div
                key={faction.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group relative overflow-hidden rounded-2xl bg-glass-light p-5 cursor-pointer card-hover"
                style={{ borderLeft: `3px solid ${faction.colors.primary}` }}
              >
                <div
                  className="absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px] opacity-20 group-hover:opacity-30 transition-opacity"
                  style={{ background: faction.colors.primary }}
                />
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-2">
                    <div style={{ color: faction.colors.primary }}>{icons[faction.icon]}</div>
                    <div>
                      <h3 className="font-display font-bold text-base">{faction.name}</h3>
                      <p className="text-xs italic" style={{ color: faction.colors.accent }}>
                        &ldquo;{faction.tagline}&rdquo;
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-[var(--text-secondary)] mb-2">{faction.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {faction.strengths.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded-full"
                        style={{
                          background: `${faction.colors.primary}20`,
                          color: faction.colors.accent,
                          border: `1px solid ${faction.colors.primary}40`,
                        }}
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA Final */}
      <section className="px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display font-bold text-2xl sm:text-3xl mb-4">
            La galaxie vous attend
          </h2>
          <p className="text-[var(--text-secondary)] mb-8 max-w-md mx-auto">
            Ouvrez vos premiers packs, construisez votre deck, et affrontez l&apos;IA dans une battle tactique.
          </p>
          <Link href="/packs">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 rounded-xl font-display font-bold text-sm tracking-wider"
              style={{
                background: 'linear-gradient(135deg, #ca8a04, #dc2626)',
                boxShadow: '0 0 30px rgba(202, 138, 4, 0.3)',
              }}
            >
              OUVRIR UN PACK GRATUIT
            </motion.button>
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
