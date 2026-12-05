//! Persona -> browser fingerprint bridge.
//!
//! Turns a persona into a coherent, DETERMINISTIC browser fingerprint: the same
//! persona always yields the same fingerprint (stable lineage), different
//! personas yield different coherent fingerprints (swarm rotates identity).
//! Coherence over synthesis: SELECT from real-world component pools keyed by the
//! persona's slot coordinates — never synthesize impossible combos.
//!
//! ## R-2 honesty bounds (2026-10-10 brutal audit)
//!
//! Catches: deterministic-derivation integrity (same persona → same
//! fingerprint; no impossible UA/platform combos). CANNOT catch: real-world
//! linkability, bot-detection evasion, cross-session correlation. Component
//! pools are sampled, not exhaustive. Hardening past this bound FROZEN.

use crate::engine::Persona;
use serde::{Deserialize, Serialize};

/// A coherent browser fingerprint derived from a persona.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Fingerprint {
    pub user_agent: String,
    pub accept_language: String,
    pub platform: String,
    pub screen: String,
    /// Which persona vuuid this was derived from (provenance).
    pub source_vuuid: String,
}

struct UaProfile {
    ua: &'static str,
    platform: &'static str,
}

// Each UA paired with a platform that makes sense for it. No "Windows Chrome on
// a Linux platform" impossible combos.
const UA_PROFILES: &[UaProfile] = &[
    UaProfile {
        ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        platform: "Win32",
    },
    UaProfile {
        ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        platform: "MacIntel",
    },
    UaProfile {
        ua: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
        platform: "Linux x86_64",
    },
    UaProfile {
        ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:133.0) Gecko/20100101 Firefox/133.0",
        platform: "MacIntel",
    },
    UaProfile {
        ua: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:133.0) Gecko/20100101 Firefox/133.0",
        platform: "Win32",
    },
];

const LANGS: &[&str] = &["en-US,en;q=0.9", "en-CA,en;q=0.9", "en-GB,en;q=0.8"];
const SCREENS: &[&str] = &["1920x1080", "1440x900", "1366x768", "2560x1440", "1536x864"];

impl Fingerprint {
    /// Derive a coherent fingerprint from a persona. Deterministic: keyed by the
    /// identity-trunk slot coordinates.
    pub fn from_persona(persona: &Persona) -> Self {
        let key = |slot_idx: usize| -> usize {
            persona
                .slots
                .iter()
                .find(|s| s.index as usize == slot_idx)
                .and_then(|s| usize::from_str_radix(&s.coord[..8.min(s.coord.len())], 16).ok())
                .unwrap_or(0)
        };

        let ua_profile = &UA_PROFILES[key(1) % UA_PROFILES.len()];
        let accept_language = LANGS[key(2) % LANGS.len()].to_string();
        let screen = SCREENS[key(4) % SCREENS.len()].to_string();

        Fingerprint {
            user_agent: ua_profile.ua.to_string(),
            accept_language,
            platform: ua_profile.platform.to_string(),
            screen,
            source_vuuid: persona.vuuid.clone(),
        }
    }

    /// (user_agent, accept_language, source_vuuid) for edge mapping.
    pub fn stealth_fields(&self) -> (String, String, String) {
        (
            self.user_agent.clone(),
            self.accept_language.clone(),
            self.source_vuuid.clone(),
        )
    }
}

#[cfg(test)]
mod tests {
    // TEST-CLASS: PROPERTY (R-7). Invariants stated without implementation terms (determinism, roundtrips, refusal/acceptance behavior). Not golden snapshots: a failure means the invariant broke, not that output drifted. Never rewrite an expectation to match a behavior change without adversarial sign-off.
    use super::*;
    use crate::engine::PersonaGenerator;

    #[test]
    fn fingerprint_is_deterministic_per_persona() {
        let g = PersonaGenerator::new("seed", "prod");
        let p = g.generate(1);
        let f1 = Fingerprint::from_persona(&p);
        let f2 = Fingerprint::from_persona(&p);
        assert_eq!(f1, f2);
        assert_eq!(f1.source_vuuid, p.vuuid);
    }

    #[test]
    fn different_personas_rotate_fingerprints() {
        let g = PersonaGenerator::new("seed", "prod");
        let uas: std::collections::HashSet<String> = (0..50)
            .map(|i| Fingerprint::from_persona(&g.generate(i)).user_agent)
            .collect();
        assert!(uas.len() > 1);
    }

    #[test]
    fn ua_and_platform_are_coherent() {
        let g = PersonaGenerator::new("seed", "prod");
        for i in 0..30 {
            let f = Fingerprint::from_persona(&g.generate(i));
            if f.user_agent.contains("Windows NT") {
                assert_eq!(f.platform, "Win32");
            } else if f.user_agent.contains("Macintosh") {
                assert_eq!(f.platform, "MacIntel");
            } else if f.user_agent.contains("Linux") {
                assert_eq!(f.platform, "Linux x86_64");
            }
        }
    }
}
