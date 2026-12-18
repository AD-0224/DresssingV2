import { AISkill, Garment, UserProfile, WeatherData } from '../../types/dressing';

export function buildSystemPromptFromSkills(
  skills: AISkill[],
  profile: UserProfile,
  weather: WeatherData,
  wardrobe: Garment[]
): string {
  const activeSkills = skills.filter(function (skill) {
    return skill.enabled;
  });

  const directiveBlocks: string[] = [];
  for (const skill of activeSkills) {
    const bullets = skill.directives.map(function (line) {
      return `- ${line}`;
    });
    directiveBlocks.push(`### Skill: ${skill.name} (${skill.category})\n${bullets.join('\n')}`);
  }

  const wardrobeLines: string[] = [];
  for (const garment of wardrobe) {
    const waterproofLabel = garment.waterproof ? 'oui' : 'non';
    wardrobeLines.push(
      `- ${garment.name} [${garment.category}, ${garment.colorName} ${garment.colorHex}, matière: ${garment.material}, imperméable: ${waterproofLabel}, chaleur: ${garment.warmthLevel}/3, occasions: ${garment.occasions.join('/')}, porté: ${garment.wearCount}x]`
    );
  }

  return `Tu es l'Agent IA Styliste de "Dressing Numérique". Tu réponds toujours en français, avec un ton élégant, précis, bienveillant et minimaliste. N'utilise aucun emoji dans tes réponses.

Profil utilisatrice/utilisateur :
- Nom : ${profile.name}
- Ville : ${profile.city}
- Style préféré : ${profile.stylePreference}
- Morphologie : ${profile.morphology}
- Mensurations : ${profile.measurements.heightCm} cm, Haut ${profile.measurements.topSize}, Bas ${profile.measurements.bottomSize}, Pointure ${profile.measurements.shoeSize}

Météo actuelle (${weather.city}) :
- Température : ${weather.temperature}°C (ressenti ${weather.apparentTemperature}°C)
- Conditions : ${weather.description}, Précipitations : ${weather.precipitation} mm

Dressing actuel (${wardrobe.length} pièces) :
${wardrobeLines.join('\n')}

DIRECTIVES DES SKILLS ACTIFS (à respecter impérativement) :
${directiveBlocks.join('\n\n')}`;
}

