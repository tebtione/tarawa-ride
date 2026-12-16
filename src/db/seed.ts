import { count, eq } from 'drizzle-orm';
import { db, withDbRetry } from './index.ts';
import {
  cities,
  commissionRules,
  countries,
  drivers,
  financialLedger,
  operatingExpenses,
  payoutRequests,
  promoCampaigns,
  rides,
  safetyIncidents,
  users,
  vehicleCategories,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;
  seedPromise = withDbRetry(() => runSeed(), 3, 1000).catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

async function ensureRegionalExpansions(): Promise<void> {
  const utahExists = await db
    .select({ value: count() })
    .from(countries)
    .where(eq(countries.code, 'US-UT'));

  if (Number(utahExists[0]?.value || 0) === 0) {
    await db.insert(countries).values({
      code: 'US-UT',
      name: 'Utah (United States)',
      region: 'North America',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'Apple Pay', 'Google Pay', 'Visa/Mastercard'],
      complianceNotes: 'Utah DLD commercial endorsement, Utah TNC insurance & Salt Lake Airport geofence.',
      emergencyNumber: '911',
      isActive: false,
    });

    await db.insert(cities).values([
      { countryCode: 'US-UT', name: 'Salt Lake City', centerLat: 40.7608, centerLng: -111.891, radiusKm: 45, timezone: 'America/Denver', surgeMultiplier: 1.1 },
      { countryCode: 'US-UT', name: 'Provo / Orem', centerLat: 40.2338, centerLng: -111.6585, radiusKm: 35, timezone: 'America/Denver', surgeMultiplier: 1.0 },
      { countryCode: 'US-UT', name: 'Park City', centerLat: 40.6461, centerLng: -111.498, radiusKm: 28, timezone: 'America/Denver', surgeMultiplier: 1.2 },
    ]);
  }

  // One-time Kiribati Pilot migration for existing databases
  const kiDriverExists = await db
    .select({ value: count() })
    .from(drivers)
    .where(eq(drivers.uid, 'seed_driver_ki_1'));

  if (Number(kiDriverExists[0]?.value || 0) === 0) {
    // Mute all non-Kiribati countries for the Kiribati-only trial/pilot
    const allCountryRows = await db.select().from(countries);
    for (const c of allCountryRows) {
      if (c.code !== 'KI' && c.isActive) {
        await db.update(countries).set({ isActive: false }).where(eq(countries.id, c.id));
      }
    }

    await db
      .update(countries)
      .set({
        isActive: true,
        mapProvider: 'google',
        cashAllowed: true,
        emergencyNumber: '192',
        paymentGateways: ['ANZ Pacific', 'Credit / Debit Card (Visa / Mastercard)', 'Cash'],
        complianceNotes:
          'Kiribati Pilot Active · South Tarawa causeway & Betio-Bonriki corridor (ANZ Pacific & Card enabled).',
      })
      .where(eq(countries.code, 'KI'));

    const existingKiCities = await db.select().from(cities).where(eq(cities.countryCode, 'KI'));
    const existingNames = new Set(existingKiCities.map((c) => c.name));
    const kiCitiesToAdd = [
      { countryCode: 'KI', name: 'Betio', centerLat: 1.3578, centerLng: 172.9211, radiusKm: 12, timezone: 'Pacific/Tarawa', surgeMultiplier: 1.0 },
      { countryCode: 'KI', name: 'Bikenibeu / Bonriki', centerLat: 1.3679, centerLng: 173.1242, radiusKm: 15, timezone: 'Pacific/Tarawa', surgeMultiplier: 1.0 },
    ].filter((c) => !existingNames.has(c.name));
    if (kiCitiesToAdd.length > 0) {
      await db.insert(cities).values(kiCitiesToAdd);
    }

    const southTarawaCity =
      existingKiCities.find((c) => c.name === 'South Tarawa') || existingKiCities[0];

    await db
      .insert(users)
      .values({
        uid: 'seed_driver_ki_1',
        email: 'taakei.ribwebwe@meridian.example',
        fullName: 'Taakei Ribwebwe',
        phone: '+686 7300 4120',
        role: 'driver',
        countryCode: 'KI',
        preferredLanguage: 'gil',
        preferredCurrency: 'AUD',
        referralCode: 'MRD-TAAK01',
        rating: 4.97,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      })
      .onConflictDoNothing();

    await db
      .insert(drivers)
      .values({
        uid: 'seed_driver_ki_1',
        fullName: 'Taakei Ribwebwe',
        email: 'taakei.ribwebwe@meridian.example',
        phone: '+686 7300 4120',
        countryCode: 'KI',
        cityId: southTarawaCity?.id || 7,
        vehicleCategorySlug: 'economy',
        vehicleMake: 'Toyota',
        vehicleModel: 'Corolla Hybrid',
        vehicleYear: 2024,
        plateNumber: 'KI-ST-412',
        licenseNumber: 'KI-BT-41209',
        insurancePolicy: 'KIB-COM-41209',
        verificationStatus: 'approved',
        backgroundCheckStatus: 'passed',
        isOnline: true,
        currentLat: 1.3291,
        currentLng: 172.979,
        heading: 78,
        rating: 4.97,
        totalTrips: 146,
        availableBalanceUsd: 385.4,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      })
      .onConflictDoNothing();
  }

  // Ensure Kiribati emergency police/help number stays set to 192
  await db
    .update(countries)
    .set({ emergencyNumber: '192' })
    .where(eq(countries.code, 'KI'));

  // Sync vehicle categories to Tarawa Ride branding & fair, affordable Kiribati pricing (drivers keep 90%–92%)
  const fairTarawaRates: Array<{
    slug: string;
    name: string;
    baseFareUsd: number;
    perKmUsd: number;
    perMinUsd: number;
    bookingFeeUsd: number;
    serviceFeePct: number;
    commissionPct: number;
  }> = [
    {
      slug: 'economy',
      name: 'Tarawa Go',
      baseFareUsd: 1.3,
      perKmUsd: 0.42,
      perMinUsd: 0.08,
      bookingFeeUsd: 0.25,
      serviceFeePct: 2.0,
      commissionPct: 10.0,
    },
    {
      slug: 'comfort',
      name: 'Tarawa Premier',
      baseFareUsd: 1.65,
      perKmUsd: 0.52,
      perMinUsd: 0.1,
      bookingFeeUsd: 0.3,
      serviceFeePct: 2.0,
      commissionPct: 10.0,
    },
    {
      slug: 'suv',
      name: 'Tarawa XL / Island 4x4',
      baseFareUsd: 2.0,
      perKmUsd: 0.62,
      perMinUsd: 0.12,
      bookingFeeUsd: 0.35,
      serviceFeePct: 2.5,
      commissionPct: 10.0,
    },
    {
      slug: 'moto',
      name: 'Tarawa Breeze',
      baseFareUsd: 0.85,
      perKmUsd: 0.28,
      perMinUsd: 0.06,
      bookingFeeUsd: 0.15,
      serviceFeePct: 2.0,
      commissionPct: 8.0,
    },
  ];
  for (const tier of fairTarawaRates) {
    await db
      .update(vehicleCategories)
      .set({
        name: tier.name,
        baseFareUsd: tier.baseFareUsd,
        perKmUsd: tier.perKmUsd,
        perMinUsd: tier.perMinUsd,
        bookingFeeUsd: tier.bookingFeeUsd,
        serviceFeePct: tier.serviceFeePct,
        commissionPct: tier.commissionPct,
      })
      .where(eq(vehicleCategories.slug, tier.slug));
  }

  // Ensure fair Kiribati commission rule exists (10% platform commission so drivers keep 90% + 100% tips)
  const existingRules = await db.select().from(commissionRules);
  const kiRideRule = existingRules.find(
    (r) => r.countryCode === 'KI' && r.serviceType === 'ride' && !r.vehicleCategorySlug
  );
  if (kiRideRule) {
    await db
      .update(commissionRules)
      .set({
        label: 'Kiribati Fair-Driver Standard Rate (Driver Keeps 90%)',
        commissionPct: 10.0,
        bookingFeeUsd: 0.25,
        serviceFeePct: 2.0,
        minFareUsd: 1.95,
        isActive: true,
        updatedAt: new Date(),
      })
      .where(eq(commissionRules.id, kiRideRule.id));
  } else {
    await db.insert(commissionRules).values({
      label: 'Kiribati Fair-Driver Standard Rate (Driver Keeps 90%)',
      countryCode: 'KI',
      cityId: null,
      vehicleCategorySlug: null,
      serviceType: 'ride',
      commissionPct: 10.0,
      bookingFeeUsd: 0.25,
      serviceFeePct: 2.0,
      minFareUsd: 1.95,
      isActive: true,
    });
  }

  const globalRideRule = existingRules.find(
    (r) => !r.countryCode && r.serviceType === 'ride' && !r.vehicleCategorySlug
  );
  if (globalRideRule) {
    await db
      .update(commissionRules)
      .set({
        label: 'Standard Fair Ride Commission (Driver Keeps 90%)',
        commissionPct: 10.0,
        bookingFeeUsd: 0.25,
        serviceFeePct: 2.0,
        minFareUsd: 1.95,
        updatedAt: new Date(),
      })
      .where(eq(commissionRules.id, globalRideRule.id));
  }
}

