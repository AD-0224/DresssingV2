import axios from 'axios';
import {
  buildOpenRouterHeaders,
  OPENROUTER_MODELS,
  resolveOpenRouterKey
} from './resolveOpenRouterKey';

// Endpoint exact OpenRouter Alpha Decisions (sans /v1/)
const OPENROUTER_DECISIONS_ENDPOINT = 'https://openrouter.ai/api/alpha/decisions';

export interface PhotoValidationResult {
  isValid: boolean;
  fullBodyValid: boolean;
  faceValid: boolean;
  wristValid: boolean;
  error?: string;
  authError?: boolean;
}

function extractAxiosErrorDetail(err: unknown): { message: string; isAuth: boolean } {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const apiMsg =
      err.response?.data?.error?.message ||
      err.response?.data?.message ||
      err.message ||
      'Erreur réseau';
    const isAuth = status === 401 || status === 403;
    const prefix = status ? `OpenRouter (HTTP ${status})` : 'Erreur réseau OpenRouter';
    return { message: `${prefix} : ${apiMsg}`, isAuth };
  }
  return {
    message: err instanceof Error ? err.message : 'Erreur inconnue lors de la validation photo.',
    isAuth: false
  };
}

export async function validateColorimetryPhotos(
  imageUrls: string[],
  apiKey?: string
): Promise<PhotoValidationResult> {
  const resolvedKey = resolveOpenRouterKey(apiKey);
  if (!resolvedKey) {
    return {
      isValid: false,
      fullBodyValid: false,
      faceValid: false,
      wristValid: false,
      authError: true,
      error: 'Aucune clé API OpenRouter détectée (.env ou Profil).'
    };
  }

  if (imageUrls.length < 3) {
    return {
      isValid: false,
      fullBodyValid: false,
      faceValid: false,
      wristValid: false,
      error: 'Veuillez fournir les 3 photos demandées.'
    };
  }

  let result: PhotoValidationResult = {
    isValid: false,
    fullBodyValid: false,
    faceValid: false,
    wristValid: false
  };

  try {
    const payload = {
      model: OPENROUTER_MODELS.decision,
      state: [
        'Image 1 (attendue : plein pied) :',
        { type: 'image_url', image_url: { url: imageUrls[0] } },
        'Image 2 (attendue : visage) :',
        { type: 'image_url', image_url: { url: imageUrls[1] } },
        'Image 3 (attendue : poignet) :',
        { type: 'image_url', image_url: { url: imageUrls[2] } }
      ],
      questions: {
        photo_entiere: {
          type: 'noul',
          instructions:
            "Évalue uniquement l'Image 1 : montre-t-elle une vraie personne humaine en plein pied (de la tête aux pieds) ?",
          criteria: {
            true: "L'Image 1 est une vraie photo montrant un humain entier debout.",
            false:
              "L'Image 1 ne montre pas un humain entier (corps coupé, portrait seul, dessin, animal ou objet)."
          }
        },
        photo_visage: {
          type: 'noul',
          instructions:
            "Évalue uniquement l'Image 2 : montre-t-elle un vrai visage humain net et dégagé ?",
          criteria: {
            true: "L'Image 2 est une vraie photo où le visage humain est clairement visible.",
            false: "L'Image 2 ne montre pas un visage humain net ou réel."
          }
        },
        photo_poignet: {
          type: 'noul',
          instructions:
            "Évalue uniquement l'Image 3 : montre-t-elle l'intérieur d'un vrai poignet ou avant-bras humain ?",
          criteria: {
            true: "L'Image 3 montre de près un poignet humain avec la peau et les veines visibles.",
            false: "L'Image 3 ne montre pas un poignet humain réel."
          }
        }
      }
    };

    const response = await axios.post(OPENROUTER_DECISIONS_ENDPOINT, payload, {
      headers: buildOpenRouterHeaders(resolvedKey),
      timeout: 45000
    });

    const answers = response.data?.answers || {};
    const fullBodyValid = Boolean(
      answers.photo_entiere && answers.photo_entiere.type === 'noul' && answers.photo_entiere.noul > 0.8
    );
    const faceValid = Boolean(
      answers.photo_visage && answers.photo_visage.type === 'noul' && answers.photo_visage.noul > 0.8
    );
    const wristValid = Boolean(
      answers.photo_poignet && answers.photo_poignet.type === 'noul' && answers.photo_poignet.noul > 0.8
    );

    result = {
      isValid: fullBodyValid && faceValid && wristValid,
      fullBodyValid,
      faceValid,
      wristValid
    };
  } catch (err) {
    const detail = extractAxiosErrorDetail(err);
    result = {
      isValid: false,
      fullBodyValid: false,
      faceValid: false,
      wristValid: false,
      error: detail.message,
      authError: detail.isAuth
    };
  } finally {
    // Fin de validation des 3 photos
  }

  return result;
}
