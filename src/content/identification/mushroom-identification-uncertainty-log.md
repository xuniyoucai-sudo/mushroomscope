---
title: "Mushroom Identification Uncertainty Log"
seoTitle: "Mushroom Identification Uncertainty Log Template"
description: "Record competing mushroom identifications, missing evidence, confidence, stop rules, and later determinations without erasing the field record."
keywords: ["mushroom identification uncertainty", "mushroom identification log", "mushroom identification confidence"]
category: identification
author: "MushroomScope Editorial Team"
publishDate: 2026-12-22
draft: false
featured: false
relatedEntries: ["identification/mushroom-photo-checklist", "identification/mushroom-taxonomy-name-record-guide", "identification/mushroom-identification-safety-checklist"]
coverImage: "../../assets/identification/mushroom-field-evidence-method.webp"
coverAlt: "Diagram showing how to label an observation, link photos and notes, and retain uncertainty"
imageCredit: "MushroomScope Editorial Team"
imageSource: "Original locally rendered MushroomScope workflow diagram"
imageLicense: "Original work; all rights reserved"
imageNote: "Original text-only documentation diagram. It depicts no species and supplies no identification or edibility evidence."
sources:
  - title: "GBIF — Data Quality Recommendations"
    url: "https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations"
  - title: "iNaturalist — How Do Identifications Work?"
    url: "https://help.inaturalist.org/en/support/solutions/articles/151000194901"
  - title: "University of Kentucky Forestry — Tips for Taking Mushroom Photos for Identification"
    url: "https://forestry.mgcafe.uky.edu/sites/forestry.ca.uky.edu/files/forfs%2024-10.pdf"
  - title: "North Carolina Poison Control — Mushrooms"
    url: "https://www.ncpoisoncontrol.org/types-of-poisons/plants-and-mushrooms/mushrooms"
faq:
  - question: "What is a mushroom identification uncertainty log?"
    answer: "It is a versioned record of observed evidence, candidate names, contradictions, missing decisive characters, reviewer, confidence, and next action for one collection."
  - question: "Does a high-confidence photo identification mean a mushroom is edible?"
    answer: "No. A confidence label describes a determination under stated evidence. It does not establish edibility, condition, preparation safety, or permission to consume a wild mushroom."
  - question: "Should an earlier identification be deleted when the name changes?"
    answer: "No. Preserve the earlier assertion, date, reviewer, evidence, and reason for revision, then append the new determination."
cap: { shape: ["record from the specimen, not the candidate name"], color: ["record fresh in neutral light"], surface: ["record wetness and texture separately"], size: "Use stated endpoints, units, and a measured range." }
stem: { shape: ["record the entire stem and base"], color: ["separate apex, middle, and base"], surface: ["record fibers, scales, and bruising"], ring: "Record only when observed.", volva: "A missing base is missing evidence, not proof that a volva is absent." }
gills: { attachment: ["record the visible junction"], spacing: ["state the method"], color: ["record developmental stage"], notes: "Describe pores, teeth, folds, gleba, or a smooth surface when gills are absent." }
spores: { printColor: ["link the deposit to one collection code"], shape: ["record calibrated measurements when required"] }
habitat: { summary: "Habitat and range affect plausibility but do not identify a specimen.", substrates: ["soil", "litter", "living wood", "dead wood", "buried wood", "mulch", "dung"], regions: ["Use current regional references and protect sensitive locality data."] }
safetyNotice: "An uncertainty log cannot authenticate a wild mushroom or determine edibility. Never taste an unknown specimen; seek qualified local, in-person examination before any consumption decision."
---

An identification record is most useful when it shows **why a name was considered, what conflicts with it, and what remains unknown**. A final-looking species label can hide a missing stem base, mixed collection, color-shifted photograph, unsuitable regional key, or decisive microscopic character that was never examined. An uncertainty log keeps those limits visible.

Use one log for one collection: material from the same place and time under a stable field code. Do not combine the cap from one fruit body, underside from another place, and spore deposit from a third to create an apparently complete specimen. Split mixed material or keep the result explicitly unresolved.

## Start with evidence, not a name

Copy the field code, date, locality at an appropriate privacy level, substrate, habitat, photographs, measurements, spore evidence, microscopy, and retained material into the log. Preserve original image files. Record edits such as cropping or exposure correction; do not use enhancement that invents gills, pores, scales, or tissue texture.

Describe the fruit body before searching galleries. Include developmental stage and condition. Rain, age, frost, drying, insects, handling, and camera white balance can change a feature. Distinguish `white when fresh, tan after six hours` from a single unqualified color label.

Use four states consistently: `observed`, `not observed after an adequate check`, `not assessed`, and `unavailable`. If the stem base was cut off, the volva field is unavailable, not absent. This prevents missing evidence from being recruited to support a convenient candidate.

