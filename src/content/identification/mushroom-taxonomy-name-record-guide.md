---
title: "Mushroom Taxonomy and Scientific Name Records"
seoTitle: "Mushroom Taxonomy: Names, Synonyms, and Evidence"
description: "Record mushroom scientific names, families, synonyms, sources, dates, and confidence without confusing taxonomy with identification evidence."
keywords: ["mushroom taxonomy", "mushroom scientific names", "mushroom synonyms", "Agaricaceae mushroom"]
category: identification
author: "MushroomScope Editorial Team"
publishDate: 2026-12-20
updatedDate: 2026-12-22
revisionSummary: "Added concept-level reconciliation and a reproducible lookup ledger for conflicting taxonomic databases."
draft: false
featured: false
relatedEntries: ["identification/how-to-identify-mushrooms", "identification/mushroom-identification-safety-checklist", "identification/mushroom-voucher-specimen-guide"]
coverImage: "../../assets/identification/mushroom-field-evidence-method.webp"
coverAlt: "Diagram showing how to label an observation, link photos and notes, and retain uncertainty"
imageCredit: "MushroomScope Editorial Team"
imageSource: "Original locally rendered MushroomScope workflow diagram"
imageLicense: "Original work; all rights reserved"
imageNote: "Original text-only documentation diagram. It depicts no species and supplies no identification or edibility evidence."
sources:
  - title: "GBIF — Data Publishing"
    url: "https://techdocs.gbif.org/en/data-publishing/"
  - title: "Darwin Core Quick Reference Guide"
    url: "https://dwc.tdwg.org/terms/"
  - title: "Queensland Herbarium — Collecting and Preserving Fungi Specimens"
    url: "https://www.qld.gov.au/__data/assets/pdf_file/0032/67478/fungi-coll-manual.pdf"
  - title: "North Carolina Poison Control — Mushrooms"
    url: "https://www.ncpoisoncontrol.org/types-of-poisons/plants-and-mushrooms/mushrooms"
faq:
  - question: "Why can one mushroom have several scientific names?"
    answer: "Names may change when evidence supports a different genus or species concept, while older literature retains earlier combinations. Record the original name, current name, source, and lookup date."
  - question: "Does a family name such as Agaricaceae identify a mushroom?"
    answer: "No. A family is a broad classification, not a specimen identification. Record morphology, substrate, region, microscopy when required, and the narrowest defensible determination."
  - question: "Does an accepted database name prove that my specimen is that species?"
    answer: "No. A database can reconcile names and lineage, but it cannot inspect the specimen or replace missing field evidence. Identification and nomenclature are separate checks."
  - question: "Should I delete an old determination after a name changes?"
    answer: "No. Preserve the original determination, source, identifier, date, and later revision as a history. Silent replacement destroys information needed to audit the record."
cap: { shape: ["record independently of the proposed name"], color: ["record fresh and in neutral light"], surface: ["describe before consulting a database"], size: "Measure in millimeters and preserve the raw range." }
stem: { shape: ["record the complete base"], color: ["record apex, middle, and base"], surface: ["describe rings, veil remnants, fibers, scales, or reticulation"], ring: "Record position, structure, and persistence.", volva: "Document the complete base before applying a family or genus name." }
gills: { attachment: ["record the observed junction"], spacing: ["record with a defined method"], color: ["record young and mature material"], notes: "Also document pores, teeth, folds, gleba, or a smooth surface when gills are absent." }
spores: { printColor: ["link the deposit to the same collection"], shape: ["use calibrated microscopy when a key requires it"] }
habitat: { summary: "Keep direct substrate separate from inferred ecology.", substrates: ["soil", "litter", "living wood", "dead wood", "buried wood", "dung", "mulch"], regions: ["State the geographic scope of the key used."] }
safetyNotice: "A scientific-name record cannot authenticate a wild mushroom or determine edibility. Never use a database match, family name, or online record as permission to eat a specimen."
---

Mushroom taxonomy organizes fungi into named groups, but a name is not the specimen itself. A collection has photographs, measurements, tissue, habitat, substrate, place, date, and an evidence history. A taxonomic record says which name was applied to that evidence, by whom, using which source, at what confidence, and on what date.

Keeping those layers separate prevents a common error: an authoritative database may confirm that a name exists while offering no evidence that a photographed mushroom belongs to it. Conversely, an excellent specimen record remains useful after its genus or family changes. This guide provides a repeatable method for recording names without turning a lookup result into false identification certainty.

## Separate identification from nomenclature

Identification asks, “What taxon does this evidence support?” Nomenclature asks, “What name should be used for that taxon under a stated source and date?” The processes interact, but neither replaces the other.

