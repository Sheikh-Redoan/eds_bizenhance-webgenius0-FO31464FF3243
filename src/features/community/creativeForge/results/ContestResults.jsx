import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Music,
  Trophy,
  FileText,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import Skeleton from '../../../../components/ui/Skeleton';
import EmptyState from '../../../../components/ui/EmptyState';
import { useGetContestResultsQuery } from '../../../../redux/api/communityApi';
import { getContestStatusLabel, getMediaTypeLabel } from '../../utils/contestPhase';

export const ContestResults = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useGetContestResultsQuery(contestId);

  const contest = data?.contest || null;
  const totalVotes = data?.total_votes ?? 0;
  const results = data?.results || [];

  const winnerEntry = results.find((r) => r.is_winner) || results[0] || null;

  const renderWinnerMedia = (entry) => {
    if (!entry) return null;

    if (entry.media_type === 'artwork' && entry.file_path) {
      return (
        <div className="w-full sm:w-96 h-56 relative bg-gray-800 outline outline-1 outline-offset-[-1px] outline-stone-400 overflow-hidden shrink-0">
          <img
            className="w-full h-full object-cover"
            src={entry.file_path}
            alt={entry.title}
          />
        </div>
      );
    }

    if (entry.media_type === 'audio' && entry.file_path) {
      return (
        <div className="w-full sm:w-96 h-56 p-5 bg-stone-900/80 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-center items-center gap-4 shrink-0">
          <div className="w-11 h-11 rounded-full border border-white/60 flex items-center justify-center text-white">
            <Music size={18} />
          </div>
          <audio controls src={entry.file_path} className="w-full" />
        </div>
      );
    }

    if (entry.media_type === 'video' && entry.file_path) {
      return (
        <div className="w-full sm:w-96 h-56 bg-black outline outline-1 outline-offset-[-1px] outline-stone-400 overflow-hidden shrink-0">
          <video controls src={entry.file_path} className="w-full h-full object-contain" />
        </div>
      );
    }

    return (
      <div className="w-full sm:w-96 h-56 p-5 bg-stone-900/70 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-center items-center gap-3 shrink-0">
        <FileText size={28} className="text-white/80" />
        <span className="text-white text-sm font-Merriweather">
          {getMediaTypeLabel(entry.media_type)}
        </span>
        {entry.file_path && (
          <a
            href={entry.file_path}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/70 text-white text-xs font-Merriweather hover:bg-white/10"
          >
            <span>Open Winning File</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-[1064px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
      {/* 1. Breadcrumbs */}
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
          onClick={() => navigate('/community/creative-forge')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          The Creative Forge
        </button>

        <ChevronRight size={18} className="text-white shrink-0" />

        <span className="text-white text-base sm:text-xl font-normal font-Merriweather capitalize">
          {contest?.title || 'Contest Results'}
        </span>
      </div>

      {isLoading ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : error ? (
        <div className="w-full p-6 bg-amber-950/50 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex items-center gap-3">
          <AlertCircle size={18} className="shrink-0" />
          <span>{error?.data?.message || 'Results are not available until voting has closed.'}</span>
        </div>
      ) : results.length === 0 ? (
        <div className="w-full py-6">
          <EmptyState
            title="No entries in results"
            description="No eligible submissions were recorded for this contest."
          />
        </div>
      ) : (
        <div className="w-full flex flex-col justify-start items-start gap-8">
          {/* Contest Summary Header */}
          <div className="w-full pl-6 pr-7 py-4 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-wrap justify-between items-center gap-4 text-left">
            <div className="flex flex-col gap-1">
              <h1 className="text-white text-2xl font-MetalMania tracking-wide">
                {contest?.title} — Final Results
              </h1>
              <p className="text-white/75 text-xs font-Merriweather">
                Total Valid Votes: <strong className="text-white">{totalVotes}</strong> · Win Threshold:{' '}
                <strong className="text-white">{Number(contest?.win_percentage || 50)}%</strong>
              </p>
            </div>
            <span className="px-2.5 py-1 outline outline-1 outline-white text-white text-xs sm:text-sm font-Merriweather">
              {getContestStatusLabel(contest?.status)}
            </span>
          </div>

          {/* 2. Featured Top / Winning Entry Card */}
          {winnerEntry && (
            <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col lg:flex-row justify-start items-start gap-6 shadow-sm">
              {renderWinnerMedia(winnerEntry)}

              <div className="flex-1 w-full flex flex-col md:flex-row justify-between items-start gap-6 text-left">
                <div className="pl-3 border-l border-stone-400 flex flex-col justify-start items-start gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {winnerEntry.is_winner ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-500/20 border border-amber-300 text-amber-200 text-xs font-Merriweather">
                        <Trophy size={12} />
                        <span>Official Winner</span>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                        Leading Entry
                      </span>
                    )}
                    <span className="px-2 py-0.5 border border-white/40 text-white/80 text-xs font-Merriweather">
                      {winnerEntry.blind_code}
                    </span>
                  </div>

                  <h3 className="text-white text-xl font-normal font-Merriweather">
                    {winnerEntry.title}
                  </h3>

                  <p className="text-white/80 text-xs font-Merriweather">
                    Created by <strong className="text-white">{winnerEntry.user?.name || 'Creator'}</strong>
                    {winnerEntry.transferred_song_id
                      ? ` · Transferred to Living Archives (Song #${winnerEntry.transferred_song_id})`
                      : ''}
                  </p>

                  {winnerEntry.lyric_text && (
                    <div className="max-h-60 overflow-y-auto pr-2 text-white/80 text-xs font-Merriweather leading-relaxed whitespace-pre-line">
                      {winnerEntry.lyric_text}
                    </div>
                  )}
                </div>

                {/* Statistics Card */}
                <div className="p-4 bg-white/20 outline outline-1 outline-offset-[-1px] outline-white/40 flex justify-start items-center gap-8 shrink-0">
                  <div className="flex flex-col justify-start items-start gap-1">
                    <div className="pb-1 border-b-[0.50px] border-white/50 flex items-center">
                      <span className="text-white/70 text-[10px] font-normal font-Merriweather leading-3">
                        Valid votes
                      </span>
                    </div>
                    <div className="text-white text-sm font-normal font-Merriweather leading-3">
                      {winnerEntry.valid_votes_count ?? 0}
                    </div>
                  </div>

                  <div className="flex flex-col justify-start items-start gap-1">
                    <div className="pb-1 border-b-[0.50px] border-white/50 flex items-center">
                      <span className="text-white/70 text-[10px] font-normal font-Merriweather leading-3">
                        Vote share
                      </span>
                    </div>
                    <div className="text-white text-sm font-normal font-Merriweather leading-3">
                      {winnerEntry.vote_percentage ?? 0}%
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. Full Standings List */}
          <div className="w-full flex flex-col gap-3 text-left">
            <h2 className="text-white text-2xl font-MetalMania tracking-wide">
              Full Standings
            </h2>
            <div className="w-full flex flex-col gap-3">
              {results.map((entry, idx) => (
                <div
                  key={entry.id}
                  className="w-full px-5 py-4 bg-stone-400/20 outline outline-1 outline-offset-[-1px] outline-stone-400/70 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-white/70 text-sm font-Merriweather font-bold">
                        #{idx + 1}
                      </span>
                      <span className="text-white text-base font-Merriweather">
                        {entry.title}
                      </span>
                      <span className="px-2 py-0.5 border border-white/40 text-white/80 text-xs font-Merriweather">
                        {entry.blind_code}
                      </span>
                      {entry.is_winner && (
                        <span className="px-2 py-0.5 bg-amber-500/20 border border-amber-300 text-amber-200 text-xs font-Merriweather">
                          Winner
                        </span>
                      )}
                      {entry.meets_win_threshold && !entry.is_winner && (
                        <span className="px-2 py-0.5 border border-emerald-300/70 text-emerald-200 text-xs font-Merriweather">
                          Met Win Threshold
                        </span>
                      )}
                    </div>
                    <span className="text-white/70 text-xs font-Merriweather">
                      Creator: {entry.user?.name || 'Anonymous'}
                    </span>
                  </div>

                  <div className="flex items-center gap-6 shrink-0 text-xs sm:text-sm font-Merriweather text-white">
                    <span>{entry.valid_votes_count ?? 0} votes</span>
                    <span className="font-bold">{entry.vote_percentage ?? 0}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContestResults;
