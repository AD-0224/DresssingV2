import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DayContextMode } from '../types/dressing';
import { useDressing } from '../context/DressingContext';
import { generateDailyOutfitSuggestion } from '../domain/stylist/generateDailyOutfitSuggestion';
import { getUnusedGarmentsForResale } from '../domain/stylist/getUnusedGarmentsForResale';
import { fetchCityPhoto } from '../services/weather/fetchCityPhoto';
import { PageHeader } from '../components/layout/PageHeader';
import { ContextBanner } from '../components/home/ContextBanner';
import { DailyOutfitCard } from '../components/home/DailyOutfitCard';
import { WardrobeSummaryCards } from '../components/home/WardrobeSummaryCards';
import { GarmentCard } from '../components/wardrobe/GarmentCard';
import { ShoppingCard } from '../components/wardrobe/ShoppingCard';

export function HomePage() {
  const {
    profile,
    weather,
    wardrobe,
    outfits,
    events,
    holidays,
    recommendations,
    setPage,
    saveSuggestedOutfit
  } = useDressing();

  const [dayMode, setDayMode] = useState<DayContextMode>('auto');
  const [cityPhotoUrl, setCityPhotoUrl] = useState<string | null>(null);

  useEffect(
    function () {
      let isActive = true;
      async function loadPhoto() {
        const url = await fetchCityPhoto(weather.city);
        if (isActive) setCityPhotoUrl(url);
      }
      loadPhoto();
      return function () {
        isActive = false;
      };
    },
    [weather.city]
  );

  const firstName = profile.name.split(' ')[0];
  const formattedToday = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
  const todayIso = new Date().toISOString().slice(0, 10);

  const genderPreference =
    profile.userPhotoUrl && profile.userPhotoUrl.includes('homme') ? 'Homme' : 'Femme';

  const dailySuggestion = generateDailyOutfitSuggestion({
    wardrobe,
    weather,
    events,
    holidays,
    genderPreference,
    mode: dayMode
  });

  const upcomingEvents = events
    .filter(function (ev) {
      return ev.date >= todayIso;
    })
    .sort(function (a, b) {
      return a.date.localeCompare(b.date);
    });
  const nextEvent = upcomingEvents[0] || events[0];

  const nextHoliday =
    holidays.find(function (h) {
      return h.date >= todayIso;
    }) || holidays[0];

  const favoritesCount = wardrobe.filter(function (g) {
    return g.isFavorite;
  }).length;

  const unusedGarments = getUnusedGarmentsForResale(wardrobe);
  let totalResaleValue = 0;
  for (const garment of unusedGarments) {
    totalResaleValue = totalResaleValue + (garment.estimatedResalePrice || 0);
  }

  const featuredGarments = wardrobe.slice(0, 3);
  const firstRecommendation = recommendations[0];

  function handleSaveTodayOutfit() {
    const garmentIds = dailySuggestion.garments.map(function (g) {
      return g.id;
    });
    saveSuggestedOutfit(
      dailySuggestion.title,
      garmentIds,
      dailySuggestion.occasion,
      dailySuggestion.reason
    );
  }

  return (
    <div>
      <PageHeader
        kicker={`${formattedToday} • ${weather.city}`}
        title={`Bonjour ${firstName}, prête pour la journée ?`}
      />

      <section className="section-block">
        <ContextBanner
          weather={weather}
          cityPhotoUrl={cityPhotoUrl}
          nextEvent={nextEvent}
          nextHoliday={nextHoliday}
          onOpenCalendar={function () {
            setPage('calendrier');
          }}
        />

        <DailyOutfitCard
          suggestion={dailySuggestion}
          weather={weather}
          dayMode={dayMode}
          onChangeDayMode={setDayMode}
          onSaveOutfit={handleSaveTodayOutfit}
          onOpenTryOn={function () {
            setPage('createur');
          }}
        />
      </section>

      <WardrobeSummaryCards
        garmentsCount={wardrobe.length}
        outfitsCount={outfits.length}
        favoritesCount={favoritesCount}
        stylePreference={profile.stylePreference}
        resaleValue={totalResaleValue}
        unusedCount={unusedGarments.length}
      />

      <section>
        <div className="section-header">
          <h2 className="h2">Pièces phares &amp; Shopping sans doublon</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={function () {
              setPage('dressing');
            }}
          >
            Voir tout le dressing <ArrowRight size={14} />
          </button>
        </div>

        <div className="wardrobe-grid">
          {featuredGarments.map(function (garment) {
            return (
              <GarmentCard
                key={garment.id}
                garment={garment}
                badges={
                  <>
                    {garment.waterproof && <span className="badge badge-sage">Imperméable</span>}
                    {garment.warmthLevel === 3 && <span className="badge">Chaud (&lt; 12°C)</span>}
                  </>
                }
              />
            );
          })}

          {firstRecommendation && (
            <ShoppingCard
              product={firstRecommendation}
              compact
              onOpenCatalog={function () {
                setPage('statistiques');
              }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
