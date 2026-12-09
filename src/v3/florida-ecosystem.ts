// Auto-generated public-safe Florida Ecosystem & Critical Infrastructure dataset (v2.2).
// Canonical 8-region taxonomy matching src/regions/profiles.ts, verified HTTPS sources, coordinates, and site-readiness specs.

export type EcosystemRegionId =
  | "panhandle"
  | "north-central"
  | "northeast"
  | "orlando-osceola"
  | "space-coast"
  | "tampa-bay"
  | "southwest"
  | "south-florida";

export type EcosystemAssetStatus = "operating" | "under_construction" | "planned";

export type EcosystemAssetCategory =
  | "Industrial Megasites"
  | "Energy & Grid"
  | "Maritime & Ports"
  | "Defense & Aerospace"
  | "Space & Launch"
  | "Semiconductors & Compute"
  | "Biomedical & Ocean Tech";

export interface EcosystemSiteSpecs {
  acres?: string;
  powerLabel?: string;
  permitDays?: string;
  megasite: boolean;
  highPower: boolean;
  rail: boolean;
  fastPermit: boolean;
  portAccess: boolean;
}

export interface EcosystemRegion {
  id: EcosystemRegionId;
  name: string;
  shortName: string;
  countiesOrMetros: string;
  regionalStrength: string;
  alignmentGap: string;
  entityCount: number;
  assetCount: number;
  regionHref: string;
}

export interface EcosystemAsset {
  id: string;
  name: string;
  regionId: EcosystemRegionId;
  category: EcosystemAssetCategory;
  status: EcosystemAssetStatus;
  whyCritical: string;
  lat: number;
  lon: number;
  sourceLabel: string;
  sourceUrl: string;
  asOf: string;
  siteSpecs?: EcosystemSiteSpecs;
}

export interface EcosystemEntity {
  id: string;
  name: string;
  category: string;
  categoryLabel: string;
  regionId: EcosystemRegionId;
  geography: string;
  domains: string[];
  publicSummary: string;
  officialUrl: string;
}

export interface EcosystemCorridor {
  id: string;
  title: string;
  nodeIds: string[];
  domains: string[];
  theGap: string;
  ifAlignedUpside: string;
  economicPrize: string;
}

export const ECOSYSTEM_META = {
  version: "2.2",
  updatedOn: "2026-12-09",
  disclosure:
    "Public institutional and infrastructure directory compiled from official agency, university, utility, seaport, and economic development records. Published independently by Floridanomics, LLC.",
  thesis:
    "Florida already holds world-class defense ranges, deepwater seaports, research universities, biomedical campuses, utilities, and certified industrial megasites. The multiplier is statewide alignment across eight regions.",
} as const;

export const ECOSYSTEM_ASSET_CATEGORIES: EcosystemAssetCategory[] = [
  "Industrial Megasites",
  "Energy & Grid",
  "Maritime & Ports",
  "Defense & Aerospace",
  "Space & Launch",
  "Semiconductors & Compute",
  "Biomedical & Ocean Tech",
];

export const ECOSYSTEM_DOMAIN_LABELS: Record<string, string> = {
  "defense_natsec": "Defense & NatSec",
  "space_aerospace": "Space & Aerospace",
  "semiconductors_advanced_mfg": "Semiconductors & Mfg",
  "maritime_ports_logistics": "Maritime & Ports",
  "energy_resiliency": "Energy & Grid",
  "ai_quantum_compute": "Compute & Quantum",
  "workforce_small_biz": "Workforce & Talent",
  "ag_blue_economy": "Blue Economy & Ag",
  "health_lifesciences": "Health & Life Sciences",
  "capital_fintech": "Capital & FinTech",
  "rural_inland_sites": "Megasites & Inland"
};

export const ECOSYSTEM_REGIONS: EcosystemRegion[] = [
  {
    "id": "panhandle",
    "name": "Panhandle",
    "shortName": "Panhandle",
    "countiesOrMetros": "Escambia, Santa Rosa, Okaloosa, Bay, and Leon (Pensacola to Panama City)",
    "regionalStrength": "Dense military aviation and flight-test ranges (Eglin, Tyndall, Hurlburt, NAS Pensacola), Triumph Gulf Coast capital, FSU InSPIRE metal additive and hypersonic test buildout, Williams International $1B turbine campus, and Pensacola maritime/DIB opportunity zones.",
    "alignmentGap": "Physically separated from South Florida capital and international delegations; regional builders navigate fragmented state agencies without a single statewide industrial front door.",
    "regionHref": "/regions/panhandle/",
    "entityCount": 7,
    "assetCount": 5
  },
  {
    "id": "north-central",
    "name": "North Central Florida",
    "shortName": "North Central",
    "countiesOrMetros": "Alachua, Leon, Columbia, Marion, and 14-County NFEDP Rural Corridor",
    "regionalStrength": "Flagship R1 research and power anchors (UF HiPerGator, FSU CAPS and MagLab, UF/IFAS) paired with Florida's largest single-owner certified megasite: the 2,622-acre North Florida Mega Industrial Park in Lake City at the I-75/I-10 crossroads.",
    "alignmentGap": "Deep academic R&D and shovel-ready inland megasites sit apart from coastal venture pools and national site-selector awareness.",
    "regionHref": "/regions/north-central/",
    "entityCount": 7,
    "assetCount": 4
  },
  {
    "id": "northeast",
    "name": "Northeast Florida",
    "shortName": "Northeast / Jax",
    "countiesOrMetros": "Duval, St. Johns, Nassau, Clay, Baker, Flagler, and Putnam (JAXUSA 7-County Market)",
    "regionalStrength": "Multimodal rail, port, defense MRO, and megasite powerhouse: JAXUSA ($13.6B CapEx attracted), FRCSE at NAS Jacksonville (~5,000 personnel, $1B+/yr Navy aviation MRO), UF Jacksonville and ARNS classified lab, JAXPORT, Cecil Spaceport, JEA 500 kV interconnect, and Crawford Diamond 100 MW / 30-day-permit megasite.",
    "alignmentGap": "Separate port, spaceport, municipal utility, and university governance benefits from a single statewide industrial-speed storefront.",
    "regionHref": "/regions/northeast/",
    "entityCount": 7,
    "assetCount": 7
  },
  {
    "id": "orlando-osceola",
    "name": "Orlando & Osceola",
    "shortName": "Orlando & Osceola",
    "countiesOrMetros": "Orange, Osceola, Seminole, and Lake (I-4 Tech, Chips & Medical Corridor)",
    "regionalStrength": "500-acre NeoCity semiconductor district and Center for NeoVation fab (SkyWater, BRIDG), UCF and Florida High Tech Corridor, Lake Nona 650-acre Medical City, Lockheed Martin Missiles & Fire Control HQ, DeepWork Capital / Florida Opportunity Fund, and FloridaMakes statewide manufacturing network.",
    "alignmentGap": "Tourism-heavy external brand masks deep semiconductor packaging, modeling and simulation, and precision defense manufacturing capacity along I-4.",
    "regionHref": "/regions/orlando-osceola/",
    "entityCount": 5,
    "assetCount": 3
  },
  {
    "id": "space-coast",
    "name": "Space Coast",
    "shortName": "Space Coast",
    "countiesOrMetros": "Brevard and Volusia (Cape Canaveral, Melbourne, Palm Bay, Titusville, Daytona Beach)",
    "regionalStrength": "America's highest-cadence orbital launch range (Cape Canaveral Spaceport, SpaceX, Blue Origin, Relativity Space Project Forge), Space Florida financing authority, Embry-Riddle Aeronautical University, and Tier-1 defense aerospace anchors (L3Harris HQ, Northrop Grumman Bldg 250, Lockheed Titusville).",
    "alignmentGap": "Rapid launch and aerospace prime expansion requires tighter supply-chain linkage to inland Florida metal/chip fabrication and regional workforce pipelines.",
    "regionHref": "/regions/space-coast/",
    "entityCount": 4,
    "assetCount": 3
  },
  {
    "id": "tampa-bay",
    "name": "Tampa Bay",
    "shortName": "Tampa Bay",
    "countiesOrMetros": "Hillsborough, Pinellas, Pasco, and Polk (Tampa, St. Petersburg, Clearwater, Lakeland)",
    "regionalStrength": "Three unified U.S. combatant command nodes (SOCOM, CENTCOM at MacDill) and SOFWERX, Moffitt 775-acre SPEROS FL oncology and radiopharma campus, Tampa Medical & Research District, USF, Port Tampa Bay (#1 tonnage), Duke Energy Florida (12,500 MW / 66 Site Readiness tracts), TECO / Gulfstream gas backbone, and active seed capital (Florida Funders, Embarc, Tampa Bay Wave).",
    "alignmentGap": "Defense commands, major clinical campuses, and utility industrial sites operate across county lines without one integrated Gulf Coast capital and manufacturing narrative.",
    "regionHref": "/regions/tampa-bay/",
    "entityCount": 13,
    "assetCount": 5
  },
  {
    "id": "southwest",
    "name": "Southwest Florida",
    "shortName": "Southwest",
    "countiesOrMetros": "Manatee, Sarasota, Charlotte, Lee, Collier, and Inland Heartland Counties",
    "regionalStrength": "High-growth Gulf Coast and Heartland corridor combining SeaPort Manatee ($7.3B economic impact, closest U.S. deepwater port to the Panama Canal), Arthrex orthopedic medtech manufacturing in Naples and Ave Maria, FGCU (16,000 students), Babcock Ranch solar microgrid, EDC of Sarasota County, and the 723-acre I-75/rail Florida Gulf Coast Technology Park.",
    "alignmentGap": "County-by-county economic marketing between coastal Sarasota/Lee/Collier and inland Heartland tracts under-communicates Southwest Florida's non-seasonal manufacturing and port scale.",
    "regionHref": "/regions/southwest/",
    "entityCount": 5,
    "assetCount": 4
  },
  {
    "id": "south-florida",
    "name": "South Florida",
    "shortName": "South Florida",
    "countiesOrMetros": "Miami-Dade, Broward, Palm Beach, and Treasure Coast (Miami to Fort Pierce)",
    "regionalStrength": "Global capital and wealth concentration (Wall Street South 250+ firms, BDB Palm Beach 15-city expedited permitting), FPL/NextEra Energy statewide grid HQ, NAP of the Americas Tier-4 subsea gateway, PortMiami, MIA, Port of Palm Beach, SOUTHCOM HQ, Pratt & Whitney / Sikorsky propulsion campus, UF Scripps and Max Planck Jupiter bioscience hub, FAU Harbor Branch Oceanographic, and FIU/UM research.",
    "alignmentGap": "High coastal land and housing costs push physical factories north; South Florida's sovereign delegations, private wealth, and global gateways are under-connected to Florida's inland megasites and northern defense testbeds.",
    "regionHref": "/regions/south-florida/",
    "entityCount": 18,
    "assetCount": 7
  }
];

