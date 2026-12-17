import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronUp,
  List,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Share2,
} from 'lucide-react';
import {
  ALL_PLOTS,
  LOCATIONS,
  SITE_CONFIG,
  formatPrice,
  formatPricePerSotka,
  formatShortPrice,
  getWhatsAppUrl,
  getYandexMapsUrl,
  type LocationItem,
  type PlotItem,
} from './data/catalog';
import { KazanMap } from './components/KazanMap';
import { PlotDetail } from './components/PlotDetail';

type BudgetFilter = 'all' | 'under-1.5m' | '1.5m-2.5m';

function parseHashState(): { locationId: string | null; plotId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { locationId: null, plotId: null };
  const parts = hash.split('/');
  if (parts[0] === 'plot' && parts[1]) {
    const plot = ALL_PLOTS.find((p) => p.id === parts[1]);
    if (plot) return { locationId: plot.locationId, plotId: plot.id };
  }
  if (parts[0] === 'location' && parts[1]) {
    const loc = LOCATIONS.find((l) => l.id === parts[1]);
    if (loc) return { locationId: loc.id, plotId: null };
  }
  return { locationId: null, plotId: null };
}

export function App() {
  const initial = useMemo(() => parseHashState(), []);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(initial.locationId);
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(initial.plotId);
  const [hoveredLocationId, setHoveredLocationId] = useState<string | null>(null);
  const [budgetFilter, setBudgetFilter] = useState<BudgetFilter>('all');

  // Mobile state
  const [mobileView, setMobileView] = useState<'map' | 'list'>('map');
  const [mobileSheetExpanded, setMobileSheetExpanded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const selectedLocation = useMemo(
    () => LOCATIONS.find((l) => l.id === selectedLocationId) ?? null,
    [selectedLocationId]
  );

  const selectedPlot = useMemo(
    () => ALL_PLOTS.find((p) => p.id === selectedPlotId) ?? null,
    [selectedPlotId]
  );

  // Sync URL hash for deep links (WhatsApp / browser Back button)
  useEffect(() => {
    const targetHash = selectedPlotId
      ? `#/plot/${selectedPlotId}`
      : selectedLocationId
        ? `#/location/${selectedLocationId}`
        : '';
    if (window.location.hash !== targetHash) {
      window.history.replaceState(null, '', targetHash || window.location.pathname);
    }
  }, [selectedLocationId, selectedPlotId]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashState();
      setSelectedLocationId(parsed.locationId);
      setSelectedPlotId(parsed.plotId);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 2200);
  }, []);

  const handleCopyText = useCallback(
    (value: string, message: string) => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(value).then(
          () => showToast(message),
          () => showToast(message)
        );
      } else {
        showToast(message);
      }
    },
    [showToast]
  );

  const handleSelectLocation = useCallback((loc: LocationItem) => {
    setSelectedLocationId(loc.id);
    if (loc.plots.length === 1) {
      setSelectedPlotId(loc.plots[0].id);
    } else {
      setSelectedPlotId(null);
    }
    setMobileSheetExpanded(false);
  }, []);

  const handleSelectPlot = useCallback((plot: PlotItem) => {
    setSelectedLocationId(plot.locationId);
    setSelectedPlotId(plot.id);
    setMobileSheetExpanded(true);
  }, []);

  const handleResetOverview = useCallback(() => {
    setSelectedLocationId(null);
    setSelectedPlotId(null);
    setMobileSheetExpanded(false);
  }, []);

  const handleBackFromPlot = useCallback(() => {
    if (selectedLocation && selectedLocation.plots.length > 1) {
      setSelectedPlotId(null);
      setMobileSheetExpanded(false);
    } else {
      handleResetOverview();
    }
  }, [selectedLocation, handleResetOverview]);

  const filteredLocations = useMemo(() => {
    if (budgetFilter === 'all') return LOCATIONS;
    return LOCATIONS.filter((loc) =>
      loc.plots.some((p) =>
        budgetFilter === 'under-1.5m' ? p.price <= 1_500_000 : p.price > 1_500_000
      )
    );
  }, [budgetFilter]);

  const sheetOpen = Boolean(selectedLocation);
  const workspaceClasses = [
    'workspace',
    `mobile-view-${mobileView}`,
    sheetOpen ? 'sheet-open' : '',
    mobileSheetExpanded ? 'sheet-expanded' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const activeCoords = selectedPlot?.coords ?? selectedLocation?.coords ?? SITE_CONFIG.overviewCenter;

  return (
    <div className="app-shell">
      {/* Header */}
      <header className="site-header">
        <button
          type="button"
          className="brand-btn"
          onClick={handleResetOverview}
          aria-label="Вернуться к обзору Казани"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="3 7 12 3 21 7 21 17 12 21 3 17 3 7" />
              <line x1="12" y1="3" x2="12" y2="21" />
            </svg>
          </span>
          <span className="brand-text">
            <span className="brand-title">{SITE_CONFIG.brand}</span>
            <span className="brand-sub">{SITE_CONFIG.subtitle}</span>
          </span>
        </button>

        <div className="header-actions">
          <div className="mode-switch" role="tablist" aria-label="Вид каталога">
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'map'}
              className={`mode-switch-btn ${mobileView === 'map' ? 'active' : ''}`}
              onClick={() => setMobileView('map')}
            >
              <MapIcon size={14} strokeWidth={2} />
              Карта
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileView === 'list'}
              className={`mode-switch-btn ${mobileView === 'list' ? 'active' : ''}`}
              onClick={() => setMobileView('list')}
            >
              <List size={14} strokeWidth={2} />
              Список
            </button>
          </div>

          <span className="header-stat tabular">
            {LOCATIONS.length} локации, {ALL_PLOTS.length} участков
          </span>

          <a
            href={getWhatsAppUrl(selectedPlot ?? undefined, selectedLocation ?? undefined)}
            target="_blank"
            rel="noopener noreferrer"
            className="header-wa"
          >
            <MessageCircle size={15} strokeWidth={2} />
            WhatsApp
          </a>

          <a href={SITE_CONFIG.phoneHref} className="header-phone tabular">
            <Phone size={15} strokeWidth={2} />
            <span>{SITE_CONFIG.phoneDisplay}</span>
          </a>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className={workspaceClasses}>
        <KazanMap
          selectedLocation={selectedLocation}
          selectedPlot={selectedPlot}
          hoveredLocationId={hoveredLocationId}
          onSelectLocation={handleSelectLocation}
          onSelectPlot={handleSelectPlot}
          onResetOverview={handleResetOverview}
        />

        <aside className="side-panel" aria-label="Каталог локаций и участков">
          {/* Mobile sheet expand/collapse header */}
          {mobileView === 'map' && sheetOpen && (
            <div className="mobile-sheet-toggle">
              <button
                type="button"
                className="sheet-grab-btn"
                onClick={() => setMobileSheetExpanded((v) => !v)}
              >
                {mobileSheetExpanded ? (
                  <>
                    <ChevronDown size={16} strokeWidth={2} />
                    Показать карту
                  </>
                ) : (
                  <>
                    <ChevronUp size={16} strokeWidth={2} />
                    Развернуть карточку
                  </>
                )}
              </button>
              <button
                type="button"
                className="sheet-grab-btn"
                onClick={handleResetOverview}
              >
                Закрыть
              </button>
            </div>
          )}

          <div className="panel-scroll">
            {/* VIEW 1: PLOT DETAIL */}
            {selectedLocation && selectedPlot ? (
              <PlotDetail
                location={selectedLocation}
                plot={selectedPlot}
                onBack={handleBackFromPlot}
                onCopyText={handleCopyText}
              />
            ) : selectedLocation ? (
              /* VIEW 2: LOCATION WITH MULTIPLE PLOTS */
              <div>
                <div className="back-bar">
                  <button
                    type="button"
                    className="back-btn"
                    onClick={handleResetOverview}
                  >
                    <ArrowLeft size={16} strokeWidth={2} />
                    Все локации
                  </button>

                  <button
                    type="button"
                    className="icon-action-btn"
                    onClick={() =>
                      handleCopyText(
                        `${window.location.origin}${window.location.pathname}#/location/${selectedLocation.id}`,
                        'Ссылка на локацию скопирована'
                      )
                    }
                  >
                    <Share2 size={14} strokeWidth={2} />
                    Поделиться
                  </button>
                </div>

                <h1 className="panel-heading">{selectedLocation.name}</h1>
                <p className="panel-lead">
                  {selectedLocation.district} — {selectedLocation.driveTime}.{' '}
                  {selectedLocation.summary}
                </p>

                <ul className="feature-list">
                  {selectedLocation.features.map((feat) => (
                    <li key={feat}>
                      <Check size={16} strokeWidth={2.2} className="feature-icon" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>

                <h2 className="plots-section-title">
                  Свободные участки ({selectedLocation.plots.length})
                </h2>

                <div className="plot-list">
                  {selectedLocation.plots.map((plot) => (
                    <button
                      key={plot.id}
                      type="button"
                      className="plot-card"
                      onClick={() => handleSelectPlot(plot)}
                    >
                      <div className="plot-card-media">
                        <img src={plot.photos[0]?.src} alt={plot.title} loading="lazy" />
                        <span className="status-badge">
                          <span className={`status-dot ${plot.status}`} />
                          {plot.statusNote}
                        </span>
                      </div>
                      <div className="plot-card-body">
                        <div className="plot-card-title">{plot.title}</div>
                        <div className="plot-card-price-row">
                          <span className="plot-card-price tabular">
                            {formatPrice(plot.price)}
                          </span>
                          <span className="plot-card-per tabular">
                            {formatPricePerSotka(plot.price, plot.areaSotok)}
                          </span>
                        </div>
                        <div className="plot-card-specs tabular">
                          <span>{String(plot.areaSotok).replace('.', ',')} соток</span>
                          <span>ИЖС</span>
                          <span>{plot.cadastre}</span>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* VIEW 3: OVERVIEW OF ALL KAZAN LOCATIONS */
              <div>
                <h1 className="panel-heading">Земельные участки в Казани и пригороде</h1>
                <p className="panel-lead">
                  Выберите посёлок на карте или в списке ниже - откроется спутниковый вид,
                  реальные границы, кадастровые номера и фото без посредников.
                </p>

                <div className="filter-row" role="group" aria-label="Фильтр по бюджету">
                  <button
                    type="button"
                    className={`filter-pill ${budgetFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setBudgetFilter('all')}
                  >
                    Все ({ALL_PLOTS.length})
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${budgetFilter === 'under-1.5m' ? 'active' : ''}`}
                    onClick={() => setBudgetFilter('under-1.5m')}
                  >
                    До 1,5 млн ₽
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${budgetFilter === '1.5m-2.5m' ? 'active' : ''}`}
                    onClick={() => setBudgetFilter('1.5m-2.5m')}
                  >
                    1,5 – 2,5 млн ₽
                  </button>
                </div>

                <div className="loc-list">
                  {filteredLocations.map((loc) => {
                    const minPrice = Math.min(...loc.plots.map((p) => p.price));
                    const countLabel =
                      loc.plots.length === 1
                        ? '1 участок'
                        : `${loc.plots.length} участка`;
                    return (
                      <button
                        key={loc.id}
                        type="button"
                        className="loc-row"
                        onClick={() => handleSelectLocation(loc)}
                        onMouseEnter={() => setHoveredLocationId(loc.id)}
                        onMouseLeave={() => setHoveredLocationId(null)}
                      >
                        <img
                          className="loc-thumb"
                          src={loc.coverPhoto}
                          alt={loc.name}
                          loading="lazy"
                        />
                        <div className="loc-row-body">
                          <div className="loc-row-head">
                            <span className="loc-row-title">{loc.name}</span>
                            <span className="loc-row-count">{countLabel}</span>
                          </div>
                          <div className="loc-row-district">{loc.district}</div>
                          <div className="loc-row-meta">
                            <span className="loc-row-price tabular">
                              {loc.plots.length > 1
                                ? `от ${formatShortPrice(minPrice)}`
                                : formatPrice(minPrice)}
                            </span>
                            <span className="loc-row-drive">{loc.direction}</span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Contact Footer */}
          <div className="panel-footer">
            <div className="cta-primary-row">
              <a
                href={getWhatsAppUrl(selectedPlot ?? undefined, selectedLocation ?? undefined)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <MessageCircle size={16} strokeWidth={2} />
                Написать в WhatsApp
              </a>

              {selectedPlot || selectedLocation ? (
                <a
                  href={getYandexMapsUrl(activeCoords)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  <MapPin size={16} strokeWidth={2} />
                  Яндекс Карты
                </a>
              ) : (
                <a href={SITE_CONFIG.phoneHref} className="btn-secondary tabular">
                  <Phone size={16} strokeWidth={2} />
                  Позвонить
                </a>
              )}
            </div>

            <div className="cta-links-row">
              <a
                href={SITE_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="cta-text-link"
              >
                <Send size={13} strokeWidth={2} />
                Telegram
              </a>
              <a href={SITE_CONFIG.phoneHref} className="cta-text-link tabular">
                <Phone size={13} strokeWidth={2} />
                {SITE_CONFIG.phoneDisplay} (MAX / звонок)
              </a>
            </div>
          </div>
        </aside>
      </main>

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
export default App;
