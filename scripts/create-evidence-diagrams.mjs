import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

// Original charts composed of text and geometric shapes. No external imagery.
const asset = (name, category) => fileURLToPath(new URL(`../src/assets/${category}/${name}.png`, import.meta.url));
const text = (x, y, content, size = 34, color = '#20392c', weight = 400) => `<text x="${x}" y="${y}" font-family="Arial, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}">${content}</text>`;
const rect = (x, y, w, h, fill, radius = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`;
const chart = async (name, label, title, subtitle, body, source, category = 'health') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">${rect(0,0,1200,800,'#f6f4eb',0)}${rect(0,0,1200,12,'#365e44',0)}${text(64,66,label,23,'#586f5d',700)}${text(64,130,title,49,'#20392c',700)}${text(64,179,subtitle,28)}${body}${rect(64,700,1072,2,'#c5d0bb',0)}${text(64,748,source,23,'#526154')}</svg>`;
  await sharp(Buffer.from(svg)).png().toFile(asset(name, category));
};
const nutrition = [
  {label:'White button, raw',fiber:1.0,protein:3.09},
  {label:'Portobello, raw',fiber:1.3,protein:2.11},
  {label:'White button, boiled',fiber:2.2,protein:2.17},
];
await chart('mushroom-nutrition-data-chart','NUTRITION REFERENCE','Fiber and protein in mushrooms','Grams per 100 g; USDA reference samples',
  nutrition.map(({label,fiber,protein},i)=>{const y=240+i*140;return `${text(64,y,label,30,'#20392c',700)}${rect(64,y+18,fiber*210,28,'#467653')}${text(76+fiber*210,y+42,`${fiber.toFixed(1)} g fiber`,25)}${rect(64,y+58,protein*210,28,'#a87943')}${text(76+protein*210,y+82,`${protein.toFixed(2)} g protein`,25)}`;}).join(''),
  'USDA SR28 • NDB 11260, 11265, 11261 • Separate raw and boiled records');