A proposed identification should begin with observable characters and a regional key: fruit-body construction, fertile surface, complete base, spore deposit, substrate, associated organisms, geography, development, and microscopic or molecular evidence when required. Only after the evidence supports a taxon should name databases be used to reconcile spelling, current combinations, and synonyms.

Database agreement is not independent specimen confirmation. A GBIF name-matching result reflects the backbone or checklist used for that query. A regional key or revision may use a different classification or define the taxon differently. A result can include accepted names, synonyms, inherited records, and names at several ranks. Save the exact source and date rather than writing that “the internet says” a name is current.

## Match the rank to the evidence

The usual hierarchy moves through kingdom, phylum, class, order, family, genus, and species. A family such as Agaricaceae contains multiple genera and many species. “Agaricaceae mushroom” therefore expresses a broad hypothesis, not a species determination and never an edibility category.

A complete specimen may support *Agaricus* while lacking the characters needed for a species. A damaged photograph may justify only “gilled basidiomycete” or no placement at all. Recording a broader supported rank is more accurate than choosing a species because its gallery image is familiar.

Common names do not have fixed rank. “Field mushroom,” “inkcap,” or “oyster mushroom” may refer to different species, genera, or informal groups by region. Retain the supplied common name, but pair it with a scientific-name field and geographic context. Do not invent a species merely to complete a form.

## Create a versioned name assertion

Treat every determination as a versioned assertion:

| Field | What to enter |
| --- | --- |
| Collection ID | Stable code linking photographs, notes, and retained material |
| Name as determined | Exact scientific name and rank used |
| Identifier | Person or institution making the determination |
| Determination date | Date the name was applied |
| Basis | Photograph, fresh specimen, voucher, microscopy, sequence, or other evidence |
| Reference concept | Regional key, revision, checklist, or database consulted |
| Lookup date | Date the nomenclatural source was checked |
| Confidence | Family candidate, genus candidate, species hypothesis, or verified under a stated method |
| Conflicts | Missing or contradictory characters and rejected alternatives |
| Previous assertion | Earlier name retained with its own metadata |

Use an explicit identifier even when it is the observer. “Self, using regional key X” is auditable; a blank field is not. Community suggestions belong in candidate comments unless someone examined the decisive evidence.

The basis field prevents evidence inflation. A name applied from one cap photograph is not equivalent to a determination based on a complete fresh collection and calibrated microscopy. A DNA barcode is not self-explanatory either: record the marker, workflow, sequence quality, voucher link, comparison method, and limitations of the reference set.

## Preserve synonyms without flattening history

A synonym is another scientific name associated with a taxonomic concept under a source. Some are older combinations created when a species moves to another genus. Others reflect competing concepts that are not safely interchangeable in every region or publication.

Record the name printed by the original source, the currently used name according to a cited source, and the lookup date. Never silently replace historical wording. A later reviewer needs to know which concept the observer meant and which literature was available.

Author citations and publication details can distinguish identical-looking strings, but do not copy them from an unverified snippet. Follow the selected source and store its stable identifier when available. If databases disagree, report the disagreement and dates rather than choosing whichever result looks newer.

## Reconcile concepts, not only name strings

Two sources can use the same spelling for differently circumscribed taxa, or different combinations for substantially the same concept. Record each source's stable identifier, returned name, rank, authorship when supplied, accepted or synonym status, parent lineage, match type, and access date. A copied name string alone cannot show which concept was applied.

Create one lookup row per database instead of blending results into a single “current name.” Store the exact submitted query and any manual choice among multiple results. If a fuzzy matcher returns a close spelling, preserve both strings. An automated match score is a name-processing clue, never specimen evidence.

| Source | Submitted query | Returned name and ID | Status | Parent lineage | Access date | Decision |
| --- | --- | --- | --- | --- | --- | --- |
| Database A | Exact string | Verbatim result and stable ID | Accepted, synonym, ambiguous, or unmatched | Returned ranks | ISO date | Retain, map, or investigate |
| Database B | Same string | Verbatim result and stable ID | Source-specific relationship | Returned ranks | ISO date | Explain agreement or conflict |

When sources conflict, test whether the cause is a delayed update, rank change, alternate classification, homonym, spelling variant, or genuinely different circumscription. Cite a current revision or regional checklist when the project chooses a working concept. Keep alternatives in the ledger and set a review trigger instead of erasing them.

Link the selected concept to the collection's [identification uncertainty log](/identification/mushroom-identification-uncertainty-log/). The nomenclatural ledger shows which name a source accepts; the uncertainty log shows whether specimen evidence supports that taxon. Neither should silently replace the other.

