import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import {
  AISkill,
  AppPage,
  CalendarEvent,
  Garment,
  HolidayItem,
  Outfit,
  RecommendedProduct,
  StoreProduct,
  UserProfile,
  WeatherData
} from '../types/dressing';
import { INITIAL_EVENTS, INITIAL_GARMENTS, INITIAL_OUTFITS, INITIAL_PROFILE } from '../data/initialData';
import { DEFAULT_AI_SKILLS } from '../domain/stylist/defaultAiSkills';
import { fetchWeather } from '../services/weather/fetchWeather';
import { fetchPublicHolidays } from '../services/holidays/fetchPublicHolidays';
import { fetchStoreCatalog } from '../services/shopping/fetchStoreCatalog';
import { filterNonDuplicateRecommendations } from '../services/shopping/filterNonDuplicateRecommendations';
import { useTimeOfDay } from '../hooks/useTimeOfDay';

const STORAGE_KEY = 'dressing_numerique_state_v7';

interface SavedState {
  wardrobe?: Garment[];
  outfits?: Outfit[];
  events?: CalendarEvent[];
  profile?: UserProfile;
  skills?: AISkill[];
}

function loadSavedState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedState;
  } catch {
    return null;
  }
}

export interface DressingContextValue {
  page: AppPage;
  setPage: (page: AppPage) => void;
  fittingRoomOpen: boolean;
  fittingRoomMode: 'free' | 'daily';
  selectedGarmentIds: string[];
  openFittingRoom: (mode?: 'free' | 'daily') => void;
  closeFittingRoom: () => void;
  toggleGarmentInOutfit: (garment: Garment, autoOpen?: boolean) => void;
  applyOutfitSelection: (garmentIds: string[], openCabine?: boolean, mode?: 'free' | 'daily') => void;
  clearOutfitSelection: () => void;
  wardrobe: Garment[];
  outfits: Outfit[];
  events: CalendarEvent[];
  profile: UserProfile;
  skills: AISkill[];
  weather: WeatherData;
  holidays: HolidayItem[];
  recommendations: RecommendedProduct[];
  isNight: boolean;
  toggleTheme: () => void;
  aiDrawerOpen: boolean;
  openAI: () => void;
  closeAI: () => void;
  toast: string | null;
  showToast: (message: string) => void;
  toggleSkill: (skillId: string) => void;
  resetAllData: () => void;
  addGarment: (garment: Garment) => void;
  updateGarment: (garment: Garment) => void;
  deleteGarment: (garmentId: string) => void;
  toggleGarmentFavorite: (garmentId: string) => void;
  incrementGarmentWear: (garmentId: string) => void;
  saveOutfit: (outfit: Outfit) => void;
  saveSuggestedOutfit: (
    title: string,
    garmentIds: string[],
    occasion: Outfit['occasion'],
    reason: string
  ) => void;
  toggleOutfitFavorite: (outfitId: string) => void;
  deleteOutfit: (outfitId: string) => void;
  addEvent: (event: CalendarEvent) => void;
  deleteEvent: (eventId: string) => void;
  updateProfilePhoto: (photoUrl: string) => void;
  changeCity: (city: string, latitude: number, longitude: number) => void;
  saveProfile: (profile: UserProfile) => void;
}

const DressingContext = createContext<DressingContextValue | null>(null);

