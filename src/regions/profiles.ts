export type RegionalSource = { label: string; url: string; asOf: string };
export type RegionalEntry = { name: string; detail: string; source: RegionalSource };
export type RegionalProject = RegionalEntry & { status: "Construction announced" | "Funding awarded" | "Opened" | "Planned"; milestone: string };
export type RegionalProfile = {
  id: string; title: string; description: string; read: string; watch: string;
  employers: RegionalEntry[]; research: RegionalEntry[]; projects: RegionalProject[];
  reviewedAt: string;
};

const blue = { label: "Blue Origin · LC-36B construction", url: "https://www.blueorigin.com/news/returning-launch-complex-36-to-two-pads", asOf: "2026-08-12" };
const engine = { label: "Florida Semiconductor Engine · Phase 2", url: "https://semiconductorengine.org/florida-semiconductor-engine-advances-to-phase-2-with-up-to-45m-in-nsf-funding-to-accelerate-commercialization-and-growth/", asOf: "2026-03-23" };
const moffitt = { label: "Moffitt · Speros now open", url: "https://www.moffitt.org/for-healthcare-professionals/clinical-perspectives/clinical-perspectives-story-archive/moffitt-at-speros-outpatient-center/", asOf: "2026-02-09" };
const fiu = { label: "FIU · Campus construction update", url: "https://news.fiu.edu/2026/fiu-in-the-future-new-buildings-under-construction-to-support-growth-and-innovation", asOf: "2026-10-20" };
const mayo = { label: "Mayo Clinic · Jacksonville campus buildings", url: "https://www.mayoclinic.org/patient-visitor-guide/florida/campus-buildings-maps", asOf: "2026-12-12" };
const danfoss = { label: "Danfoss · Tallahassee factory opening", url: "https://www.danfoss.com/en-us/about-danfoss/news/cf/danfoss-turbocor-holds-grand-opening-ceremony-for-new-turbocor-facility-in-tallahassee/", asOf: "2024-05-30" };
const uf = { label: "UF · AI year in review", url: "https://news.ufl.edu/2026/07/ai-year-in-review/", asOf: "2026-07" };
const ihmc = { label: "IHMC · Innovation in Action", url: "https://www.ihmc.us/innovation-in-action/", asOf: "2026-12-12" };
const fgcu = { label: "FGCU · Regional partnerships annual report", url: "https://www.fgcu.edu/about/officeofthepresident/annual-report/elevate-partnerships-for-regional-impact", asOf: "2026-12-12" };

