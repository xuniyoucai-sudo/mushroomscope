---
title: "Mushroom Observation Data Validation Checklist"
seoTitle: "Mushroom Observation Data Validation Checklist"
description: "Validate mushroom field records for identity, dates, locations, evidence links, measurements, missing states, taxonomy, duplicates, and export integrity."
keywords: ["mushroom observation data validation", "fungi field record checklist", "biodiversity data quality"]
category: identification
author: "MushroomScope Editorial Team"
publishDate: 2026-12-24
draft: false
featured: false
relatedEntries: ["identification/mushroom-observation-data-dictionary", "identification/mushroom-survey-field-log", "identification/mushroom-identification-uncertainty-log"]
coverImage: "../../assets/identification/mushroom-observation-audit-method.webp"
coverAlt: "Diagram showing defined fields and units, explicit missing values, and checking evidence links"
imageCredit: "MushroomScope Editorial Team"
imageSource: "Original locally rendered MushroomScope workflow diagram"
imageLicense: "Original work; all rights reserved"
imageNote: "Original text-only documentation diagram. It depicts no species and supplies no identification or edibility evidence."
sources:
  - title: "GBIF Data Quality Recommendations"
    url: "https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations"
  - title: "Darwin Core Quick Reference Guide"
    url: "https://dwc.tdwg.org/terms/"
  - title: "GBIF Data Validator"
    url: "https://techdocs.gbif.org/en/tools/#data-validator"
faq:
  - question: "What should a mushroom observation validator check first?"
    answer: "Check stable record identifiers and relationships first. A plausible date or species name is not useful when an image, specimen, measurement, and determination belong to different occurrences."
  - question: "Should validation automatically correct a mushroom record?"
    answer: "Not silently. Preserve the submitted value, report the rule and result, and require review when a correction changes meaning, evidence, location, or taxonomic interpretation."
  - question: "Does a validated observation confirm identification or edibility?"
    answer: "No. Validation tests whether a record is internally consistent and reviewable; it cannot create missing diagnostic evidence or establish that a wild mushroom is safe to eat."
cap: { shape: ["validate raw and normalized terms separately"], color: ["require lighting and observation state"], surface: ["do not infer texture from a blank"], size: "Check numeric value, unit, method, endpoints, and specimen link." }
stem: { shape: ["preserve observed wording"], color: ["keep zones explicit"], surface: ["record handling state"], ring: "Distinguish checked-not-observed from not assessed.", volva: "Reject an absence claim when the complete base was unavailable." }
gills: { attachment: ["require stage and usable view"], spacing: ["store the counting convention"], color: ["record light and maturity"], notes: "Allow pores, teeth, folds, gleba, and smooth surfaces without forcing a gill value." }
spores: { printColor: ["link method, collection, and result"], shape: ["require calibration and raw measurements"] }
habitat: { summary: "Validate observed substrate separately from inferred host association.", substrates: ["soil", "litter", "dead wood", "living wood", "buried wood", "mulch", "dung", "unknown"], regions: ["Check public coordinate precision against geoprivacy rules."] }
safetyNotice: "A record that passes data validation is not an authenticated identification or edibility decision. Seek qualified local, in-person examination before any consumption."
---

Data validation asks whether a mushroom observation is internally consistent, traceable, and usable for its stated purpose. It does not ask whether a name merely looks plausible. Run these checks on a copy, preserve the submitted record, and produce a report that identifies the rule, affected field, severity, and reviewer decision.

The order matters. Start with record identity and relationships, then test time, place, evidence, characters, measurements, taxonomy, and exports. A perfect coordinate cannot repair a photograph linked to the wrong collection.

## 1. Freeze the input and identify the validation run

Create an immutable snapshot or checksum before changing anything. Record the dataset version, dictionary version, validation-rule version, run time, software environment, and operator. Count input rows and distinct event, occurrence, collection, image, specimen, and determination identifiers.

Separate outcomes into errors, warnings, and informational notices. An orphan image can be an error; an unusually large cap measurement may be a warning requiring review; a deprecated taxon name mapped to a retained current concept may be informational. Do not make severity depend on how convenient a value is to repair.

## 2. Validate identifiers and relationships

Every entity needs a stable identifier in the scope where it must be unique. Test for missing, duplicated, recycled, or malformed identifiers. Then test foreign-key relationships: each occurrence must point to an existing event, each image to the occurrence it depicts, each measurement to the relevant specimen or occurrence, and each determination to the evidence reviewed.

Check cardinality as well as existence. Several images can depict one occurrence, but one image should not silently serve as evidence for unrelated collections. A specimen created before its event date, or a determination timestamped before the cited image existed, requires review. Record merges and splits as explicit operations rather than overwriting identifiers.

## 3. Test dates without inventing chronology

Parse dates in a documented format and preserve timezone or stated uncertainty. Reject impossible dates and flag future capture times. Distinguish event time, image capture time, collection time, determination time, and publication time; they describe different actions.

Do not force a day or month when only a year is known. Store date precision explicitly. When device clocks disagree, retain both raw timestamps and the documented correction. A sequence is suspect when a specimen was supposedly dried before collection or when a follow-up visit precedes the initial event.

## 4. Check locality and geoprivacy together

Test latitude and longitude ranges, coordinate order, datum, uncertainty radius, country, and locality description. Plot outliers for human review: a terrestrial forest record in open ocean, a country mismatch, or a coordinate far from the described park may be a transposition or geocoding error.

