---
title: "Mushroom Observation Data Dictionary"
seoTitle: "Mushroom Observation Data Dictionary Template"
description: "Define mushroom observation fields, allowed values, missing-data codes, units, provenance, and validation rules before combining field records."
keywords: ["mushroom observation data", "fungi field data template", "mushroom data dictionary"]
category: identification
author: "MushroomScope Editorial Team"
publishDate: 2026-12-23
draft: false
featured: false
relatedEntries: ["identification/mushroom-survey-field-log", "identification/mushroom-field-measurement-guide", "identification/mushroom-identification-uncertainty-log"]
coverImage: "../../assets/identification/mushroom-observation-audit-method.webp"
coverAlt: "Diagram showing defined fields and units, explicit missing values, and checking evidence links"
imageCredit: "MushroomScope Editorial Team"
imageSource: "Original locally rendered MushroomScope workflow diagram"
imageLicense: "Original work; all rights reserved"
imageNote: "Original text-only documentation diagram. It depicts no species and supplies no identification or edibility evidence."
sources:
  - title: "Darwin Core Quick Reference Guide"
    url: "https://dwc.tdwg.org/terms/"
  - title: "GBIF Data Quality Recommendations"
    url: "https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations"
  - title: "GBIF Data Validator"
    url: "https://techdocs.gbif.org/en/tools/#data-validator"
faq:
  - question: "What is a mushroom observation data dictionary?"
    answer: "It is a versioned table defining each field, allowed value, unit, missing-data code, validation rule, and source used in a mushroom observation dataset."
  - question: "Should a blank cell mean that a feature was absent?"
    answer: "No. Use separate codes for not assessed, unavailable, checked but not observed, and not applicable; reserve absence for an adequate documented check."
  - question: "Does a standardized dataset confirm mushroom identification or edibility?"
    answer: "No. Standardization makes records interpretable; it cannot supply missing diagnostic evidence, qualified determination, or food-safety clearance."
cap: { shape: ["store observed wording separately from normalized terms"], color: ["record lighting and state"], surface: ["record wetness and texture separately"], size: "Store a numeric value, unit, endpoints, method, and specimen code." }
stem: { shape: ["record the visible structure"], color: ["separate zones"], surface: ["preserve raw wording"], ring: "Use an evidence-state field as well as a value.", volva: "A missing base makes the observation unavailable, not absent." }
gills: { attachment: ["record method and stage"], spacing: ["state the counting rule"], color: ["record lighting and stage"], notes: "Allow pores, teeth, folds, gleba, or smooth surfaces without forcing a gill value." }
spores: { printColor: ["link to one collection and method"], shape: ["store calibration, sample size, and raw measurements"] }
habitat: { summary: "Separate directly observed substrate from inferred host association.", substrates: ["soil", "litter", "dead wood", "living wood", "buried wood", "mulch", "dung", "unknown"], regions: ["Store coordinate precision and public geoprivacy separately."] }
safetyNotice: "A clean dataset cannot authenticate a wild mushroom or determine edibility. Seek qualified local, in-person examination before any consumption decision."
---

A data dictionary is the contract behind a field notebook or spreadsheet. It says what each column means, which values are allowed, how units are stored, what a blank means, and where a value came from. Without that contract, `0`, `none`, an empty cell, and `unknown` can be merged even though they describe different evidence.

Build the dictionary before combining observations from different people, dates, apps, or projects. Keep the raw source record unchanged and create normalized fields beside it. This preserves the observer's wording while making validation and later export possible.

## Give every record a stable identity

Use separate identifiers for the event, occurrence, collection, specimen, image, determination, and taxon concept when those entities exist. One visit can contain several occurrences; one occurrence can have several images; and one retained collection can receive several determination events. Reusing a single `record_id` for all of them makes revisions ambiguous.

Identifiers should be unique, persistent, and opaque. Do not encode a species name that may change. Record the parent relationship explicitly: an image points to an occurrence, and a determination points to the evidence it examined. Never silently recycle an identifier after deleting or merging a row.

## Define fields and allowed values

For every field, record its label, definition, data type, allowed vocabulary, unit, required status, source, transformation, validation rule, and example. A compact working dictionary can start like this:

| Field | Definition | Allowed value or format | Validation |
| --- | --- | --- | --- |
| `event_id` | One visit or sampling event | Project-unique text | Required and unique within project |
| `occurrence_id` | One observed occurrence | Project-unique text | Required; links to an event |
| `event_date` | Local observation date and time | ISO 8601 with timezone when known | Must not be a future capture time |
| `basis_of_record` | Kind of evidence retained | Controlled project vocabulary | Must agree with evidence links |
| `substrate_raw` | Observer's exact substrate wording | Unchanged text | Never overwritten by normalization |
| `substrate_class` | Normalized substrate category | Controlled list plus `unknown` | Mapping rule and reviewer recorded |
| `cap_width_mm` | Fresh maximum cap width | Non-negative number in mm | Requires method, state, and specimen ID |
| `evidence_state` | Why a character has or lacks a value | observed / checked-not-observed / not-assessed / unavailable / not-applicable | Never inferred from a blank |
| `identification_qualifier` | Stated resolution of determination | Project-defined controlled labels | Requires determination event and reference |

Keep controlled vocabularies short enough to apply consistently. Add a definition and version whenever a value is introduced. If two teams use `wood` differently, retain their raw labels and map both to a documented broader class instead of pretending their observations are identical.

## Make missing data explicit

Do not use a single code for every missing value. `Not assessed` means nobody checked. `Unavailable` means the material or view was missing. `Checked but not observed` requires an adequate stated examination. `Not applicable` means the field does not describe that structure. `Unknown` can describe a real but unresolved value.

Store the reason in a companion field when it matters. A missing stem base can make volva evidence unavailable; it does not support absence. A blank spore-print field may mean no print was attempted, the print failed, or the deposit was too faint. Those states lead to different next actions.

## Keep units and methods attached

Choose canonical storage units, but preserve the original value and unit when converting imported data. Store `25 mm` as numeric value `25` plus unit `mm`, not as free text. Record measurement endpoints, tool, precision, fresh or dried state, and elapsed time when those details affect interpretation.

Never add decimal places during conversion. A 2 cm ruler reading can be normalized to 20 mm, but not 20.00 mm. For microscopy, keep calibration, optical path, mount, sample size, inclusion rule, and raw measurements linked to the summary.

## Separate observation from interpretation

Use different fields for directly observed substrate, inferred host, candidate name, accepted taxon mapping, and food-safety status. A taxon-name update should not rewrite the observed anatomy. A reviewer can revise a determination while the original field description, images, measurements, and earlier assertion remain intact.

Record who created or transformed each value, when, from which source, and under which dictionary version. Automated mappings need the same provenance as manual edits. If a rule converts `fallen oak log` to `dead hardwood`, retain the input, rule version, result, and any uncertainty about the host.

## Validate relationships, not just cells

Cell checks catch invalid dates and units. Relationship checks catch more serious errors: an image linked to a nonexistent occurrence, a measurement without a specimen, a determination dated before its evidence, coordinates more precise than the public locality, or a species-level result whose required evidence is unavailable.

Run validation before and after imports. Report rejected rows, warnings, and transformations rather than silently repairing them. Deduplicate with several fields—identifiers, time, locality precision, image hashes, and collector context—because similar photographs or nearby records are not automatically duplicates.

## Version and export the dictionary

Give the dictionary a version and effective date. Changes to definitions or vocabularies require a changelog and, where necessary, a migration rule. Keep the version used by each dataset snapshot so a future reviewer can interpret old codes.

Darwin Core provides widely used biodiversity terms, but a local project still needs to document how it applies them. Map local fields to external terms explicitly and record any loss of detail. Validate the export as a separate artifact; a successful spreadsheet import does not prove the published package preserves identifiers, dates, coordinates, evidence, or determination history.

For example, one survey visit may create event `E-17`, occurrence `O-42`, and two photos linked to `O-42`. Record a later genus determination under its own identifier. Export the event and occurrence identifiers to Darwin Core where applicable, and keep the original photos and determination history in the linked project records.

Pair this dictionary with the [survey field log](/identification/mushroom-survey-field-log/) for visit-level effort, the [field measurement guide](/identification/mushroom-field-measurement-guide/) for specimen values, and the [uncertainty log](/identification/mushroom-identification-uncertainty-log/) for versioned determinations. Standardization improves auditability. It does not turn an incomplete observation into a reliable identification or an edible specimen.

## References

1. [Darwin Core Quick Reference Guide](https://dwc.tdwg.org/terms/)
2. [GBIF Data Quality Recommendations](https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations)
3. [GBIF Data Validator](https://techdocs.gbif.org/en/tools/#data-validator)