// Public editorial research only. Review dates do not change the underlying milestone dates.
export const REGIONAL_PROFILES: RegionalProfile[] = [
  {
    id: "space-coast", title: "Space Coast", reviewedAt: "2026-12-12",
    description: "Rockets are built and launched in Brevard County, which also has a working cargo port.",
    read: "Most of the economic value of a launch comes from the work before and between missions: manufacturing, testing, maintenance, and supplier services. Kennedy Space Center, the commercial launch sites, and Port Canaveral are all here. The question is how much of that work stays with Florida firms and workers as launch capacity grows.",
    watch: "Follow construction and commissioning at LC-36B, then hiring and supplier contracts. A pad under construction is not yet additional operating launch capacity.",
    employers: [{ name: "Blue Origin", detail: "New Glenn launch operations and additional launch infrastructure at Cape Canaveral. The company's August 2026 announcement describes a substantial Florida workforce and supplier network; neither is a Brevard-wide employment total.", source: blue }],
    research: [{ name: "Kennedy Space Center", detail: "NASA's multi-user spaceport combines launch infrastructure with research, engineering, and technology development for government and commercial missions.", source: { label: "NASA · Kennedy Space Center", url: "https://www.nasa.gov/kennedy/", asOf: "2026-12-12" } }],
    projects: [{ name: "Launch Complex 36B", status: "Construction announced", milestone: "August 12, 2026", detail: "Blue Origin reports construction of LC-36B and supporting infrastructure for New Glenn. The announcement also describes a vertical integration facility and a payload processing facility. These are expansion plans and construction activity, not completed launch capacity.", source: blue }],
  },
  {
    id: "orlando-osceola", title: "Orlando–Osceola", reviewedAt: "2026-12-12",
    description: "Osceola County has a semiconductor facility at NeoCity, and Orlando is a center for simulation research.",
    read: "NeoCity gives semiconductor companies access to physical facilities, while UCF's simulation research provides a separate concentration of engineering expertise. The Florida Semiconductor Engine adds a way to turn research into products and training programs. Together they give the region industries beyond tourism. Funding commitments alone do not show commercial sales or lasting jobs.",
    watch: "Track Phase 2 funding obligations, company participation, technician training, and products reaching customers. Keep the Engine's statewide footprint separate from Orange and Osceola county statistics.",
    employers: [{ name: "SkyWater Florida", detail: "NeoCity identifies SkyWater Florida as the operator of the Center for Neovation, with microelectronics research and advanced packaging capabilities.", source: { label: "Osceola County · NeoCity current innovation", url: "https://www.neocityfl.com/current-innovation/", asOf: "2026-12-12" } }],
    research: [{ name: "UCF Institute for Simulation & Training", detail: "UCF's research in modeling, simulation, and training is used in defense and other technical fields.", source: { label: "UCF · Institute for Simulation & Training", url: "https://www.ist.ucf.edu/", asOf: "2026-12-12" } }],
    projects: [{ name: "Florida Semiconductor Engine, Phase 2", status: "Funding awarded", milestone: "March 23, 2026", detail: "The Engine announced advancement to Phase 2, with up to $15 million annually for three years, or up to $45 million. That ceiling is conditional program funding, not a statement that the full amount has been spent or invested in a single plant.", source: engine }],
  },
  {
    id: "tampa-bay", title: "Tampa Bay", reviewedAt: "2026-12-12",
    description: "Tampa Bay's economy includes cancer research at Moffitt, defense technology work at SOFWERX, and Port Tampa Bay.",
    read: "Moffitt and USF do specialized care and research and turn some of it into companies. SOFWERX connects technology firms with what Special Operations Forces need, and Port Tampa Bay serves manufacturers and distributors. Tampa Bay's technology work is spread across several employers, and each one needs technical workers, suppliers, and professional services.",
    watch: "The outpatient center and the proton center are open. Watch for new research tenants, supplier contracts, and hiring as Moffitt builds out the rest of Speros.",
    employers: [{ name: "Moffitt Cancer Center", detail: "A clinical and research employer with an expanded presence in Pasco County. Its Speros outpatient center is serving patients.", source: moffitt }],
    research: [{ name: "USF Research & Innovation", detail: "Technology transfer and USF CONNECT support commercialization and early-stage businesses, including the Tampa Bay Technology Incubator.", source: { label: "University of South Florida · Research", url: "https://www.usf.edu/research-innovation/innovation-commercialization/usf-connect/tampa-bay-tech-incubator/index.aspx", asOf: "2026-12-12" } }],
    projects: [
      { name: "Moffitt Speros Outpatient Center", status: "Opened", milestone: "Operating by February 9, 2026", detail: "Moffitt confirmed that its outpatient center in Pasco County was seeing patients in February.", source: moffitt },
      { name: "Richard M. Schulze Family Foundation Proton Center", status: "Opened", milestone: "Opening reported July 28, 2026", detail: "Moffitt opened the proton center at its Speros outpatient facility. The wider campus has its own construction timeline.", source: { label: "Moffitt · Proton center opening", url: "https://www.moffitt.org/endeavor/archive/moffitt-cancer-center-celebrates-opening-of-proton-therapy-center-at-speros", asOf: "2026-07-28" } },
    ],
  },
  {
    id: "south-florida", title: "South Florida", reviewedAt: "2026-12-12",
    description: "Miami-Dade, Broward, and Palm Beach trade with the world through their ports, and FIU and FAU add university research.",
    read: "South Florida's ports and logistics companies connect the region to customers abroad. FIU's engineering buildings and the Research Park at FAU add space for research and new companies. The question is whether those connections lead to products developed here, specialized services, and well-paid jobs, on top of the region's long-standing role in moving goods and capital.",
    watch: "Track how research facilities are used by faculty, students, and companies. Keep FIU's completed first innovation building separate from the proposed second phase.",
    employers: [{ name: "Ryder System", detail: "The logistics and transportation company has its corporate headquarters in Coral Gables.", source: { label: "Ryder · Corporate contact information", url: "https://www.ryder.com/en-us/contact-us", asOf: "2026-12-12" } }],
    research: [{ name: "FIU Innovation Complex", detail: "Phase I's engineering and computing classrooms and laboratories opened for classes in 2025. FIU's October 2026 update describes plans for a second phase with additional research space.", source: fiu }],
    projects: [{ name: "FIU Innovation Complex, Phase II", status: "Planned", milestone: "Plans described October 20, 2026", detail: "FIU describes a proposed building of more than 77,000 square feet, including wet and dry laboratories. Only the first building is open for classes.", source: fiu }],
  },
  {
    id: "northeast", title: "Jacksonville & Northeast Florida", reviewedAt: "2026-12-12",
    description: "Jacksonville is home to FIS, Mayo Clinic's Florida campus, and JAXPORT.",
    read: "FIS, Mayo Clinic, and JAXPORT bring different forms of outside demand into Northeast Florida. Financial technology needs technical and professional services. Complex medical care supports clinical research and specialized suppliers. The port connects the region to goods markets. The mix matters because Northeast Florida's economy is wider than its freight network.",
    watch: "The building is open, and Mayo is adding its planned treatments in stages.",
    employers: [
      { name: "FIS", detail: "The financial technology company lists its Jacksonville address at 347 Riverside Avenue and supplies technology for banking, payments, and investing.", source: { label: "FIS · Corporate contact information", url: "https://www.fisglobal.com/contact-us", asOf: "2026-12-12" } },
      { name: "Mayo Clinic in Florida", detail: "Mayo's Jacksonville campus provides complex care and research. The Duan Family Building expands cancer-care facilities within that campus.", source: mayo },
    ],
    research: [{ name: "Mayo Clinic cancer-care campus", detail: "Mayo's Jacksonville campus combines patient care, clinical research, and specialized facilities.", source: mayo }],
    projects: [{ name: "Duan Family Building", status: "Opened", milestone: "2025 opening; treatment phases follow", detail: "Mayo announced the building opening in June 2025; its current campus guide dates the opening to July. The announcement separately scheduled proton therapy for 2027 and carbon ion therapy for 2028. Those treatments are counted here once they start.", source: { label: "Mayo Clinic · Duan Family Building opening", url: "https://newsnetwork.mayoclinic.org/discussion/mayo-clinic-takes-the-next-step-in-making-heavy-particle-therapy-available-in-the-western-hemisphere-for-patients-with-aggressive-cancers/", asOf: "2025-06-11" } }],
  },
  {
    id: "north-central", title: "Gainesville & Tallahassee", reviewedAt: "2026-12-12",
    description: "Gainesville has UF's supercomputer and startup incubators. Tallahassee has the National MagLab and a Danfoss compressor plant.",
    read: "UF's supercomputer and startup programs and Tallahassee's MagLab give companies tools that few could build for themselves. Danfoss Turbocor makes compressors in Tallahassee. These assets help move research into companies and create technical jobs. Gainesville and Tallahassee are still two separate labor markets.",
    watch: "Look for research translated into licensed technology, growing firms, and production. Gainesville and Tallahassee remain separate local economies, and their county figures are shown separately below.",
    employers: [{ name: "Danfoss Turbocor", detail: "Danfoss manufactures oil-free, magnetic-bearing compressors in Tallahassee. Its 2024 factory expansion added 145,000 square feet and was described as doubling manufacturing capacity.", source: danfoss }],
    research: [{ name: "UF HiPerGator", detail: "UF's 2025-2026 review reports completion of the fourth-generation supercomputer installation in September 2025, providing shared computing capacity for research and teaching.", source: uf }],
    projects: [
      { name: "HiPerGator fourth-generation installation", status: "Opened", milestone: "Installation completed September 2025", detail: "UF reports that students, faculty, and staff are using the upgraded system. It gives researchers computing power. It is not commercial data-center capacity.", source: uf },
      { name: "Danfoss Turbocor factory expansion", status: "Opened", milestone: "May 29, 2024", detail: "Danfoss opened the $62 million expansion in May 2024. The company said it doubled local manufacturing capacity. Actual output depends on orders and staffing.", source: danfoss },
    ],
  },
  {
    id: "panhandle", title: "Northwest Florida & the Panhandle", reviewedAt: "2026-12-12",
    description: "Pensacola has IHMC's robotics research and a large Navy Federal campus, in a region built around its military bases.",
    read: "IHMC connects robotics and artificial intelligence with research on human performance. Navy Federal's Pensacola operations add a separate concentration of financial-services employment. Together they show why the region should be judged on its research and its established employers, and on more than tourism and defense.",
    watch: "Follow research awards and applied work at IHMC alongside private-sector hiring. Pensacola examples do not describe every community across the Panhandle.",
    employers: [{ name: "Navy Federal Credit Union", detail: "Navy Federal's corporate fact sheet lists 8,500 Pensacola employees. This is the institution's reported location count, not total financial-services employment in Escambia County.", source: { label: "Navy Federal · Corporate fact sheet", url: "https://www.navyfederal.org/about/corporate-fact-sheet.html", asOf: "2026-12-12" } }],
    research: [{ name: "Institute for Human & Machine Cognition", detail: "The Pensacola institute brings together robotics, computing, and human-performance research. Its research infrastructure includes the Levin Center and the Healthspan, Resilience and Performance complex.", source: ihmc }],
    projects: [{ name: "IHMC Healthspan, Resilience & Performance Complex", status: "Opened", milestone: "June 2024", detail: "IHMC reported the opening of its $40 million biomedical research complex in Pensacola in June 2024.", source: { label: "IHMC · Biomedical complex opening", url: "https://www.ihmc.us/news20240611/", asOf: "2024-06-11" } }],
  },
  {
    id: "southwest", title: "Southwest Florida", reviewedAt: "2026-12-12",
    description: "Arthrex makes medical devices in Collier County, and FGCU's Water School studies the region's water.",
    read: "Arthrex connects medical-device development and manufacturing with surgeon education. FGCU's Water School addresses environmental systems that affect communities and businesses across Southwest Florida. They are different kinds of assets. Arthrex supports specialized production, and the Water School builds knowledge the region needs to manage its water. Both show a Southwest Florida economy that is more than residential growth.",
    watch: "Follow FGCU's Babcock Ranch project from funding through construction and opening. The planned institute is in Charlotte County, separate from the university's existing Lee County campus.",
    employers: [{ name: "Arthrex", detail: "The medical-device company lists its global headquarters in Naples, manufacturing in Ave Maria, and a logistics center in Fort Myers. Together those sites cover product development, production, distribution, and medical education.", source: { label: "Arthrex · Corporate locations", url: "https://careers.arthrex.com/NorthAmerica/content/Locations/?locale=en_US", asOf: "2026-12-12" } }],
    research: [{ name: "FGCU Water School", detail: "Research addresses freshwater and coastal systems, ecosystem health, restoration, and related environmental questions in Southwest Florida.", source: { label: "FGCU · The Water School", url: "https://www.fgcu.edu/thewaterschool/", asOf: "2026-12-12" } }],
    projects: [{ name: "FGCU at Babcock Ranch", status: "Planned", milestone: "First-phase funding in the 2025–2026 state budget", detail: "FGCU reports $21.7 million in state support for the first phase of a planned 125,000-square-foot learning, research, and outreach institute in Charlotte County. This is planned capacity, not an open campus.", source: fgcu }],
  },
];

export function regionalPath(id: string, base = "/"): string { return `${base}regions/${id}/`; }
export function regionIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/regions\/([a-z-]+)\/?$/);
  return match && REGIONAL_PROFILES.some((profile) => profile.id === match[1]) ? match[1] : null;
}