Precision must not exceed evidence. A point copied from a town centroid is not a one-meter observation. Keep private source coordinates separate from generalized public coordinates. Verify that the public uncertainty covers the displaced or rounded location and that sensitive, private, or culturally protected sites are not exposed.

## 5. Confirm that evidence belongs to the record

For every photograph, retain the original file identifier, hash, creator, capture metadata when available, and relationship to the occurrence. Detect duplicate hashes, but do not assume two visually similar images are duplicates. Flag files whose timestamps, field codes, substrate, or visible specimen conflict with the parent record.

Check that required views are actually available before accepting character states. A cap-only image cannot support a claim that a volva was absent. A cropped underside may make gill attachment unavailable. Record these as evidence limitations, not negative characters. The [photography checklist](/identification/mushroom-photo-checklist/) describes a repeatable capture sequence.

## 6. Validate measurements and units

Each measurement needs a numeric value, unit, measured feature, endpoints, method, precision, specimen state, and specimen or occurrence link. Reject unitless values when the field is quantitative. Convert to a canonical unit only through a recorded rule, retaining the original value and unit.

Use range checks as review triggers, not automatic biological truth. A value outside an expected range might be a unit error, a transcription error, an unusual specimen, or a wrong identification. Never clamp it silently. Check that minimum does not exceed maximum, count is an integer where required, and summaries reconcile with their underlying measurements.

## 7. Audit missing and negative states

A blank does not mean absent. Validate a controlled evidence-state field such as `observed`, `checked-not-observed`, `not-assessed`, `unavailable`, or `not-applicable`. Require a documented adequate examination before accepting `checked-not-observed`.

Cross-field rules catch false certainty. If the stem base is missing, volva state cannot be treated as a reliable absence. If no spore print was attempted, print color is not `none`. If the fertile surface type is pores, gill attachment should normally be not applicable rather than blank.

## 8. Separate raw characters, normalized values, and determinations

Preserve the observer's wording beside any standardized term. Validate mappings against a versioned vocabulary and report unmapped values. Do not let a candidate species name populate characters that were never observed.

A determination should store the asserted name, qualifier, identifier, date, reference or key, evidence examined, and taxon concept used. Later determinations append history instead of erasing earlier ones. Conflicting determinations are not a validation failure when the disagreement is accurately recorded; hiding the conflict is.

## 9. Review taxonomy without rewriting evidence

Test scientific-name syntax, authorship fields when used, identifiers, synonym mappings, and the date or version of the taxonomic backbone. A current accepted name can be stored alongside the name originally asserted, but a backbone update must not rewrite habitat, anatomy, image labels, or the historical determination.

Flag resolution that exceeds evidence or project rules. A species-level label derived only from an app suggestion or general appearance should not gain authority through normalization. Use the [uncertainty log](/identification/mushroom-identification-uncertainty-log/) to keep alternatives and missing discriminators visible.

## 10. Find duplicates with a reviewable score

Search for exact identifier and image-hash duplicates first. Then create candidate pairs using time, coordinate uncertainty, collector, field number, image similarity, substrate, and specimen links. Document the weights and thresholds.

Do not automatically merge nearby observations of similar mushrooms. Two fruit bodies on the same log can be separate occurrences, and one occurrence can be photographed repeatedly. A reviewer should decide whether to link, merge, or retain the candidates, with the original identifiers and decision preserved.

## 11. Reconcile event effort and summaries

For surveys, check route length, duration, stations, observers, partial coverage, and search status against occurrence counts. A summary of “zero mushrooms” is invalid when a visit was cancelled, a route was partly searched, or records are still unentered. Use “none observed under the documented effort” only when the search and coverage support it.

Recalculate totals from detail rows. Confirm that excluded, duplicate, and unresolved records are visible in denominators. The [survey field log](/identification/mushroom-survey-field-log/) provides visit-level states that prevent missing effort from becoming false absence.

## 12. Validate the export as a new artifact

After transformation, reopen the exported file and repeat counts, identifier uniqueness, relationship, encoding, date, coordinate, missing-state, and vocabulary checks. Compare hashes or field-level summaries with the source snapshot. Confirm that line breaks, non-ASCII names, leading zeros, and null codes survived serialization.

When mapping to Darwin Core or another exchange standard, document the local source field, target term, transformation, and any lost detail. A successful upload does not prove semantic correctness. Archive the validation report, rejected rows, warnings, transformation log, and exact export beside the dictionary version.

## A compact release decision

Release only when blocking errors are zero or explicitly waived by an authorized reviewer with a reason. Publish known limitations: geographic gaps, partial image coverage, unresolved determinations, incomplete sampling, or coordinate generalization. A warning-free file is not necessarily representative, and a representative-looking map is not necessarily well validated.

For example, if occurrence `O-42` links to a photo whose field label says `O-24`, quarantine the association and retain both originals. The reviewer should compare the collection label and raw capture sequence before reassigning the image. A plausible species match is insufficient to repair the link.

Pair this checklist with the [observation data dictionary](/identification/mushroom-observation-data-dictionary/) so every rule points to an agreed definition. Validation makes evidence easier to audit and reuse. It cannot replace missing specimen features, qualified determination, or food-safety judgment.

## References

1. [GBIF Data Quality Recommendations](https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations)
2. [Darwin Core Quick Reference Guide](https://dwc.tdwg.org/terms/)
3. [GBIF Data Validator](https://techdocs.gbif.org/en/tools/#data-validator)
