import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronRight, History, AlertCircle } from 'lucide-react';
import { useGetArchivedSongQuery } from '../../../redux/api/communityApi';
import { formatDate } from '../utils/formatters';
import Skeleton from '../../../components/ui/Skeleton';

export const SongVersionView = () => {
  const { songId, version } = useParams();
  const navigate = useNavigate();

  const { data: song, isLoading, error } = useGetArchivedSongQuery(songId);

  const matchedVersion = song?.lyric_versions?.find(
    (v) => String(v.version) === String(version)
  );

  const snapshotLyrics = matchedVersion
    ? matchedVersion.snapshot || []
    : String(song?.current_lyric_version) === String(version)
    ? song?.lyrics || []
    : [];

  const contributors = matchedVersion?.contributors || [];

  return (
    <div className="w-full max-w-[1064px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
      {/* Breadcrumbs */}
      <div className="w-full inline-flex flex-wrap justify-between items-center gap-3 select-none">
        <div className="inline-flex flex-wrap items-center gap-2">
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
          <ChevronRight size={18} className="text-white/60 shrink-0" />
          <button
            type="button"
            onClick={() => navigate(`/community/living-archives/songs/${songId}`)}
            className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
          >
            {song?.title || 'Song Manuscript'}
          </button>
          <ChevronRight size={18} className="text-white shrink-0" />
          <span className="text-white text-base sm:text-xl font-normal font-Merriweather">
            v{version}
          </span>
        </div>

        <button
          type="button"
          onClick={() => navigate(`/community/living-archives/songs/${songId}`)}
          className="text-xs sm:text-sm font-Merriweather text-white/80 hover:text-white flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Current Version</span>
        </button>
      </div>

      {isLoading ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : error || !song ? (
        <div className="w-full p-6 bg-amber-950/50 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex items-center gap-3">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error?.data?.message || 'Song snapshot not found.'}</span>
        </div>
      ) : (
        <div className="w-full p-6 sm:p-8 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col gap-6 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/25">
            <div className="flex items-center gap-2.5">
              <History size={20} className="text-white" />
              <h1 className="text-white text-2xl sm:text-3xl font-MetalMania tracking-wide">
                {song.title} — Version {version}
              </h1>
            </div>
            {matchedVersion?.published_at && (
              <span className="text-white/75 text-xs font-Merriweather">
                Published {formatDate(matchedVersion.published_at)}
              </span>
            )}
          </div>

          {contributors.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-Merriweather text-white/80">
              <span>Contributors:</span>
              {contributors.map((c, idx) => (
                <span
                  key={c.user_id || idx}
                  className="px-2 py-0.5 border border-white/50 text-white"
                >
                  {c.name} ({c.role})
                </span>
              ))}
            </div>
          )}

          {snapshotLyrics.length === 0 ? (
            <p className="text-white/65 text-sm font-Merriweather italic">
              No snapshot lyrics found for version {version}.
            </p>
          ) : (
            <div className="pl-3 border-l border-stone-400 flex flex-col gap-3">
              {snapshotLyrics.map((line, idx) => (
                <div key={line.id || idx} className="flex flex-col gap-0.5">
                  {line.eng_lang && (
                    <p className="text-white text-sm font-Merriweather">{line.eng_lang}</p>
                  )}
                  {line.other_lang && (
                    <p className="text-amber-100/85 text-xs sm:text-sm font-Merriweather">
                      {line.other_lang}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SongVersionView;
