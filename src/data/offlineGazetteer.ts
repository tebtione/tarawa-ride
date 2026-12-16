export interface GazetteerPlace {
  id: string;
  countryCode: string;
  city: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  category: 'airport' | 'port' | 'hub' | 'hospital' | 'landmark';
}

// Curated global & Pacific Island offline gazetteer for zero-connectivity address search
export const OFFLINE_GAZETTEER: GazetteerPlace[] = [
  // Fiji
  { id: 'fj-1', countryCode: 'FJ', city: 'Suva', name: 'Victoria Parade Central', address: 'Victoria Parade, Suva, Fiji', lat: -18.1416, lng: 178.4419, category: 'hub' },
  { id: 'fj-2', countryCode: 'FJ', city: 'Suva', name: 'Nausori International Airport', address: 'Kings Rd, Nausori, Fiji', lat: -18.0433, lng: 178.5592, category: 'airport' },
  { id: 'fj-3', countryCode: 'FJ', city: 'Suva', name: 'USP Laucala Campus', address: 'Laucala Bay Rd, Suva, Fiji', lat: -18.1489, lng: 178.4451, category: 'landmark' },
  { id: 'fj-4', countryCode: 'FJ', city: 'Suva', name: 'Colonial War Memorial Hospital', address: 'Waimanu Rd, Suva, Fiji', lat: -18.1338, lng: 178.4272, category: 'hospital' },
  { id: 'fj-5', countryCode: 'FJ', city: 'Nadi', name: 'Nadi International Airport', address: 'Queens Rd, Nadi, Fiji', lat: -17.7554, lng: 177.4434, category: 'airport' },
  { id: 'fj-6', countryCode: 'FJ', city: 'Nadi', name: 'Port Denarau Marina', address: 'Denarau Island, Nadi, Fiji', lat: -17.7712, lng: 177.3814, category: 'port' },
  // Samoa
  { id: 'ws-1', countryCode: 'WS', city: 'Apia', name: 'Apia Clock Tower & Fugalei Market', address: 'Beach Rd, Apia, Samoa', lat: -13.8333, lng: -171.7667, category: 'hub' },
  { id: 'ws-2', countryCode: 'WS', city: 'Apia', name: 'Faleolo International Airport', address: 'Main West Coast Rd, Faleolo, Samoa', lat: -13.8299, lng: -171.9994, category: 'airport' },
  // Tonga
  { id: 'to-1', countryCode: 'TO', city: 'Nukuʻalofa', name: 'Taufaʻahau Tupou IV Domestic Wharf', address: 'Vuna Rd, Nukuʻalofa, Tonga', lat: -21.1325, lng: -175.1972, category: 'port' },
  { id: 'to-2', countryCode: 'TO', city: 'Nukuʻalofa', name: 'Fuaʻamotu International Airport', address: 'Fuaʻamotu, Tongatapu, Tonga', lat: -21.2412, lng: -175.1496, category: 'airport' },
  // Vanuatu
  { id: 'vu-1', countryCode: 'VU', city: 'Port Vila', name: 'Lini Highway Seafront', address: 'Lini Hwy, Port Vila, Vanuatu', lat: -17.7333, lng: 168.3273, category: 'hub' },
  { id: 'vu-2', countryCode: 'VU', city: 'Port Vila', name: 'Bauerfield International Airport', address: 'Airport Rd, Port Vila, Vanuatu', lat: -17.6993, lng: 168.3198, category: 'airport' },
  // Solomon Islands
  { id: 'sb-1', countryCode: 'SB', city: 'Honiara', name: 'Point Cruz Port & Market', address: 'Mendana Ave, Honiara, Solomon Islands', lat: -9.4316, lng: 159.9542, category: 'port' },
  { id: 'sb-2', countryCode: 'SB', city: 'Honiara', name: 'Henderson International Airport', address: 'Kukum Hwy, Honiara, Solomon Islands', lat: -9.428, lng: 160.0548, category: 'airport' },
  // Kiribati (South Tarawa Causeway Corridor)
  { id: 'ki-1', countryCode: 'KI', city: 'South Tarawa', name: 'Bairiki Civic Centre & Parliament Square', address: 'Main Rd, Bairiki, South Tarawa, Kiribati', lat: 1.3291, lng: 172.979, category: 'hub' },
  { id: 'ki-2', countryCode: 'KI', city: 'South Tarawa', name: 'Bonriki International Airport (TRW)', address: 'Bonriki, South Tarawa, Kiribati', lat: 1.3816, lng: 173.1471, category: 'airport' },
  { id: 'ki-3', countryCode: 'KI', city: 'Betio', name: 'Betio Port & Causeway Terminal', address: 'Betio Harbour Rd, Betio, South Tarawa, Kiribati', lat: 1.3578, lng: 172.9211, category: 'port' },
  { id: 'ki-4', countryCode: 'KI', city: 'South Tarawa', name: 'USP Kiribati Campus (Teaoraereke)', address: 'Teaoraereke, South Tarawa, Kiribati', lat: 1.3338, lng: 173.0124, category: 'landmark' },
  { id: 'ki-5', countryCode: 'KI', city: 'South Tarawa', name: 'Tungaru Central Hospital (Nawerewere)', address: 'Nawerewere, South Tarawa, Kiribati', lat: 1.3662, lng: 173.1128, category: 'hospital' },
  { id: 'ki-6', countryCode: 'KI', city: 'Bikenibeu / Bonriki', name: 'Bikenibeu Commercial Market', address: 'Bikenibeu, South Tarawa, Kiribati', lat: 1.3679, lng: 173.1242, category: 'hub' },
  // Tuvalu
  { id: 'tv-1', countryCode: 'TV', city: 'Funafuti', name: 'Funafuti International Airport & Vaiaku', address: 'Vaiaku, Funafuti, Tuvalu', lat: -8.525, lng: 179.196, category: 'airport' },
  // Palau
  { id: 'pw-1', countryCode: 'PW', city: 'Koror', name: 'Koror Downtown Commercial Center', address: 'Main St, Koror, Palau', lat: 7.3419, lng: 134.4793, category: 'hub' },
  { id: 'pw-2', countryCode: 'PW', city: 'Koror', name: 'Roman Tmetuchl International Airport', address: 'Airai, Palau', lat: 7.3673, lng: 134.5442, category: 'airport' },
  // Marshall Islands
  { id: 'mh-1', countryCode: 'MH', city: 'Majuro', name: 'Delap-Uliga-Djarrit Center', address: 'Lagoon Rd, Majuro, Marshall Islands', lat: 7.1164, lng: 171.3667, category: 'hub' },
  { id: 'mh-2', countryCode: 'MH', city: 'Majuro', name: 'Amata Kabua International Airport', address: 'Rairok, Majuro, Marshall Islands', lat: 7.0648, lng: 171.272, category: 'airport' },
  // Micronesia
  { id: 'fm-1', countryCode: 'FM', city: 'Palikir / Kolonia', name: 'Kolonia Town Harbor', address: 'Kolonia, Pohnpei, Micronesia', lat: 6.964, lng: 158.206, category: 'port' },
  { id: 'fm-2', countryCode: 'FM', city: 'Palikir / Kolonia', name: 'Pohnpei International Airport', address: 'Dekehtik Island, Pohnpei, Micronesia', lat: 6.9851, lng: 158.209, category: 'airport' },
  // Papua New Guinea
  { id: 'pg-1', countryCode: 'PG', city: 'Port Moresby', name: 'Jacksons International Airport', address: 'Morea Tobo Rd, Port Moresby, PNG', lat: -9.4434, lng: 147.22, category: 'airport' },
  { id: 'pg-2', countryCode: 'PG', city: 'Port Moresby', name: 'Waigani Government Precinct', address: 'Waigani Dr, Port Moresby, PNG', lat: -9.4235, lng: 147.1856, category: 'hub' },
  // Global Hubs
  { id: 'us-1', countryCode: 'US', city: 'San Francisco', name: 'Ferry Building Marketplace', address: '1 Ferry Building, San Francisco, CA', lat: 37.7955, lng: -122.3937, category: 'hub' },
  { id: 'us-2', countryCode: 'US', city: 'San Francisco', name: 'San Francisco International Airport (SFO)', address: 'San Francisco, CA 94128', lat: 37.6213, lng: -122.379, category: 'airport' },
  { id: 'us-3', countryCode: 'US', city: 'New York', name: 'Grand Central Terminal', address: '89 E 42nd St, New York, NY', lat: 40.7527, lng: -73.9772, category: 'hub' },
  { id: 'us-4', countryCode: 'US', city: 'New York', name: 'JFK International Airport', address: 'Queens, NY 11430', lat: 40.6413, lng: -73.7781, category: 'airport' },
  { id: 'ut-1', countryCode: 'US-UT', city: 'Salt Lake City', name: 'Salt Lake City International Airport (SLC)', address: '776 N Terminal Dr, Salt Lake City, UT 84122', lat: 40.7899, lng: -111.9791, category: 'airport' },
  { id: 'ut-2', countryCode: 'US-UT', city: 'Salt Lake City', name: 'Salt Lake Central Station & Downtown', address: '250 S 600 W, Salt Lake City, UT 84101', lat: 40.7634, lng: -111.9089, category: 'hub' },
  { id: 'ut-3', countryCode: 'US-UT', city: 'Salt Lake City', name: 'University of Utah Campus', address: '201 Presidents Cir, Salt Lake City, UT 84112', lat: 40.7649, lng: -111.8421, category: 'landmark' },
  { id: 'ut-4', countryCode: 'US-UT', city: 'Provo / Orem', name: 'Provo Central Station', address: '650 S Freedom Blvd, Provo, UT 84601', lat: 40.2255, lng: -111.6606, category: 'hub' },
  { id: 'ut-5', countryCode: 'US-UT', city: 'Park City', name: 'Park City Mountain Village', address: '1345 Lowell Ave, Park City, UT 84060', lat: 40.6514, lng: -111.508, category: 'landmark' },
  { id: 'ca-1', countryCode: 'CA', city: 'Toronto', name: 'Union Station Toronto', address: '65 Front St W, Toronto, ON', lat: 43.6453, lng: -79.3806, category: 'hub' },
  { id: 'ca-2', countryCode: 'CA', city: 'Toronto', name: 'Toronto Pearson Airport (YYZ)', address: 'Mississauga, ON', lat: 43.6777, lng: -79.6248, category: 'airport' },
  { id: 'gb-1', countryCode: 'GB', city: 'London', name: 'King’s Cross St Pancras', address: 'Euston Rd, London', lat: 51.5308, lng: -0.1238, category: 'hub' },
  { id: 'gb-2', countryCode: 'GB', city: 'London', name: 'London Heathrow Airport (LHR)', address: 'Longford, Hounslow', lat: 51.47, lng: -0.4543, category: 'airport' },
  { id: 'fr-1', countryCode: 'FR', city: 'Paris', name: 'Gare du Nord', address: '18 Rue de Dunkerque, Paris', lat: 48.8809, lng: 2.3553, category: 'hub' },
  { id: 'au-1', countryCode: 'AU', city: 'Sydney', name: 'Circular Quay Ferry Terminal', address: 'Sydney NSW 2000', lat: -33.8613, lng: 151.2108, category: 'port' },
  { id: 'au-2', countryCode: 'AU', city: 'Sydney', name: 'Sydney Kingsford Smith Airport (SYD)', address: 'Mascot NSW 2020', lat: -33.9399, lng: 151.1753, category: 'airport' },
  { id: 'nz-1', countryCode: 'NZ', city: 'Auckland', name: 'Britomart Transport Centre', address: '8/10 Queen St, Auckland', lat: -36.8442, lng: 174.7676, category: 'hub' },
  { id: 'nz-2', countryCode: 'NZ', city: 'Auckland', name: 'Auckland Airport (AKL)', address: 'Ray Emery Dr, Auckland', lat: -37.0082, lng: 174.785, category: 'airport' },
  { id: 'sg-1', countryCode: 'SG', city: 'Singapore', name: 'Changi Airport Terminal 3', address: '65 Airport Blvd, Singapore', lat: 1.3562, lng: 103.9869, category: 'airport' },
  { id: 'sg-2', countryCode: 'SG', city: 'Singapore', name: 'Marina Bay Financial Centre', address: '10 Marina Blvd, Singapore', lat: 1.2793, lng: 103.854, category: 'hub' },
  { id: 'jp-1', countryCode: 'JP', city: 'Tokyo', name: 'Tokyo Station Marunouchi', address: '1 Chome Marunouchi, Chiyoda', lat: 35.6812, lng: 139.7671, category: 'hub' },
  { id: 'ke-1', countryCode: 'KE', city: 'Nairobi', name: 'Jomo Kenyatta International Airport', address: 'Airport North Rd, Nairobi', lat: -1.3192, lng: 36.9278, category: 'airport' },
  { id: 'jm-1', countryCode: 'JM', city: 'Kingston', name: 'Norman Manley International Airport', address: 'Palisadoes, Kingston, Jamaica', lat: 17.9357, lng: -76.7875, category: 'airport' },
];