export const ECOSYSTEM_ASSETS: EcosystemAsset[] = [
  {
    "id": "infra-nap-americas",
    "name": "NAP of the Americas (Equinix MI1)",
    "regionId": "south-florida",
    "category": "Semiconductors & Compute",
    "status": "operating",
    "whyCritical": "Tier-4 subsea cable landing in Downtown Miami routing critical U.S.-to-Latin America and global digital traffic; national-security digital choke point.",
    "lat": 25.7826,
    "lon": -80.193,
    "sourceLabel": "Equinix MI1 / NAP of the Americas",
    "sourceUrl": "https://www.equinix.com/data-centers/americas-colocation/united-states-colocation/miami-data-centers/mi1",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "Tier-4 Carrier Hotel",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-portmiami",
    "name": "PortMiami & MIA Freight Gateway",
    "regionId": "south-florida",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "Deepwater container gateway (217 container acres, $630.8M FY 25-26 CIP) paired with Miami International Airport (#1 U.S. international freight airport) linking Florida to Latin America and Europe.",
    "lat": 25.7743,
    "lon": -80.1709,
    "sourceLabel": "FDOT / FSTED 2026-2030 Seaport Mission Plan",
    "sourceUrl": "https://ftp.fdot.gov/public/file/3fghmruwseotqikzygf-ta/2026_2030_5-Year_Florida_Seaport_Mission_Plan.pdf",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "217 container acres",
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-cape-canaveral",
    "name": "Cape Canaveral Spaceport / Exploration Park",
    "regionId": "space-coast",
    "category": "Space & Launch",
    "status": "operating",
    "whyCritical": "World's busiest commercial orbital launch complex backed by Space Florida conduit financing.",
    "lat": 28.4889,
    "lon": -80.5778,
    "sourceLabel": "Space Florida / Cape Canaveral Spaceport",
    "sourceUrl": "https://www.spaceflorida.gov/",
    "asOf": "2026-12",
    "siteSpecs": {
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-3-cocom",
    "name": "Three Unified U.S. Combatant Commands (SOUTHCOM, SOCOM, CENTCOM) & 20+ Bases",
    "regionId": "tampa-bay",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "Unmatched military command and Gulf/Atlantic test-range density across Miami, Tampa, Jacksonville, Space Coast, and Panhandle.",
    "lat": 27.8493,
    "lon": -82.5212,
    "sourceLabel": "FloridaCommerce Office of Military & Defense",
    "sourceUrl": "https://www.floridacommerce.org/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-fpl-nuclear-grid",
    "name": "FPL / NextEra Statewide Grid & Nuclear Fleet (Turkey Point, St. Lucie)",
    "regionId": "south-florida",
    "category": "Energy & Grid",
    "status": "operating",
    "whyCritical": "Scalable electric generation and nuclear operating pedigree required to land AI/data-center and industrial CapEx with SMR expansion potential.",
    "lat": 26.8798,
    "lon": -80.0534,
    "sourceLabel": "Florida Power & Light / PoweringFlorida",
    "sourceUrl": "https://www.poweringflorida.com/why-florida/industrial-sites.html",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "25,000+ Florida First acres",
      "powerLabel": "Nuclear + Utility Grid",
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-neocity-fab",
    "name": "NeoCity 500-Acre Semiconductor District & Center for NeoVation Fab (SkyWater/IonQ + BRIDG)",
    "regionId": "orlando-osceola",
    "category": "Semiconductors & Compute",
    "status": "operating",
    "whyCritical": "Florida's premier county-built 200mm semiconductor/advanced-packaging campus with $500M+ Korean FDI and AFRL/IBAS defense contracts.",
    "lat": 28.2995,
    "lon": -81.3665,
    "sourceLabel": "NeoCity Florida",
    "sourceUrl": "https://neocityfl.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "500-acre district",
      "powerLabel": "Semiconductor Fab Utility",
      "megasite": true,
      "highPower": true,
      "rail": false,
      "fastPermit": true,
      "portAccess": false
    }
  },
  {
    "id": "infra-fsu-inspire-p1",
    "name": "FSU InSPIRE Phase 1 Metal Additive & DoD Qualification Facility ($25M equipment)",
    "regionId": "panhandle",
    "category": "Defense & Aerospace",
    "status": "under_construction",
    "whyCritical": "Solves DoD metal-additive supplier qualification and airworthiness/seaworthiness certification off-base in Panama City (opens Jan 2028).",
    "lat": 30.3582,
    "lon": -85.7956,
    "sourceLabel": "FSU InSPIRE (Northwest Florida)",
    "sourceUrl": "https://inspire.fsu.edu/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-fsu-inspire-p2",
    "name": "FSU InSPIRE Phase 2 Hypersonic Wind Tunnel (Mach 6-10 + Arc Jet) & FAA Icing Tunnel",
    "regionId": "panhandle",
    "category": "Defense & Aerospace",
    "status": "planned",
    "whyCritical": "One-of-a-kind long-duration hypersonic/aerothermal complex plus only U.S. FAA icing certification tunnel outside Canada.",
    "lat": 30.22,
    "lon": -85.68,
    "sourceLabel": "FSU InSPIRE (Northwest Florida)",
    "sourceUrl": "https://inspire.fsu.edu/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-uf-arns",
    "name": "UF ARNS Lab Jacksonville (~75K sq ft ICD-705 Classified Space, High Bay & Secure HPC)",
    "regionId": "northeast",
    "category": "Defense & Aerospace",
    "status": "planned",
    "whyCritical": "Planned classified research, prototyping, and secure compute anchor for small/midsize defense firms in Northeast Florida (target Spring 2029).",
    "lat": 30.3292,
    "lon": -81.6682,
    "sourceLabel": "University of Florida Jacksonville",
    "sourceUrl": "https://jax.ufl.edu/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-hipergator",
    "name": "UF HiPerGator AI Supercomputer",
    "regionId": "north-central",
    "category": "Semiconductors & Compute",
    "status": "operating",
    "whyCritical": "Flagship higher-ed AI supercomputing infrastructure powering statewide research and defense/bio/ag AI.",
    "lat": 29.6436,
    "lon": -82.3549,
    "sourceLabel": "UF Research Computing (HiPerGator)",
    "sourceUrl": "https://www.rc.ufl.edu/about/hipergator/",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "Academic Supercomputer",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-speros-fl",
    "name": "Moffitt SPEROS FL 775-Acre Oncology, Proton & Radiopharma Campus (~$600M deployed)",
    "regionId": "tampa-bay",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "Major clinical research, $70M IBA proton therapy, radiopharmaceuticals, and upcoming $17M Embarc biotech incubator in Pasco County.",
    "lat": 28.2489,
    "lon": -82.5236,
    "sourceLabel": "Moffitt Cancer Center / SPEROS FL",
    "sourceUrl": "https://sperosfl.org/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "775-acre campus",
      "megasite": true,
      "highPower": false,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-tmrd",
    "name": "Tampa Medical & Research District & Collaborative Works",
    "regionId": "tampa-bay",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "Academic clinical deployment district integrated with SOCOM dual-use health soft-landing space.",
    "lat": 27.9378,
    "lon": -82.4596,
    "sourceLabel": "Tampa Medical & Research District",
    "sourceUrl": "https://www.tampamedicalresearchdistrict.com/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-max-planck-jupiter",
    "name": "Jupiter Neuroscience & Biotech Campus (Max Planck FL + UF Scripps + FAU)",
    "regionId": "south-florida",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "Perpetual German-funded microscopy/imaging and biomedical research cluster right beside Palm Beach private capital.",
    "lat": 26.8891,
    "lon": -80.1149,
    "sourceLabel": "Wertheim UF Scripps & Max Planck Florida",
    "sourceUrl": "https://wertheim.scripps.ufl.edu/about-ufscripps/facts-at-a-glance",
    "asOf": "2026-12"
  },
  {
    "id": "infra-jaxport-mayport",
    "name": "JAXPORT & Naval Station Mayport / NAS Jacksonville Corridor",
    "regionId": "northeast",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "Strategic Atlantic deepwater container/defense port and East Coast naval aviation/surface fleet hub.",
    "lat": 30.3958,
    "lon": -81.5312,
    "sourceLabel": "JAXPORT & FDOT 2026-2030 Seaport Plan",
    "sourceUrl": "https://www.jaxport.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "391 container acres",
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-pensacola-dib-oz",
    "name": "Florida's 80+ Validated Maritime/DIB Opportunity Zones & Pensacola $275M Port Stack",
    "regionId": "panhandle",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "Census-tract validated tax-advantaged industrial/maritime surge zones mapped by Northeastern DIBI and FloridaCommerce.",
    "lat": 30.4055,
    "lon": -87.2116,
    "sourceLabel": "Port of Pensacola & FDOT Seaport Plan",
    "sourceUrl": "https://www.portofpensacola.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-babcock-microgrid",
    "name": "Babcock Ranch Solar-Backed Hurricane-Resilient Microgrid Town",
    "regionId": "southwest",
    "category": "Energy & Grid",
    "status": "operating",
    "whyCritical": "Storm-proven physical resiliency living lab tackling Florida's insurance and grid-hardening challenge.",
    "lat": 26.7834,
    "lon": -81.751,
    "sourceLabel": "Babcock Ranch",
    "sourceUrl": "https://babcockranch.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "Solar Microgrid",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-nfedp-sites",
    "name": "NFEDP 14-County Rural Inland Industrial & Rail/Interstate Mega-Sites",
    "regionId": "north-central",
    "category": "Industrial Megasites",
    "status": "operating",
    "whyCritical": "Large-acreage inland industrial capacity along I-10/I-75 poised to absorb high-wage CapEx and offset post-Amendment 3 rural tax-base pressure.",
    "lat": 30.1588,
    "lon": -83.1757,
    "sourceLabel": "North Florida Economic Development Partnership",
    "sourceUrl": "https://www.nfedp.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "14-county rural sites",
      "megasite": true,
      "highPower": false,
      "rail": true,
      "fastPermit": true,
      "portAccess": false
    }
  },
  {
    "id": "infra-fsu-caps",
    "name": "FSU Center for Advanced Power Systems (CAPS) & MagLab",
    "regionId": "north-central",
    "category": "Energy & Grid",
    "status": "operating",
    "whyCritical": "$88M U.S. Navy electric-power systems testing and national high-magnetic-field research lab in Tallahassee.",
    "lat": 30.4227,
    "lon": -84.3168,
    "sourceLabel": "FSU Center for Advanced Power Systems",
    "sourceUrl": "https://www.caps.fsu.edu/",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "Grid & Naval Power R&D",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-williams-okaloosa",
    "name": "Williams International $1B Aviation Turbine Campus (Shoal River Industrial Park, Okaloosa)",
    "regionId": "panhandle",
    "category": "Defense & Aerospace",
    "status": "under_construction",
    "whyCritical": "$1B, 1M sq ft precision aviation gas turbine engine facility (330+ jobs) backed by Triumph Gulf Coast & FL Job Growth Grants.",
    "lat": 30.7305,
    "lon": -86.526,
    "sourceLabel": "Okaloosa EDC / Shoal River Industrial Park",
    "sourceUrl": "https://www.florida-edc.org/",
    "asOf": "2026-12",
    "siteSpecs": {
      "megasite": true,
      "highPower": true,
      "rail": false,
      "fastPermit": true,
      "portAccess": false
    }
  },
  {
    "id": "infra-relativity-forge",
    "name": "Relativity Space Project Forge & Space Coast Commercial Launch Complex (SpaceX / Blue Origin)",
    "regionId": "space-coast",
    "category": "Space & Launch",
    "status": "under_construction",
    "whyCritical": "Up to $134M Space Florida/FDOT co-investment for Terran R production alongside SpaceX Starship and Blue Origin New Glenn facilities.",
    "lat": 28.5729,
    "lon": -80.649,
    "sourceLabel": "Space Florida",
    "sourceUrl": "https://www.spaceflorida.gov/",
    "asOf": "2026-12",
    "siteSpecs": {
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-northrop-l3harris-melbourne",
    "name": "Space Coast Defense Aerospace Spine (Northrop Grumman Bldg 250 / 17 Secure Labs + L3Harris HQ + Lockheed Titusville Trident)",
    "regionId": "space-coast",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "Multi-million sq ft 6th-gen aircraft, satellite/comms, and Navy Trident II strategic weapons engineering and production.",
    "lat": 28.0836,
    "lon": -80.6081,
    "sourceLabel": "EDC of Florida's Space Coast",
    "sourceUrl": "https://www.spacecoastedc.org/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-lockheed-orlando-ocala",
    "name": "Lockheed Martin Missiles & Fire Control (Orlando HQ & 400K sq ft Ocala Precision Electronics Plant)",
    "regionId": "orlando-osceola",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "Core U.S. tactical missile, F-35 EOTS, Javelin, and PAC-3 precision manufacturing hub bridging Orlando and Marion County.",
    "lat": 28.4494,
    "lon": -81.4614,
    "sourceLabel": "Lockheed Martin Missiles & Fire Control",
    "sourceUrl": "https://www.lockheedmartin.com/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-pratt-sikorsky-wpb",
    "name": "Pratt & Whitney Multi-Thousand-Acre Propulsion Test Campus (F135) & Sikorsky (West Palm Beach)",
    "regionId": "south-florida",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "Historic military jet-engine propulsion testing complex supporting the F-35 program right in Palm Beach County.",
    "lat": 26.9001,
    "lon": -80.321,
    "sourceLabel": "BDB of Palm Beach County",
    "sourceUrl": "https://bdb.org/about",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "Multi-thousand-acre test campus",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": true,
      "portAccess": false
    }
  },
  {
    "id": "infra-nswc-nawctsd",
    "name": "NSWC Panama City (Littoral/Unmanned Maritime) & NAWCTSD / PEO STRI (Team Orlando)",
    "regionId": "panhandle",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "Principal U.S. Navy littoral/mine-countermeasures RDT&E center (adjacent to FSU InSPIRE) and Navy/Army simulation acquisition HQ.",
    "lat": 30.1766,
    "lon": -85.751,
    "sourceLabel": "NSWC Panama City Division (NAVSEA)",
    "sourceUrl": "https://www.navsea.navy.mil/Home/Warfare-Centers/NSWC-Panama-City/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-dcblox-subsea-corridor",
    "name": "Florida Atlantic Subsea Cable Ring (Boca Raton CLSs + Jacksonville + DC BLOX Palm Coast/Flagler Beach CLS)",
    "regionId": "northeast",
    "category": "Semiconductors & Compute",
    "status": "under_construction",
    "whyCritical": "Multi-point subsea fiber redundancy north of Miami; DC BLOX Palm Coast CLS opens early 2027 for hyperscaler/carrier diversity.",
    "lat": 29.48,
    "lon": -81.14,
    "sourceLabel": "DC BLOX Palm Coast Cable Landing Station",
    "sourceUrl": "https://www.dcblox.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "Subsea Cable Landing Ring",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-16-seaports",
    "name": "Florida 16-Seaport Coastal Ring (Port Tampa Bay #1 Tonnage, Port Everglades, Port Canaveral, SeaPort Manatee, Palm Beach, Panama City)",
    "regionId": "tampa-bay",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "Nation-leading 16 deepwater public seaports moving fuel, containers, space recovery, and bulk trade; prime target for smart-port AI upgrades.",
    "lat": 27.943,
    "lon": -82.435,
    "sourceLabel": "FDOT / FSTED 2026-2030 Seaport Mission Plan",
    "sourceUrl": "https://ftp.fdot.gov/public/file/3fghmruwseotqikzygf-ta/2026_2030_5-Year_Florida_Seaport_Mission_Plan.pdf",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "1,085 container / 4,443 breakbulk acres",
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-lake-nona-medical-city",
    "name": "Lake Nona Medical City (650 Acres: UCF Health/FAA Aerospace Medicine Clinic, Orlando VA, GuideWell, J&J HPI)",
    "regionId": "orlando-osceola",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "Purpose-built Central Florida medical, clinical-trial, VA, and commercial aerospace-medicine cluster next to MCO.",
    "lat": 28.3746,
    "lon": -81.2797,
    "sourceLabel": "Lake Nona Medical City",
    "sourceUrl": "https://www.lakenona.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "650-acre health district",
      "megasite": false,
      "highPower": false,
      "rail": false,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-cecil-spaceport-keystone",
    "name": "Cecil Spaceport Rocket-Motor Test Stand (Jax) & Keystone Airpark Rural NatSec/Data-Center Site (KHIDC)",
    "regionId": "northeast",
    "category": "Space & Launch",
    "status": "operating",
    "whyCritical": "Space Florida-backed inland horizontal/rocket test infrastructure in Northeast Florida adjacent to rural NFEDP land.",
    "lat": 30.2186,
    "lon": -81.8767,
    "sourceLabel": "Cecil Spaceport (JAA)",
    "sourceUrl": "https://www.cecilspaceport.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": true,
      "portAccess": true
    }
  },
  {
    "id": "infra-crawford-diamond-megasite",
    "name": "Crawford Diamond Industrial Park (Nassau County: 400 Industrial Acres, 100 MW, 30-Day Permit)",
    "regionId": "northeast",
    "category": "Industrial Megasites",
    "status": "operating",
    "whyCritical": "Shovel-ready heavy industrial megasite within an 1,800-acre parcel adjacent to 1,300 acres of FPL solar, backed by 100 MW peak power (230/500 kV lines), 10,000 ft of dual Class I rail (CSX and Norfolk Southern), 30-day local permitting, and sub-1-hour access to three deepwater ports.",
    "lat": 30.5116,
    "lon": -81.884,
    "sourceLabel": "FPL PoweringFlorida & Nassau County EDB",
    "sourceUrl": "https://www.poweringflorida.com/florida-first-sites/crawford-diamond-industrial-park.html",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "400 industrial / 1,800 total acres",
      "powerLabel": "100 MW (230/500 kV)",
      "permitDays": "30-day local permit",
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": true,
      "portAccess": true
    }
  },
  {
    "id": "infra-frcse-nas-jax",
    "name": "Fleet Readiness Center Southeast (FRCSE) at NAS Jacksonville ($1B+/Yr Navy Aviation MRO)",
    "regionId": "northeast",
    "category": "Defense & Aerospace",
    "status": "operating",
    "whyCritical": "127-acre, 70-building U.S. Navy combat aircraft and engine depot employing ~5,000 personnel with 42,846 industrial plant assets and >$1B annual revenue, making it the largest industrial employer in Northeast Florida and Southeast Georgia.",
    "lat": 30.2358,
    "lon": -81.6806,
    "sourceLabel": "NAVAIR Fleet Readiness Center Southeast",
    "sourceUrl": "https://www.navair.navy.mil/organization/FRCSE",
    "asOf": "2026-12"
  },
  {
    "id": "infra-jea-500kv-grid",
    "name": "JEA Generation Fleet (~2,952 MW) & 500 kV Georgia Transmission Interconnect",
    "regionId": "northeast",
    "category": "Energy & Grid",
    "status": "operating",
    "whyCritical": "Eighth-largest U.S. municipal electric system (510,000+ customers) operating 744 circuit-miles of bulk transmission up to 500 kV, providing one of Florida's primary bulk power links to the Georgia Integrated Transmission System.",
    "lat": 30.3322,
    "lon": -81.6557,
    "sourceLabel": "JEA 2026 FPSC Ten-Year Site Plan",
    "sourceUrl": "https://www.floridapsc.com/pscfiles/website-files/PDF/Utilities/Electricgas/TenYearSitePlans/2026/JEA.pdf",
    "asOf": "2026-12",
    "siteSpecs": {
      "powerLabel": "~2,952 MW + 500 kV GA link",
      "megasite": false,
      "highPower": true,
      "rail": false,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-nfmip-supersite",
    "name": "North Florida Mega Industrial Park (2,622-Acre Single-Owner Supersite, Lake City)",
    "regionId": "north-central",
    "category": "Industrial Megasites",
    "status": "operating",
    "whyCritical": "McCallum Sweeney and CSX Select certified single-owner supersite entitled for 8M sq ft industrial development inside FTZ #64, with FPL 115/230 kV transmission within 1,000 ft, rail spur, and dual access to I-75 and I-10 within 10 miles.",
    "lat": 30.2728,
    "lon": -82.5215,
    "sourceLabel": "North Florida Mega Industrial Park & FPL",
    "sourceUrl": "https://nfmip.com/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "2,622 acres (8M sq ft entitled)",
      "powerLabel": "FPL 115/230 kV (1,000 ft)",
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": true,
      "portAccess": true
    }
  },
  {
    "id": "infra-fl-gulf-coast-tech-park",
    "name": "Florida Gulf Coast Technology Park (723 Acres, Fort Myers / I-75 / FPL Substation)",
    "regionId": "southwest",
    "category": "Industrial Megasites",
    "status": "operating",
    "whyCritical": "723-acre FPL Florida First Site on I-75 and Seminole Gulf Railway near RSW Airport, bisected by 138 kV and 230 kV FPL transmission lines with dedicated substation and TECO gas proximity.",
    "lat": 26.5003,
    "lon": -81.774,
    "sourceLabel": "FPL PoweringFlorida First Sites",
    "sourceUrl": "https://www.poweringflorida.com/florida-first-sites/florida-gulf-coast.html",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "723 acres on I-75",
      "powerLabel": "FPL 138/230 kV + substation",
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": false,
      "portAccess": false
    }
  },
  {
    "id": "infra-seaport-manatee",
    "name": "SeaPort Manatee (Deepwater Panama Canal Gateway, 11M+ Tons/Yr)",
    "regionId": "southwest",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "Closest U.S. deepwater seaport to the Panama Canal with 126 breakbulk acres and 28 container acres, generating $7.3B in annual regional economic impact and 42,000+ jobs without local property tax support.",
    "lat": 27.6331,
    "lon": -82.5623,
    "sourceLabel": "SeaPort Manatee & FDOT Seaport Plan",
    "sourceUrl": "https://www.seaportmanatee.com/about-us/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "126 breakbulk / 28 container acres",
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-arthrex-naples-avemaria",
    "name": "Arthrex Global Orthopedic HQ (Naples) & Manufacturing East Complex (Ave Maria)",
    "regionId": "southwest",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "Flagship precision medical-device headquarters and multi-facility manufacturing hub proving Collier County and Southwest Florida can scale high-wage, non-seasonal global manufacturing.",
    "lat": 26.265,
    "lon": -81.765,
    "sourceLabel": "Arthrex & FGCU Annual Report",
    "sourceUrl": "https://www.arthrex.com/",
    "asOf": "2026-12"
  },
  {
    "id": "infra-harbor-branch-lagoon",
    "name": "FAU Harbor Branch Oceanographic Institute (144-Acre Fort Pierce Campus)",
    "regionId": "south-florida",
    "category": "Biomedical & Ocean Tech",
    "status": "operating",
    "whyCritical": "144-acre Indian River Lagoon campus with 200+ scientists and engineers driving ocean engineering, autonomous marine research, marine biotech, aquaculture, and coastal resilience.",
    "lat": 27.5339,
    "lon": -80.3547,
    "sourceLabel": "FAU Harbor Branch Oceanographic Institute",
    "sourceUrl": "https://www.fau.edu/research/harbor-branch/",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "144-acre lagoon campus",
      "megasite": false,
      "highPower": false,
      "rail": false,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-port-of-palm-beach",
    "name": "Port of Palm Beach (50 Container Acres, 2.99M Tons/Yr Caribbean Gateway)",
    "regionId": "south-florida",
    "category": "Maritime & Ports",
    "status": "operating",
    "whyCritical": "High-turnaround landlord container and rail port handling 262,244 TEUs and 2.99M cargo tons annually (FY 2024-25), anchoring South Florida's supply chain to the Bahamas and Caribbean.",
    "lat": 26.7689,
    "lon": -80.0531,
    "sourceLabel": "FDOT / FSTED 2026-2030 Seaport Mission Plan",
    "sourceUrl": "https://ftp.fdot.gov/public/file/3fghmruwseotqikzygf-ta/2026_2030_5-Year_Florida_Seaport_Mission_Plan.pdf",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "50 container acres (2.99M tons/yr)",
      "megasite": false,
      "highPower": false,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  },
  {
    "id": "infra-duke-teco-power-megasites",
    "name": "Duke Energy Florida Grid (12,500 MW / 66 Site-Readiness Tracts) & TECO / Gulfstream Gas Corridor",
    "regionId": "tampa-bay",
    "category": "Energy & Grid",
    "status": "operating",
    "whyCritical": "Combines Duke's 12,500 MW territory and 66 evaluated Florida industrial sites ($773M CapEx landed since 2013) with TECO's 99.98%-reliable Tampa grid and the subsea Gulfstream Natural Gas Pipeline.",
    "lat": 27.7676,
    "lon": -82.6403,
    "sourceLabel": "Duke Energy FL Site Readiness & Tampa Electric",
    "sourceUrl": "https://news.duke-energy.com/releases/duke-energy-site-readiness-program-drives-773-million-in-florida-investment",
    "asOf": "2026-12",
    "siteSpecs": {
      "acres": "66 Duke evaluated sites",
      "powerLabel": "12,500 MW Duke + TECO 99.98%",
      "megasite": true,
      "highPower": true,
      "rail": true,
      "fastPermit": false,
      "portAccess": true
    }
  }
];

