export const capProfiles = [
  { key: 'hemispherical', name: 'Hemispherical', description: 'A deep dome approximating half a sphere.', section: 'rounded-young-caps-globose-hemispherical-and-ovoid', path: 'M12 60 A48 48 0 0 1 108 60 Z' },
  { key: 'convex', name: 'Convex', description: 'A broad, smoothly rounded dome.', section: 'convex-and-plano-convex-profiles', path: 'M12 60 Q60 5 108 60 Q60 67 12 60Z' },
  { key: 'conical', name: 'Conical', description: 'Sides slope from a distinct apex toward the rim.', section: 'bell-shaped-conical-and-campanulate-caps', path: 'M12 60 L60 15 L108 60 Q60 67 12 60Z' },
  { key: 'campanulate', name: 'Campanulate', description: 'A rounded crown with sides that flare into a bell.', section: 'bell-shaped-conical-and-campanulate-caps', path: 'M12 60 C40 50 33 18 60 18 C87 18 80 50 108 60 Q60 70 12 60Z' },
  { key: 'umbonate', name: 'Umbonate', description: 'A raised central knob interrupts the broader cap profile.', section: 'umbonate-papillate-and-centrally-elevated-caps', path: 'M12 60 Q31 47 48 46 Q60 19 72 46 Q89 47 108 60 Q60 68 12 60Z' },
  { key: 'plane', name: 'Plane', description: 'The upper surface is nearly level across the cap.', section: 'flat-plane-and-uplifted-caps', path: 'M12 59 Q60 54 108 59 Q60 67 12 59Z' },
  { key: 'umbilicate', name: 'Umbilicate', description: 'A small, localized dimple sits at the center.', section: 'depressed-umbilicate-and-funnel-shaped-caps', path: 'M12 59 Q32 41 51 46 Q60 58 69 46 Q88 41 108 59 Q60 67 12 59Z' },
  { key: 'depressed', name: 'Depressed', description: 'A wide, shallow hollow slopes toward the center.', section: 'depressed-umbilicate-and-funnel-shaped-caps', path: 'M12 46 Q60 66 108 46 Q101 59 60 64 Q19 59 12 46Z' },
  { key: 'infundibuliform', name: 'Infundibuliform', description: 'A deep funnel narrows toward the stem.', section: 'depressed-umbilicate-and-funnel-shaped-caps', path: 'M12 25 Q28 37 60 60 Q92 37 108 25 Q97 52 67 68 L53 68 Q23 52 12 25Z' },
] as const;
