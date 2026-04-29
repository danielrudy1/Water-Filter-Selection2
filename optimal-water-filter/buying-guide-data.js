/**
 * buying-guide-data.js
 * TownWaterCheck.com — Scenario-specific filter buying guide copy.
 * Loaded by all three filter sub-pages; each page reads only its own key.
 *
 * Structure:
 *   BUYING_GUIDE[filterType][scenarioKey] = { headline, search, nsf, avoid, notes }
 *   SCENARIO_LEVELS[scenarioKey] = { ro, undersink, pitcher }
 *     level values: 'strongly' | 'recommend' | 'reservations'
 *
 * filterType: 'pitcher' | 'undersink' | 'ro'
 *
 * scenarioKey priority order (first match wins, checked by getScenario()):
 *   1. Specific exceeded contaminant(s)
 *   2. Specific detected contaminant(s)
 *   3. Step-based fallback
 *
 * Each page's JS calls getScenario(params) → key → looks up BUYING_GUIDE[type][key]
 */

// ── Recommendation levels per scenario × filter type ─────────────────────────
// Finalized 2026-04 — update here to propagate to all pages and report cards.
const SCENARIO_LEVELS = {
  pfas_exceeded:               { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  pfas_exceeded_lead_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  pfas_detected_lead_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  pfas_detected_lead_detected: { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  pfas_detected_fluoridated:   { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  pfas_detected:               { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_exceeded:               { ro: 'strongly',    undersink: 'strongly',    pitcher: 'strongly'     },
  lead_exceeded_pfas_detected: { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  lead_detected_fluoridated:   { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_detected:               { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  lead_arsenic_detected:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  arsenic_exceeded_solo:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'reservations' },
  arsenic_plus_other_exceeded: { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  arsenic_detected:            { ro: 'recommend',   undersink: 'strongly',    pitcher: 'reservations' },
  chromium_exceeded:           { ro: 'strongly',    undersink: 'recommend',   pitcher: 'reservations' },
  chromium_detected:           { ro: 'recommend',   undersink: 'strongly',    pitcher: 'reservations' },
  heavy_metals_detected:       { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  nitrate_exceeded:            { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  radio_exceeded:              { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  radio_detected:              { ro: 'strongly',    undersink: 'reservations',pitcher: 'reservations' },
  bio_exceeded:                { ro: 'strongly',    undersink: 'strongly',    pitcher: 'recommend'    },
  chloramine_dbp:              { ro: 'recommend',   undersink: 'strongly',    pitcher: 'recommend'    },
  chlorine_dbp:                { ro: 'recommend',   undersink: 'strongly',    pitcher: 'strongly'     },
  minor_concerns:              { ro: 'reservations',undersink: 'recommend',   pitcher: 'strongly'     },
  clean_profile:               { ro: 'reservations',undersink: 'recommend',   pitcher: 'strongly'     },
};

// ── Scenario key resolver ─────────────────────────────────────────────────────
function getScenario(p) {
  // p = URLSearchParams object
  const pfas   = p.get('pfas')        || 'nd';
  const lead   = p.get('lead')        || 'nd';
  const arsenic= p.get('arsenic')     || 'nd';
  const chrom  = p.get('chromium')    || 'nd';
  const nitrate= p.get('nitrate')     || 'nd';
  const radio  = p.get('radio')       || 'nd';
  const bio    = p.get('bio')         || 'nd';
  const disf   = p.get('disinfectant')|| 'nd';
  const dbp    = p.get('dbp')         || 'nd';
  const merc   = p.get('mercury')     || 'nd';
  const cad    = p.get('cadmium')     || 'nd';
  const step   = parseInt(p.get('step') || '5', 10);
  const fl     = p.get('fluoride')    || 'unknown';

  // Helpers
  const exc = v => v === 'exceeded';
  const det = v => v === 'detected' || v === 'exceeded';

  // ── Priority 1: Dangerous-level exceeded scenarios ──────────────────────────
  if (exc(nitrate))                            return 'nitrate_exceeded';
  if (exc(radio))                              return 'radio_exceeded';
  if (exc(bio))                                return 'bio_exceeded';
  if (exc(arsenic) && !det(lead) && !det(pfas))return 'arsenic_exceeded_solo';
  if (exc(arsenic) && (det(lead)||det(pfas)))  return 'arsenic_plus_other_exceeded';
  if (exc(pfas) && exc(lead))                  return 'pfas_exceeded_lead_exceeded';
  if (exc(pfas))                               return 'pfas_exceeded';
  if (exc(lead) && det(pfas))                  return 'lead_exceeded_pfas_detected';
  if (exc(lead))                               return 'lead_exceeded';
  if (exc(chrom))                              return 'chromium_exceeded';

  // ── Priority 2: Detected (below limit) scenarios ───────────────────────────
  if (det(pfas) && exc(lead))                  return 'pfas_detected_lead_exceeded';
  if (det(pfas) && det(lead))                  return 'pfas_detected_lead_detected';
  if (det(pfas))                               return fl === 'yes' ? 'pfas_detected_fluoridated' : 'pfas_detected';
  if (det(lead) && det(arsenic))               return 'lead_arsenic_detected';
  if (det(lead))                               return fl === 'yes' ? 'lead_detected_fluoridated' : 'lead_detected';
  if (det(arsenic))                            return 'arsenic_detected';
  if (det(chrom))                              return 'chromium_detected';
  if (det(merc) || det(cad))                   return 'heavy_metals_detected';
  if (exc(dbp) || disf === 'chloramine')       return 'chloramine_dbp';
  if (det(dbp) || disf === 'chlorine')         return 'chlorine_dbp';

  // ── Priority 3: Step-based fallback ────────────────────────────────────────
  if (step <= 4) return 'minor_concerns';
  return 'clean_profile';
}

// ── Buying guide copy ─────────────────────────────────────────────────────────
const BUYING_GUIDE = {

  // ════════════════════════════════════════════════════════════════════════════
  // PITCHER
  // ════════════════════════════════════════════════════════════════════════════
  pitcher: {

    pfas_exceeded: {
      headline: 'PFAS Exceeded — You Need a Certified PFAS Pitcher',
      search: 'NSF/ANSI 473 certified pitcher filter PFAS',
      what: `Your water has PFAS ("Forever Chemicals") above the 2024 EPA limit.
             Most standard pitchers do <strong>not</strong> remove PFAS — you need a model with a specific
             NSF/ANSI 473 certification claim. Search for <em>"NSF 473 certified pitcher"</em> and verify
             the actual test report covers your specific PFAS compounds (PFOA, PFOS, PFHxS, PFNA).`,
      nsf: 'NSF/ANSI 473 (PFAS), NSF/ANSI 53 (health effects)',
      avoid: 'Brita Standard, PUR Classic, ZeroWater (ion exchange but no NSF 473 PFAS claim)',
      notes: [
        'A pitcher is a stopgap — RO or Under-Sink – Targeted provides more complete and reliable removal.',
        'Always add a UV wand (~$35) to your pitcher: removing chlorine allows bacteria to grow in the reservoir.',
        'Re-verify your pitcher\'s certification annually at nsf.org — manufacturers occasionally lose certification.',
      ],
    },

    pfas_exceeded_lead_exceeded: {
      headline: 'PFAS and Lead Both Exceeded — Dual-Certified Pitcher Required',
      search: 'NSF 473 NSF 53 lead PFAS dual certified pitcher filter',
      what: `Both PFAS and lead are above their EPA limits. You need a pitcher certified for <em>both</em>
             NSF/ANSI 473 (PFAS) <em>and</em> NSF/ANSI 53 (lead). Search for
             <em>"dual certified PFAS lead pitcher"</em>. Very few models meet both standards —
             Clearly Filtered is the primary option; verify current certifications at nsf.org.`,
      nsf: 'NSF/ANSI 473 (PFAS) + NSF/ANSI 53 (lead) — both required',
      avoid: 'Any pitcher with only one certification — you need both',
      notes: [
        'With two contaminants exceeded, Under-Sink – Targeted or RO provides far more reliable protection.',
        'A UV wand is strongly recommended — removing chlorine from PFAS-affected water can allow microbial growth.',
        'Replace filter cartridges on schedule — PFAS breakthrough can occur before you notice any taste change.',
      ],
    },

    lead_exceeded: {
      headline: 'Lead Elevated — Use an NSF/ANSI 53 Certified Pitcher',
      search: 'NSF/ANSI 53 lead reduction certified pitcher',
      what: `Lead in your water is above 5 ppb (half the EPA action level). Look for a pitcher with a specific
             <em>NSF/ANSI 53 lead reduction</em> claim — not just NSF/ANSI 42 (aesthetic only).
             Search for <em>"NSF 53 lead certified pitcher"</em>. Clearly Filtered, Aquagear, and Pur Plus
             are commonly cited — verify your specific model at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead reduction) — mandatory',
      avoid: 'Brita Standard, ZeroWater standard models, any pitcher listed only as NSF/ANSI 42',
      notes: [
        'Lead in tap water typically comes from your home\'s plumbing, not the treatment plant — a filter addresses it at the tap.',
        'UV wand recommended: removing chlorine residual can allow bacteria to grow in the pitcher reservoir.',
        'Flush your tap 30 seconds before filling the pitcher if water has been sitting in pipes overnight.',
      ],
    },

    lead_exceeded_pfas_detected: {
      headline: 'Lead Exceeded, PFAS Detected — Dual-Certified Pitcher',
      search: 'NSF 473 NSF 53 pitcher PFAS lead certified',
      what: `Lead is above 5 ppb and PFAS has been detected. A pitcher certified for both NSF/ANSI 53 (lead)
             <em>and</em> NSF/ANSI 473 (PFAS) is required. Search for <em>"dual certified pitcher NSF 53 NSF 473"</em>.
             Clearly Filtered is currently the best-documented option for this combination — verify at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead) + NSF/ANSI 473 (PFAS)',
      avoid: 'Single-certified pitchers — you need both claims',
      notes: [
        'Consider upgrading to Under-Sink – Targeted for higher flow and more reliable removal.',
        'UV wand strongly recommended.',
      ],
    },

    pfas_detected: {
      headline: 'PFAS Detected (Below Limit) — NSF/ANSI 473 Pitcher',
      search: 'NSF/ANSI 473 pitcher filter PFAS below limit precautionary',
      what: `PFAS was detected in your water but is below the 2024 EPA limits. As a precautionary measure,
             an NSF/ANSI 473 certified pitcher is appropriate. Search for <em>"NSF 473 pitcher filter"</em>.
             Clearly Filtered and Aquagear have documented PFAS reduction claims — verify the specific
             compounds tested at nsf.org.`,
      nsf: 'NSF/ANSI 473 (PFAS)',
      avoid: 'Standard carbon pitchers (Brita, PUR Basic) — not tested for PFAS',
      notes: [
        'Below-limit PFAS still warrants a certified filter — science on low-level chronic exposure is evolving.',
        'UV wand recommended.',
      ],
    },

    pfas_detected_fluoridated: {
      headline: 'PFAS Detected — NSF/ANSI 473 Pitcher (Fluoride Preserved)',
      search: 'NSF/ANSI 473 pitcher PFAS certified fluoride safe',
      what: `PFAS was detected and your water is fluoridated. A pitcher is a good choice here because,
             unlike RO, it preserves fluoride. Search for <em>"NSF 473 PFAS pitcher"</em>.
             Verify the model retains fluoride — most carbon-block pitchers do.`,
      nsf: 'NSF/ANSI 473 (PFAS)',
      avoid: 'RO systems at the pitcher stage (they remove fluoride)',
      notes: [
        'If PFAS were above the limit, we\'d recommend stepping up to Under-Sink – Targeted, which also preserves fluoride.',
        'UV wand recommended.',
      ],
    },

    pfas_detected_lead_detected: {
      headline: 'Both PFAS and Lead Detected — Dual-Certified Pitcher',
      search: 'NSF 473 NSF 53 pitcher PFAS lead both detected',
      what: `Both PFAS and lead have been detected (below their respective limits). A pitcher certified
             for both NSF/ANSI 473 (PFAS) and NSF/ANSI 53 (lead) provides the best coverage.
             Clearly Filtered is the primary option — verify both claims at nsf.org.`,
      nsf: 'NSF/ANSI 473 + NSF/ANSI 53',
      avoid: 'Single-certified models',
      notes: ['UV wand recommended.', 'Consider Under-Sink – Targeted for higher capacity and more reliable removal.'],
    },

    pfas_detected_lead_exceeded: {
      headline: 'PFAS Detected, Lead Exceeded — Dual-Certified Pitcher Required',
      search: 'NSF 53 NSF 473 pitcher lead PFAS both',
      what: `Lead is above 5 ppb and PFAS has been detected. A dual-certified pitcher (NSF/ANSI 53 + 473)
             is the minimum. Search for <em>"dual certified NSF 53 473 pitcher"</em>. Strongly consider
             upgrading to Under-Sink – Targeted for more reliable lead and PFAS removal.`,
      nsf: 'NSF/ANSI 53 (lead) + NSF/ANSI 473 (PFAS)',
      avoid: 'Single-certified models',
      notes: ['UV wand strongly recommended.'],
    },

    lead_detected: {
      headline: 'Lead Detected — NSF/ANSI 53 Pitcher',
      search: 'NSF 53 lead reduction pitcher filter',
      what: `Lead has been detected at low levels. A pitcher with NSF/ANSI 53 lead certification
             provides good precautionary protection. Search for <em>"NSF 53 lead pitcher"</em>.
             Clearly Filtered, Aquagear, and PUR Plus are commonly certified — verify at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead reduction)',
      avoid: 'Brita Standard, NSF/ANSI 42-only models',
      notes: ['UV wand recommended.', 'Flush tap 30 seconds before filling if water sat in pipes overnight.'],
    },

    lead_detected_fluoridated: {
      headline: 'Lead Detected — NSF/ANSI 53 Pitcher (Fluoride Preserved)',
      search: 'NSF 53 lead pitcher fluoride retaining',
      what: `Lead detected and your water is actively fluoridated. A pitcher with NSF/ANSI 53 certification
             removes lead while preserving fluoride — ideal for fluoridated communities.
             Search for <em>"NSF 53 lead certified pitcher"</em>.`,
      nsf: 'NSF/ANSI 53 (lead reduction)',
      avoid: 'RO — removes fluoride',
      notes: ['UV wand recommended.'],
    },

    nitrate_exceeded: {
      headline: 'Nitrates Exceeded — Pitcher Filters Are Insufficient',
      search: 'nitrate removal water filter (pitcher NOT sufficient — see RO or Under-Sink)',
      what: `<strong>Important:</strong> Standard pitcher filters, including carbon-block and ion-exchange pitchers,
             do <strong>not</strong> reliably remove nitrates. Nitrates require reverse osmosis or a specialized
             ion-exchange resin. A pitcher is listed here only as an absolute last resort if neither RO nor
             under-sink installation is possible. In that case, search for
             <em>"ion exchange nitrate reduction pitcher"</em> — verify the specific nitrate removal claim carefully.`,
      nsf: 'No standard NSF pitcher claim covers nitrates — verify any claim rigorously',
      avoid: 'All standard carbon and carbon-block pitchers — they do not remove nitrates',
      notes: [
        'If nitrates are above the EPA limit (10 mg/L), bottled water is the safest interim solution for drinking and cooking.',
        'RO is by far the most reliable option for nitrate removal.',
        'Nitrates are particularly dangerous for infants under 6 months — do not use pitcher water for formula if nitrates are exceeded.',
      ],
    },

    arsenic_exceeded_solo: {
      headline: 'Arsenic Exceeded — Pitchers Are Generally Not Adequate',
      search: 'arsenic reduction filter (pitcher not recommended — see Under-Sink or RO)',
      what: `Arsenic above the EPA limit (10 ppb) requires specialized media — activated alumina or RO.
             Standard carbon-block pitchers <strong>do not remove arsenic</strong>.
             If no other option is available, search for <em>"arsenic reduction pitcher activated alumina"</em>
             and verify the specific NSF/ANSI 58 or 53 arsenic claim at nsf.org. This is a last resort only.`,
      nsf: 'NSF/ANSI 53 (arsenic reduction) — verify claim explicitly; most pitchers do not carry it',
      avoid: 'All standard carbon pitchers — they do not remove arsenic',
      notes: [
        'Arsenic is a confirmed human carcinogen — interim bottled water is advisable while you install an RO or under-sink system.',
        'Under-Sink – Targeted with activated alumina is the best non-RO option for arsenic.',
      ],
    },

    arsenic_plus_other_exceeded: {
      headline: 'Arsenic + Other Contaminants — Pitcher Not Adequate',
      search: '(pitcher not suitable for this water profile — see RO or Under-Sink)',
      what: `Your water has arsenic combined with other elevated contaminants. No pitcher filter reliably
             addresses this combination. Reverse Osmosis (RO) is strongly recommended.
             If RO is truly impossible, see the Under-Sink – Targeted guide for the best available alternative.`,
      nsf: 'N/A — pitcher not adequate for this profile',
      avoid: 'All pitcher filters for primary protection in this scenario',
      notes: [
        'Consider interim bottled water for drinking and cooking until a proper system is installed.',
      ],
    },

    arsenic_detected: {
      headline: 'Arsenic Detected — Pitcher Has Limited Effectiveness',
      search: 'arsenic pitcher filter activated alumina NSF 53',
      what: `Arsenic has been detected at low levels. Standard carbon pitchers do not remove arsenic.
             If you want a pitcher as a secondary measure, search for one with a specific
             <em>NSF/ANSI 53 arsenic reduction</em> claim with activated alumina media.
             Availability is very limited — Under-Sink – Targeted is a much better option for arsenic.`,
      nsf: 'NSF/ANSI 53 (arsenic) — verify specifically',
      avoid: 'All standard carbon-block pitchers',
      notes: ['Pitcher is not the recommended solution for arsenic — see Under-Sink – Targeted.'],
    },

    chromium_exceeded: {
      headline: 'Chromium-6 Exceeded — Pitcher Not Adequate',
      search: '(pitcher not suitable — see Under-Sink – Targeted or RO for chromium-6)',
      what: `Chromium-6 (hexavalent chromium) above elevated levels requires ion-exchange or RO technology.
             Standard carbon pitchers <strong>do not remove chromium-6</strong>. A pitcher is not recommended
             as a primary solution for this water profile.`,
      nsf: 'N/A — pitcher not certified for chromium-6 removal',
      avoid: 'All standard carbon pitchers for chromium-6',
      notes: ['See RO or Under-Sink – Targeted buying guide for appropriate solutions.'],
    },

    chromium_detected: {
      headline: 'Chromium-6 Detected — Carbon Pitchers Insufficient',
      search: 'chromium 6 reduction pitcher (limited options — see Under-Sink)',
      what: `Chromium-6 has been detected. Carbon-block pitchers do not reliably remove chromium-6.
             The most effective pitcher-level option would require a specific ion-exchange resin —
             verify any claim carefully. Under-Sink – Targeted is the better option at this level.`,
      nsf: 'No widely-available NSF pitcher claim for chromium-6 — verify rigorously',
      avoid: 'Standard carbon pitchers',
      notes: ['Under-Sink – Targeted with specific chromium-6 media is more reliable.'],
    },

    lead_arsenic_detected: {
      headline: 'Lead and Arsenic Detected — Consider Under-Sink',
      search: 'NSF 53 lead arsenic pitcher dual certified (limited availability)',
      what: `Both lead and arsenic have been detected. This combination is difficult for pitchers to address:
             lead removal requires NSF/ANSI 53 certified carbon, while arsenic removal needs activated alumina.
             Very few pitchers carry both claims. Under-Sink – Targeted is the better choice.
             If a pitcher is your only option, search for <em>"lead arsenic pitcher NSF 53 activated alumina"</em>
             and verify both specific claims at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead + arsenic) — both claims required',
      avoid: 'Single-certified models',
      notes: ['Under-Sink – Targeted with dual media stages is far more reliable for this combination.'],
    },

    heavy_metals_detected: {
      headline: 'Heavy Metals Detected — Look for NSF/ANSI 53 Pitcher',
      search: 'heavy metals reduction pitcher NSF/ANSI 53',
      what: `Mercury and/or cadmium have been detected. Search for a pitcher with a specific
             NSF/ANSI 53 heavy metals reduction claim covering mercury or cadmium.
             Clearly Filtered tests against multiple heavy metals — verify the specific compounds
             in the certification at nsf.org.`,
      nsf: 'NSF/ANSI 53 (heavy metals — verify mercury and cadmium specifically)',
      avoid: 'Standard carbon pitchers without heavy metals claims',
      notes: ['Under-Sink – Targeted provides more reliable multi-metal coverage.'],
    },

    chloramine_dbp: {
      headline: 'Chloramine or High DBPs — Catalytic Carbon Pitcher',
      search: 'catalytic carbon pitcher chloramine disinfection byproducts',
      what: `Your water uses chloramine disinfection or has elevated disinfection byproducts (THMs, HAA5s).
             Standard activated carbon pitchers are less effective against chloramine.
             Search for <em>"catalytic carbon pitcher chloramine"</em> — catalytic carbon breaks down
             chloramines and reduces disinfection byproducts more effectively than standard carbon.`,
      nsf: 'NSF/ANSI 42 (chlorine/taste) + NSF/ANSI 53 (health effects)',
      avoid: 'Standard granular activated carbon (GAC) pitchers — less effective against chloramines',
      notes: [
        'UV wand recommended: chloramine removal from the pitcher reservoir may allow microbial growth.',
      ],
    },

    chlorine_dbp: {
      headline: 'Chlorine / Minor DBPs — Any Good Carbon Pitcher',
      search: 'NSF 42 pitcher carbon filter chlorine taste',
      what: `Your water has standard chlorine disinfection with mildly elevated disinfection byproducts.
             Any quality activated carbon pitcher with NSF/ANSI 42 certification will improve taste and
             significantly reduce chlorine and most byproducts. Search for
             <em>"NSF 42 pitcher filter carbon"</em>.`,
      nsf: 'NSF/ANSI 42 (aesthetic/chlorine)',
      avoid: 'No specific avoids — most major brand pitchers qualify',
      notes: ['UV wand recommended as always.'],
    },

    minor_concerns: {
      headline: 'Minor Concerns — Any Reputable Carbon Pitcher',
      search: 'NSF 42 carbon pitcher filter',
      what: `Your water has only minor concerns. Any quality carbon pitcher with NSF/ANSI 42
             certification is appropriate. Common options: Brita Standard, PUR, ZeroWater, Aquagear.
             Search for <em>"NSF 42 pitcher filter"</em>.`,
      nsf: 'NSF/ANSI 42 (aesthetic)',
      avoid: 'No specific avoids',
      notes: [
        'Drinking unfiltered is also a reasonable choice — your water has a clean overall profile.',
        'UV wand available as an upgrade for any pitcher.',
      ],
    },

    clean_profile: {
      headline: 'Clean Profile — Filter Optional',
      search: 'NSF 42 pitcher filter (optional)',
      what: `Your water tested clean across all measured contaminants. A pitcher is optional —
             primarily for taste preference or as a general precaution. Any NSF/ANSI 42 pitcher
             from a major brand is appropriate.`,
      nsf: 'NSF/ANSI 42 (aesthetic) — optional',
      avoid: 'No specific avoids',
      notes: ['Drinking unfiltered tap water is a perfectly reasonable choice with this water profile.'],
    },

    radio_exceeded: {
      headline: 'Radioactive Contaminants Exceeded — Pitcher Not Sufficient',
      search: '(pitcher not adequate — see RO for radioactive contaminant removal)',
      what: `Radioactive contaminants (radium, uranium) above EPA limits require reverse osmosis.
             Carbon pitchers do not remove radioactive contaminants. A pitcher is not recommended
             as a primary solution here.`,
      nsf: 'N/A — use RO',
      avoid: 'All pitcher filters as primary protection',
      notes: ['See Reverse Osmosis (RO) buying guide. Interim bottled water advisable.'],
    },

    bio_exceeded: {
      headline: 'Biological Contamination — Pitcher Plus UV Required',
      search: 'NSF 53 pitcher filter pathogen reduction UV wand',
      what: `Biological contaminants have been detected. A pitcher alone is insufficient — you need
             a combination of an NSF/ANSI 53 or P231 certified filter AND a UV disinfection step.
             Search for <em>"UV pitcher purifier NSF P231"</em> or use a LARQ PureVis pitcher (~$130)
             which integrates UV disinfection automatically. A SteriPen UV wand (~$35–$70) can supplement
             any standard pitcher.`,
      nsf: 'NSF P231 (microbiological purification) or NSF/ANSI 53 + separate UV',
      avoid: 'Standard carbon pitchers without UV — they do not inactivate bacteria or viruses',
      notes: [
        'Boil water as an interim measure if advised by your water system.',
        'LARQ PureVis (~$130) auto-UV pitcher is the simplest single-device solution.',
      ],
    },

  }, // end pitcher


  // ════════════════════════════════════════════════════════════════════════════
  // UNDER-SINK – TARGETED
  // ════════════════════════════════════════════════════════════════════════════
  undersink: {

    pfas_exceeded: {
      headline: 'PFAS Exceeded — Under-Sink with NSF/ANSI 473 Certified Media',
      search: 'under sink filter NSF/ANSI 473 PFAS certified countertop',
      what: `Your water has PFAS above the 2024 EPA limit. An Under-Sink – Targeted system with
             NSF/ANSI 473 certified PFAS reduction provides reliable tap-level removal while preserving
             fluoride — a key advantage over RO. Search for <em>"under sink NSF 473 PFAS filter"</em>.
             Multipure Aquaperform (MP880SB) and Clearly Filtered under-sink models are well-documented.
             Verify specific compound coverage (PFOA, PFOS, PFHxS, PFNA) at nsf.org.`,
      nsf: 'NSF/ANSI 473 (PFAS) + NSF/ANSI 53 (health effects) + NSF/ANSI 372 (lead-free)',
      avoid: 'Standard carbon-block under-sink filters without explicit PFAS certification',
      notes: [
        'Key advantage over RO: preserves beneficial fluoride if your water is fluoridated.',
        'Optional UV upgrade available — reduces microbial risk at the tap.',
        'Replace cartridges on the manufacturer\'s schedule — PFAS breakthrough gives no taste warning.',
        'Use only if RO is not feasible when PFAS is above the EPA limit.',
      ],
    },

    pfas_exceeded_lead_exceeded: {
      headline: 'PFAS and Lead Both Exceeded — Dual NSF 473 + 53 Under-Sink System',
      search: 'under sink filter NSF 473 PFAS NSF 53 lead dual certified',
      what: `Both PFAS and lead are above their EPA limits. You need an under-sink system certified for
             <em>both</em> NSF/ANSI 473 (PFAS) and NSF/ANSI 53 (lead reduction).
             Multipure Aquaperform (MP880SB) and select Clearly Filtered under-sink models carry both claims.
             Verify at nsf.org that the specific model covers your PFAS compounds.`,
      nsf: 'NSF/ANSI 473 (PFAS) + NSF/ANSI 53 (lead) — both required',
      avoid: 'Single-certified systems — you need both claims',
      notes: [
        'RO is a stronger option when both contaminants exceed limits — consider it if installation is feasible.',
        'UV upgrade recommended.',
        'Replace cartridges per schedule — two contaminants above limit increases urgency.',
      ],
    },

    pfas_detected: {
      headline: 'PFAS Detected (Below Limit) — NSF/ANSI 473 Under-Sink',
      search: 'under sink NSF 473 PFAS filter below limit precautionary',
      what: `PFAS detected below EPA limits — a precautionary under-sink system with NSF/ANSI 473
             certification provides solid protection while preserving fluoride.
             Search for <em>"under sink NSF 473 PFAS below limit"</em>.
             Multipure MP880SB is a well-documented option.`,
      nsf: 'NSF/ANSI 473 (PFAS)',
      avoid: 'Standard carbon-only under-sink filters without PFAS claims',
      notes: [
        'Preserves fluoride — ideal if your water is fluoridated.',
        'UV upgrade available for additional microbial protection.',
      ],
    },

    pfas_detected_fluoridated: {
      headline: 'PFAS Detected, Fluoridated Water — Under-Sink Is the Preferred Choice',
      search: 'NSF 473 under sink PFAS fluoride preserving filter',
      what: `PFAS detected and your water is fluoridated. Under-Sink – Targeted is preferred over
             RO here because it removes PFAS while retaining fluoride. Search for
             <em>"NSF 473 PFAS under sink filter"</em>. Multipure Aquaperform (MP880SB)
             is the most commonly recommended option for this profile.`,
      nsf: 'NSF/ANSI 473 (PFAS)',
      avoid: 'RO — removes fluoride; standard carbon-only filters',
      notes: [
        'This is the recommended primary filter for fluoridated communities with PFAS detections.',
        'UV upgrade available.',
      ],
    },

    pfas_detected_lead_detected: {
      headline: 'PFAS and Lead Both Detected — Dual-Certified Under-Sink',
      search: 'under sink NSF 473 NSF 53 PFAS lead dual certified',
      what: `Both PFAS and lead have been detected. A dual-certified under-sink system (NSF/ANSI 473 + 53)
             addresses both effectively while preserving fluoride. Multipure Aquaperform (MP880SB)
             is a strong option — verify both claims at nsf.org.`,
      nsf: 'NSF/ANSI 473 (PFAS) + NSF/ANSI 53 (lead)',
      avoid: 'Single-certified systems',
      notes: ['UV upgrade available.', 'Preserves fluoride unlike RO.'],
    },

    pfas_detected_lead_exceeded: {
      headline: 'PFAS Detected + Lead Exceeded — Dual NSF 53 + 473 Under-Sink',
      search: 'under sink NSF 53 lead NSF 473 PFAS exceeded detected',
      what: `Lead is above 5 ppb and PFAS is detected. Dual-certified under-sink (NSF/ANSI 53 + 473)
             is required. Multipure Aquaperform (MP880SB) is the primary option for this combination.
             Verify both claims at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead) + NSF/ANSI 473 (PFAS)',
      avoid: 'Single-certified systems',
      notes: ['RO is a stronger option when lead is above 5 ppb — consider it if installation is feasible.'],
    },

    lead_exceeded: {
      headline: 'Lead Elevated — NSF/ANSI 53 Certified Under-Sink Filter',
      search: 'under sink filter NSF/ANSI 53 lead reduction certified',
      what: `Lead above 5 ppb. An under-sink system with NSF/ANSI 53 lead certification provides
             reliable, high-flow tap-level protection while preserving fluoride and minerals.
             Search for <em>"under sink NSF 53 lead filter"</em>. Multipure, Clearly Filtered,
             and Culligan under-sink models with lead claims are well-documented.
             Verify the specific model's lead claim at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead reduction)',
      avoid: 'NSF/ANSI 42-only under-sink filters — they cover taste, not lead',
      notes: [
        'Carbon-based under-sink filters preserve fluoride and minerals — a key advantage over RO for lead-only profiles.',
        'Flush the tap 30 seconds before using if water has sat in pipes overnight.',
        'UV upgrade available as optional premium add-on.',
      ],
    },

    lead_detected: {
      headline: 'Lead Detected — NSF/ANSI 53 Under-Sink Filter',
      search: 'under sink NSF 53 lead reduction filter',
      what: `Lead detected at low levels. An under-sink system with NSF/ANSI 53 lead certification
             provides reliable protection. Search for <em>"under sink NSF 53 lead"</em>.`,
      nsf: 'NSF/ANSI 53 (lead)',
      avoid: 'NSF/ANSI 42-only systems',
      notes: ['Preserves fluoride. UV upgrade available.'],
    },

    lead_detected_fluoridated: {
      headline: 'Lead Detected, Fluoridated — Under-Sink NSF/ANSI 53 (Preserves Fluoride)',
      search: 'NSF 53 lead under sink filter fluoride preserving',
      what: `Lead detected and water is fluoridated. Under-Sink – Targeted with NSF/ANSI 53
             certification removes lead while retaining fluoride — ideal for fluoridated communities.
             Search for <em>"NSF 53 lead under sink filter"</em>.`,
      nsf: 'NSF/ANSI 53 (lead)',
      avoid: 'RO — removes fluoride',
      notes: ['This is the recommended primary filter for this water profile.', 'UV upgrade available.'],
    },

    lead_exceeded_pfas_detected: {
      headline: 'Lead Exceeded + PFAS Detected — Dual Certified Under-Sink',
      search: 'under sink dual NSF 53 NSF 473 lead PFAS',
      what: `Lead is above 5 ppb and PFAS is detected. You need a system certified for both
             NSF/ANSI 53 (lead) and NSF/ANSI 473 (PFAS). Multipure Aquaperform (MP880SB)
             is the primary documented option. Verify at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead) + NSF/ANSI 473 (PFAS)',
      avoid: 'Single-certified systems',
      notes: ['UV upgrade available.'],
    },

    lead_arsenic_detected: {
      headline: 'Lead and Arsenic Detected — Multipure Aquaperform or Equivalent',
      search: 'under sink NSF 53 lead arsenic activated alumina filter Multipure Aquaperform',
      what: `Both lead and arsenic have been detected. You need an under-sink system with both an
             NSF/ANSI 53 lead reduction claim AND an arsenic reduction stage (activated alumina).
             Multipure Aquaperform (MP880SB) specifically includes activated alumina for arsenic
             and is NSF/ANSI 53 certified for lead. Verify both claims at nsf.org.`,
      nsf: 'NSF/ANSI 53 (lead + arsenic) — verify both claims',
      avoid: 'Standard carbon-only under-sink filters',
      notes: [
        'Activated alumina removes arsenic V (the form found in treated municipal water).',
        'Always note: "Standard carbon block filters do not remove arsenic."',
        'UV upgrade available.',
      ],
    },

    arsenic_exceeded_solo: {
      headline: 'Arsenic Exceeded — Activated Alumina Under-Sink (Multipure Aquaperform)',
      search: 'under sink arsenic removal activated alumina NSF 53 Multipure Aquaperform MP880SB',
      what: `Arsenic above the EPA limit (10 ppb) requires specialized media.
             Standard carbon-block filters do <strong>not</strong> remove arsenic.
             Search for <em>"under sink activated alumina arsenic NSF 53"</em>.
             The Multipure Aquaperform (MP880SB) is the most commonly recommended model for municipal
             arsenic — it uses activated alumina for arsenic and is NSF certified.
             Verify the arsenic claim at nsf.org.`,
      nsf: 'NSF/ANSI 53 (arsenic reduction via activated alumina)',
      avoid: 'Standard carbon-block under-sink filters — they do not remove arsenic',
      notes: [
        'Municipal water arsenic is almost always Arsenic V — activated alumina is highly effective.',
        'Interim bottled water advisable until the system is installed and verified.',
        'UV upgrade available.',
      ],
    },

    arsenic_detected: {
      headline: 'Arsenic Detected — Under-Sink with Activated Alumina Stage',
      search: 'under sink activated alumina arsenic reduction NSF 53',
      what: `Arsenic detected at low levels. An under-sink system with an activated alumina stage
             (for arsenic) plus carbon block (for taste and trace organics) is the right approach.
             Multipure Aquaperform (MP880SB) is the recommended starting point.
             Search for <em>"under sink NSF 53 arsenic activated alumina"</em>.`,
      nsf: 'NSF/ANSI 53 (arsenic)',
      avoid: 'Standard carbon-only under-sink filters',
      notes: ['Standard carbon block filters do not remove arsenic.'],
    },

    arsenic_plus_other_exceeded: {
      headline: 'Arsenic + Other Contaminants — Consider RO',
      search: 'under sink arsenic multiple contaminants (RO may be more appropriate)',
      what: `Arsenic combined with other elevated contaminants is a challenging profile for under-sink
             targeted systems. RO is the more comprehensive solution. If RO is not feasible, search for
             <em>"under sink multi-stage arsenic PFAS lead NSF 53 473"</em> and verify every
             specific claim carefully at nsf.org.`,
      nsf: 'NSF/ANSI 53 + 473 as applicable — verify each claim',
      avoid: 'Single-stage systems for this complex profile',
      notes: ['RO is strongly recommended for this water profile.'],
    },

    chromium_exceeded: {
      headline: 'Chromium-6 Elevated — Specialized Under-Sink Required',
      search: 'under sink chromium 6 hexavalent chromium reduction ion exchange filter',
      what: `Chromium-6 (hexavalent chromium) above elevated levels requires specialized media —
             typically ion exchange or reverse osmosis. Standard carbon-block filters do not reliably
             remove chromium-6. Search for <em>"chromium-6 reduction under sink ion exchange"</em>.
             Verify any chromium-6 specific claim carefully — "total chromium" and "chromium-6"
             are different certifications.`,
      nsf: 'NSF/ANSI 53 (chromium-6 specific claim — verify it covers Cr-6 not just total chromium)',
      avoid: 'Standard carbon-block systems without explicit Cr-6 claim',
      notes: [
        'No widely available NSF/ANSI 53 under-sink system has a specific Cr-6 claim at this time — verify nsf.org.',
        'RO removes chromium-6 reliably and may be the better option.',
      ],
    },

    chromium_detected: {
      headline: 'Chromium-6 Detected — Ion-Exchange Under-Sink or RO',
      search: 'under sink chromium-6 removal ion exchange filter',
      what: `Chromium-6 detected at lower levels. Standard carbon filters do not remove it.
             Search for <em>"chromium-6 under sink ion exchange filter"</em> and verify the
             specific Cr-6 claim at nsf.org. If no suitable system is found, RO is the alternative.`,
      nsf: 'NSF/ANSI 53 (chromium-6) — verify specificity',
      avoid: 'Carbon-only under-sink systems',
      notes: ['RO is a reliable alternative if a suitable under-sink Cr-6 system cannot be found.'],
    },

    heavy_metals_detected: {
      headline: 'Heavy Metals Detected — Multi-Stage Under-Sink with NSF/ANSI 53',
      search: 'under sink NSF 53 heavy metals mercury cadmium reduction filter',
      what: `Mercury and/or cadmium detected. Search for an under-sink system with a specific
             NSF/ANSI 53 claim covering mercury and/or cadmium. Multi-stage systems with
             ion exchange resin are the most effective. Verify the specific heavy metals listed
             in the certification at nsf.org.`,
      nsf: 'NSF/ANSI 53 (heavy metals — verify mercury/cadmium specifically)',
      avoid: 'Standard single-stage carbon-block filters without heavy metals claims',
      notes: ['RO removes most heavy metals comprehensively — consider it for complex profiles.'],
    },

    nitrate_exceeded: {
      headline: 'Nitrates Exceeded — Under-Sink Ion Exchange for Nitrates',
      search: 'under sink nitrate reduction ion exchange filter NSF 58 anion exchange',
      what: `Nitrates above the EPA limit (10 mg/L) require reverse osmosis or specialized anion
             exchange resin. Standard carbon-block under-sink filters do not remove nitrates.
             Search for <em>"under sink nitrate reduction ion exchange anion"</em> or
             an RO system with NSF/ANSI 58 certification.
             Verify the nitrate reduction claim specifically at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO, includes nitrates) or NSF/ANSI 53 (specific anion exchange)',
      avoid: 'Standard carbon-block under-sink filters — they do not remove nitrates',
      notes: [
        'RO is more reliable for nitrates than ion exchange in most residential settings.',
        'Nitrates are especially dangerous for infants under 6 months — use bottled water for formula if nitrates exceed 10 mg/L.',
      ],
    },

    radio_exceeded: {
      headline: 'Radioactive Contaminants — RO Is Required; Under-Sink Is Secondary',
      search: 'under sink radium uranium removal (RO preferred for radioactive contaminants)',
      what: `Radioactive contaminants (radium, uranium) above EPA limits are most reliably removed
             by reverse osmosis. If RO is not feasible, some under-sink systems with specific
             ion-exchange stages can reduce radium. Search for
             <em>"under sink radium removal ion exchange NSF 58"</em> — verify the specific radium
             or uranium claim carefully.`,
      nsf: 'NSF/ANSI 58 or 53 — verify radioactive-specific claim',
      avoid: 'Standard carbon-only under-sink systems',
      notes: ['RO is strongly preferred for radioactive contaminants. Interim bottled water advisable.'],
    },

    chloramine_dbp: {
      headline: 'Chloramine / Disinfection Byproducts — Catalytic Carbon Under-Sink',
      search: 'under sink catalytic carbon filter chloramine THM HAA disinfection byproducts',
      what: `Your water uses chloramine disinfection or has elevated disinfection byproducts (THMs, HAA5s).
             Standard activated carbon is less effective against chloramine. Search for
             <em>"under sink catalytic carbon chloramine"</em> — catalytic carbon (e.g., Centaur carbon)
             breaks down chloramines effectively. Look for NSF/ANSI 42 and 53 certifications.`,
      nsf: 'NSF/ANSI 42 + NSF/ANSI 53 (health effects)',
      avoid: 'Standard GAC-only under-sink filters for chloramine-treated water',
      notes: ['UV upgrade available as optional premium add-on.'],
    },

    chlorine_dbp: {
      headline: 'Chlorine / Minor DBPs — Standard NSF 42 + 53 Under-Sink',
      search: 'under sink carbon filter NSF 42 NSF 53 chlorine taste THM',
      what: `Your water has standard chlorine disinfection with mildly elevated byproducts.
             A standard under-sink carbon-block filter with NSF/ANSI 42 and 53 certifications
             will significantly reduce chlorine and disinfection byproducts. Search for
             <em>"under sink NSF 42 53 carbon block filter"</em>.`,
      nsf: 'NSF/ANSI 42 + NSF/ANSI 53',
      avoid: 'No specific avoids — most quality under-sink carbon systems qualify',
      notes: ['UV upgrade available.'],
    },

    bio_exceeded: {
      headline: 'Biological Contamination — Under-Sink with UV Stage',
      search: 'under sink UV filter NSF P231 biological purification',
      what: `Biological contaminants require physical removal plus UV disinfection.
             Search for an under-sink system with both an NSF/ANSI 53 (or P231) filtration stage
             <em>and</em> an integrated UV disinfection stage. Many manufacturers offer combined
             carbon + UV systems. Search for <em>"under sink UV purifier NSF P231"</em>.`,
      nsf: 'NSF P231 (microbiological) + NSF/ANSI 53 or 42',
      avoid: 'Carbon-only under-sink systems without UV for biological contamination',
      notes: [
        'Follow any boil-water advisory while installing the system.',
        'UV bulbs require annual replacement — set a calendar reminder.',
      ],
    },

    minor_concerns: {
      headline: 'Minor Concerns — Standard NSF 42/53 Under-Sink',
      search: 'under sink carbon filter NSF 42 53',
      what: `Your water has only minor concerns. A standard under-sink carbon-block filter with
             NSF/ANSI 42 and 53 certifications provides solid general protection.`,
      nsf: 'NSF/ANSI 42 + NSF/ANSI 53',
      avoid: 'No specific avoids',
      notes: ['Drinking unfiltered is also a reasonable choice for this water profile.'],
    },

    clean_profile: {
      headline: 'Clean Profile — Under-Sink Optional for Peace of Mind',
      search: 'under sink carbon filter NSF 42 (optional)',
      what: `Your water tested clean. An under-sink filter is optional — primarily for taste preference
             or general peace of mind. Any NSF/ANSI 42 certified under-sink system from a reputable
             manufacturer is appropriate.`,
      nsf: 'NSF/ANSI 42 (optional)',
      avoid: 'No specific avoids',
      notes: ['Drinking unfiltered tap water is a perfectly reasonable choice with this water profile.'],
    },

  }, // end undersink


  // ════════════════════════════════════════════════════════════════════════════
  // REVERSE OSMOSIS (RO)
  // ════════════════════════════════════════════════════════════════════════════
  ro: {

    pfas_exceeded: {
      headline: 'PFAS Exceeded — RO Full Stage for Maximum PFAS Removal',
      search: 'reverse osmosis system NSF/ANSI 58 PFAS certified remineralization UV',
      what: `PFAS above the 2024 EPA limit. RO removes >95% of PFAS compounds. Search for
             <em>"RO system NSF/ANSI 58 PFAS remineralization"</em>. Always select a system
             that includes: (1) RO membrane, (2) remineralization/alkalinity stage,
             (3) UV final stage. AquaTru, iSpring RCC7AK, and APEC ROES-PH75 are commonly cited
             starting points — verify NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (reverse osmosis) — verify PFAS-specific reduction data in the certification',
      avoid: 'RO systems without remineralization — re-add alkalinity after RO; whole-house RO is overkill',
      notes: [
        'Always pair RO with remineralization — pure RO water is mildly acidic and can leach minerals from pipes.',
        'UV final stage reduces any microbial risk at the storage tank.',
        'RO removes ~85–92% of fluoride — note for fluoridated communities.',
        'Under-sink point-of-use is sufficient; whole-house RO is not recommended.',
      ],
    },

    pfas_exceeded_lead_exceeded: {
      headline: 'PFAS and Lead Both Exceeded — RO Strongly Recommended',
      search: 'RO reverse osmosis NSF 58 PFAS lead both exceeded remineralization UV',
      what: `Both PFAS and lead are above their EPA limits — this is the scenario where RO provides
             the most comprehensive protection. Search for <em>"RO system NSF 58 PFAS lead remineralization UV"</em>.
             Verify the specific PFAS and lead reduction data in the NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO) — verify both PFAS and lead reduction data',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'Remineralization stage is mandatory — RO strips beneficial minerals.',
        'UV stage recommended.',
        'RO removes fluoride — see fluoride note if applicable.',
      ],
    },

    pfas_detected: {
      headline: 'PFAS Detected (Below Limit) — RO for Complete Peace of Mind',
      search: 'reverse osmosis NSF 58 PFAS below limit remineralization',
      what: `PFAS detected below EPA limits. RO provides the most thorough removal — >95% of PFAS
             compounds — for complete peace of mind. Search for
             <em>"under-sink RO NSF 58 remineralization UV"</em>. Note: Under-Sink – Targeted
             is also a strong option if PFAS is below the limit, especially in fluoridated communities.`,
      nsf: 'NSF/ANSI 58 (reverse osmosis)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'For below-limit PFAS in fluoridated communities, Under-Sink – Targeted may be preferable (preserves fluoride).',
        'RO removes ~85–92% of fluoride — relevant if your water is fluoridated.',
        'Remineralization stage mandatory.',
      ],
    },

    pfas_detected_fluoridated: {
      headline: 'PFAS Detected, Fluoridated — RO With Fluoride Caveat',
      search: 'RO reverse osmosis PFAS fluoride remineralization (fluoride note important)',
      what: `PFAS detected and your water is fluoridated. RO removes both PFAS and fluoride.
             If you proceed with RO, you must either: (a) accept the fluoride loss and consult
             your dentist about supplementation, or (b) consider Under-Sink – Targeted which
             removes PFAS while retaining fluoride. If you choose RO, search for
             <em>"RO system NSF 58 remineralization stage"</em> — the remineralization stage
             helps restore alkalinity but does not restore fluoride.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'IMPORTANT: RO removes ~85–92% of fluoride. Standard remineralization cartridges do not restore fluoride.',
        'Consult your dentist about fluoride supplementation if you have young children.',
        'Under-Sink – Targeted is often the better choice for fluoridated communities with PFAS detections.',
      ],
    },

    pfas_detected_lead_detected: {
      headline: 'PFAS and Lead Both Detected — RO Comprehensive Option',
      search: 'RO reverse osmosis NSF 58 PFAS lead remineralization UV',
      what: `Both PFAS and lead detected. RO removes both comprehensively. Search for
             <em>"RO system NSF 58 remineralization UV"</em>. Verify PFAS and lead reduction
             data in the certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'Remineralization mandatory.',
        'Under-Sink – Targeted (dual NSF 473 + 53) is also a strong option that preserves fluoride.',
      ],
    },

    pfas_detected_lead_exceeded: {
      headline: 'PFAS Detected + Lead Exceeded — RO Recommended',
      search: 'reverse osmosis NSF 58 lead PFAS remineralization UV',
      what: `Lead above 5 ppb and PFAS detected. RO handles both effectively. Search for
             <em>"under-sink RO NSF 58 remineralization"</em>. Verify lead reduction data in
             the NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: ['Remineralization mandatory.', 'RO removes fluoride if applicable.'],
    },

    lead_exceeded: {
      headline: 'Lead Elevated — RO or Certified Under-Sink Both Viable',
      search: 'under sink RO NSF 58 lead exceeded remineralization OR under sink NSF 53 lead',
      what: `Lead above 5 ppb. RO removes lead completely. Search for
             <em>"under-sink RO NSF 58 remineralization"</em>. Note: For lead-only profiles,
             Under-Sink – Targeted with NSF/ANSI 53 certification is often preferred because
             it preserves beneficial minerals and fluoride. RO is the stronger option if other
             contaminants are also present.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'Carbon-based under-sink (NSF/ANSI 53) is often preferred for lead-only profiles — preserves minerals.',
        'RO removes fluoride — consider Under-Sink – Targeted if water is fluoridated.',
        'Remineralization stage mandatory if you choose RO.',
      ],
    },

    lead_detected: {
      headline: 'Lead Detected — RO Is Comprehensive But May Be Overkill',
      search: 'under sink RO NSF 58 OR under sink NSF 53 lead (see note)',
      what: `Lead detected at lower levels. RO removes lead comprehensively, but for low-level
             lead detection, Under-Sink – Targeted with NSF/ANSI 53 is often the more proportional
             response (preserves fluoride and minerals). If you prefer RO, search for
             <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'For low-level lead, Under-Sink – Targeted (NSF/ANSI 53) may be the better choice — preserves fluoride.',
        'Remineralization mandatory if you choose RO.',
      ],
    },

    lead_detected_fluoridated: {
      headline: 'Lead Detected, Fluoridated — Consider Under-Sink Instead',
      search: 'under sink RO NSF 58 (fluoride note: consider Under-Sink – Targeted instead)',
      what: `Lead detected and your water is fluoridated. RO removes lead but also removes ~85–92%
             of fluoride. For this profile, Under-Sink – Targeted (NSF/ANSI 53) is often the better
             choice — it removes lead while retaining fluoride. If you prefer RO, search for
             <em>"under-sink RO NSF 58 remineralization"</em> and consult your dentist about
             fluoride supplementation.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'IMPORTANT: RO removes ~85–92% of fluoride. Under-Sink – Targeted (NSF/ANSI 53) is often preferable for fluoridated communities.',
        'Remineralization stage mandatory.',
      ],
    },

    lead_exceeded_pfas_detected: {
      headline: 'Lead Exceeded + PFAS Detected — RO Strongly Recommended',
      search: 'reverse osmosis NSF 58 lead PFAS remineralization UV',
      what: `Lead above 5 ppb and PFAS detected. RO handles both. Search for
             <em>"under-sink RO NSF 58 remineralization UV"</em>. Verify lead and PFAS
             reduction in the NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: ['Remineralization mandatory.', 'UV stage strongly recommended.'],
    },

    nitrate_exceeded: {
      headline: 'Nitrates Exceeded — RO Is the Most Reliable Solution',
      search: 'reverse osmosis RO system NSF 58 nitrate reduction remineralization',
      what: `Nitrates above the EPA limit (10 mg/L). RO is the most reliable residential method
             for nitrate removal — it removes 85–95% of nitrates via the semipermeable membrane.
             Search for <em>"under-sink RO NSF 58 nitrate remineralization"</em>.
             Verify nitrate reduction data in the NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO — verify nitrate reduction data specifically)',
      avoid: 'RO without remineralization; whole-house RO; carbon-only filters (do not remove nitrates)',
      notes: [
        'Nitrates are especially dangerous for infants under 6 months — use certified filtered or bottled water for formula.',
        'Standard carbon or ion-exchange pitchers and under-sink systems do not remove nitrates.',
        'Remineralization stage mandatory.',
      ],
    },

    radio_exceeded: {
      headline: 'Radioactive Contaminants — RO Strongly Recommended',
      search: 'reverse osmosis RO NSF 58 radium uranium removal remineralization',
      what: `Radioactive contaminants (radium, uranium) above EPA limits. RO effectively removes
             radium and uranium via the semipermeable membrane. Search for
             <em>"under-sink RO NSF 58 radium uranium removal"</em>.
             Verify specific radium/uranium reduction data in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO — verify radium/uranium reduction data)',
      avoid: 'Carbon-only filters; whole-house RO',
      notes: [
        'Interim bottled water is advisable until RO system is installed and verified.',
        'Remineralization stage mandatory.',
        'UV final stage recommended.',
      ],
    },

    arsenic_exceeded_solo: {
      headline: 'Arsenic Exceeded — RO Is Highly Effective',
      search: 'reverse osmosis RO NSF 58 arsenic removal remineralization',
      what: `Arsenic above the EPA limit (10 ppb). RO removes arsenic V (the predominant form in
             treated municipal water) at >95% efficiency. Search for
             <em>"under-sink RO NSF 58 arsenic removal"</em>. Verify arsenic reduction data in
             the NSF/ANSI 58 certification at nsf.org.`,
      nsf: 'NSF/ANSI 58 (RO — verify arsenic reduction data)',
      avoid: 'Carbon-only filters; whole-house RO',
      notes: [
        'Interim bottled water advisable until RO system is installed.',
        'Remineralization stage mandatory.',
        'Under-Sink – Targeted with activated alumina is also an option if RO is not feasible.',
      ],
    },

    arsenic_detected: {
      headline: 'Arsenic Detected — RO Provides Comprehensive Removal',
      search: 'reverse osmosis RO NSF 58 arsenic below limit remineralization',
      what: `Arsenic detected at low levels. RO removes arsenic V comprehensively. If RO installation
             is not feasible, Under-Sink – Targeted with activated alumina (Multipure Aquaperform)
             is the alternative. Search for <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'Carbon-only filters; whole-house RO',
      notes: ['Remineralization mandatory.', 'Under-Sink – Targeted with activated alumina is a good alternative.'],
    },

    arsenic_plus_other_exceeded: {
      headline: 'Arsenic + Multiple Contaminants — RO Strongly Recommended',
      search: 'reverse osmosis RO NSF 58 arsenic PFAS lead multiple contaminants remineralization UV',
      what: `Arsenic combined with other elevated contaminants. RO is the most comprehensive solution
             for complex multi-contaminant profiles. Search for
             <em>"under-sink RO NSF 58 remineralization UV"</em>. Verify removal data for each
             relevant contaminant in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO — verify data for each contaminant present)',
      avoid: 'Single-stage under-sink systems; whole-house RO',
      notes: [
        'Interim bottled water advisable.',
        'Remineralization and UV stages strongly recommended.',
      ],
    },

    chromium_exceeded: {
      headline: 'Chromium-6 Elevated — RO Removes Chromium-6 Effectively',
      search: 'reverse osmosis RO NSF 58 chromium-6 hexavalent chromium removal',
      what: `Chromium-6 (hexavalent chromium) elevated. RO removes chromium-6 at >95% via the
             semipermeable membrane. Search for <em>"under-sink RO NSF 58 chromium removal"</em>.
             Verify chromium-6 (not just total chromium) reduction data in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO — verify chromium-6 data specifically)',
      avoid: 'Carbon-only under-sink systems for chromium-6; whole-house RO',
      notes: ['Remineralization mandatory.', 'UV stage recommended.'],
    },

    chromium_detected: {
      headline: 'Chromium-6 Detected — RO Is the Reliable Option',
      search: 'reverse osmosis RO NSF 58 chromium-6 low level',
      what: `Chromium-6 detected at lower levels. RO removes it reliably. If installation is not
             feasible, see Under-Sink – Targeted with ion exchange media as an alternative.
             Search for <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'Carbon-only systems; whole-house RO',
      notes: ['Remineralization mandatory.'],
    },

    heavy_metals_detected: {
      headline: 'Heavy Metals Detected — RO Removes Multiple Metals Simultaneously',
      search: 'reverse osmosis RO NSF 58 heavy metals mercury cadmium lead removal',
      what: `Mercury and/or cadmium detected. RO removes multiple heavy metals simultaneously via
             the RO membrane. Search for <em>"under-sink RO NSF 58 remineralization"</em>.
             Verify the specific heavy metals coverage in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO — verify heavy metal reduction data)',
      avoid: 'Carbon-only filters for heavy metals; whole-house RO',
      notes: ['Remineralization mandatory.'],
    },

    lead_arsenic_detected: {
      headline: 'Lead and Arsenic Detected — RO Handles Both',
      search: 'reverse osmosis RO NSF 58 lead arsenic remineralization',
      what: `Both lead and arsenic detected. RO removes both via the membrane. Search for
             <em>"under-sink RO NSF 58 remineralization"</em>. Verify lead and arsenic reduction
             in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'Carbon-only systems; whole-house RO',
      notes: ['Remineralization mandatory.', 'Under-Sink – Targeted with activated alumina is an alternative if RO not feasible.'],
    },

    chloramine_dbp: {
      headline: 'Chloramine / High DBPs — RO Provides Thorough Removal',
      search: 'reverse osmosis RO NSF 58 chloramine disinfection byproducts THM HAA remineralization',
      what: `Chloramine or elevated disinfection byproducts. RO removes essentially all DBPs and organic
             compounds. This may be more than needed for DBPs alone — Under-Sink – Targeted with catalytic
             carbon is often sufficient for chloramine/DBP profiles. If you prefer RO, search for
             <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: [
        'For chloramine/DBP only, Under-Sink – Targeted with catalytic carbon is often more proportional.',
        'Remineralization mandatory.',
      ],
    },

    chlorine_dbp: {
      headline: 'Chlorine / Minor DBPs — RO Is Thorough but May Be Overkill',
      search: 'reverse osmosis RO NSF 58 (may be overkill for minor DBP concerns)',
      what: `Minor chlorine/DBP concerns. RO removes them completely but is likely more than required.
             A carbon-based Under-Sink – Targeted or Pitcher is usually sufficient for this profile.
             If you prefer RO for comprehensive coverage, search for
             <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'RO without remineralization; whole-house RO',
      notes: ['Under-Sink – Targeted or Pitcher is often the more proportional choice for this water profile.', 'Remineralization mandatory.'],
    },

    bio_exceeded: {
      headline: 'Biological Contamination — RO + UV Full Stage',
      search: 'reverse osmosis RO UV NSF 58 P231 biological purification remineralization',
      what: `Biological contaminants require both physical filtration and UV disinfection.
             An RO system with a UV final stage provides the most comprehensive protection.
             Search for <em>"RO system UV stage NSF 58 P231 biological remineralization"</em>.
             Many manufacturers offer RO + UV combination systems.`,
      nsf: 'NSF/ANSI 58 (RO) + NSF P231 (microbiological) or UV stage',
      avoid: 'RO without UV for biological contamination; whole-house RO',
      notes: [
        'UV bulbs require annual replacement — set a calendar reminder.',
        'Follow any boil-water advisory while installing.',
        'Remineralization mandatory.',
      ],
    },

    minor_concerns: {
      headline: 'Minor Concerns — RO Is Comprehensive but Likely More Than Needed',
      search: 'reverse osmosis RO NSF 58 (may be overkill — see Pitcher or Under-Sink)',
      what: `Your water has only minor concerns. RO will certainly provide clean water, but a Pitcher
             or Under-Sink – Targeted filter is usually more proportional and cost-effective for this profile.
             If you prefer RO for peace of mind, search for <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'Whole-house RO',
      notes: [
        'Drinking unfiltered is also a reasonable choice for this water profile.',
        'Pitcher or Under-Sink – Targeted are more proportional for minor concerns.',
        'Remineralization mandatory.',
      ],
    },

    clean_profile: {
      headline: 'Clean Profile — RO Is Thorough but Optional',
      search: 'reverse osmosis RO NSF 58 (optional for clean water)',
      what: `Your water tested clean. RO is an option for those who want complete peace of mind,
             but it is likely more than necessary. A Pitcher is the more proportional choice.
             If you choose RO, search for <em>"under-sink RO NSF 58 remineralization"</em>.`,
      nsf: 'NSF/ANSI 58 (RO) — optional',
      avoid: 'Whole-house RO',
      notes: [
        'Drinking unfiltered tap water is a perfectly reasonable choice with this water profile.',
        'Remineralization mandatory if you choose RO.',
      ],
    },

    radio_detected: {
      headline: 'Low-Level Radioactive Contaminants — RO As Precaution',
      search: 'reverse osmosis RO NSF 58 radium uranium low level remineralization',
      what: `Radioactive contaminants detected at low levels. RO provides the most reliable removal.
             Search for <em>"under-sink RO NSF 58 remineralization"</em>.
             Verify radium/uranium reduction data in the NSF/ANSI 58 certification.`,
      nsf: 'NSF/ANSI 58 (RO)',
      avoid: 'Carbon-only filters for radioactive contaminants; whole-house RO',
      notes: ['Remineralization mandatory.'],
    },

  }, // end ro

}; // end BUYING_GUIDE

// Export for module environments
if (typeof module !== 'undefined') module.exports = { BUYING_GUIDE, SCENARIO_LEVELS, getScenario };