## Audit a proposed family or genus

Start with characters defined by the relevant key, not whatever happens to be visible. For a proposed Agaricaceae member, a family label does not resolve gill attachment, veil structures, spore color, bruising, odor, cap surface, base, ecology, or microscopic traits. Hazardous lookalikes can overlap in field appearance.

Make a table with `observed`, `not observed`, `not assessed`, and `conflicts` columns. “Not observed” means the structure was available and checked; “not assessed” means the evidence cannot answer. This prevents a missing volva photograph from becoming “volva absent.”

Test at least one plausible alternative at the same rank. State which decisive character separates it and whether that character was recorded. If the separator is microscopy and no calibrated slide exists, stop above species or label the species provisional. The [microscopy guide](/identification/mushroom-microscopy-basics/) explains why calibration and measured denominators matter.

## Reconcile geography carefully

Occurrence records can test plausibility, but absence from a map does not prove biological absence. Datasets may be incomplete, delayed, biased, duplicated, or based on outdated names. Presence also does not identify a new collection; it only shows that a named record has been reported from an area.

Record locality precision, dataset, basis of record, identification status, and date range behind any distribution claim. Separate native range, introduced occurrence, cultivation, and intercepted material when the source does. A global dot map should not override a regional key or a contradictory complete base.

Protect sensitive coordinates. Keep precise locality in a controlled record when appropriate and publish a generalized area for rare species, protected sites, or private land. A taxonomic update must not expose a previously withheld location.

## Link names to vouchers and raw evidence

A voucher is preserved material with a stable identifier and supporting metadata, usually managed under an appropriate collection protocol. It permits re-examination when names change. A photograph documents macroscopic condition but cannot substitute for tissue when microscopy, chemistry, or sequencing must be repeated.

Link every subsample, slide, sequence, and photograph to the parent collection. Record destructive sampling so future users know what remains. The [voucher specimen guide](/identification/mushroom-voucher-specimen-guide/) provides a chain-of-custody and reconciliation workflow.

Do not call dried material a herbarium voucher merely because it exists. Record repository, accession status, preparation, collector, locality controls, and determination history. Privately retained material should be described honestly unless an institution has accepted it.

## Append revisions instead of overwriting them

When new evidence changes a name, add a determination event. Preserve the earlier event, explain the reason, cite the new source, and state whether the specimen was re-examined. A database update may justify a nomenclatural update but not a new species identification.

Useful reason codes include `new combination`, `synonym reconciliation`, `re-examined morphology`, `microscopy added`, `sequence added`, `mixed collection discovered`, and `original evidence insufficient`. If specimens were combined accidentally, split the records and flag every derivative whose parent is uncertain.

Never rewrite measurements to fit a new name. Raw observations remain fixed except for transparent transcription corrections. Interpretation can change; the history should show why.

## Apply stop rules

Stop at a broader rank or leave the collection unidentified when the base is missing, collections may be mixed, decisive structures are absent, geography conflicts with the reference concept, required microscopy is unavailable, or image similarity is the only support.

Also stop when a name would drive a food, medical, or poisoning decision. Taxonomic and consumption-safety thresholds differ. Even a correct species name does not assess contamination, spoilage, sensitivity, preparation, or local advice.

For suspected poisoning, contact emergency services or a poison center immediately. Preserve uncooked material, leftovers, packaging, and photographs when safe. Do not delay clinical help while searching databases.

## Copyable workflow

1. Assign a stable collection ID before comparing names.
2. Write a plain-language description from raw evidence.
3. Use a current regional key to establish the narrowest defensible rank.
4. Record a competing candidate and decisive separator.
5. Search nomenclatural sources for the exact name, rank, and synonyms.
6. Save the source, identifier when available, and lookup date.
7. Add a determination event with identifier, basis, confidence, and conflicts.
8. Preserve earlier determinations and link all images, slides, sequences, and vouchers.
9. Publish uncertainty and geographic scope with the name.
10. Revisit only when new evidence or a documented nomenclatural change appears.

## References

1. [GBIF — Data Publishing](https://techdocs.gbif.org/en/data-publishing/) explains name matching, APIs and dataset validation.
2. [Darwin Core Quick Reference Guide](https://dwc.tdwg.org/terms/) defines identification and taxon fields.
3. [Queensland Herbarium](https://www.qld.gov.au/__data/assets/pdf_file/0032/67478/fungi-coll-manual.pdf) describes specimen documentation and preservation.
4. [North Carolina Poison Control](https://www.ncpoisoncontrol.org/types-of-poisons/plants-and-mushrooms/mushrooms) provides ingestion-response guidance.