## Define the question

State whether the task is to place a collection in a broad morphogroup, test a genus, determine a species for a survey voucher, or decide what to record next. A habitat survey may retain an unresolved group, while a repository may require microscopy, expert determination, or sequence-linked material.

Food decisions are outside this workflow. A species opinion does not assess contamination, spoilage, individual sensitivity, preparation, or whether the examined material is what someone plans to eat. Never raise confidence because a user wants an edible answer.

## Compare candidates with the same evidence

For each plausible candidate, record the current name, rank, regional reference, matching characters, contradictions, missing decisive characters, and next evidence needed. Include at least one realistic alternative when possible.

| Candidate | Supporting evidence | Conflicts | Missing separator | Next action |
| --- | --- | --- | --- | --- |
| Candidate A | Observations tied to image or measurement IDs | Characters outside the cited concept | Required base, tissue, microscopy, or ecology | Re-photograph, measure, key, or stop |
| Candidate B | Independent supporting characters | Direct contradictions | Decisive comparison not assessed | Test the same collection |
| Broader rank | Characters supporting family, genus, or group | Limits on narrower placement | Species evidence unavailable | Retain the broader result |

Occurrence-map proximity, image-app output, vote count, and visual similarity can suggest candidates to test. They are not anatomical characters and cannot repair missing material or override a contradictory fertile surface.

## Separate conflict from missing information

A conflict is an observed feature outside the cited concept, such as a smooth fertile surface where the key requires pores. Missing information means the feature cannot be evaluated. A strong conflict can reject a candidate; a missing character usually limits resolution.

Record the reliability of each observation. A ruler behind the cap gives weak size evidence. A spore deposit shared by several caps has uncertain parentage. Confidence should follow the weakest decisive link, not the number of ordinary features that match.

## Use defined confidence labels

A practical local scheme can include `unidentified`, `morphogroup`, `family or genus candidate`, `provisional species`, and `determined under stated method`. Store the definition with the record. The last label requires the necessary specimen, reference, reviewer, and diagnostic evidence to be recorded; it still never means safe to eat.

Stop at a broader rank when collections may be mixed, the complete base is unavailable, decisive colors are distorted, direct substrate is unknown, geography conflicts with the key, or required microscopy was not performed. Also stop when the only support is an image match or a dangerous lookalike cannot be excluded.

## Record reviews and revisions

For every determination event, store the reviewer, date, material examined, reference used, taxonomic concept, and conflicts considered. A second reviewer who sees only the first conclusion is not fully independent. Preserve their actual reasoning rather than only a vote total.

When new photographs, microscopy, voucher examination, or a nomenclatural update changes the result, append an event. Keep the previous name and state whether the revision reflects new specimen evidence or only a name change. The [taxonomy record guide](/identification/mushroom-taxonomy-name-record-guide/) separates accepted-name reconciliation from specimen identification.

## Copyable log

| Field | Required entry |
| --- | --- |
| Collection | Stable code, date, locality precision, collector, material retained |
| Raw evidence | Original image IDs, measurements, substrate, habitat, condition, methods |
| Evidence state | Observed, checked but not observed, not assessed, or unavailable |
| Candidate | Name and rank exactly as tested |
| Reference | Regional key or concept, version, and access date |
| Support and conflict | Diagnostic characters linked to raw evidence |
| Missing separator | Character or method needed to distinguish alternatives |
| Confidence | Defined label and plain-language explanation |
| Reviewer | Person or group, date, evidence examined, independence limits |
| Stop rule | Reason the determination cannot be narrowed |
| Revision | Previous assertion, new assertion, reason, and date |

The [photography checklist](/identification/mushroom-photo-checklist/) helps capture the evidence behind this table. Before sharing, confirm that every file maps to the same collection, contradictions remain visible, missing evidence is not recorded as absence, and the confidence matches its definition.

If poisoning may have occurred, contact emergency services or a poison center immediately. Preserve uncooked material, leftovers, packaging, and photographs when safe; do not wait for this log to be completed.

## References

1. [GBIF — Data Quality Recommendations](https://techdocs.gbif.org/en/data-publishing/data-quality-recommendations)
2. [iNaturalist — How Do Identifications Work?](https://help.inaturalist.org/en/support/solutions/articles/151000194901)
3. [University of Kentucky Forestry — Tips for Taking Mushroom Photos for Identification](https://forestry.mgcafe.uky.edu/sites/forestry.ca.uky.edu/files/forfs%2024-10.pdf)
4. [North Carolina Poison Control — Mushrooms](https://www.ncpoisoncontrol.org/types-of-poisons/plants-and-mushrooms/mushrooms)