const steps = (items) => items.map(([heading,detail],i)=>{const y=230+i*145;return `${rect(64,y,1072,112,'#e2eadc')}${text(94,y+39,heading,31,'#20392c',700)}${text(94,y+80,detail,27)}`;}).join('');
await chart('mushrooms-vitamin-d-evidence-chart','NUTRIENT EVIDENCE','Vitamin D in mushrooms','A product-specific evidence chain',steps([
  ['UV exposure','Can convert mushroom ergosterol to vitamin D2.'],
  ['Read the nutrition label','Check the amount per serving for the actual product.'],
  ['Clinical limits','Food contribution does not establish deficiency treatment.'],
]),'Sources: NIH Office of Dietary Supplements; trial PMID 21540874');
await chart('medicinal-mushroom-safety-evidence-chart','SUPPLEMENT SAFETY','Assess the exact product','A worksheet for discussing risk with a health professional',steps([
  ['Record the exposure','Label, ingredients, dose, lot, other medicines and supplements.'],
  ['Screen with a clinician or pharmacist','Individual interaction and safety questions require the exact label.'],
  ['If an adverse reaction occurs','Stop use, seek medical care or advice, report to FDA.'],
]),'Sources: FDA 101 Dietary Supplements; FDA adverse-event reporting');
await chart('mushrooms-weight-management-evidence-chart','HUMAN STUDY CONTEXT','Two different study questions','Mushroom substitution and food intake research',steps([
  ['10-day crossover study','Fullness ratings; no overall energy intake difference.'],
  ['One-year substitution trial','Mushrooms replaced red meat in a broader dietary program.'],
  ['Interpretation','Study results apply to the tested eating pattern.'],
]),'Sources: PMID 28647383; Poddar et al., Appetite (2013)');
await chart('amanita-safety-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Suspected Amanita','Observation only — no specimen photo',steps([
  ['Record the whole base','Veil remnants can differ by species or be lost.'],
  ['Keep identity unresolved','Color, ring or one photograph cannot establish safety.'],
  ['Possible ingestion','Seek immediate poison-center or emergency guidance.'],
]),'Sources: CDC MMWR 75(20); NAMA mushroom poisoning syndromes','identification');
await chart('morel-safety-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Morel-like mushrooms','Observation only — no specimen photo',steps([
  ['Record attachment and section','Pits, folds and internal structure are comparison evidence.'],
  ['Reject uncertain specimens','Cooking or drying cannot clear suspected false morels.'],
  ['True morels also require care','CDC linked raw or undercooked morels to severe illness.'],
]),'Sources: CDC MMWR 73(10); NAMA mushroom poisoning syndromes','identification');
await chart('chanterelle-safety-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Orange mushroom lookalikes','Observation only — no specimen photo',steps([
  ['Record the fertile surface','Blunt folds and blade-like gills differ in structure.'],
  ['Record growth and substrate','Wood, buried roots and clusters are important clues.'],
  ['No visual food clearance','Suspected poison exposure needs prompt professional help.'],
]),'Sources: MushroomExpert Omphalotus illudens; NAMA poisoning syndromes','identification');
await chart('edible-lookalike-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Lookalike evidence record','Observation only — no specimen photo',steps([
  ['Collect independent observations','Cap, fertile surface, intact base, substrate and region.'],
  ['Record conflicts and missing details','A photograph or single character cannot clear a specimen.'],
  ['Stop the food decision','Seek qualified local examination of the whole collection.'],
]),'Source: National Capital Poison Center wild mushroom guidance','identification');
await chart('identification-safety-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Identification safety checklist','Observation only — no specimen photo',steps([
  ['Keep the evidence complete','Photographs and separate, labelled complete specimens.'],
  ['Require in-person identification','Local expert examination of every intended specimen.'],
  ['If poisoning is suspected','Contact poison control promptly; do not wait for symptoms.'],
]),'Sources: CDC MMWR 70(10); National Capital Poison Center','identification');
await chart('oyster-mushroom-nutrition-evidence-chart','USDA FOOD COMPOSITION','Raw oyster mushrooms','NDB 11987 • raw edible portion',steps([
  ['100 g reference sample','33 kcal • 3.31 g protein • 2.30 g fiber'],
  ['86 g sliced cup','Approximately 28 kcal • 2.85 g protein • 1.98 g fiber'],
  ['For a prepared recipe','Record raw mass, added ingredients and cooked yield.'],
]),'Source: USDA SR28 NDB 11987, report pages 1006 and 1008');
await chart('cooked-raw-mushroom-yield-chart','ILLUSTRATIVE MASS BALANCE','Compare cooking by yield','Example calculation • illustrative quantities',steps([
  ['300 g raw batch','Starting edible mushroom weight.'],
  ['180 g cooked batch','Yield factor = 180 / 300 = 0.60.'],
  ['100 g cooked portion','Represents about 167 g starting mass; retention varies.'],
]),'Example arithmetic only; not a measured nutrient retention study');
await chart('mushroom-identification-observation-chart','FIELD SAFETY • CONCEPT DIAGRAM','Build an observation record','Observation only — no specimen photo',steps([
  ['Before moving the specimen','Document habitat, substrate, grouping, date and scale.'],
  ['Keep the complete material','Record underside, stem base and missing characteristics.'],
  ['Verify with local expertise','Photographs and apps cannot establish food safety.'],
]),'Sources: Kentucky Forestry FORFS 24-10; Montana State Schutter Lab','identification');
await chart('reishi-clinical-evidence-chart','CLINICAL EVIDENCE • REISHI','What the reviews establish','Product-specific research, with limited certainty',steps([
  ['Cochrane: 5 trials, 373 participants','Evidence did not support first-line cancer use.'],
  ['2025 GRADE review: 17 trials, 971 participants','Certainty was very low across all outcomes.'],
  ['Safety boundary','Discuss supplements with the treating clinical team.'],
]),'Sources: Cochrane CD007731; Food Science &amp; Nutrition e70423');
await chart('turkey-tail-clinical-evidence-chart','CLINICAL EVIDENCE • TURKEY TAIL','What did the trial study?','Named interventions in specific treatment settings',steps([
  ['PSK in Japan','A defined product studied alongside conventional cancer care.'],
  ['PSP and other extracts','Different preparations require separate evidence.'],
  ['Retail products and foraged material','No equivalence or self-treatment conclusion follows.'],
]),'Sources: NCI Medicinal Mushrooms PDQ; Fritz et al. systematic review');

await chart('bolete-documentation-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Document a bolete','Observation only — no specimen photo',steps([
  ['Record the underside and stem','Photograph pore surface, complete base, and habitat.'],
  ['Time any staining observation','Record location and time; color alone cannot determine toxicity.'],
  ['Keep the food decision separate','Do not eat an unresolved collection; seek qualified local help.'],
]),'Sources: Michigan State E-2777; Montana State Schutter Diagnostic Lab','identification');
await chart('oyster-lookalike-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Oyster-like mushrooms','Observation only — no specimen photo',steps([
  ['Separate the collections','Record wood, attachment and underside for each labelled specimen.'],
  ['Do not infer safety from shape','Shelf-like growth and color do not establish identity.'],
  ['If an unknown mushroom was eaten','Contact poison control or emergency services promptly.'],
]),'Sources: Montana State Schutter Diagnostic Lab; National Capital Poison Center','identification');
await chart('poisoning-response-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Possible mushroom poisoning','Act promptly after possible ingestion',steps([
  ['Seek help immediately','Contact poison control or emergency services; do not wait.'],
  ['Keep evidence if it is safe','Retain specimens, leftovers, photos and exposure times.'],
  ['Symptoms can be delayed','Apparent improvement does not establish recovery.'],
]),'Sources: NAMA Mushroom Poisoning Syndromes; National Capital Poison Center','identification');
await chart('turkey-tail-underside-evidence-chart','FIELD SAFETY • CONCEPT DIAGRAM','Zoned bracket observations','Observation only — no specimen photo',steps([
  ['Record the fertile surface','Document pores or a smooth surface with a scale and light.'],
  ['Retain unresolved photographs','A blurred underside or top color cannot establish identity.'],
  ['Keep food and supplement decisions separate','Obtain qualified local identification; no visual clearance.'],
]),'Sources: Michael Kuo, Trametes versicolor; Gary Emberger, Stereum ostrea','identification');
