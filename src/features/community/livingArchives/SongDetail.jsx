import React, { useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ChevronRight, Music, Play, Pause, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGetArchivedSongQuery } from '../../../redux/api/communityApi';
import { selectCurrentUser } from '../../../redux/slices/authSlice';
import { formatDate } from '../utils/formatters';
import Skeleton from '../../../components/ui/Skeleton';
import buttonBorderSecondary from '../../../assets/images/Buttonbordersecoundary.png';

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=780&q=80';

export const SongDetail = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const isLinguistOrAdmin = ['linguist', 'admin'].includes(
    String(currentUser?.role || '').toLowerCase()
  );

  const { data: song, isLoading, error } = useGetArchivedSongQuery(songId);

  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedVersionIndex, setSelectedVersionIndex] = useState(0);
  const [isDownloaded, setIsDownloaded] = useState(false);

  const versionHistory = useMemo(() => {
    if (!song) return [];
    if (Array.isArray(song.lyric_versions) && song.lyric_versions.length > 0) {
      return song.lyric_versions.map((v) => ({
        version: v.version,
        label:
          v.version === song.current_lyric_version
            ? 'Current official version'
            : 'Archived snapshot',
        date: v.published_at ? formatDate(v.published_at) : 'Archived',
        lyrics: Array.isArray(v.snapshot) ? v.snapshot : [],
        contributors: Array.isArray(v.contributors) ? v.contributors : [],
      }));
    }
    return [
      {
        version: song.current_lyric_version || '1.0',
        label: 'Current official lyrics',
        date: 'Current',
        lyrics: Array.isArray(song.lyrics) ? song.lyrics : [],
        contributors: [],
      },
    ];
  }, [song]);

  const safeVersionIndex = Math.min(
    selectedVersionIndex,
    Math.max(0, versionHistory.length - 1)
  );
  const currentVersionData = useMemo(
    () =>
      versionHistory[safeVersionIndex] || {
        version: '1.0',
        label: 'Current official lyrics',
        date: '',
        lyrics: [],
        contributors: [],
      },
    [versionHistory, safeVersionIndex]
  );

  const contributorsList = useMemo(() => {
    if (currentVersionData.contributors?.length > 0) {
      return currentVersionData.contributors;
    }
    const map = new Map();
    versionHistory.forEach((v) => {
      (v.contributors || []).forEach((c) => {
        if (c?.user_id && !map.has(c.user_id)) {
          map.set(c.user_id, c);
        }
      });
    });
    return Array.from(map.values());
  }, [currentVersionData, versionHistory]);

  const audioUrl = song?.audio || song?.audio_url || null;

  const togglePlay = () => {
    if (!audioRef.current || !audioUrl) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleDownload = () => {
    if (!audioUrl) return;
    const link = document.createElement('a');
    link.href = audioUrl;
    link.target = '_blank';
    link.download = `${song?.title || 'song'}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsDownloaded(true);
    setTimeout(() => setIsDownloaded(false), 1500);
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
      {/* 1. Breadcrumbs Header */}
      <div className="w-full inline-flex flex-wrap justify-start items-center gap-2 select-none">
        <button
          type="button"
          onClick={() => navigate('/community/guild-hall')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          Guild Hall
        </button>

        <ChevronRight size={18} className="text-white/60 shrink-0" />

        <button
          type="button"
          onClick={() => navigate('/community/living-archives')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          The Living Archives
        </button>

        <ChevronRight size={18} className="text-white shrink-0" />

        <span className="text-white text-base sm:text-xl font-normal font-Merriweather capitalize">
          {song?.title || 'Song Manuscript'}
        </span>
      </div>

      {isLoading ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : error || !song ? (
        <div className="w-full p-6 bg-amber-950/50 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex items-center gap-3">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error?.data?.message || 'Song not found in Living Archives.'}</span>
        </div>
      ) : (
        <div className="w-full flex flex-col justify-start items-start gap-8">
          {audioUrl && (
            <audio
              ref={audioRef}
              src={audioUrl}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          )}

          {/* 2. Top Hero Card */}
          <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col lg:flex-row justify-start items-center gap-10 shadow-sm">
            {/* Artwork Image with Play Button */}
            <div className="w-full sm:w-80 h-64 relative bg-gray-800 outline outline-1 outline-offset-[-1px] outline-stone-400 overflow-hidden shrink-0 group">
              <img
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                src={song.image || FALLBACK_COVER}
                alt={song.title}
              />
              {audioUrl && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="w-11 h-11 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl outline outline-[0.80px] outline-white/60 bg-black/40 backdrop-blur-[5px] flex items-center justify-center text-stone-50 hover:bg-black/60 transition-all cursor-pointer shadow-lg"
                  title={isPlaying ? 'Pause audio' : 'Play audio'}
                >
                  {isPlaying ? (
                    <Pause size={18} className="fill-current" />
                  ) : (
                    <Play size={18} className="fill-current ml-0.5" />
                  )}
                </button>
              )}
              {!audioUrl && (
                <div className="w-11 h-11 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-3xl outline outline-[0.80px] outline-white/40 bg-black/40 flex items-center justify-center text-stone-200">
                  <Music size={18} />
                </div>
              )}
            </div>

            {/* Song Meta Details */}
            <div className="flex-1 flex flex-col justify-start items-start gap-6 w-full text-left">
              <div className="w-full flex flex-col justify-start items-start gap-5">
                <div className="w-full flex flex-col justify-start items-start gap-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-white text-3xl sm:text-4xl font-normal font-MetalMania leading-10 tracking-wide">
                      {song.title}
                    </h1>
                    <span className="px-2.5 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                      {song.source_type === 'creative_forge'
                        ? 'Creative Forge Winner'
                        : 'Existing Library'}
                    </span>
                  </div>
                  {(song.short_description || song.long_description) && (
                    <p className="text-white/85 text-sm sm:text-base font-normal font-Merriweather leading-6">
                      {song.long_description || song.short_description}
                    </p>
                  )}
                </div>

                {/* Metadata Strip */}
                <div className="w-full py-4 border-t-[0.80px] border-b-[0.80px] border-white/50 flex flex-wrap items-center gap-y-3">
                  <div className="pr-8 border-r-[0.80px] border-white/50 flex flex-col justify-start items-start gap-2">
                    <span className="text-white/70 text-xs font-normal font-Merriweather leading-3">
                      Language
                    </span>
                    <span className="text-white text-base font-normal font-Merriweather leading-3">
                      {song.language?.name || 'Multilingual'}
                    </span>
                  </div>

                  <div className="px-8 border-r-[0.80px] border-white/50 flex flex-col justify-start items-start gap-2">
                    <span className="text-white/70 text-xs font-normal font-Merriweather leading-3">
                      Current version
                    </span>
                    <span className="text-white text-base font-normal font-Merriweather leading-3">
                      v{song.current_lyric_version || '1.0'}
                    </span>
                  </div>

                  <div className="px-8 border-r-[0.80px] border-white/50 flex flex-col justify-start items-start gap-2">
                    <span className="text-white/70 text-xs font-normal font-Merriweather leading-3">
                      Artist
                    </span>
                    <span className="text-white text-base font-normal font-Merriweather leading-3">
                      {song.artist?.name || 'Community Creator'}
                    </span>
                  </div>

                  <div className="pl-8 flex flex-col justify-start items-start gap-2">
                    <span className="text-white/70 text-xs font-normal font-Merriweather leading-3">
                      Difficulty
                    </span>
                    <span className="text-white text-base font-normal font-Merriweather leading-3">
                      {song.difficult || 'Beginner'}
                    </span>
                  </div>
                </div>
              </div>

              {audioUrl && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-normal font-Merriweather text-base tracking-normal hover:bg-stone-100 transition-all cursor-pointer group shadow-lg"
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10 inline-flex items-center gap-2">
                    {isDownloaded ? (
                      <>
                        <CheckCircle2 size={16} className="text-emerald-700" />
                        <span>Downloaded</span>
                      </>
                    ) : (
                      <span>Download Audio</span>
                    )}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* 3. Middle Section: Official Lyrics + Audit Banner (Left) & Version History + Contributors (Right) */}
          <div className="w-full flex flex-col lg:flex-row justify-start items-start gap-8">
            {/* Left Column: Lyrics & Audit Banner */}
            <div className="flex-1 w-full flex flex-col justify-between items-start gap-6 p-6 sm:p-7 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 shadow-sm min-h-[460px] text-left">
              <div className="w-full flex flex-col justify-start items-start gap-4">
                <div className="w-full flex flex-wrap justify-between items-center gap-2">
                  <span className="text-white/70 text-base font-normal font-Merriweather">
                    Version {currentVersionData.version} · {currentVersionData.label}
                  </span>
                  <div className="px-2.5 py-1 bg-white/20 text-white text-xs font-Merriweather">
                    {song.language?.name || 'Official'}
                  </div>
                </div>

                <div className="w-full pl-3 border-l border-stone-400 flex flex-col justify-start items-start gap-3">
                  <h2 className="text-white text-2xl font-normal font-MetalMania leading-10 tracking-wide">
                    Official Lyrics & Translations
                  </h2>

                  {currentVersionData.lyrics.length === 0 ? (
                    <p className="text-white/60 text-sm font-Merriweather italic">
                      No lyric lines recorded for this version yet.
                    </p>
                  ) : (
                    <div className="w-full flex flex-col gap-3">
                      {currentVersionData.lyrics.map((line, idx) => (
                        <div
                          key={line.id || idx}
                          className="pb-2 border-b border-white/10 last:border-b-0 flex flex-col gap-0.5"
                        >
                          {line.eng_lang && (
                            <p className="text-white text-sm font-Merriweather leading-relaxed">
                              {line.eng_lang}
                            </p>
                          )}
                          {line.other_lang && (
                            <p className="text-amber-100/85 text-xs sm:text-sm font-Merriweather leading-relaxed">
                              {line.other_lang}
                            </p>
                          )}
                          {line.duration?.start_time &&
                            line.duration?.start_time !== '00:00' && (
                              <span className="text-white/45 text-[10px] font-Merriweather">
                                {line.duration.start_time} – {line.duration.end_time}
                              </span>
                            )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Authorized Linguist Audit Banner */}
              <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full border border-white flex items-center justify-center text-white shrink-0">
                    <CheckCircle2 size={16} />
                  </div>
                  <div className="flex flex-col justify-start items-start gap-0.5">
                    <h3 className="text-white text-lg sm:text-xl font-normal font-Merriweather">
                      Authorized Linguist?
                    </h3>
                    <p className="text-white/80 text-xs font-normal font-Merriweather leading-4">
                      {isLinguistOrAdmin
                        ? 'Propose line revisions or peer-review open audits (3 approvals publish a new version).'
                        : 'Lyric audits are restricted to authorized Linguists and Admins.'}
                    </p>
                  </div>
                </div>

                {isLinguistOrAdmin && (
                  <button
                    type="button"
                    onClick={() =>
                      navigate(`/community/living-archives/songs/${song.id}/audit`)
                    }
                    className="relative inline-flex items-center justify-center px-6 py-3 bg-white text-neutral-950 font-medium font-Merriweather text-base tracking-normal hover:bg-stone-100 transition-all cursor-pointer group shadow-lg shrink-0"
                  >
                    <img
                      src={buttonBorderSecondary}
                      alt="button border"
                      className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                    />
                    <span className="relative z-10">Audit this song</span>
                  </button>
                )}
              </div>
            </div>

            {/* Right Column: Version History & Contributors */}
            <div className="w-full lg:w-80 flex flex-col justify-start items-start gap-8 shrink-0 text-left">
              {/* Version History Card */}
              <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-start items-start gap-5 shadow-sm">
                <div className="flex flex-col justify-start items-start">
                  <span className="text-white/70 text-sm font-normal font-Merriweather">
                    Preserved record
                  </span>
                  <h2 className="text-white text-2xl font-normal font-MetalMania leading-10 tracking-wide">
                    Version History
                  </h2>
                </div>

                <div className="w-full flex flex-col justify-start items-start">
                  {versionHistory.map((item, idx) => {
                    const isSelected = safeVersionIndex === idx;

                    return (
                      <div
                        key={item.version}
                        className={`w-full pl-5 pb-5 relative border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start gap-2 ${
                          idx === versionHistory.length - 1 ? 'pb-2' : ''
                        }`}
                      >
                        <div
                          className={`w-2.5 h-2.5 -left-[5.2px] top-[7px] absolute rounded-full border-2 ${
                            isSelected
                              ? 'bg-white border-white ring-2 ring-stone-400'
                              : 'bg-white border-stone-300'
                          }`}
                        />

                        <div className="w-full flex justify-between items-start gap-2">
                          <div className="flex flex-col justify-start items-start">
                            <span className="text-white text-xl font-normal font-Merriweather">
                              v{item.version}
                            </span>
                            <span className="text-white/80 text-xs font-normal font-Merriweather leading-4">
                              {item.label}
                            </span>
                          </div>
                          <span className="text-white/80 text-[10px] font-normal font-Merriweather leading-4 shrink-0">
                            {item.date}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedVersionIndex(idx)}
                            className={`px-2 py-0.5 outline outline-1 outline-offset-[-1px] flex items-center gap-1 text-[10px] font-normal font-Merriweather cursor-pointer transition-colors ${
                              isSelected
                                ? 'outline-white bg-white/20 text-white'
                                : 'outline-white/70 text-white/90 hover:bg-white/10'
                            }`}
                          >
                            <span>{isSelected ? 'Viewing' : 'Preview'}</span>
                            <ChevronRight size={12} />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              navigate(
                                `/community/living-archives/songs/${song.id}/versions/${item.version}`
                              )
                            }
                            className="text-[10px] text-white/70 hover:text-white underline font-Merriweather cursor-pointer"
                          >
                            Snapshot
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Contributors Card */}
              <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-start items-start gap-3 shadow-sm">
                <h2 className="text-white text-2xl font-normal font-MetalMania leading-10 tracking-wide">
                  Contributors
                </h2>

                {contributorsList.length === 0 ? (
                  <p className="text-white/65 text-xs font-Merriweather">
                    No linguistic contributors recorded for this version yet.
                  </p>
                ) : (
                  <div className="w-full flex flex-col justify-start items-start">
                    {contributorsList.map((c, idx) => (
                      <div
                        key={c.user_id || idx}
                        className="w-full py-3 border-b border-white/20 flex justify-between items-center last:border-b-0"
                      >
                        <div className="flex flex-col justify-center items-start">
                          <span className="text-white text-sm sm:text-base font-medium font-sans">
                            {c.name || `Contributor #${c.user_id}`}
                          </span>
                          <span className="text-white/70 text-xs font-normal font-Merriweather capitalize leading-4">
                            {c.role || 'Contributor'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SongDetail;