export function DressingProvider(props: { children: ReactNode }) {
  const saved = loadSavedState();

  const [page, setPage] = useState<AppPage>('dressing');
  const [fittingRoomOpen, setFittingRoomOpen] = useState(false);
  const [fittingRoomMode, setFittingRoomMode] = useState<'free' | 'daily'>('free');
  const [selectedGarmentIds, setSelectedGarmentIds] = useState<string[]>([]);
  const [wardrobe, setWardrobe] = useState<Garment[]>(
    saved && saved.wardrobe ? saved.wardrobe : INITIAL_GARMENTS
  );
  const [outfits, setOutfits] = useState<Outfit[]>(
    saved && saved.outfits ? saved.outfits : INITIAL_OUTFITS
  );
  const [events, setEvents] = useState<CalendarEvent[]>(
    saved && saved.events ? saved.events : INITIAL_EVENTS
  );
  const [profile, setProfile] = useState<UserProfile>(
    saved && saved.profile ? saved.profile : INITIAL_PROFILE
  );
  const [skills, setSkills] = useState<AISkill[]>(
    saved && saved.skills ? saved.skills : DEFAULT_AI_SKILLS
  );

  const [weather, setWeather] = useState<WeatherData>({
    city: profile.city,
    temperature: 9,
    apparentTemperature: 7,
    humidity: 82,
    precipitation: 0.6,
    weatherCode: 61,
    description: 'Chargement météo…',
    dailyForecast: []
  });

  const { isNight, toggleTheme } = useTimeOfDay(weather.isDay);
  const [holidays, setHolidays] = useState<HolidayItem[]>([]);
  const [storeProducts, setStoreProducts] = useState<StoreProduct[]>([]);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(function () {
      setToast(null);
    }, 2800);
  }

  // Persistance automatique dans localStorage
  useEffect(
    function () {
      try {
        const dataToSave = { wardrobe, outfits, events, profile, skills };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      } catch {
        // Ignore les dépassements de quota navigateur
      }
    },
    [wardrobe, outfits, events, profile, skills]
  );

  // Chargement météo lorsque la ville change
  useEffect(
    function () {
      async function loadWeather() {
        const freshWeather = await fetchWeather(profile.city, profile.latitude, profile.longitude);
        setWeather(freshWeather);
      }
      loadWeather();
    },
    [profile.city, profile.latitude, profile.longitude]
  );

  // Chargement unique des jours fériés et du catalogue boutique
  useEffect(function () {
    async function loadExternalData() {
      const holidayList = await fetchPublicHolidays(2026, 'FR');
      setHolidays(holidayList);
      const catalog = await fetchStoreCatalog();
      setStoreProducts(catalog);
    }
    loadExternalData();
  }, []);

  const recommendations = filterNonDuplicateRecommendations(storeProducts, wardrobe);

  function openFittingRoom(mode: 'free' | 'daily' = 'free') {
    setPage('dressing');
    setFittingRoomMode(mode);
    setFittingRoomOpen(true);
  }

  function closeFittingRoom() {
    setFittingRoomOpen(false);
  }

  function toggleGarmentInOutfit(garment: Garment, autoOpen = true) {
    setSelectedGarmentIds(function (prev) {
      if (prev.includes(garment.id)) {
        return prev.filter(function (id) {
          return id !== garment.id;
        });
      }
      const kept = prev.filter(function (id) {
        const existing = wardrobe.find(function (item) {
          return item.id === id;
        });
        return !existing || existing.category !== garment.category;
      });
      return [...kept, garment.id];
    });
    setFittingRoomMode('free');
    if (autoOpen) {
      setPage('dressing');
      setFittingRoomOpen(true);
    }
  }

  function applyOutfitSelection(
    garmentIds: string[],
    openCabine = true,
    mode: 'free' | 'daily' = 'free'
  ) {
    setSelectedGarmentIds(garmentIds);
    setFittingRoomMode(mode);
    if (openCabine) {
      setPage('dressing');
      setFittingRoomOpen(true);
    }
  }

  function clearOutfitSelection() {
    setSelectedGarmentIds([]);
  }

  function openAI() {
    setAiDrawerOpen(true);
  }

  function closeAI() {
    setAiDrawerOpen(false);
  }

  function toggleSkill(skillId: string) {
    setSkills(function (prev) {
      return prev.map(function (skill) {
        if (skill.id === skillId) {
          return { ...skill, enabled: !skill.enabled };
        }
        return skill;
      });
    });
  }

  function resetAllData() {
    localStorage.removeItem(STORAGE_KEY);
    setWardrobe(INITIAL_GARMENTS);
    setOutfits(INITIAL_OUTFITS);
    setEvents(INITIAL_EVENTS);
    setProfile(INITIAL_PROFILE);
    setSkills(DEFAULT_AI_SKILLS);
    showToast('Données de démonstration réinitialisées');
  }

  function addGarment(newGarment: Garment) {
    setWardrobe(function (prev) {
      return [newGarment, ...prev];
    });
    showToast(`« ${newGarment.name} » ajouté au dressing`);
  }

  function updateGarment(updatedGarment: Garment) {
    setWardrobe(function (prev) {
      return prev.map(function (item) {
        return item.id === updatedGarment.id ? updatedGarment : item;
      });
    });
    showToast(`« ${updatedGarment.name} » mis à jour`);
  }

  function deleteGarment(garmentId: string) {
    setWardrobe(function (prev) {
      return prev.filter(function (item) {
        return item.id !== garmentId;
      });
    });
    setSelectedGarmentIds(function (prev) {
      return prev.filter(function (id) {
        return id !== garmentId;
      });
    });
    showToast('Pièce supprimée du dressing');
  }

  function toggleGarmentFavorite(garmentId: string) {
    setWardrobe(function (prev) {
      return prev.map(function (item) {
        if (item.id === garmentId) {
          return { ...item, isFavorite: !item.isFavorite };
        }
        return item;
      });
    });
  }

  function incrementGarmentWear(garmentId: string) {
    const todayIso = new Date().toISOString().slice(0, 10);
    setWardrobe(function (prev) {
      return prev.map(function (item) {
        if (item.id === garmentId) {
          return { ...item, wearCount: item.wearCount + 1, lastWornDate: todayIso };
        }
        return item;
      });
    });
  }

  function saveOutfit(outfit: Outfit) {
    setOutfits(function (prev) {
      return [outfit, ...prev];
    });
    showToast(`Tenue « ${outfit.name} » enregistrée`);
  }

  function saveSuggestedOutfit(
    title: string,
    garmentIds: string[],
    occasion: Outfit['occasion'],
    reason: string
  ) {
    const newOutfit: Outfit = {
      id: `o-${Date.now()}`,
      name: title,
      garmentIds,
      occasion,
      isFavorite: true,
      createdAt: new Date().toISOString().slice(0, 10),
      weatherNote: reason,
      aiGenerated: true
    };
    setOutfits(function (prev) {
      return [newOutfit, ...prev];
    });
    showToast(`Tenue « ${title} » ajoutée aux favoris`);
  }

  function toggleOutfitFavorite(outfitId: string) {
    setOutfits(function (prev) {
      return prev.map(function (outfit) {
        if (outfit.id === outfitId) {
          return { ...outfit, isFavorite: !outfit.isFavorite };
        }
        return outfit;
      });
    });
  }

  function deleteOutfit(outfitId: string) {
    setOutfits(function (prev) {
      return prev.filter(function (outfit) {
        return outfit.id !== outfitId;
      });
    });
  }

  function addEvent(newEvent: CalendarEvent) {
    setEvents(function (prev) {
      return [...prev, newEvent];
    });
    showToast('Événement ajouté au calendrier');
  }

  function deleteEvent(eventId: string) {
    setEvents(function (prev) {
      return prev.filter(function (ev) {
        return ev.id !== eventId;
      });
    });
  }

  function updateProfilePhoto(userPhotoUrl: string) {
    setProfile(function (prev) {
      return { ...prev, userPhotoUrl };
    });
    showToast('Photo portrait mise à jour');
  }

  function changeCity(city: string, latitude: number, longitude: number) {
    setProfile(function (prev) {
      return { ...prev, city, latitude, longitude };
    });
    showToast(`Météo mise à jour pour ${city}`);
  }

  function saveProfile(updatedProfile: UserProfile) {
    setProfile(updatedProfile);
    showToast('Profil sauvegardé');
  }

  const value: DressingContextValue = {
    page,
    setPage,
    fittingRoomOpen,
    fittingRoomMode,
    selectedGarmentIds,
    openFittingRoom,
    closeFittingRoom,
    toggleGarmentInOutfit,
    applyOutfitSelection,
    clearOutfitSelection,
    wardrobe,
    outfits,
    events,
    profile,
    skills,
    weather,
    holidays,
    recommendations,
    isNight,
    toggleTheme,
    aiDrawerOpen,
    openAI,
    closeAI,
    toast,
    showToast,
    toggleSkill,
    resetAllData,
    addGarment,
    updateGarment,
    deleteGarment,
    toggleGarmentFavorite,
    incrementGarmentWear,
    saveOutfit,
    saveSuggestedOutfit,
    toggleOutfitFavorite,
    deleteOutfit,
    addEvent,
    deleteEvent,
    updateProfilePhoto,
    changeCity,
    saveProfile
  };

  return <DressingContext.Provider value={value}>{props.children}</DressingContext.Provider>;
}

export function useDressing(): DressingContextValue {
  const ctx = useContext(DressingContext);
  if (!ctx) {
    throw new Error('useDressing doit être utilisé dans un DressingProvider');
  }
  return ctx;
}