export const ECOSYSTEM_ENTITIES: EcosystemEntity[] = [
  {
    "id": "fsu-inspire",
    "name": "FSU InSPIRE (Institute for Strategic Partnerships, Innovation, Research and Education)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "panhandle",
    "geography": "Panama City, Bay County (8-county Triumph Gulf Coast footprint)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg",
      "maritime_ports_logistics"
    ],
    "publicSummary": "FSU InSPIRE in Panama City (backed by a $98.4M Triumph Gulf Coast grant and 23 acres donated by The St. Joe Company at VentureCrossings) is building a commercial/defense metal-additive manufacturing, hypersonic Mach 5-10 wind tunnel, and FAA icing certification complex alongside ASTRO America.",
    "officialUrl": "https://inspire.fsu.edu/"
  },
  {
    "id": "fsu-tallahassee-caps",
    "name": "Florida State University (Tallahassee / CAPS)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "north-central",
    "geography": "Tallahassee, Leon County",
    "domains": [
      "defense_natsec",
      "energy_resiliency",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Florida State University anchors Tallahassee's advanced power systems (CAPS, $88M Navy award) and MagLab research alongside its Panhandle expansion through FSU InSPIRE.",
    "officialUrl": "https://www.caps.fsu.edu/"
  },
  {
    "id": "uf-arns-natsec",
    "name": "University of Florida: ARNS / NatSec Gators & UF Jacksonville",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "northeast",
    "geography": "Jacksonville (801 W Bay St / LaVilla) & Gainesville",
    "domains": [
      "defense_natsec",
      "ai_quantum_compute",
      "maritime_ports_logistics",
      "space_aerospace"
    ],
    "publicSummary": "UF opened its $300M Jacksonville campus in September 2026 (with unanimous DDRB approval for permanent Building 1A in November 2026) and is developing the Applied Research for National Security (ARNS) Lab across AI manufacturing, microelectronics, space, and biosecurity.",
    "officialUrl": "https://jacksonville.ufl.edu/"
  },
  {
    "id": "uf-gainesville-innovate-ifas",
    "name": "University of Florida: HiPerGator, UF Innovate, UF/IFAS & Warrington",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "north-central",
    "geography": "Gainesville (Alachua) with statewide IFAS extension & Miami/Jax MBA presence",
    "domains": [
      "ai_quantum_compute",
      "ag_blue_economy",
      "health_lifesciences",
      "workforce_small_biz"
    ],
    "publicSummary": "The University of Florida anchors Florida flagship AI compute (HiPerGator), the Florida Semiconductor Institute, UF Innovate commercialization, UF Scripps (Jupiter), and UF/IFAS ($40M Feed the Future Lab and Center for Applied AI in Agriculture across 67 counties).",
    "officialUrl": "https://innovate.research.ufl.edu/"
  },
  {
    "id": "neocity-osceola",
    "name": "NeoCity / Osceola County & Florida Semiconductor Engine",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "orlando-osceola",
    "geography": "Kissimmee, Osceola County (Central Florida / I-4 Corridor)",
    "domains": [
      "semiconductors_advanced_mfg",
      "defense_natsec",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "NeoCity is Osceola County 500-acre semiconductor hub housing the DMEA Cat-1A Center for NeoVation fab ($50.8M EDA tools), BRIDG ($120M DoD Cornerstone award), the NSF Florida Semiconductor Engine ($45M Phase 2, up to $160M 10-yr), South Korea ELSPES $470M HQ/plant (May 2026), and a $17.5M Multi-Use Lab.",
    "officialUrl": "https://neocityfl.com/"
  },
  {
    "id": "moffitt-speros",
    "name": "Moffitt Cancer Center & SPEROS FL",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "tampa-bay",
    "geography": "Pasco County & Tampa (Tampa Bay)",
    "domains": [
      "health_lifesciences",
      "semiconductors_advanced_mfg",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Moffitt Cancer Center 775-acre SPEROS FL campus in Pasco County (~$600M deployed) cut the ribbon on its 250K sq ft Discovery & Innovation Center in October 2026 alongside its Outpatient and Proton Centers, anchoring FORGE ($47M federal radiopharmaceutical supply-chain grant) and a $17M Embarc biotech incubator.",
    "officialUrl": "https://www.sperosfl.org/"
  },
  {
    "id": "tampa-general-tmrd",
    "name": "Tampa General Hospital & Tampa Medical & Research District (TMRD)",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "tampa-bay",
    "geography": "Downtown Tampa / Davis Islands / Ybor, Hillsborough County",
    "domains": [
      "health_lifesciences",
      "defense_natsec",
      "ai_quantum_compute",
      "capital_fintech"
    ],
    "publicSummary": "Tampa General Hospital and the Tampa Medical & Research District (TMRD) anchor downtown Tampa clinical innovation, Collaborative Works dual-use health soft landing, and international health partnerships.",
    "officialUrl": "https://www.tgh.org/tmrd"
  },
  {
    "id": "max-planck-florida",
    "name": "Max Planck Florida Institute for Neuroscience (MPFI)",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "south-florida",
    "geography": "Jupiter, Palm Beach County (co-located with UF Scripps & FAU)",
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute"
    ],
    "publicSummary": "Max Planck Florida Institute for Neuroscience in Jupiter (100K sq ft, 150 staff, EUR 20M/yr perpetual German funding + ~$10M/yr NIH) is North America only Max Planck institute, expanding its microscopy/biosensor platform into translational IP and Neuro-AI.",
    "officialUrl": "https://www.mpfi.org/"
  },
  {
    "id": "nfedp-north-florida",
    "name": "North Florida Economic Development Partnership (NFEDP)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "north-central",
    "geography": "14 rural North Florida counties (Lake City / Columbia to Taylor / Suwannee / Putnam / Levy / Bradford / etc.)",
    "domains": [
      "rural_inland_sites",
      "semiconductors_advanced_mfg",
      "energy_resiliency",
      "ag_blue_economy",
      "maritime_ports_logistics"
    ],
    "publicSummary": "The North Florida Economic Development Partnership represents 14 rural North Florida counties along I-10 and I-75 with large-scale industrial land, rail/logistics capacity, and rural inland sites including Keystone Airpark.",
    "officialUrl": "https://www.nfedp.com/"
  },
  {
    "id": "space-florida",
    "name": "Space Florida",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "space-coast",
    "geography": "Exploration Park, Merritt Island / Space Coast (statewide authority)",
    "domains": [
      "space_aerospace",
      "defense_natsec",
      "capital_fintech",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Space Florida is Florida aerospace finance and spaceport development authority ($531M+ cumulative state investments), managing Cape Canaveral/Exploration Park and Cecil Spaceport infrastructure, conduit financing, UK/Israel joint R&D funds, and Florida 2026 bid for the U.S. Space Academy.",
    "officialUrl": "https://www.spaceflorida.gov/"
  },
  {
    "id": "ucf-high-tech-corridor",
    "name": "University of Central Florida (UCF) & Florida High Tech Corridor",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "orlando-osceola",
    "geography": "Orlando / 23-county I-4 Corridor (from Tampa Bay to Space Coast)",
    "domains": [
      "space_aerospace",
      "defense_natsec",
      "semiconductors_advanced_mfg",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "UCF and the 23-county Florida High Tech Corridor anchor Central Florida modeling/simulation (Team Orlando), photonics (CREOL), semiconductor talent, the SpaceWERX East Coast Innovation Gateway, UCF/FAA Aerospace Medicine Clinic, and Florida U.S. Space Academy interim campus bid.",
    "officialUrl": "https://floridahightech.com/"
  },
  {
    "id": "usf-tampa",
    "name": "University of South Florida (USF)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "tampa-bay",
    "geography": "Tampa / St. Petersburg / Sarasota-Manatee",
    "domains": [
      "defense_natsec",
      "health_lifesciences",
      "ai_quantum_compute",
      "maritime_ports_logistics"
    ],
    "publicSummary": "USF is an AAU research university in Tampa Bay with active DEVCOM Army Research Lab contracting (Project SCALPEL), cybersecurity/AI strength, marine science, and clinical integration with TGH and Moffitt.",
    "officialUrl": "https://www.usf.edu/research-innovation/"
  },
  {
    "id": "embry-riddle",
    "name": "Embry-Riddle Aeronautical University (MicaPlex / Research Park)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "space-coast",
    "geography": "Daytona Beach, Volusia County (adjacent to Space Coast)",
    "domains": [
      "space_aerospace",
      "defense_natsec",
      "workforce_small_biz"
    ],
    "publicSummary": "Embry-Riddle Aeronautical University in Daytona Beach anchors Florida's aviation, uncrewed systems, and aerospace engineering talent alongside its MicaPlex Research Park incubator.",
    "officialUrl": "https://erau.edu/research/micaplex"
  },
  {
    "id": "fiu-miami",
    "name": "Florida International University (FIU)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "south-florida",
    "geography": "Miami-Dade County & Washington, DC (FIU in DC)",
    "domains": [
      "ai_quantum_compute",
      "defense_natsec",
      "maritime_ports_logistics",
      "workforce_small_biz"
    ],
    "publicSummary": "FIU is Miami's Carnegie R1 public research university, combining a Washington, DC policy hub (FIU in DC), an IonQ quantum partnership, the Wall of Wind resiliency lab, and leadership under President Jeanette Nuñez.",
    "officialUrl": "https://www.fiu.edu/"
  },
  {
    "id": "um-fau-mdc-south-fl-higher-ed",
    "name": "South Florida Higher Ed & Tech Nodes (UM, FAU, MDC, CMU Wynwood, Northeastern Miami)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "south-florida",
    "geography": "Coral Gables, Miami, Wynwood, Boca Raton / Palm Beach",
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute",
      "maritime_ports_logistics",
      "workforce_small_biz"
    ],
    "publicSummary": "South Florida combines UM's Sylvester cancer and Rosenstiel marine science centers, MDC's massive applied AI workforce platform, FAU's Boca/Jupiter campuses, and Carnegie Mellon's expansion into Wynwood.",
    "officialUrl": "https://www.miami.edu/"
  },
  {
    "id": "deepwork-fof",
    "name": "DeepWork Capital & Florida Opportunity Fund (FOF)",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "orlando-osceola",
    "geography": "Orlando / Statewide Florida",
    "domains": [
      "capital_fintech",
      "ai_quantum_compute",
      "health_lifesciences",
      "defense_natsec"
    ],
    "publicSummary": "DeepWork Capital manages the Florida Opportunity Fund and a 90+ company Florida portfolio, focusing on scaling early-stage capital and mobilizing Florida institutional LPs to back in-state founders.",
    "officialUrl": "https://www.deepworkcapital.com/"
  },
  {
    "id": "florida-funders",
    "name": "Florida Funders",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "tampa-bay",
    "geography": "Tampa / Statewide Florida",
    "domains": [
      "capital_fintech",
      "ai_quantum_compute",
      "defense_natsec",
      "health_lifesciences"
    ],
    "publicSummary": "Tampa-based Florida Funders combines an institutional venture fund with a ~2,000-member Florida investor syndicate, leading early-stage capital formation statewide.",
    "officialUrl": "https://www.floridafunders.com/"
  },
  {
    "id": "capzone-northeastern-dibi",
    "name": "CapZone Impact Investments & Northeastern University DIBI",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "tampa-bay",
    "geography": "Tampa, Pensacola, PortMiami & Jacksonville (Florida Maritime/Defense OZ corridors)",
    "domains": [
      "maritime_ports_logistics",
      "defense_natsec",
      "capital_fintech",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "CapZone Impact Investments and Northeastern University's DIBI pair census-tract industrial-readiness analytics (80+ Florida maritime/DIB Opportunity Zones) with Opportunity Zone capital for maritime and defense campuses in Tampa, Pensacola, and Miami.",
    "officialUrl": "https://dibi.northeastern.edu/"
  },
  {
    "id": "fc100-ambition-accelerated",
    "name": "Florida Council of 100 (FC100) & Ambition Accelerated",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "tampa-bay",
    "geography": "Statewide Florida (200+ CEOs employing 1.3M Floridians)",
    "domains": [
      "capital_fintech",
      "defense_natsec",
      "health_lifesciences",
      "energy_resiliency",
      "ai_quantum_compute"
    ],
    "publicSummary": "The Florida Council of 100 convenes 200+ CEOs employing 1.3M Floridians and anchors the Ambition Accelerated statewide accelerator network across Miami, Palm Beach, Babcock Ranch, and Tampa.",
    "officialUrl": "https://fc100.org/"
  },
  {
    "id": "fpl-nextera-35mules",
    "name": "Florida Power & Light (FPL) / NextEra Energy & 35 Mules",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "south-florida",
    "geography": "Juno Beach HQ; statewide utility grid across most of Florida",
    "domains": [
      "energy_resiliency",
      "ai_quantum_compute",
      "capital_fintech",
      "rural_inland_sites"
    ],
    "publicSummary": "FPL and NextEra Energy anchor Florida's electric grid, nuclear fleet (Turkey Point, St. Lucie), power-ready economic development site pipeline, and the 35 Mules innovation hub.",
    "officialUrl": "https://www.poweringflorida.com/"
  },
  {
    "id": "embarc-collective",
    "name": "Embarc Collective",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "tampa-bay",
    "geography": "Downtown Tampa, Hillsborough County (expanding into Pasco via SPEROS)",
    "domains": [
      "capital_fintech",
      "health_lifesciences",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Embarc Collective is Tampa Bay's flagship startup hub, operating the Ambition Accelerated Life Sciences node and partnering with Moffitt on the $17M SPEROS biotech incubator.",
    "officialUrl": "https://www.embarccollective.com/"
  },
  {
    "id": "tampa-bay-wave",
    "name": "Tampa Bay Wave",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "tampa-bay",
    "geography": "Tampa, Hillsborough County",
    "domains": [
      "capital_fintech",
      "ai_quantum_compute",
      "defense_natsec",
      "health_lifesciences"
    ],
    "publicSummary": "Tampa Bay Wave is a nonprofit accelerator founded in 2008 (670+ startups, $1.8B+ raised, five federal EDA grants, TIME #3 U.S. accelerator 2026).",
    "officialUrl": "https://www.tampabaywave.org/"
  },
  {
    "id": "babcock-ranch",
    "name": "Babcock Ranch (Kitson & Partners)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "southwest",
    "geography": "Charlotte & Lee Counties (Southwest Florida)",
    "domains": [
      "energy_resiliency",
      "capital_fintech",
      "ai_quantum_compute"
    ],
    "publicSummary": "Babcock Ranch in Southwest Florida is America's first solar-powered, hurricane-resilient master-planned town and serves as the Ambition Accelerated Resiliency innovation hub.",
    "officialUrl": "https://babcockranch.com/"
  },
  {
    "id": "related-ross-wpb",
    "name": "Related Ross / Gold Coast Tech Accelerator (West Palm Beach)",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "south-florida",
    "geography": "West Palm Beach, Palm Beach County",
    "domains": [
      "capital_fintech",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Related Ross anchors West Palm Beach's corporate and financial buildout, co-launching the Gold Coast Tech Accelerator (Ambition Accelerated FinTech node) and advancing Vanderbilt University's West Palm Beach campus.",
    "officialUrl": "https://www.relatedross.com/"
  },
  {
    "id": "florida-sbdc-apex",
    "name": "Florida SBDC Network & Florida APEX Accelerators",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "panhandle",
    "geography": "Hosted at UWF (Pensacola) with 40+ statewide offices across all 67 counties",
    "domains": [
      "workforce_small_biz",
      "defense_natsec",
      "maritime_ports_logistics"
    ],
    "publicSummary": "Hosted at UWF, the Florida SBDC Network and Florida APEX Accelerators deliver statewide small-business consulting, DoD procurement readiness, and Export Marketing Plans across all 67 counties.",
    "officialUrl": "https://floridasbdc.org/"
  },
  {
    "id": "floridamakes",
    "name": "FloridaMakes (Florida MEP)",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "orlando-osceola",
    "geography": "Orlando HQ; statewide manufacturing extension network",
    "domains": [
      "semiconductors_advanced_mfg",
      "defense_natsec",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "FloridaMakes is Florida's statewide Manufacturing Extension Partnership, supporting thousands of manufacturers with supply-chain mapping, AI/Industry 4.0 modernization, and defense readiness.",
    "officialUrl": "https://www.floridamakes.com/"
  },
  {
    "id": "veterans-florida",
    "name": "Veterans Florida",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "north-central",
    "geography": "Tallahassee HQ; statewide veteran talent & entrepreneurship network",
    "domains": [
      "defense_natsec",
      "workforce_small_biz",
      "space_aerospace"
    ],
    "publicSummary": "Veterans Florida is the state's official nonprofit connecting transitioning service members and veterans to Florida tech/defense employers (SkillBridge) and veteran entrepreneurship programs.",
    "officialUrl": "https://www.veteransflorida.org/"
  },
  {
    "id": "selectflorida-floridacommerce",
    "name": "FloridaCommerce & SelectFlorida",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "north-central",
    "geography": "Tallahassee (FloridaCommerce) & Miami/Statewide (SelectFlorida)",
    "domains": [
      "maritime_ports_logistics",
      "semiconductors_advanced_mfg",
      "space_aerospace",
      "rural_inland_sites",
      "workforce_small_biz"
    ],
    "publicSummary": "FloridaCommerce and SelectFlorida serve as Florida's official state economic development, workforce/grant, and international trade/FDI recruitment agencies.",
    "officialUrl": "https://www.selectflorida.org/"
  },
  {
    "id": "city-of-doral",
    "name": "City of Doral (SOUTHCOM & G20 Corridor)",
    "category": "municipal_hub",
    "categoryLabel": "Municipal Hubs",
    "regionId": "south-florida",
    "geography": "Doral, Miami-Dade County (home to SOUTHCOM HQ & Trump National Doral)",
    "domains": [
      "defense_natsec",
      "maritime_ports_logistics",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "The City of Doral anchors U.S. Southern Command (SOUTHCOM), MIA's western air-cargo corridor, and the December 2026 G20 Leaders' Summit venue, while exploring municipal dual-use tech/maker space.",
    "officialUrl": "https://www.cityofdoral.com/"
  },
  {
    "id": "broward-health-memorial",
    "name": "Broward Health & Memorial Healthcare System",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "south-florida",
    "geography": "Broward County (Fort Lauderdale / Hollywood)",
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute"
    ],
    "publicSummary": "Broward Health and Memorial Healthcare System anchor Broward County's clinical delivery network and are expanding healthcare IT and digital modernization under CEO Shane Strum.",
    "officialUrl": "https://www.mhs.net/"
  },
  {
    "id": "portmiami-nap-miami-infra",
    "name": "PortMiami, MIA & NAP of the Americas (South Florida Global Gateway)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "south-florida",
    "geography": "Downtown Miami / Biscayne Bay / Miami-Dade County",
    "domains": [
      "maritime_ports_logistics",
      "defense_natsec",
      "ai_quantum_compute"
    ],
    "publicSummary": "Miami's NAP of the Americas subsea-cable hub, PortMiami deepwater seaport, and MIA (#1 U.S. international freight airport) form Florida's premier physical and digital gateway to the Americas and global markets.",
    "officialUrl": "https://www.miamidade.gov/portmiami/"
  },
  {
    "id": "regional-edos-coalition",
    "name": "Florida Regional EDO Coalition (Beacon Council, JAXUSA, OEP, Tampa Bay EDC, Space Coast EDC, Palm Beach BDB, FGNW)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "south-florida",
    "geography": "Statewide Metro & Regional Footprint (7 major regional EDOs)",
    "domains": [
      "rural_inland_sites",
      "maritime_ports_logistics",
      "space_aerospace",
      "capital_fintech",
      "health_lifesciences"
    ],
    "publicSummary": "Florida's seven major regional EDOs (Beacon Council, JAXUSA, OEP, Tampa Bay EDC, Space Coast EDC, Palm Beach BDB, and Florida's Great Northwest) drive local corporate recruitment across every metro.",
    "officialUrl": "https://www.beaconcouncil.com/"
  },
  {
    "id": "jax-crosswater-mayo",
    "name": "Jacksonville Cluster Anchors (Crosswater Capital, JAXPORT, Mayo Clinic Jax, Mayport/NAS Jax)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "northeast",
    "geography": "Duval & St. Johns Counties (Jacksonville / Ponte Vedra)",
    "domains": [
      "defense_natsec",
      "maritime_ports_logistics",
      "health_lifesciences",
      "capital_fintech"
    ],
    "publicSummary": "Northeast Florida combines JAXPORT, Naval Station Mayport, NAS Jacksonville, Mayo Clinic Jacksonville, UF Jacksonville's $300M campus, and the Crosswater founder/investor network.",
    "officialUrl": "https://www.jaxusa.org/"
  },
  {
    "id": "fl-combatant-commands-sofwerx",
    "name": "Florida Combatant Commands & Defense Innovation Nodes (SOUTHCOM, SOCOM, CENTCOM, SOFWERX, Eglin/Tyndall)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "tampa-bay",
    "geography": "Miami/Doral (SOUTHCOM), Tampa/MacDill (SOCOM & CENTCOM), Ybor (SOFWERX), Panhandle (Eglin, Tyndall, Hurlburt, Pensacola)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "maritime_ports_logistics",
      "ai_quantum_compute"
    ],
    "publicSummary": "Florida uniquely hosts three unified U.S. Combatant Commands (SOUTHCOM, SOCOM, CENTCOM), 20+ major military installations, Gulf/Space Coast test ranges, and SOFWERX.",
    "officialUrl": "https://sofwerx.org/"
  },
  {
    "id": "nucleate-florida-synapse-fvf-fintech",
    "name": "Statewide Ecosystem Connectors (Florida Venture Forum, Nucleate Florida, Synapse Florida, Miami FinTech Club)",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "south-florida",
    "geography": "Statewide Florida (Coral Gables, Tampa, Miami, Orlando)",
    "domains": [
      "capital_fintech",
      "health_lifesciences",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Florida Venture Forum, Nucleate Florida, Synapse Florida, and Miami FinTech Club provide statewide investor, biotech-trainee, and founder connectivity.",
    "officialUrl": "https://flventure.org/"
  },
  {
    "id": "uwf-florida-poly",
    "name": "University of West Florida (UWF) & Florida Polytechnic University",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "panhandle",
    "geography": "Pensacola (UWF) & Lakeland / I-4 Corridor (Florida Poly)",
    "domains": [
      "defense_natsec",
      "ai_quantum_compute",
      "semiconductors_advanced_mfg",
      "workforce_small_biz"
    ],
    "publicSummary": "UWF anchors Northwest Florida's cybersecurity talent and statewide SBDC/APEX network in Pensacola, while Florida Poly in Lakeland is Florida's only 100% STEM public university on the I-4 corridor.",
    "officialUrl": "https://uwf.edu/"
  },
  {
    "id": "leonardo-milton-defense-primes",
    "name": "Florida Defense & Aerospace Prime Anchors (Leonardo Helicopters Milton, Anduril/Florida Defense Tech Ecosystem)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "panhandle",
    "geography": "Milton (Santa Rosa County, Panhandle) + Space Coast / Orlando / South Florida",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Allied defense primes such as Leonardo Helicopters ($65M Milton support center supporting the U.S. Navy TH-73A fleet) demonstrate Northwest Florida's aerospace sustainment and defense FDI pull.",
    "officialUrl": "https://www.leonardocompany.us/"
  },
  {
    "id": "fl-office-military-defense",
    "name": "FloridaCommerce Office of Military and Defense & CareerSource Florida ($40M DOL Grant)",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "north-central",
    "geography": "Tallahassee HQ; statewide across 20-21 military installations & ~80 workforce partners",
    "domains": [
      "defense_natsec",
      "workforce_small_biz",
      "maritime_ports_logistics",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "FloridaCommerce's Office of Military and Defense stewards Florida's $102.6B / 865,000-job defense cluster across 20+ military installations (DIG, DRG, FDSC grants) and is deploying a $40M U.S. DOL defense and shipbuilding apprenticeship grant with CareerSource Florida.",
    "officialUrl": "https://www.floridajobs.org/"
  },
  {
    "id": "triumph-gulf-coast",
    "name": "Triumph Gulf Coast",
    "category": "state_agency_policy",
    "categoryLabel": "Statewide & Manufacturing Networks",
    "regionId": "panhandle",
    "geography": "8 Panhandle counties (Escambia, Santa Rosa, Okaloosa, Walton, Bay, Gulf, Franklin, Wakulla)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg",
      "workforce_small_biz"
    ],
    "publicSummary": "Triumph Gulf Coast deploys Deepwater Horizon settlement funds across eight Northwest Florida counties, anchoring transformative projects including FSU InSPIRE ($98.4M) and Williams International's $1B Okaloosa campus.",
    "officialUrl": "https://www.myfloridatriumph.com/"
  },
  {
    "id": "williams-international-okaloosa",
    "name": "Williams International (Okaloosa Aerospace Manufacturing Campus)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "panhandle",
    "geography": "Shoal River Industrial Park, Okaloosa County (Panhandle, near Eglin AFB)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Williams International broke ground on a planned $1 billion, 1-million-square-foot aviation gas turbine manufacturing campus at Okaloosa County's Shoal River Industrial Park (330+ planned high-tech jobs), backed by Triumph Gulf Coast and Florida Job Growth Grants.",
    "officialUrl": "https://www.williams-int.com/"
  },
  {
    "id": "fl-defense-primes-backbone",
    "name": "Florida Tier-1 Defense & Aerospace Primes (Lockheed Martin, Northrop Grumman, L3Harris, Pratt & Whitney, Sikorsky)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "space-coast",
    "geography": "Orlando & Ocala (Lockheed), Titusville (Lockheed Trident), Melbourne/Palm Bay & St. Augustine (Northrop & L3Harris), West Palm Beach (Pratt & Whitney & Sikorsky)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Tier-1 primes operate massive Florida engineering and manufacturing centers: Lockheed Martin (Orlando, Ocala, Titusville), Northrop Grumman (Melbourne Building 250 + St. Augustine), L3Harris (Melbourne/Palm Bay HQ), and Pratt & Whitney / Sikorsky (West Palm Beach).",
    "officialUrl": "https://www.lockheedmartin.com/"
  },
  {
    "id": "relativity-space-commercial-launch",
    "name": "Space Coast Commercial Launch Primes (SpaceX, Blue Origin, Relativity Space Project Forge)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "space-coast",
    "geography": "Cape Canaveral / Kennedy Space Center / Brevard County",
    "domains": [
      "space_aerospace",
      "defense_natsec",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Florida's Space Coast anchors global orbital launch and rocket manufacturing across SpaceX, Blue Origin, and Relativity Space's July 2026 Project Forge expansion (eligible for up to $134M in Space Florida/FDOT Spaceport Improvement Program co-investment).",
    "officialUrl": "https://www.spaceflorida.gov/news/farnborough-air-show-relativity-space-expands-in-florida"
  },
  {
    "id": "nswc-panama-city-nawctsd-sfda",
    "name": "Federal Warfare & Acquisition Labs (NSWC Panama City, NAWCTSD / PEO STRI Orlando, AFRL Eglin, South FL Defense Corridor)",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "panhandle",
    "geography": "Panama City (NSWC PCD), Orlando (NAWCTSD / PEO STRI), Eglin AFB (AFRL Munitions), South Florida (SOCSOUTH, JIATF South, Homestead ARB, NAS Key West)",
    "domains": [
      "defense_natsec",
      "maritime_ports_logistics",
      "space_aerospace",
      "ai_quantum_compute"
    ],
    "publicSummary": "Beyond its three Combatant Commands, Florida houses major federal RDT&E centers including NSWC Panama City (littoral/unmanned maritime), NAWCTSD/PEO STRI (Orlando simulation/training), AFRL Munitions (Eglin), and South Florida maritime/defense nodes (SOCSOUTH, JIATF South, Homestead ARB, NAS Key West).",
    "officialUrl": "https://www.navsea.navy.mil/Home/Warfare-Centers/NSWC-Panama-City/"
  },
  {
    "id": "lake-nona-medical-city",
    "name": "Lake Nona Medical City (Tavistock, UCF Health/FAA Clinic, GuideWell, Orlando VA)",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "orlando-osceola",
    "geography": "Southeast Orlando, Orange County (adjacent to Orlando International Airport MCO)",
    "domains": [
      "health_lifesciences",
      "space_aerospace",
      "ai_quantum_compute"
    ],
    "publicSummary": "Lake Nona Medical City is a 650-acre master-planned health and life-sciences cluster in Orlando housing UCF College of Medicine (and its new FAA Aerospace Medicine Clinic), HCA UCF Hospital, Orlando VA, UF Research Center, GuideWell Innovation Center, and J&J Human Performance Institute.",
    "officialUrl": "https://www.lakenona.com/medical-city/"
  },
  {
    "id": "bioflorida-fl-health-systems",
    "name": "BioFlorida & Florida Major Clinical Systems (Mayo Clinic Jax, Baptist Health South FL, Orlando Health, Converge Miami)",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "south-florida",
    "geography": "Statewide (Jacksonville, Orlando/Polk, Miami/Coral Gables)",
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute",
      "capital_fintech"
    ],
    "publicSummary": "BioFlorida unites Florida's #2 U.S. medical-device and life-sciences industry (~22% VC CAGR, $1.6B+ NIH base) alongside clinical and wet-lab anchors Mayo Clinic Jacksonville, Baptist Health South Florida, Orlando Health, and Converge Miami (Wexford).",
    "officialUrl": "https://www.bioflorida.com/"
  },
  {
    "id": "fl-quantum-coast-ecosystem",
    "name": "Florida Quantum Capital & Research Cluster (Quantum Coast Capital, Palm Beach BDB/PBSC Quantum Grant, UF FSI, DigitalBridge, ARI)",
    "category": "capital_accelerator",
    "categoryLabel": "Capital & Accelerators",
    "regionId": "south-florida",
    "geography": "Boca Raton / Palm Beach County, Miami (Medina Ventures), & Gainesville (UF FSI)",
    "domains": [
      "ai_quantum_compute",
      "capital_fintech",
      "defense_natsec",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "South Florida and Palm Beach house an emerging quantum capital and workforce cluster uniting Quantum Coast Capital, Medina Ventures, Boca Raton-based DigitalBridge, Palm Beach BDB/PBSC's 2026 federal quantum grant, and UF's Florida Semiconductor Institute.",
    "officialUrl": "https://www.bdb.org/"
  },
  {
    "id": "fl-ports-council-16-seaports",
    "name": "Florida Ports Council & Statewide 16-Seaport Network (Port Tampa Bay, Port Everglades, JAXPORT, Port Canaveral, SeaPort Manatee, etc.)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "south-florida",
    "geography": "Statewide coastal ring: 16 public deepwater seaports",
    "domains": [
      "maritime_ports_logistics",
      "defense_natsec",
      "energy_resiliency",
      "space_aerospace"
    ],
    "publicSummary": "Florida's 16 public deepwater seaports (led by Port Tampa Bay, Port Everglades, JAXPORT, PortMiami, and Port Canaveral) form America's premier hemispheric maritime trade, fuel, space-logistics, and defense gateway.",
    "officialUrl": "https://flaports.org/"
  },
  {
    "id": "fl-subsea-cable-corridor",
    "name": "Florida Subsea Cable Landing Corridor (Miami NAP, Boca Raton, Jacksonville & DC BLOX Palm Coast)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "northeast",
    "geography": "Miami (Equinix MI1), Boca Raton (Telxius/Vodafone), Jacksonville, & Palm Coast / Flagler Beach",
    "domains": [
      "ai_quantum_compute",
      "defense_natsec",
      "energy_resiliency"
    ],
    "publicSummary": "Florida's Atlantic subsea cable landing network spans Miami (NAP of the Americas), Boca Raton (Telxius/Vodafone), Jacksonville, and DC BLOX's new multi-building Palm Coast / Flagler Beach CLS campus opening early 2027.",
    "officialUrl": "https://www.dcblox.com/"
  },
  {
    "id": "duke-energy-fl-sb484-power",
    "name": "Duke Energy Florida & Florida Power/SMR Policy Stack (SB 484 / Florida PSC)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "tampa-bay",
    "geography": "St. Petersburg HQ; serving Central, North & West-Central Florida (35 counties)",
    "domains": [
      "energy_resiliency",
      "rural_inland_sites",
      "ai_quantum_compute"
    ],
    "publicSummary": "Duke Energy Florida operates 12,500 MW of generation serving 2 million customers across 13,000 square miles; its Florida Site Readiness Program has evaluated 66 industrial sites since 2013, landing 13 companies, $773M in capital investment, and 2,875 jobs (including five new 2026 sites in Sumter, Volusia, Dixie, Lafayette, and Madison counties).",
    "officialUrl": "https://www.duke-energy.com/home"
  },
  {
    "id": "mote-marine-blue-economy",
    "name": "Mote Marine Laboratory & Florida Blue Economy Network",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "tampa-bay",
    "geography": "Sarasota (Gulf Coast / Southwest-Tampa Bay bridge)",
    "domains": [
      "ag_blue_economy",
      "defense_natsec",
      "energy_resiliency",
      "health_lifesciences"
    ],
    "publicSummary": "Mote Marine Laboratory in Sarasota anchors independent marine research, aquaculture, marine biotechnology, and coastal-resiliency innovation on Florida's Gulf Coast.",
    "officialUrl": "https://mote.org/"
  },
  {
    "id": "fl-corporate-builders-resiliency",
    "name": "Florida Enterprise & Resiliency Tech Builders (Jabil, Lennar, Ryder, Kind Designs, Blue Frontier, Exowatt, Groundswell)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "south-florida",
    "geography": "St. Petersburg (Jabil), Miami (Lennar, Ryder, Kind Designs, Exowatt), Palm Beach/Broward (Blue Frontier), Melbourne/Space Coast (Groundswell)",
    "domains": [
      "semiconductors_advanced_mfg",
      "energy_resiliency",
      "maritime_ports_logistics",
      "ai_quantum_compute"
    ],
    "publicSummary": "Florida's hard-tech and enterprise backbone spans St. Petersburg-based manufacturing giant Jabil, Miami Fortune 500s Lennar and Ryder, Melbourne's Groundswell Prototype Lab, and scale-ups Exowatt, Kind Designs, and Blue Frontier.",
    "officialUrl": "https://www.jabil.com/"
  },
  {
    "id": "fl-county-edos-policy-allies",
    "name": "Growth-Corridor County EDOs & Policy Catalysts (Pasco EDC, Greater Fort Lauderdale Alliance, CFDC Polk, FL Chamber, JMI, MDIA)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "tampa-bay",
    "geography": "Pasco County (SPEROS host), Broward (GFL Alliance), Polk County (CFDC / Florida Poly), Miami-Dade (MDIA), Tallahassee (FL Chamber & JMI), Gainesville (Cade Museum)",
    "domains": [
      "rural_inland_sites",
      "health_lifesciences",
      "maritime_ports_logistics",
      "capital_fintech",
      "workforce_small_biz"
    ],
    "publicSummary": "High-growth county EDOs (Pasco EDC, CFDC Polk, Greater Fort Lauderdale Alliance), Miami-Dade Innovation Authority (MDIA), Florida Chamber Foundation, and the James Madison Institute drive sub-regional site execution and pro-growth policy.",
    "officialUrl": "https://www.flchamber.com/"
  },
  {
    "id": "fgcu-southwest-fl",
    "name": "Florida Gulf Coast University (FGCU)",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "southwest",
    "geography": "Fort Myers / Five-County Southwest Florida",
    "domains": [
      "workforce_small_biz",
      "health_lifesciences",
      "ag_blue_economy",
      "energy_resiliency"
    ],
    "publicSummary": "Fort Myers public university serving 16,000 students across five Southwest Florida counties with expanding health sciences, bioengineering, and corporate talent pipelines tied to Arthrex and Gartner.",
    "officialUrl": "https://www.fgcu.edu/"
  },
  {
    "id": "arthrex-swfl-medtech",
    "name": "Arthrex & Southwest Florida MedTech Manufacturing Cluster",
    "category": "health_lifesciences",
    "categoryLabel": "Health & Life Sciences",
    "regionId": "southwest",
    "geography": "Naples & Ave Maria (Collier County) / Fort Myers",
    "domains": [
      "health_lifesciences",
      "semiconductors_advanced_mfg",
      "workforce_small_biz"
    ],
    "publicSummary": "Global orthopedic medical-device leader headquartered in Naples with major precision manufacturing facilities in Ave Maria, anchoring high-wage non-seasonal manufacturing in Southwest Florida.",
    "officialUrl": "https://www.arthrex.com/"
  },
  {
    "id": "seaport-manatee",
    "name": "SeaPort Manatee",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "southwest",
    "geography": "Palmetto / Manatee County (Tampa Bay Entrance / SWFL Gateway)",
    "domains": [
      "maritime_ports_logistics",
      "ag_blue_economy",
      "rural_inland_sites"
    ],
    "publicSummary": "Closest U.S. deepwater seaport to the Panama Canal, moving 11M+ tons annually across 126 breakbulk acres and 28 container acres while generating $7.3B in annual economic impact and 42,000+ jobs.",
    "officialUrl": "https://www.seaportmanatee.com/about-us/"
  },
  {
    "id": "swfl-edos-heartland",
    "name": "Southwest Florida & Heartland Economic Development Network (EDC Sarasota, Lee County & Inland Megasites)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "southwest",
    "geography": "Sarasota, Manatee, Charlotte, Lee, Collier & Inland Heartland Counties",
    "domains": [
      "rural_inland_sites",
      "workforce_small_biz",
      "energy_resiliency",
      "ag_blue_economy"
    ],
    "publicSummary": "Regional Southwest Florida and Heartland economic development network pairing AEDO-accredited coastal EDOs with 723-acre I-75 and rail-served technology parks and inland industrial land.",
    "officialUrl": "https://www.edcsarasotacounty.com/about/"
  },
  {
    "id": "jaxusa-partnership",
    "name": "JAXUSA Partnership",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "northeast",
    "geography": "Seven-County Northeast Florida (Baker, Clay, Duval, Flagler, Nassau, Putnam, St. Johns)",
    "domains": [
      "semiconductors_advanced_mfg",
      "maritime_ports_logistics",
      "capital_fintech",
      "defense_natsec",
      "rural_inland_sites"
    ],
    "publicSummary": "Seven-county Northeast Florida regional EDO that has attracted 137K+ jobs and $13.6B in capital investment across two certified megasites, three Class I railroads, two deepwater ports, and 165+ corporate operations centers.",
    "officialUrl": "https://jaxusa.org/about"
  },
  {
    "id": "frcse-nas-jax",
    "name": "Fleet Readiness Center Southeast (FRCSE) & NAS Jacksonville / Mayport Corridor",
    "category": "defense_aerospace_natsec",
    "categoryLabel": "Defense & Aerospace",
    "regionId": "northeast",
    "geography": "Jacksonville (Duval County)",
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg",
      "workforce_small_biz"
    ],
    "publicSummary": "Largest industrial employer in Northeast Florida and Southeast Georgia (~5,000 civilian, military, and contractor personnel; $1B+ annual revenue across 127 acres and 70 buildings) sustaining U.S. Navy combat aircraft and engines.",
    "officialUrl": "https://www.navair.navy.mil/organization/FRCSE"
  },
  {
    "id": "jea-northeast-power",
    "name": "JEA (Jacksonville Municipal Electric & Water Utility)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "northeast",
    "geography": "Duval, Clay & St. Johns Counties (Northeast Florida)",
    "domains": [
      "energy_resiliency",
      "ai_quantum_compute",
      "semiconductors_advanced_mfg"
    ],
    "publicSummary": "Eighth-largest U.S. municipal electric utility serving 510,000+ Northeast Florida customers with ~2,952 MW of generation and 744 circuit-miles of transmission, including 500 kV interconnects to the Georgia grid.",
    "officialUrl": "https://www.jea.com/"
  },
  {
    "id": "jaxport-cecil-corridor",
    "name": "JAXPORT & Cecil Spaceport (Northeast Florida Multimodal Gateway)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "northeast",
    "geography": "Jacksonville (Duval County)",
    "domains": [
      "maritime_ports_logistics",
      "space_aerospace",
      "defense_natsec"
    ],
    "publicSummary": "Northeast Florida's twin maritime and aerospace gateways: JAXPORT (391 container acres, $600M capital program, FTZ #64) paired with Cecil Spaceport, the East Coast's first FAA-licensed horizontal launch spaceport.",
    "officialUrl": "https://www.jaxport.com/"
  },
  {
    "id": "bdb-palm-beach",
    "name": "Business Development Board of Palm Beach County (BDB)",
    "category": "edo_regional",
    "categoryLabel": "Regional EDOs",
    "regionId": "south-florida",
    "geography": "Palm Beach County (Boca Raton to Jupiter and Glades Region)",
    "domains": [
      "capital_fintech",
      "health_lifesciences",
      "defense_natsec",
      "ai_quantum_compute"
    ],
    "publicSummary": "Official AEDO-accredited EDO for Palm Beach County (11,622 jobs and $1B+ CapEx over five years), architect of Wall Street South (250+ financial firms), a 15-municipality expedited permitting ordinance, and the Jupiter bioscience cluster.",
    "officialUrl": "https://bdb.org/"
  },
  {
    "id": "uf-scripps-jupiter",
    "name": "The Herbert Wertheim UF Scripps Institute for Biomedical Innovation & Technology",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "south-florida",
    "geography": "Jupiter (Palm Beach County)",
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute",
      "workforce_small_biz"
    ],
    "publicSummary": "Jupiter biomedical research institute integrated with UF Health ($60M annual budget, $100M Wertheim gift) returning over $7 per public dollar invested, with 59 patent filings in 2025-2026 and robotic high-throughput drug discovery facilities.",
    "officialUrl": "https://wertheim.scripps.ufl.edu/"
  },
  {
    "id": "fau-harbor-branch",
    "name": "FAU Harbor Branch Oceanographic Institute",
    "category": "university_research",
    "categoryLabel": "Universities & Research",
    "regionId": "south-florida",
    "geography": "Fort Pierce / St. Lucie County (Treasure Coast)",
    "domains": [
      "ag_blue_economy",
      "defense_natsec",
      "energy_resiliency",
      "health_lifesciences"
    ],
    "publicSummary": "144-acre Fort Pierce oceanographic and marine-engineering institute (200+ scientists and engineers) leading applied ocean technology, marine biomedical research, aquaculture, and coastal resilience along the Treasure Coast.",
    "officialUrl": "https://www.fau.edu/research/harbor-branch/"
  },
  {
    "id": "port-of-palm-beach",
    "name": "Port of Palm Beach",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "south-florida",
    "geography": "Riviera Beach (Palm Beach County)",
    "domains": [
      "maritime_ports_logistics",
      "workforce_small_biz"
    ],
    "publicSummary": "Riviera Beach landlord seaport moving 2.99M cargo tons and 262,244 TEUs annually across 50 container acres while supporting ~3,000 jobs and direct Caribbean trade.",
    "officialUrl": "https://www.portofpalmbeach.com/"
  },
  {
    "id": "nfmip-columbia-megasite",
    "name": "North Florida Mega Industrial Park (NFMIP)",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "north-central",
    "geography": "Lake City (Columbia County, I-75 / I-10 Crossroads)",
    "domains": [
      "rural_inland_sites",
      "semiconductors_advanced_mfg",
      "maritime_ports_logistics",
      "energy_resiliency"
    ],
    "publicSummary": "2,622-acre single-owner, McCallum Sweeney and CSX Select certified supersite in Lake City entitled for 8M sq ft of industrial development, inside FTZ #64, with FPL 115/230 kV lines and 10-mile access to I-75 and I-10.",
    "officialUrl": "https://nfmip.com/"
  },
  {
    "id": "tampa-electric-peoples-gas",
    "name": "Tampa Electric (TECO) & Peoples Gas",
    "category": "infrastructure_utility",
    "categoryLabel": "Infrastructure, Ports & Power",
    "regionId": "tampa-bay",
    "geography": "Hillsborough, Pasco, Pinellas & Polk Counties (Electric) + Statewide (Peoples Gas)",
    "domains": [
      "energy_resiliency",
      "semiconductors_advanced_mfg",
      "ai_quantum_compute"
    ],
    "publicSummary": "West Central Florida's electric utility serving ~870,000 customers and 92,000 businesses at 99.98% reliability ($3B annual GDP impact), paired with Peoples Gas (350,000+ statewide customers) and Gulfstream pipeline supply.",
    "officialUrl": "https://www.tampaelectric.com/economicdevelopment"
  }
];

export const ECOSYSTEM_CORRIDORS: EcosystemCorridor[] = [
  {
    "id": "play-panhandle-to-miami-natsec-spine",
    "title": "The Statewide Defense & NatSec Spine (Panhandle Testing + Jax Classified + Tampa Commands + Miami Capital)",
    "nodeIds": [
      "fsu-inspire",
      "uf-arns-natsec",
      "usf-tampa",
      "ucf-high-tech-corridor",
      "fl-combatant-commands-sofwerx",
      "portmiami-nap-miami-infra",
      "uwf-florida-poly"
    ],
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg"
    ],
    "theGap": "FSU InSPIRE (Panama City), UF ARNS (Jax), USF/SOCOM (Tampa), UCF SpaceWERX (Orlando), and SOUTHCOM and global capital networks (Miami) each hold one piece of the defense lifecycle (testing, classified labs, R&D contracts, combatant commands, global capital/allies) but operate in regional silos.",
    "ifAlignedUpside": "One integrated Florida Defense Operating System where an allied or U.S. founder connects with defense-tech investors and federal acquisition programs in South Florida, prototypes at USF/SpaceWERX/UF ARNS, qualifies metal/hypersonic/icing hardware at FSU InSPIRE, and fields with SOCOM/SOUTHCOM/Mayport.",
    "economicPrize": "Captures billions in DoD reindustrialization, DIU On-Ramp, Starfleet/federal defense mega-projects, and allied NATO/UK/European defense manufacturing FDI."
  },
  {
    "id": "play-florida-quantum-semiconductor-axis",
    "title": "The Miami-to-Orlando Quantum & Semiconductor Axis",
    "nodeIds": [
      "neocity-osceola",
      "fiu-miami",
      "ucf-high-tech-corridor",
      "um-fau-mdc-south-fl-higher-ed"
    ],
    "domains": [
      "semiconductors_advanced_mfg",
      "ai_quantum_compute"
    ],
    "theGap": "NeoCity has the 200mm fab (SkyWater, being acquired by IonQ), BRIDG defense microelectronics, and Valencia's cleanroom AS degree; FIU has an active IonQ quantum partnership; Miami has Medina Ventures' quantum fund and MDC's massive student base: yet they are marketed separately.",
    "ifAlignedUpside": "Connect IonQ/SkyWater fabrication (NeoCity) + IonQ research (FIU) + quantum capital (Miami) + statewide cleanroom curriculum (Valencia -> MDC) into America's fastest-scaling quantum-and-packaging corridor.",
    "economicPrize": "Follow-on Asian/European semiconductor packaging FDI (building on NeoCity's $500M+ South Korean win) and federal quantum/CHIPS R&D dollars."
  },
  {
    "id": "play-statewide-bio-radiopharma-corridor",
    "title": "The Florida Bio, Radiopharma & Neuro-AI Corridor (Tampa Bay + Jupiter + Lake Nona + South FL)",
    "nodeIds": [
      "moffitt-speros",
      "tampa-general-tmrd",
      "max-planck-florida",
      "uf-gainesville-innovate-ifas",
      "broward-health-memorial",
      "embarc-collective",
      "nucleate-florida-synapse-fvf-fintech"
    ],
    "domains": [
      "health_lifesciences",
      "ai_quantum_compute"
    ],
    "theGap": "SPEROS ($600M oncology/radiopharma), TMRD (clinical + SOCOM dual-use), Max Planck/UF Scripps (neuro/imaging), UF Innovate (Sid Martin), and Broward/Memorial operate independently while Jupiter labs face valleys of death next door to Palm Beach billionaire wealth.",
    "ifAlignedUpside": "Align basic science (Max Planck/UF Scripps/UF) -> incubation (Embarc/Nucleate/Sid Martin) -> clinical & biomanufacturing scale (SPEROS/TMRD/Memorial) -> Palm Beach & Miami private capital.",
    "economicPrize": "Global pharma/radiopharma reshoring CapEx, federal EDA/NIH hub grants, and clinical-system anchor LP commitments."
  },
  {
    "id": "play-amendment3-inland-capex-power",
    "title": "The Post-Amendment 3 Inland CapEx & Power-Abundance Play",
    "nodeIds": [
      "nfedp-north-florida",
      "neocity-osceola",
      "fpl-nextera-35mules",
      "selectflorida-floridacommerce",
      "city-of-doral",
      "babcock-ranch"
    ],
    "domains": [
      "energy_resiliency",
      "rural_inland_sites",
      "semiconductors_advanced_mfg",
      "ai_quantum_compute"
    ],
    "theGap": "Florida captured only $5B in announced CapEx vs. $35B in Georgia and $300B-$500B in LA/TX. Post-Amendment 3, counties (Osceola, rural NFEDP, Doral) face immediate general-fund pressure yet freeze or pass local moratoriums because they lack state ombudsman cover and power/water guardrails.",
    "ifAlignedUpside": "Pair opt-in inland counties (NFEDP, Osceola) + FPL/NextEra power & SMR framework + strict Florida terms (local hiring, zero aquifer drain, community betterment payments) so counties expand their commercial tax base and create $150K-$300K skilled-trades/tech jobs.",
    "economicPrize": "$50B+ in private AI/industrial/energy CapEx and immediate county tax-base relief across inland Florida."
  },
  {
    "id": "play-resident-capital-compact",
    "title": "The Florida Resident Capital Compact (Unlocking $500M+ in Local LPs)",
    "nodeIds": [
      "deepwork-fof",
      "florida-funders",
      "related-ross-wpb",
      "fc100-ambition-accelerated",
      "broward-health-memorial",
      "tampa-general-tmrd"
    ],
    "domains": [
      "capital_fintech",
      "health_lifesciences",
      "defense_natsec"
    ],
    "theGap": "Florida attracted historic private wealth and billionaires, yet local institutions, hospital systems, pensions, and relocated billionaires rarely allocate to Florida venture funds, exporting billion-dollar outcomes (ReliaQuest) to out-of-state LPs.",
    "ifAlignedUpside": "Combine DeepWork's Georgia/Tech Square Ventures Governor-convened institutional LP retreat ($500M+ potential) with Florida Funders' billionaire anchor template (Steve Ross's $40M Palm Beach deal -> $10M x 5 FL funds via FC100).",
    "economicPrize": "$500M+ in domestic Florida venture liquidity with zero legislative mandate or taxpayer giveaway."
  },
  {
    "id": "play-maritime-dib-opportunity-zones",
    "title": "The Florida Maritime & Defense Industrial Base (DIB) OZ Stack",
    "nodeIds": [
      "capzone-northeastern-dibi",
      "portmiami-nap-miami-infra",
      "jax-crosswater-mayo",
      "fsu-inspire",
      "uwf-florida-poly",
      "floridamakes"
    ],
    "domains": [
      "maritime_ports_logistics",
      "defense_natsec",
      "capital_fintech"
    ],
    "theGap": "FloridaCommerce and Northeastern DIBI validated 80+ maritime/DIB Opportunity Zones (including Pensacola's $275M port stack, Tampa, Jax, and Miami), but OZ capital (CapZone) needs local command doors, family-office RIAs, and manufacturer demand to deploy.",
    "ifAlignedUpside": "Channel private tax-advantaged OZ equity straight into shipyard, autonomous maritime, and defense manufacturing sites across Pensacola, Jacksonville, Tampa, and PortMiami.",
    "economicPrize": "Hundreds of millions in private OZ industrial real estate capital aligned with Navy/Coast Guard/maritime autonomy surge."
  },
  {
    "id": "play-aerospace-talent-to-orbit",
    "title": "The Aerospace & Space Coast-to-Panhandle Talent-to-Test Corridor",
    "nodeIds": [
      "space-florida",
      "embry-riddle",
      "ucf-high-tech-corridor",
      "fsu-inspire",
      "leonardo-milton-defense-primes",
      "veterans-florida"
    ],
    "domains": [
      "space_aerospace",
      "defense_natsec",
      "workforce_small_biz"
    ],
    "theGap": "Florida dominates orbital launch at Cape Canaveral, aviation talent at Embry-Riddle, SpaceWERX at UCF, and flight/hypersonic/icing testing in the Panhandle (Eglin/Tyndall/FSU InSPIRE/Leonardo Milton), yet markets each region independently.",
    "ifAlignedUpside": "Sell global space/aerospace OEMs and VCs one end-to-end Florida stack: Space Florida conduit financing + ERAU/UCF/Veterans Florida talent + Panhandle flight/hypersonic/icing test + Cape Canaveral launch.",
    "economicPrize": "Next-gen satellite, hypersonic, eVTOL, and commercial space manufacturing HQs (plus allied UK/Japan/Italy/Israel space FDI)."
  },
  {
    "id": "play-smbs-to-govcon-export-onramp",
    "title": "The 67-County Main Street-to-GovCon & Export On-Ramp",
    "nodeIds": [
      "florida-sbdc-apex",
      "floridamakes",
      "veterans-florida",
      "selectflorida-floridacommerce",
      "fsu-inspire",
      "uf-gainesville-innovate-ifas"
    ],
    "domains": [
      "workforce_small_biz",
      "defense_natsec",
      "semiconductors_advanced_mfg",
      "ag_blue_economy"
    ],
    "theGap": "Florida SBDC/APEX (40+ offices, tight budgets), FloridaMakes, Veterans Florida, UF/IFAS (67 counties), and SelectFlorida EMPs all serve Florida small businesses and manufacturers across 67 counties with overlapping rosters and disconnected funnels.",
    "ifAlignedUpside": "One seamless pipeline taking small Florida manufacturers and veteran founders from APEX procurement prep + FloridaMakes AI/CMMC modernization -> FSU InSPIRE DoD qualification -> Army xTech / SelectFlorida export missions.",
    "economicPrize": "Higher SMB federal/DoD contract win rates and export-driven wage growth in every county (not just Miami/Tampa/Orlando)."
  },
  {
    "id": "play-8-region-ambition-accelerated-grid",
    "title": "Expanding Ambition Accelerated from 4 Nodes to an 8-Region Florida Innovation Grid",
    "nodeIds": [
      "fc100-ambition-accelerated",
      "embarc-collective",
      "babcock-ranch",
      "related-ross-wpb",
      "fsu-inspire",
      "jax-crosswater-mayo",
      "neocity-osceola",
      "tampa-bay-wave"
    ],
    "domains": [
      "capital_fintech",
      "defense_natsec",
      "health_lifesciences",
      "energy_resiliency",
      "semiconductors_advanced_mfg"
    ],
    "theGap": "Ambition Accelerated currently covers 4 strong nodes (Miami Defense/Dual-Use, Palm Beach FinTech, Babcock Resiliency, Tampa Life Sciences), leaving the Panhandle (aero/maritime), Jacksonville (naval/AI), Central/Space Coast (space/semiconductors), and rural North FL unanchored.",
    "ifAlignedUpside": "Add Panhandle Aero/Maritime (FSU InSPIRE), Northeast Naval/AI (UF ARNS/Crosswater), and Central Space/Semiconductors (NeoCity/UCF/Space Florida) so every region has a specialized vertical lane with zero duplication.",
    "economicPrize": "Multi-region federal EDA / NSF / DoD grants (applying Tampa Bay Wave's 5-EDA-grant mastery statewide)."
  },
  {
    "id": "play-panhandle-propulsion-littoral-powerhouse",
    "title": "The Panhandle Propulsion, Hypersonic & Littoral Defense Powerhouse (Triumph Gulf Coast + FSU InSPIRE + Williams $1B + NSWC + Leonardo)",
    "nodeIds": [
      "fsu-inspire",
      "triumph-gulf-coast",
      "williams-international-okaloosa",
      "nswc-panama-city-nawctsd-sfda",
      "leonardo-milton-defense-primes",
      "uwf-florida-poly",
      "fl-office-military-defense"
    ],
    "domains": [
      "defense_natsec",
      "space_aerospace",
      "semiconductors_advanced_mfg"
    ],
    "theGap": "The Panhandle already houses Eglin/Tyndall/Hurlburt/NSWC Panama City, Triumph Gulf Coast ($1.5B), Williams International ($1B), FSU InSPIRE ($98.4M + St. Joe 23 acres), Leonardo Milton ($65M), and UWF Cyber: yet operates largely invisible to global defense investors and South Florida capital.",
    "ifAlignedUpside": "Package the 8-county Triumph Gulf Coast corridor as America's premier off-base propulsion, metal-additive, hypersonic, icing, and littoral-autonomy manufacturing & test belt, fed by $40M DOL apprenticeships and connected straight to Miami/DC defense VCs.",
    "economicPrize": "Follow-on Tier-1/Tier-2 aerospace & unmanned-systems manufacturing factories plus Phase 2/3 state & federal test-range funding."
  },
  {
    "id": "play-subsea-cables-to-inland-ai-capex",
    "title": "Keeping the Value Inside the Cables: Atlantic Subsea Landings (Miami/Boca/Palm Coast/Jax) -> SB 484 Powered Inland CapEx",
    "nodeIds": [
      "fl-subsea-cable-corridor",
      "portmiami-nap-miami-infra",
      "fpl-nextera-35mules",
      "duke-energy-fl-sb484-power",
      "nfedp-north-florida",
      "neocity-osceola",
      "fl-corporate-builders-resiliency"
    ],
    "domains": [
      "ai_quantum_compute",
      "energy_resiliency",
      "rural_inland_sites"
    ],
    "theGap": "Florida lands the Western Hemisphere's subsea fiber cables across Miami, Boca Raton, Jacksonville, and DC BLOX's new Palm Coast CLS (early 2027), yet watches hundreds of billions in AI/data-center CapEx flow north to Georgia, Virginia, and Texas while Florida counties struggle with post-Amendment 3 budgets.",
    "ifAlignedUpside": "Use Florida's enacted SB 484 ratepayer shield (50 MW+ loads fund 100% of new generation/grid) + FPL/Duke/SMR power planning + Exowatt modular power + opt-in inland sites (NFEDP, Keystone Airpark, Osceola with community betterment payments) to capture AI/industrial CapEx strictly on Florida's terms.",
    "economicPrize": "$50B+ in private digital/energy infrastructure CapEx and immediate property-tax-base expansion for rural and inland counties."
  },
  {
    "id": "play-power-and-megasite-speed-stack",
    "title": "The Statewide Shovel-Ready Power & Megasite Speed Stack (FPL + Duke + JEA + TECO + 30-Day Permits)",
    "nodeIds": [
      "fpl-nextera-35mules",
      "duke-energy-fl-sb484-power",
      "jea-northeast-power",
      "tampa-electric-peoples-gas",
      "nfmip-columbia-megasite",
      "jaxusa-partnership",
      "bdb-palm-beach",
      "swfl-edos-heartland"
    ],
    "domains": [
      "energy_resiliency",
      "rural_inland_sites",
      "semiconductors_advanced_mfg",
      "ai_quantum_compute"
    ],
    "theGap": "FPL (25,000+ Florida First Site acres, Crawford Diamond 100 MW / 30-day permit, NFMIP 2,622 acres, FL Gulf Coast Tech Park 723 acres), Duke Energy (66 evaluated sites, $773M landed), JEA (500 kV Georgia interconnect), TECO, and Palm Beach BDB (15-city expedited permitting) each maintain strong site-readiness programs in separate utility and county silos.",
    "ifAlignedUpside": "One transparent statewide Speed-to-Power and Speed-to-Permit storefront showing industrial and defense builders exact megawatts, transmission voltage, dual-rail frontage, and 30-day permitting tracts across all eight regions.",
    "economicPrize": "Directly addresses Florida's $1B+ industrial CapEx gap (5 of 287 U.S. megaprojects since 2022) without bloated upfront cash handouts, matching what defense factories like Hadrian cited when choosing sites on power, permits, and speed."
  },
  {
    "id": "play-blue-economy-and-medtech-ring",
    "title": "The Coastal Blue Economy & Biomedical Discovery Ring (Mote + Harbor Branch + UF Scripps + Max Planck + Arthrex + SPEROS)",
    "nodeIds": [
      "mote-marine-blue-economy",
      "fau-harbor-branch",
      "uf-scripps-jupiter",
      "max-planck-florida",
      "arthrex-swfl-medtech",
      "fgcu-southwest-fl",
      "moffitt-speros"
    ],
    "domains": [
      "ag_blue_economy",
      "health_lifesciences",
      "semiconductors_advanced_mfg",
      "workforce_small_biz"
    ],
    "theGap": "Coastal research institutes (Mote Marine, FAU Harbor Branch), Jupiter drug discovery (UF Scripps >$7-to-$1 ROI, Max Planck), and Southwest Florida medtech manufacturing (Arthrex, FGCU) operate on opposite coasts with minimal shared commercialization or venture visibility.",
    "ifAlignedUpside": "One cross-peninsula Florida Blue Economy and Biomedical Ring linking marine biotech, autonomous ocean engineering, drug discovery, clinical oncology (SPEROS and TMRD), and precision surgical manufacturing.",
    "economicPrize": "Captures NOAA and Navy ocean-tech funding, NIH biomedical translation grants, and coastal life-sciences venture formation inside Florida."
  }
];
