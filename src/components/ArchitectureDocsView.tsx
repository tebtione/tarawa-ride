import React from 'react';
import { Database, Globe, Lock, Server, ShieldCheck, Wifi } from 'lucide-react';

export function ArchitectureDocsView() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-mono text-teal-700">TECHNICAL ARCHITECTURE & HANDOVER</p>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight" style={{ textWrap: 'balance' }}>
          Tarawa Ride Platform Documentation
        </h1>
        <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
          Production architecture connecting the Passenger App, Driver App, and Owner/Administrator Console on a unified Express + WebSocket + PostgreSQL (Cloud SQL) backend engineered for worldwide and Pacific Island expansion.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Server className="w-4 h-4 text-teal-700" />
            <span>01. Unified Real-Time Backend & WebSockets</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Built on Node.js + Express (`server.ts`) with an attached `ws` WebSocket server on port 3000 (`/ws`). Handles live GPS telemetry (`driver:location`), instant ride dispatch (`ride:created`, `ride:updated`), two-way passenger-driver messaging (`chat:message`), and real-time SOS safety escalation (`sos:alert`).
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Database className="w-4 h-4 text-teal-700" />
            <span>02. Cloud SQL PostgreSQL Relational Schema</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Managed via Drizzle ORM (`src/db/schema.ts`) across 13 normalized tables: `users`, `countries`, `cities`, `vehicle_categories`, `commission_rules`, `drivers`, `rides`, `ride_messages`, `financial_ledger`, `payout_requests`, `promo_campaigns`, `safety_incidents`, and `operating_expenses`.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Globe className="w-4 h-4 text-teal-700" />
            <span>03. Multi-Country & Pacific Island Expansion</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Zero hardcoded geography. Pre-seeded for Fiji, Samoa, Tonga, Vanuatu, Solomon Islands, Kiribati, Tuvalu, Palau, Marshall Islands, Micronesia, Papua New Guinea, US, Canada, UK, France, Australia, New Zealand, Singapore, Japan, Kenya, and Jamaica. Administrators can add new countries, currencies, geofences, and payment gateways dynamically.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Wifi className="w-4 h-4 text-teal-700" />
            <span>04. Multi-Provider Maps & Low-Bandwidth Resilience</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Primary mapping uses Google Maps Platform (`@vis.gl/react-google-maps`, `AdvancedMarker`, `Route.computeRoutes`, and Places API New `AutocompleteSuggestion`). Regions with intermittent 2G/3G connectivity automatically or manually switch to the isolated OpenStreetMap / Offline Vector Canvas with a curated Pacific & global landmark gazetteer and local booking queue.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Lock className="w-4 h-4 text-teal-700" />
            <span>05. Security, Auth & Compliance</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            All protected routes enforce server-side Firebase Auth ID token verification (`src/middleware/auth.ts`), in-memory bearer tokens (no `localStorage` token storage), parameterized Drizzle queries, per-country cash/compliance rules, and strict Owner/Admin RBAC checks.
          </p>
        </div>

        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <ShieldCheck className="w-4 h-4 text-teal-700" />
            <span>06. Accounting Separation & Handover</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Gross Bookings, Driver Payments, Platform Commissions, Booking/Service Fees, Payment Processing Costs, Refunds, and Operating Expenses are recorded in separate ledger entries so Net Company Profit is audited independently. Build for production with `npm run build` and launch via `npm start`.
          </p>
        </div>
      </div>
    </div>
  );
}
