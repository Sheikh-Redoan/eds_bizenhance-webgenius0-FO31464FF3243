import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronRight, Search, ChevronDown, AlertCircle, ShieldCheck } from 'lucide-react';
import SongCard from './components/SongCard';
import Skeleton from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import livingArchivesBannerImg from '../../../assets/images/living_archives.jpg';
import buttonBorderSecondary from '../../../assets/images/Buttonbordersecoundary.png';
import {
  useGetArchivedSongsQuery,
  useGetLyricRevisionsQuery,
} from '../../../redux/api/communityApi';
import { selectCurrentUser } from '../../../redux/slices/authSlice';

const REVISION_STATUS_LABELS = {
  draft: 'Draft',
  submitted_1_of_3: '1 / 3 Approvals',
  in_review_2_of_3: '2 / 3 Approvals',
  changes_requested: 'Changes Requested',
  published: 'Published',
  rejected: 'Rejected',
  outdated: 'Outdated',
};

export const LivingArchives = () => {
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const isLinguistOrAdmin = ['linguist', 'admin'].includes(
    String(currentUser?.role || '').toLowerCase()
  );

  const [activeView, setActiveView] = useState('library'); // 'library' | 'audits'
  const [search, setSearch] = useState('');
  const [selectedLanguageId, setSelectedLanguageId] = useState('');
  const [selectedSourceType, setSelectedSourceType] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [page, setPage] = useState(1);

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isSourceOpen, setIsSourceOpen] = useState(false);
  const [isDiffOpen, setIsDiffOpen] = useState(false);

  const {
    data: songsPage,
    isLoading,
    error: songsError,
  } = useGetArchivedSongsQuery({
    search: search.trim() || undefined,
    language_id: selectedLanguageId || undefined,
    source_type: selectedSourceType || undefined,
    per_page: 12,
    page,
  });

  const {
    data: revisionsPage,
    isLoading: isLoadingRevisions,
  } = useGetLyricRevisionsQuery(
    { per_page: 20, page: 1 },
    { skip: !isLinguistOrAdmin || activeView !== 'audits' }
  );

  const songs = useMemo(() => songsPage?.data || [], [songsPage]);
  const lastPage = songsPage?.last_page || 1;
  const revisions = revisionsPage?.data || [];

  const languageOptions = useMemo(() => {
    const map = new Map();
    songs.forEach((s) => {
      if (s.language?.id && s.language?.name) {
        map.set(String(s.language.id), s.language.name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [songs]);

  const filteredSongs = useMemo(() => {
    if (!selectedDifficulty) return songs;
    return songs.filter((s) => s.difficult === selectedDifficulty);
  }, [songs, selectedDifficulty]);

  const selectedLanguageLabel =
    languageOptions.find((l) => l.id === selectedLanguageId)?.name || 'All languages';

  const sourceLabel =
    selectedSourceType === 'creative_forge'
      ? 'Creative Forge Winners'
      : selectedSourceType === 'existing'
      ? 'Existing Library'
      : 'All sources';

  const apiErrorMessage =
    songsError?.data?.message ||
    (songsError?.status === 403
      ? 'An active subscription or approved account is required to access The Living Archives.'
      : null);

  return (
    <div className="w-full max-w-[1200px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
      {/* 1. Breadcrumbs Header */}
      <div className="w-full inline-flex justify-start items-center gap-2 select-none">
        <button
          type="button"
          onClick={() => navigate('/community/guild-hall')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          Guild Hall
        </button>

        <ChevronRight size={18} className="text-white shrink-0" />

        <span className="text-white text-base sm:text-xl font-normal font-Merriweather">
          The Living Archives
        </span>
      </div>

      {/* 2. Panoramic Banner Card */}
      <div className="w-full h-56 relative rounded-sm overflow-hidden outline outline-[3px] outline-offset-[-3px] outline-stone-400 shadow-2xl">
        <img
          src={livingArchivesBannerImg}
          alt="The Living Archives Banner"
          className="w-full h-full object-cover"
        />
        <div className="w-full h-full absolute inset-0 bg-linear-270 from-black/80 via-black/40 to-black/20 border-2 border-white pointer-events-none" />

        <div className="w-full px-6 sm:px-8 pb-6 absolute left-0 bottom-0 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
          <div className="flex flex-col justify-start items-start gap-1 text-left">
            <h1 className="text-white text-3xl sm:text-5xl font-normal font-OldLondon leading-tight drop-shadow-md">
              The Living Archives
            </h1>
            <p className="text-white text-sm sm:text-xl font-normal font-Merriweather drop-shadow-sm">
              Official music library, versioned lyrics, and linguist peer review
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 select-none">
            <button
              type="button"
              onClick={() => setActiveView('library')}
              className={`relative inline-flex items-center justify-center px-6 py-2.5 text-white font-normal font-Merriweather text-sm uppercase tracking-wider transition-colors cursor-pointer group shadow-lg ${
                activeView === 'library' ? 'bg-[#755F48]' : 'bg-[#755F48]/70 hover:bg-[#634f3c]'
              }`}
            >
              <img
                src={buttonBorderSecondary}
                alt="button border"
                className="absolute inset-0 w-full h-full pointer-events-none object-fill"
              />
              <span className="relative z-10">Song Library</span>
            </button>

            {isLinguistOrAdmin ? (
              <button
                type="button"
                onClick={() => setActiveView('audits')}
                className={`relative inline-flex items-center justify-center px-6 py-2.5 text-white font-normal font-Merriweather text-sm uppercase tracking-wider transition-colors cursor-pointer group shadow-lg ${
                  activeView === 'audits' ? 'bg-[#755F48]' : 'bg-[#755F48]/70 hover:bg-[#634f3c]'
                }`}
              >
                <img
                  src={buttonBorderSecondary}
                  alt="button border"
                  className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                />
                <span className="relative z-10 flex items-center gap-1.5">
                  <ShieldCheck size={15} />
                  <span>Lyric Audit Queue</span>
                </span>
              </button>
            ) : (
              <div className="relative inline-flex items-center justify-center px-6 py-2.5 bg-[#755F48]/80 text-white font-normal font-Merriweather text-sm uppercase tracking-wider gap-2 shadow-lg">
                <img
                  src={buttonBorderSecondary}
                  alt="button border"
                  className="absolute inset-0 w-full h-full pointer-events-none object-fill opacity-75"
                />
                <span className="relative z-10 flex items-center gap-2">
                  <span>Language Archives</span>
                  <span className="px-2 py-0.5 bg-white/20 text-white text-xs font-normal font-Merriweather rounded-xs lowercase">
                    soon
                  </span>
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Section Title */}
      <div className="w-full flex flex-col justify-start items-start gap-1 text-left">
        <h2 className="text-white text-3xl font-normal font-MetalMania leading-9 tracking-wide">
          {activeView === 'audits' ? 'Lyric Audit Queue (3-Person Peer Review)' : 'Song Library'}
        </h2>
        <p className="text-white/80 text-base font-normal font-Merriweather leading-6">
          {activeView === 'audits'
            ? 'Review proposed lyric and translation revisions. Three distinct Linguist approvals publish a new version.'
            : 'Discover official translations, trace every revision, and honor each contributor.'}
        </p>
      </div>

      {apiErrorMessage && (
        <div className="w-full p-5 bg-amber-950/60 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex items-start gap-3">
          <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-300" />
          <span>{apiErrorMessage}</span>
        </div>
      )}

      {activeView === 'audits' && isLinguistOrAdmin ? (
        <div className="w-full flex flex-col gap-4">
          {isLoadingRevisions ? (
            <div className="w-full space-y-4">
              <Skeleton variant="card" className="h-28" />
              <Skeleton variant="card" className="h-28" />
            </div>
          ) : revisions.length === 0 ? (
            <EmptyState
              title="No lyric revisions in queue"
              description="Open any song in the library and click 'Audit this song' to propose a revision."
            />
          ) : (
            revisions.map((rev) => {
              const approvedCount = (rev.approvals || []).filter(
                (a) => a.decision === 'approved'
              ).length;
              return (
                <div
                  key={rev.id}
                  className="w-full p-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-white text-base sm:text-lg font-Merriweather">
                        {rev.song?.title || `Song #${rev.song_id}`}
                      </span>
                      <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                        Base v{rev.base_version}
                      </span>
                      <span className="px-2 py-0.5 border border-white text-white text-xs font-Merriweather">
                        {REVISION_STATUS_LABELS[rev.status] || rev.status}
                      </span>
                    </div>
                    <p className="text-white/75 text-xs font-Merriweather">
                      Submitted by <strong>{rev.submitter?.name || 'Linguist'}</strong> ·{' '}
                      {approvedCount} / 3 approvals · {(rev.changes || []).length} line change(s)
                    </p>
                    {rev.summary_note && (
                      <p className="text-white/80 text-xs font-Merriweather italic">
                        “{rev.summary_note}”
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/community/living-archives/songs/${rev.song_id}/audit`)
                    }
                    className="relative inline-flex items-center justify-center px-5 py-2.5 bg-white text-neutral-950 text-xs sm:text-sm font-Merriweather cursor-pointer shrink-0"
                  >
                    <img
                      src={buttonBorderSecondary}
                      alt=""
                      className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                    />
                    <span className="relative z-10">Open Audit</span>
                  </button>
                </div>
              );
            })
          )}
        </div>
      ) : (
        /* 4. Filter Bar & Library Grid */
        <div className="w-full flex flex-col gap-6">
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {/* Search Box */}
            <div className="h-14 px-4 sm:px-6 py-3 outline outline-2 outline-offset-[-2px] outline-stone-400 bg-black/20 flex items-center gap-3">
              <Search size={20} className="text-stone-400 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search songs..."
                className="w-full bg-transparent text-white placeholder-stone-400 text-base font-normal font-sans outline-hidden"
              />
            </div>

            {/* Language Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLangOpen(!isLangOpen);
                  setIsSourceOpen(false);
                  setIsDiffOpen(false);
                }}
                className="w-full h-14 px-4 sm:px-6 py-3 outline outline-2 outline-offset-[-2px] outline-stone-400 bg-black/20 flex justify-between items-center text-stone-400 cursor-pointer hover:bg-black/30 transition-colors"
              >
                <span className="text-stone-300 text-base font-normal font-sans truncate">
                  {selectedLanguageLabel}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-stone-400 transition-transform shrink-0 ${
                    isLangOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isLangOpen && (
                <div className="absolute z-30 left-0 right-0 top-16 bg-stone-900 border border-stone-600 shadow-xl py-1">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLanguageId('');
                      setPage(1);
                      setIsLangOpen(false);
                    }}
                    className={`w-full text-left px-5 py-2.5 text-sm font-sans transition-colors ${
                      !selectedLanguageId
                        ? 'bg-stone-800 text-white font-bold'
                        : 'text-stone-300 hover:bg-stone-800/60'
                    }`}
                  >
                    All languages
                  </button>
                  {languageOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setSelectedLanguageId(opt.id);
                        setPage(1);
                        setIsLangOpen(false);
                      }}
                      className={`w-full text-left px-5 py-2.5 text-sm font-sans transition-colors ${
                        selectedLanguageId === opt.id
                          ? 'bg-stone-800 text-white font-bold'
                          : 'text-stone-300 hover:bg-stone-800/60'
                      }`}
                    >
                      {opt.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Source Type Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsSourceOpen(!isSourceOpen);
                  setIsLangOpen(false);
                  setIsDiffOpen(false);
                }}
                className="w-full h-14 px-4 sm:px-6 py-3 outline outline-2 outline-offset-[-2px] outline-stone-400 bg-black/20 flex justify-between items-center text-stone-400 cursor-pointer hover:bg-black/30 transition-colors"
              >
                <span className="text-stone-300 text-base font-normal font-sans truncate">
                  {sourceLabel}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-stone-400 transition-transform shrink-0 ${
                    isSourceOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isSourceOpen && (
                <div className="absolute z-30 left-0 right-0 top-16 bg-stone-900 border border-stone-600 shadow-xl py-1">
                  {[
                    { id: '', label: 'All sources' },
                    { id: 'creative_forge', label: 'Creative Forge Winners' },
                    { id: 'existing', label: 'Existing Library' },
                  ].map((opt) => (
                    <button
                      key={opt.id || 'all'}
                      type="button"
                      onClick={() => {
                        setSelectedSourceType(opt.id);
                        setPage(1);
                        setIsSourceOpen(false);
                      }}
                      className={`w-full text-left px-5 py-2.5 text-sm font-sans transition-colors ${
                        selectedSourceType === opt.id
                          ? 'bg-stone-800 text-white font-bold'
                          : 'text-stone-300 hover:bg-stone-800/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Difficulty Filter */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsDiffOpen(!isDiffOpen);
                  setIsLangOpen(false);
                  setIsSourceOpen(false);
                }}
                className="w-full h-14 px-4 sm:px-6 py-3 outline outline-2 outline-offset-[-2px] outline-stone-400 bg-black/20 flex justify-between items-center text-stone-400 cursor-pointer hover:bg-black/30 transition-colors"
              >
                <span className="text-stone-300 text-base font-normal font-sans truncate">
                  {selectedDifficulty || 'All levels'}
                </span>
                <ChevronDown
                  size={20}
                  className={`text-stone-400 transition-transform shrink-0 ${
                    isDiffOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isDiffOpen && (
                <div className="absolute z-30 left-0 right-0 top-16 bg-stone-900 border border-stone-600 shadow-xl py-1">
                  {['', 'Beginner', 'Intermediate', 'Advanced'].map((opt) => (
                    <button
                      key={opt || 'all'}
                      type="button"
                      onClick={() => {
                        setSelectedDifficulty(opt);
                        setIsDiffOpen(false);
                      }}
                      className={`w-full text-left px-5 py-2.5 text-sm font-sans transition-colors ${
                        selectedDifficulty === opt
                          ? 'bg-stone-800 text-white font-bold'
                          : 'text-stone-300 hover:bg-stone-800/60'
                      }`}
                    >
                      {opt || 'All levels'}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* 5. Manuscripts Grid */}
          {isLoading ? (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Skeleton variant="card" className="h-[420px]" />
              <Skeleton variant="card" className="h-[420px]" />
              <Skeleton variant="card" className="h-[420px]" />
              <Skeleton variant="card" className="h-[420px]" />
            </div>
          ) : filteredSongs.length === 0 ? (
            <div className="w-full py-12">
              <EmptyState
                title="No song manuscripts found"
                description="Try clearing your search or selecting a different language or source filter."
              />
            </div>
          ) : (
            <>
              <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-start">
                {filteredSongs.map((song) => (
                  <SongCard key={song.id} song={song} />
                ))}
              </div>

              {lastPage > 1 && (
                <div className="w-full flex justify-center items-center gap-4 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="px-4 py-2 border border-white/50 text-white font-Merriweather text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-white/80 font-Merriweather text-xs">
                    Page {page} of {lastPage}
                  </span>
                  <button
                    type="button"
                    disabled={page >= lastPage}
                    onClick={() => setPage((p) => Math.min(lastPage, p + 1))}
                    className="px-4 py-2 border border-white/50 text-white font-Merriweather text-xs disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default LivingArchives;