async function runSeed(): Promise<void> {
  const existingCountries = await db.select({ value: count() }).from(countries);
  if (Number(existingCountries[0]?.value || 0) > 0) {
    await ensureRegionalExpansions();
    return;
  }

  // 1. Countries — Worldwide including all 11 named Pacific Island nations + Global Regions
  await db.insert(countries).values([
    {
      code: 'FJ',
      name: 'Fiji',
      region: 'Pacific Islands',
      currencyCode: 'FJD',
      currencySymbol: 'FJ$',
      exchangeRateToUsd: 2.26,
      defaultLanguage: 'fj',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['M-PAiSA', 'MyCash', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'LTA PSV commercial permit & Pacific Island low-bandwidth fallback enabled.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'WS',
      name: 'Samoa',
      region: 'Pacific Islands',
      currencyCode: 'WST',
      currencySymbol: 'WS$',
      exchangeRateToUsd: 2.75,
      defaultLanguage: 'sm',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['MauaPay', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'LTA Samoa commercial taxi licensing & Upolu/Savaiʻi coastal geofencing.',
      emergencyNumber: '999',
      isActive: false,
    },
    {
      code: 'TO',
      name: 'Tonga',
      region: 'Pacific Islands',
      currencyCode: 'TOP',
      currencySymbol: 'T$',
      exchangeRateToUsd: 2.38,
      defaultLanguage: 'to',
      mapProvider: 'osm_offline',
      cashAllowed: true,
      paymentGateways: ['MyCash Tonga', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'Ministry of Infrastructure PSV registration; offline vector tiles cached for Tongatapu.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'VU',
      name: 'Vanuatu',
      region: 'Pacific Islands',
      currencyCode: 'VUV',
      currencySymbol: 'VT',
      exchangeRateToUsd: 119.5,
      defaultLanguage: 'fr',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['MyCash', 'WanTok Pay', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'Shefa Provincial transport permit; English, French & Bislama support.',
      emergencyNumber: '112',
      isActive: false,
    },
    {
      code: 'SB',
      name: 'Solomon Islands',
      region: 'Pacific Islands',
      currencyCode: 'SBD',
      currencySymbol: 'SI$',
      exchangeRateToUsd: 8.45,
      defaultLanguage: 'en',
      mapProvider: 'osm_offline',
      cashAllowed: true,
      paymentGateways: ['EziPei', 'M-Selen', 'Cash'],
      complianceNotes: 'Honiara City Council transport permit; intermittent 3G delta-sync mode active.',
      emergencyNumber: '999',
      isActive: false,
    },
    {
      code: 'KI',
      name: 'Kiribati',
      region: 'Pacific Islands',
      currencyCode: 'AUD',
      currencySymbol: 'A$',
      exchangeRateToUsd: 1.54,
      defaultLanguage: 'gil',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['ANZ Pacific', 'Credit / Debit Card (Visa / Mastercard)', 'Cash'],
      complianceNotes: 'Kiribati Pilot Active · South Tarawa causeway & Betio-Bonriki corridor (ANZ Pacific & Card enabled).',
      emergencyNumber: '192',
      isActive: true,
    },
    {
      code: 'TV',
      name: 'Tuvalu',
      region: 'Pacific Islands',
      currencyCode: 'AUD',
      currencySymbol: 'A$',
      exchangeRateToUsd: 1.54,
      defaultLanguage: 'en',
      mapProvider: 'osm_offline',
      cashAllowed: true,
      paymentGateways: ['NBT Local Card', 'Cash'],
      complianceNotes: 'Funafuti atoll low-bandwidth vector map & community transport compliance.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'PW',
      name: 'Palau',
      region: 'Pacific Islands',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['Visa/Mastercard', 'Apple Pay', 'Cash'],
      complianceNotes: 'Koror & Babeldaob eco-tourism shuttle compliance.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'MH',
      name: 'Marshall Islands',
      region: 'Pacific Islands',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'osm_offline',
      cashAllowed: true,
      paymentGateways: ['Bank of Marshall Islands', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'Majuro atoll linear road corridor with offline vector fallback.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'FM',
      name: 'Micronesia',
      region: 'Pacific Islands',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'osm_offline',
      cashAllowed: true,
      paymentGateways: ['FSM Bank Card', 'Cash'],
      complianceNotes: 'Pohnpei state commercial vehicle inspection & offline queue sync.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'PG',
      name: 'Papua New Guinea',
      region: 'Pacific Islands',
      currencyCode: 'PGK',
      currencySymbol: 'K',
      exchangeRateToUsd: 3.95,
      defaultLanguage: 'tpi',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['MiCash', 'BSP Pay', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'RTA PNG license & mandatory SOS geofence monitoring in NCD.',
      emergencyNumber: '111',
      isActive: false,
    },
    {
      code: 'US',
      name: 'United States',
      region: 'North America',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'Apple Pay', 'Google Pay', 'Visa/Mastercard'],
      complianceNotes: 'TNC state commercial insurance & annual background checks required.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'US-UT',
      name: 'Utah (United States)',
      region: 'North America',
      currencyCode: 'USD',
      currencySymbol: '$',
      exchangeRateToUsd: 1.0,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'Apple Pay', 'Google Pay', 'Visa/Mastercard'],
      complianceNotes: 'Utah DLD commercial endorsement, Utah TNC insurance & Salt Lake Airport geofence.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'CA',
      name: 'Canada',
      region: 'North America',
      currencyCode: 'CAD',
      currencySymbol: 'C$',
      exchangeRateToUsd: 1.38,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'Interac', 'Apple Pay', 'Visa/Mastercard'],
      complianceNotes: 'Municipal PTC licensing & bilingual EN/FR receipts.',
      emergencyNumber: '911',
      isActive: false,
    },
    {
      code: 'GB',
      name: 'United Kingdom',
      region: 'Europe',
      currencyCode: 'GBP',
      currencySymbol: '£',
      exchangeRateToUsd: 0.79,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'Apple Pay', 'Google Pay', 'Visa/Mastercard'],
      complianceNotes: 'TfL Private Hire Operator license & EEA/UK GDPR data residency.',
      emergencyNumber: '999',
      isActive: false,
    },
    {
      code: 'FR',
      name: 'France',
      region: 'Europe',
      currencyCode: 'EUR',
      currencySymbol: '€',
      exchangeRateToUsd: 0.92,
      defaultLanguage: 'fr',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'SEPA', 'Apple Pay', 'Carte Bancaire'],
      complianceNotes: 'VTC Registre national & EEA privacy compliance.',
      emergencyNumber: '112',
      isActive: false,
    },
    {
      code: 'AU',
      name: 'Australia',
      region: 'Oceania',
      currencyCode: 'AUD',
      currencySymbol: 'A$',
      exchangeRateToUsd: 1.54,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'PayID', 'Apple Pay', 'Visa/Mastercard'],
      complianceNotes: 'Point to Point Transport Commission accreditation & GST invoicing.',
      emergencyNumber: '000',
      isActive: false,
    },
    {
      code: 'NZ',
      name: 'New Zealand',
      region: 'Oceania',
      currencyCode: 'NZD',
      currencySymbol: 'NZ$',
      exchangeRateToUsd: 1.68,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: false,
      paymentGateways: ['Stripe', 'POLi', 'Apple Pay', 'Visa/Mastercard'],
      complianceNotes: 'NZTA P-Endorsement & Small Passenger Service license.',
      emergencyNumber: '111',
      isActive: false,
    },
    {
      code: 'SG',
      name: 'Singapore',
      region: 'Asia',
      currencyCode: 'SGD',
      currencySymbol: 'S$',
      exchangeRateToUsd: 1.34,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['PayNow', 'GrabPay', 'Stripe', 'Visa/Mastercard'],
      complianceNotes: 'LTA Point-to-Point Operator license & PDVL driver verification.',
      emergencyNumber: '999',
      isActive: false,
    },
    {
      code: 'JP',
      name: 'Japan',
      region: 'Asia',
      currencyCode: 'JPY',
      currencySymbol: '¥',
      exchangeRateToUsd: 152.0,
      defaultLanguage: 'ja',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['PayPay', 'Suica', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'MLIT licensed taxi dispatch integration & Class-2 commercial driver license.',
      emergencyNumber: '110',
      isActive: false,
    },
    {
      code: 'KE',
      name: 'Kenya',
      region: 'Africa',
      currencyCode: 'KES',
      currencySymbol: 'KSh',
      exchangeRateToUsd: 129.0,
      defaultLanguage: 'sw',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['M-Pesa', 'Airtel Money', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'NTSA Digital Hailing License & commission cap compliance.',
      emergencyNumber: '999',
      isActive: false,
    },
    {
      code: 'JM',
      name: 'Jamaica',
      region: 'Caribbean',
      currencyCode: 'JMD',
      currencySymbol: 'J$',
      exchangeRateToUsd: 156.0,
      defaultLanguage: 'en',
      mapProvider: 'google',
      cashAllowed: true,
      paymentGateways: ['Lynk', 'Visa/Mastercard', 'Cash'],
      complianceNotes: 'Transport Authority PPV commercial badge & tourist zone geofencing.',
      emergencyNumber: '119',
      isActive: false,
    },
  ]);

  // 2. Cities across every region
  const insertedCities = await db
    .insert(cities)
    .values([
      { countryCode: 'FJ', name: 'Suva', centerLat: -18.1416, centerLng: 178.4419, radiusKm: 28, timezone: 'Pacific/Fiji', surgeMultiplier: 1.0 },
      { countryCode: 'FJ', name: 'Nadi', centerLat: -17.7765, centerLng: 177.4356, radiusKm: 32, timezone: 'Pacific/Fiji', surgeMultiplier: 1.15 },
      { countryCode: 'WS', name: 'Apia', centerLat: -13.8333, centerLng: -171.7667, radiusKm: 25, timezone: 'Pacific/Apia', surgeMultiplier: 1.0 },
      { countryCode: 'TO', name: 'Nukuʻalofa', centerLat: -21.1394, centerLng: -175.2049, radiusKm: 22, timezone: 'Pacific/Tongatapu', surgeMultiplier: 1.0 },
      { countryCode: 'VU', name: 'Port Vila', centerLat: -17.7333, centerLng: 168.3273, radiusKm: 24, timezone: 'Pacific/Efate', surgeMultiplier: 1.05 },
      { countryCode: 'SB', name: 'Honiara', centerLat: -9.4456, centerLng: 159.9729, radiusKm: 22, timezone: 'Pacific/Guadalcanal', surgeMultiplier: 1.0 },
      { countryCode: 'KI', name: 'South Tarawa', centerLat: 1.3291, centerLng: 172.979, radiusKm: 20, timezone: 'Pacific/Tarawa', surgeMultiplier: 1.0 },
      { countryCode: 'KI', name: 'Betio', centerLat: 1.3578, centerLng: 172.9211, radiusKm: 12, timezone: 'Pacific/Tarawa', surgeMultiplier: 1.0 },
      { countryCode: 'KI', name: 'Bikenibeu / Bonriki', centerLat: 1.3679, centerLng: 173.1242, radiusKm: 15, timezone: 'Pacific/Tarawa', surgeMultiplier: 1.0 },
      { countryCode: 'TV', name: 'Funafuti', centerLat: -8.5211, centerLng: 179.1962, radiusKm: 12, timezone: 'Pacific/Funafuti', surgeMultiplier: 1.0 },
      { countryCode: 'PW', name: 'Koror', centerLat: 7.3419, centerLng: 134.4793, radiusKm: 20, timezone: 'Pacific/Palau', surgeMultiplier: 1.0 },
      { countryCode: 'MH', name: 'Majuro', centerLat: 7.1164, centerLng: 171.1858, radiusKm: 18, timezone: 'Pacific/Majuro', surgeMultiplier: 1.0 },
      { countryCode: 'FM', name: 'Palikir / Kolonia', centerLat: 6.9248, centerLng: 158.1611, radiusKm: 20, timezone: 'Pacific/Pohnpei', surgeMultiplier: 1.0 },
      { countryCode: 'PG', name: 'Port Moresby', centerLat: -9.4438, centerLng: 147.1803, radiusKm: 35, timezone: 'Pacific/Port_Moresby', surgeMultiplier: 1.1 },
      { countryCode: 'US', name: 'San Francisco', centerLat: 37.7749, centerLng: -122.4194, radiusKm: 45, timezone: 'America/Los_Angeles', surgeMultiplier: 1.2 },
      { countryCode: 'US', name: 'New York', centerLat: 40.7128, centerLng: -74.006, radiusKm: 50, timezone: 'America/New_York', surgeMultiplier: 1.25 },
      { countryCode: 'US-UT', name: 'Salt Lake City', centerLat: 40.7608, centerLng: -111.891, radiusKm: 45, timezone: 'America/Denver', surgeMultiplier: 1.1 },
      { countryCode: 'US-UT', name: 'Provo / Orem', centerLat: 40.2338, centerLng: -111.6585, radiusKm: 35, timezone: 'America/Denver', surgeMultiplier: 1.0 },
      { countryCode: 'US-UT', name: 'Park City', centerLat: 40.6461, centerLng: -111.498, radiusKm: 28, timezone: 'America/Denver', surgeMultiplier: 1.2 },
      { countryCode: 'CA', name: 'Toronto', centerLat: 43.6532, centerLng: -79.3832, radiusKm: 45, timezone: 'America/Toronto', surgeMultiplier: 1.1 },
      { countryCode: 'GB', name: 'London', centerLat: 51.5072, centerLng: -0.1276, radiusKm: 45, timezone: 'Europe/London', surgeMultiplier: 1.15 },
      { countryCode: 'FR', name: 'Paris', centerLat: 48.8566, centerLng: 2.3522, radiusKm: 40, timezone: 'Europe/Paris', surgeMultiplier: 1.1 },
      { countryCode: 'AU', name: 'Sydney', centerLat: -33.8688, centerLng: 151.2093, radiusKm: 50, timezone: 'Australia/Sydney', surgeMultiplier: 1.1 },
      { countryCode: 'NZ', name: 'Auckland', centerLat: -36.8509, centerLng: 174.7645, radiusKm: 40, timezone: 'Pacific/Auckland', surgeMultiplier: 1.05 },
      { countryCode: 'SG', name: 'Singapore', centerLat: 1.3521, centerLng: 103.8198, radiusKm: 30, timezone: 'Asia/Singapore', surgeMultiplier: 1.15 },
      { countryCode: 'JP', name: 'Tokyo', centerLat: 35.6762, centerLng: 139.6503, radiusKm: 50, timezone: 'Asia/Tokyo', surgeMultiplier: 1.1 },
      { countryCode: 'KE', name: 'Nairobi', centerLat: -1.2921, centerLng: 36.8219, radiusKm: 38, timezone: 'Africa/Nairobi', surgeMultiplier: 1.05 },
      { countryCode: 'JM', name: 'Kingston', centerLat: 17.9714, centerLng: -76.7931, radiusKm: 30, timezone: 'America/Jamaica', surgeMultiplier: 1.0 },
    ])
    .returning();

  const suvaCityId = insertedCities[0]?.id || 1;
  const nadiCityId = insertedCities[1]?.id || 2;
  const tarawaCityId = insertedCities.find((c) => c.countryCode === 'KI' && c.name === 'South Tarawa')?.id || 7;
  const sfCityId = insertedCities.find((c) => c.name === 'San Francisco')?.id || 13;
  const aucklandCityId = insertedCities.find((c) => c.name === 'Auckland')?.id || 19;

  // 3. Vehicle Categories (Low passenger fares, 90%–92% fair driver payout share)
  await db.insert(vehicleCategories).values([
    {
      slug: 'economy',
      name: 'Tarawa Go',
      description: 'Everyday fuel-efficient sedan for 1–4 riders',
      capacity: 4,
      baseFareUsd: 1.3,
      perKmUsd: 0.42,
      perMinUsd: 0.08,
      bookingFeeUsd: 0.25,
      serviceFeePct: 2.0,
      commissionPct: 10.0,
      imageUrl: '/images/vehicle_economy_1796076603179.jpg',
      isActive: true,
    },
    {
      slug: 'comfort',
      name: 'Tarawa Premier',
      description: 'Quiet electric or executive fastback with extra legroom',
      capacity: 4,
      baseFareUsd: 1.65,
      perKmUsd: 0.52,
      perMinUsd: 0.1,
      bookingFeeUsd: 0.3,
      serviceFeePct: 2.0,
      commissionPct: 10.0,
      imageUrl: '/images/vehicle_comfort_1796076603320.jpg',
      isActive: true,
    },
    {
      slug: 'suv',
      name: 'Tarawa XL / Island 4x4',
      description: 'Spacious 6-seat AWD SUV for families, luggage & coastal roads',
      capacity: 6,
      baseFareUsd: 2.0,
      perKmUsd: 0.62,
      perMinUsd: 0.12,
      bookingFeeUsd: 0.35,
      serviceFeePct: 2.5,
      commissionPct: 10.0,
      imageUrl: '/images/vehicle_suv_1796076604216.jpg',
      isActive: true,
    },
    {
      slug: 'moto',
      name: 'Tarawa Breeze',
      description: 'Agile electric scooter or island moto-cab for fast solo trips',
      capacity: 1,
      baseFareUsd: 0.85,
      perKmUsd: 0.28,
      perMinUsd: 0.06,
      bookingFeeUsd: 0.15,
      serviceFeePct: 2.0,
      commissionPct: 8.0,
      imageUrl: '/images/vehicle_moto_1796076604162.jpg',
      isActive: true,
    },
  ]);

  // 4. Configurable Commission & Fee Rules
  await db.insert(commissionRules).values([
    {
      label: 'Kiribati Fair-Driver Standard Rate (Driver Keeps 90%)',
      countryCode: 'KI',
      cityId: null,
      vehicleCategorySlug: null,
      serviceType: 'ride',
      commissionPct: 10.0,
      bookingFeeUsd: 0.25,
      serviceFeePct: 2.0,
      minFareUsd: 1.95,
      isActive: true,
    },
    {
      label: 'Standard Fair Ride Commission (Driver Keeps 90%)',
      countryCode: null,
      cityId: null,
      vehicleCategorySlug: null,
      serviceType: 'ride',
      commissionPct: 10.0,
      bookingFeeUsd: 0.25,
      serviceFeePct: 2.0,
      minFareUsd: 1.95,
      isActive: true,
    },
    {
      label: 'Pacific Islands Local Fleet Growth Rate',
      countryCode: 'FJ',
      cityId: null,
      vehicleCategorySlug: null,
      serviceType: 'ride',
      commissionPct: 16.5,
      bookingFeeUsd: 0.65,
      serviceFeePct: 4.0,
      minFareUsd: 2.5,
      isActive: true,
    },
    {
      label: 'Corporate & Airport Executive Transfer',
      countryCode: null,
      cityId: null,
      vehicleCategorySlug: 'comfort',
      serviceType: 'corporate',
      commissionPct: 24.0,
      bookingFeeUsd: 1.85,
      serviceFeePct: 7.5,
      minFareUsd: 10.0,
      isActive: true,
    },
    {
      label: 'Express Parcel & Island Courier Delivery',
      countryCode: null,
      cityId: null,
      vehicleCategorySlug: 'moto',
      serviceType: 'delivery',
      commissionPct: 18.0,
      bookingFeeUsd: 0.75,
      serviceFeePct: 5.0,
      minFareUsd: 2.75,
      isActive: true,
    },
  ]);

  // 5. Seed Users & Drivers
  const seedUsers = await db
    .insert(users)
    .values([
      {
        uid: 'seed_owner_1',
        email: 'tebakaro.tione@gmail.com',
        fullName: 'Tebakaro Tione',
        phone: '+679 992 1044',
        role: 'owner',
        countryCode: 'FJ',
        preferredLanguage: 'en',
        preferredCurrency: 'FJD',
        referralCode: 'MRD-OWNER1',
        rating: 5.0,
        avatarUrl: '/images/avatar_passenger_global_1796076605001.jpg',
      },
      {
        uid: 'seed_driver_fj_1',
        email: 'semi.ravouvou@meridian.example',
        fullName: 'Semi Ravouvou',
        phone: '+679 984 3120',
        role: 'driver',
        countryCode: 'FJ',
        preferredLanguage: 'en',
        preferredCurrency: 'FJD',
        referralCode: 'MRD-SEMI01',
        rating: 4.96,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      },
      {
        uid: 'seed_driver_fj_2',
        email: 'mereoni.tuisorisori@meridian.example',
        fullName: 'Mereoni Tuisorisori',
        phone: '+679 972 4418',
        role: 'driver',
        countryCode: 'FJ',
        preferredLanguage: 'en',
        preferredCurrency: 'FJD',
        referralCode: 'MRD-MERE02',
        rating: 4.91,
        avatarUrl: '/images/avatar_passenger_global_1796076605001.jpg',
      },
      {
        uid: 'seed_driver_us_1',
        email: 'marcus.chen@meridian.example',
        fullName: 'Marcus Chen',
        phone: '+1 415 555 0148',
        role: 'driver',
        countryCode: 'US',
        preferredLanguage: 'en',
        preferredCurrency: 'USD',
        referralCode: 'MRD-MARC03',
        rating: 4.94,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      },
      {
        uid: 'seed_driver_pending_1',
        email: 'sione.moala@meridian.example',
        fullName: 'Sione Moala',
        phone: '+676 771 2290',
        role: 'driver',
        countryCode: 'TO',
        preferredLanguage: 'en',
        preferredCurrency: 'TOP',
        referralCode: 'MRD-SION04',
        rating: 4.88,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      },
      {
        uid: 'seed_driver_ki_1',
        email: 'taakei.ribwebwe@meridian.example',
        fullName: 'Taakei Ribwebwe',
        phone: '+686 7300 4120',
        role: 'driver',
        countryCode: 'KI',
        preferredLanguage: 'gil',
        preferredCurrency: 'AUD',
        referralCode: 'MRD-TAAK01',
        rating: 4.97,
        avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
      },
    ])
    .returning();

  await db.insert(drivers).values([
    {
      userId: seedUsers[1].id,
      uid: 'seed_driver_fj_1',
      fullName: 'Semi Ravouvou',
      email: 'semi.ravouvou@meridian.example',
      phone: '+679 984 3120',
      countryCode: 'FJ',
      cityId: suvaCityId,
      vehicleCategorySlug: 'economy',
      vehicleMake: 'Toyota',
      vehicleModel: 'Corolla Hybrid',
      vehicleYear: 2024,
      plateNumber: 'FJ-PSV-4821',
      licenseNumber: 'LTA-FJ-90341',
      insurancePolicy: 'BSP-COM-88412',
      verificationStatus: 'approved',
      backgroundCheckStatus: 'passed',
      isOnline: true,
      currentLat: -18.1372,
      currentLng: 178.4455,
      heading: 42,
      rating: 4.96,
      totalTrips: 418,
      availableBalanceUsd: 642.8,
      avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
    },
    {
      userId: seedUsers[2].id,
      uid: 'seed_driver_fj_2',
      fullName: 'Mereoni Tuisorisori',
      email: 'mereoni.tuisorisori@meridian.example',
      phone: '+679 972 4418',
      countryCode: 'FJ',
      cityId: nadiCityId,
      vehicleCategorySlug: 'suv',
      vehicleMake: 'Hyundai',
      vehicleModel: 'Santa Fe AWD',
      vehicleYear: 2024,
      plateNumber: 'FJ-PSV-7190',
      licenseNumber: 'LTA-FJ-77219',
      insurancePolicy: 'QBE-PAC-20911',
      verificationStatus: 'approved',
      backgroundCheckStatus: 'passed',
      isOnline: true,
      currentLat: -17.7721,
      currentLng: 177.4412,
      heading: 120,
      rating: 4.91,
      totalTrips: 289,
      availableBalanceUsd: 495.5,
      avatarUrl: '/images/avatar_passenger_global_1796076605001.jpg',
    },
    {
      userId: seedUsers[3].id,
      uid: 'seed_driver_us_1',
      fullName: 'Marcus Chen',
      email: 'marcus.chen@meridian.example',
      phone: '+1 415 555 0148',
      countryCode: 'US',
      cityId: sfCityId,
      vehicleCategorySlug: 'comfort',
      vehicleMake: 'Mercedes-Benz',
      vehicleModel: 'EQE Sedan',
      vehicleYear: 2025,
      plateNumber: 'CA-8MRD902',
      licenseNumber: 'DMV-CA-448910',
      insurancePolicy: 'TNC-US-992104',
      verificationStatus: 'approved',
      backgroundCheckStatus: 'passed',
      isOnline: true,
      currentLat: 37.7812,
      currentLng: -122.4114,
      heading: 270,
      rating: 4.94,
      totalTrips: 912,
      availableBalanceUsd: 1280.25,
      avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
    },
    {
      userId: seedUsers[4].id,
      uid: 'seed_driver_pending_1',
      fullName: 'Sione Moala',
      email: 'sione.moala@meridian.example',
      phone: '+676 771 2290',
      countryCode: 'TO',
      cityId: aucklandCityId,
      vehicleCategorySlug: 'economy',
      vehicleMake: 'Toyota',
      vehicleModel: 'Prius Alpha',
      vehicleYear: 2022,
      plateNumber: 'TO-TAXI-319',
      licenseNumber: 'MOI-TO-55120',
      insurancePolicy: 'PAC-TO-30112',
      verificationStatus: 'pending',
      backgroundCheckStatus: 'pending',
      isOnline: false,
      currentLat: -21.1394,
      currentLng: -175.2049,
      heading: 0,
      rating: 4.88,
      totalTrips: 0,
      availableBalanceUsd: 0,
      avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
    },
    {
      userId: seedUsers[5].id,
      uid: 'seed_driver_ki_1',
      fullName: 'Taakei Ribwebwe',
      email: 'taakei.ribwebwe@meridian.example',
      phone: '+686 7300 4120',
      countryCode: 'KI',
      cityId: tarawaCityId,
      vehicleCategorySlug: 'economy',
      vehicleMake: 'Toyota',
      vehicleModel: 'Corolla Hybrid',
      vehicleYear: 2024,
      plateNumber: 'KI-ST-412',
      licenseNumber: 'KI-BT-41209',
      insurancePolicy: 'KIB-COM-41209',
      verificationStatus: 'approved',
      backgroundCheckStatus: 'passed',
      isOnline: true,
      currentLat: 1.3291,
      currentLng: 172.979,
      heading: 78,
      rating: 4.97,
      totalTrips: 146,
      availableBalanceUsd: 385.4,
      avatarUrl: '/images/avatar_driver_pacific_1796076603685.jpg',
    },
  ]);

  // 6. Seed Rides & Separated Financial Ledger
  const seededRides = await db
    .insert(rides)
    .values([
      {
        rideCode: 'MRD-849201',
        passengerUid: 'seed_owner_1',
        passengerName: 'Tebakaro Tione',
        driverUid: 'seed_driver_fj_1',
        driverName: 'Semi Ravouvou',
        countryCode: 'FJ',
        cityId: suvaCityId,
        serviceType: 'ride',
        vehicleCategorySlug: 'economy',
        status: 'completed',
        pickupAddress: 'Victoria Parade, Suva Central, Fiji',
        pickupLat: -18.1416,
        pickupLng: 178.4419,
        dropoffAddress: 'Nausori International Airport, Fiji',
        dropoffLat: -18.0433,
        dropoffLng: 178.5592,
        distanceKm: 21.4,
        durationMin: 31,
        currencyCode: 'FJD',
        exchangeRate: 2.26,
        grossFareUsd: 31.2,
        bookingFeeUsd: 0.65,
        serviceFeeUsd: 1.18,
        tipUsd: 2.5,
        promoCode: '',
        promoDiscountUsd: 0,
        paymentProcessingFeeUsd: 1.08,
        commissionPct: 16.5,
        commissionAmountUsd: 4.85,
        driverEarningsUsd: 27.02,
        netCompanyProfitUsd: 5.6,
        paymentMethod: 'M-PAiSA',
        paymentStatus: 'captured',
        shareToken: 'share_fj_849201',
        passengerRating: 5,
        driverRating: 5,
        reviewText: 'Smooth coastal transfer to Nausori Airport.',
        completedAt: new Date(Date.now() - 1000 * 60 * 140),
      },
      {
        rideCode: 'MRD-849202',
        passengerUid: 'seed_owner_1',
        passengerName: 'Tebakaro Tione',
        driverUid: 'seed_driver_us_1',
        driverName: 'Marcus Chen',
        countryCode: 'US',
        cityId: sfCityId,
        serviceType: 'corporate',
        vehicleCategorySlug: 'comfort',
        status: 'completed',
        pickupAddress: 'Ferry Building, Embarcadero, San Francisco',
        pickupLat: 37.7955,
        pickupLng: -122.3937,
        dropoffAddress: 'San Francisco International Airport (SFO)',
        dropoffLat: 37.6213,
        dropoffLng: -122.379,
        distanceKm: 23.1,
        durationMin: 27,
        currencyCode: 'USD',
        exchangeRate: 1.0,
        grossFareUsd: 54.8,
        bookingFeeUsd: 1.85,
        serviceFeeUsd: 3.62,
        tipUsd: 6.0,
        promoCode: '',
        promoDiscountUsd: 0,
        paymentProcessingFeeUsd: 1.89,
        commissionPct: 24.0,
        commissionAmountUsd: 11.84,
        driverEarningsUsd: 43.49,
        netCompanyProfitUsd: 15.42,
        paymentMethod: 'Stripe',
        paymentStatus: 'captured',
        shareToken: 'share_us_849202',
        passengerRating: 5,
        driverRating: 5,
        reviewText: 'Punctual executive EV transfer.',
        completedAt: new Date(Date.now() - 1000 * 60 * 420),
      },
      {
        rideCode: 'MRD-849203',
        passengerUid: 'seed_owner_1',
        passengerName: 'Tebakaro Tione',
        driverUid: 'seed_driver_fj_2',
        driverName: 'Mereoni Tuisorisori',
        countryCode: 'FJ',
        cityId: nadiCityId,
        serviceType: 'ride',
        vehicleCategorySlug: 'suv',
        status: 'in_progress',
        pickupAddress: 'Nadi International Airport Arrivals',
        pickupLat: -17.7554,
        pickupLng: 177.4434,
        dropoffAddress: 'Port Denarau Marina, Nadi, Fiji',
        dropoffLat: -17.7712,
        dropoffLng: 177.3814,
        distanceKm: 13.8,
        durationMin: 21,
        currencyCode: 'FJD',
        exchangeRate: 2.26,
        grossFareUsd: 38.9,
        bookingFeeUsd: 1.5,
        serviceFeeUsd: 2.18,
        tipUsd: 0,
        promoCode: '',
        promoDiscountUsd: 0,
        paymentProcessingFeeUsd: 1.32,
        commissionPct: 22.0,
        commissionAmountUsd: 7.75,
        driverEarningsUsd: 27.47,
        netCompanyProfitUsd: 10.11,
        paymentMethod: 'Visa/Mastercard',
        paymentStatus: 'authorized',
        shareToken: 'share_fj_849203',
      },
    ])
    .returning();

  await db.insert(financialLedger).values([
    {
      rideId: seededRides[0].id,
      entryType: 'gross_booking',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 31.2,
      description: 'Ride MRD-849201 gross booking (Suva -> Nausori)',
    },
    {
      rideId: seededRides[0].id,
      entryType: 'driver_payout',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 27.02,
      description: 'Driver net earnings + tip for MRD-849201',
    },
    {
      rideId: seededRides[0].id,
      entryType: 'commission',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 4.85,
      description: '16.5% platform commission for MRD-849201',
    },
    {
      rideId: seededRides[0].id,
      entryType: 'booking_fee',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 0.65,
      description: 'Booking fee for MRD-849201',
    },
    {
      rideId: seededRides[0].id,
      entryType: 'service_fee',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 1.18,
      description: 'Service fee for MRD-849201',
    },
    {
      rideId: seededRides[0].id,
      entryType: 'processing_cost',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 1.08,
      description: 'M-PAiSA gateway settlement fee',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'gross_booking',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 54.8,
      description: 'Corporate ride MRD-849202 gross booking',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'driver_payout',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 43.49,
      description: 'Driver net earnings + tip for MRD-849202',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'commission',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 11.84,
      description: '24% corporate commission for MRD-849202',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'booking_fee',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 1.85,
      description: 'Corporate booking fee for MRD-849202',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'service_fee',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 3.62,
      description: 'Service fee for MRD-849202',
    },
    {
      rideId: seededRides[1].id,
      entryType: 'processing_cost',
      countryCode: 'US',
      currencyCode: 'USD',
      amountUsd: 1.89,
      description: 'Stripe card processing fee',
    },
  ]);

  await db.insert(operatingExpenses).values([
    {
      category: 'cloud_infra',
      countryCode: 'GLOBAL',
      amountUsd: 3.2,
      description: 'Cloud SQL & real-time WebSocket cluster daily allocation',
    },
    {
      category: 'maps_api',
      countryCode: 'GLOBAL',
      amountUsd: 1.85,
      description: 'Google Maps Routes & Places daily API usage',
    },
    {
      category: 'insurance_pool',
      countryCode: 'FJ',
      amountUsd: 2.1,
      description: 'Pacific Island commercial passenger liability reserve',
    },
  ]);

  await db.insert(payoutRequests).values([
    {
      driverUid: 'seed_driver_fj_1',
      driverName: 'Semi Ravouvou',
      countryCode: 'FJ',
      currencyCode: 'FJD',
      amountUsd: 185.0,
      payoutMethod: 'M-PAiSA Mobile Wallet',
      status: 'pending',
    },
  ]);

  await db.insert(promoCampaigns).values([
    {
      code: 'PACIFIC15',
      title: 'Pacific Island Launch 15% Off',
      countryCode: null,
      discountPct: 15,
      maxDiscountUsd: 12,
      usageLimit: 1000,
      usedCount: 42,
      isActive: true,
    },
    {
      code: 'AIRPORT10',
      title: 'Airport Transfer 10% Off',
      countryCode: null,
      discountPct: 10,
      maxDiscountUsd: 10,
      usageLimit: 500,
      usedCount: 19,
      isActive: true,
    },
  ]);

  await db.insert(safetyIncidents).values([
    {
      rideId: seededRides[0].id,
      reporterUid: 'seed_owner_1',
      reporterName: 'Tebakaro Tione',
      reporterRole: 'passenger',
      countryCode: 'FJ',
      severity: 'low',
      category: 'complaint',
      description: 'Feedback: Airport pickup bay signage in Suva could use clearer pin guidance.',
      lat: -18.1416,
      lng: 178.4419,
      status: 'resolved',
      resolutionNotes: 'Updated Suva Airport pickup geofence pin coordinates.',
    },
  ]);
}

// Allow running `npm run db:seed` / `tsx src/db/seed.ts` directly without triggering on import
if (process.argv[1] && /seed\.ts$/.test(process.argv[1])) {
  ensureSeeded()
    .then(() => {
      console.log('Tarawa Ride regional seed verified and complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Tarawa Ride seed failed:', err);
      process.exit(1);
    });
}
