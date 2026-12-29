import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Music,
  Check,
  FileText,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import buttonBorderSecondary from '../../../../assets/images/Buttonbordersecoundary.png';
import Skeleton from '../../../../components/ui/Skeleton';
import EmptyState from '../../../../components/ui/EmptyState';
import {
  useGetBlindEntriesQuery,
  useCastVoteMutation,
} from '../../../../redux/api/communityApi';
import { getContestStatusLabel, getMediaTypeLabel } from '../../utils/contestPhase';

export const BlindVoting = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useGetBlindEntriesQuery(contestId);
  const [castVote, { isLoading: isVoting }] = useCastVoteMutation();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [voteError, setVoteError] = useState('');
  const [voteSuccess, setVoteSuccess] = useState('');

  const contest = data?.contest || null;
  const entries = data?.entries || [];
  const hasVoted = Boolean(data?.has_voted);
  const votedSubmissionId = data?.voted_submission_id || null;

  const safeIndex = entries.length > 0 ? Math.min(currentIndex, entries.length - 1) : 0;
  const currentEntry = entries[safeIndex] || null;
  const isVotingOpen = contest?.status === 'voting_open';
  const isVotedForCurrent = Boolean(
    hasVoted && currentEntry && votedSubmissionId === currentEntry.id
  );

  const handleVote = async () => {
    if (!contest || !currentEntry || hasVoted || !isVotingOpen) return;
    setVoteError('');
    setVoteSuccess('');
    try {
      const res = await castVote({
        contest_id: contest.id,
        submission_id: currentEntry.id,
      }).unwrap();
      setVoteSuccess(`Vote recorded for ${res?.blind_code || currentEntry.blind_code}.`);
    } catch (err) {
      const errData = err?.data;
      const firstFieldError = errData?.errors
        ? Object.values(errData.errors).flat()[0]
        : null;
      setVoteError(firstFieldError || errData?.message || 'Unable to cast vote.');
    }
  };

  const handleNext = () => {
    if (safeIndex < entries.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setVoteError('');
    }
  };

  const handlePrevious = () => {
    if (safeIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setVoteError('');
    }
  };

  const renderEntryMedia = (entry) => {
    if (!entry) return null;

    if (entry.media_type === 'artwork' && entry.file_path) {
      return (
        <div className="w-full sm:w-96 h-60 relative bg-gray-900 outline outline-1 outline-offset-[-1px] outline-stone-400 overflow-hidden shrink-0">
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
          <div className="w-12 h-12 rounded-full border border-white/50 flex items-center justify-center text-white">
            <Music size={22} />
          </div>
          <span className="text-white/80 text-xs font-Merriweather">
            {entry.blind_code} · Audio Entry
          </span>
          <audio controls src={entry.file_path} className="w-full" />
        </div>
      );
    }

    if (entry.media_type === 'video' && entry.file_path) {
      return (
        <div className="w-full sm:w-96 h-60 bg-black outline outline-1 outline-offset-[-1px] outline-stone-400 overflow-hidden shrink-0">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-white/70 text-white text-xs font-Merriweather hover:bg-white/10 transition-colors"
          >
            <span>Open Submitted File</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-[1064px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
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
          onClick={() => navigate('/community/creative-forge')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          The Creative Forge
        </button>

        <ChevronRight size={18} className="text-white shrink-0" />

        <span className="text-white text-base sm:text-xl font-normal font-Merriweather capitalize">
          {contest?.title || 'Blind Voting'}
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
          <span>{error?.data?.message || 'Blind entries are not available yet.'}</span>
        </div>
      ) : (
        <div className="w-full flex flex-col justify-start items-end gap-8">
          {/* 2. Top Anonymity Notice Card */}
          <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5 shadow-sm text-left">
            <div className="flex-1 flex flex-col justify-start items-start gap-2">
              <h2 className="text-white text-base font-bold font-Merriweather">
                Creator identities are hidden during voting
              </h2>
              <p className="text-white/70 text-xs font-normal font-Merriweather leading-relaxed">
                Entries are shown in randomized order using blind codes. Names and profiles are revealed only after voting closes.
              </p>
            </div>

            <div className="px-2.5 py-1 outline outline-1 outline-offset-[-1px] outline-white flex justify-center items-center shrink-0">
              <span className="text-white text-sm font-bold font-Merriweather leading-4">
                {getContestStatusLabel(contest?.status)}
              </span>
            </div>
          </div>

          {voteError && (
            <div className="w-full p-4 bg-red-950/60 border border-red-400/60 text-red-100 font-Merriweather text-xs sm:text-sm flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>{voteError}</span>
            </div>
          )}

          {voteSuccess && (
            <div className="w-full p-4 bg-emerald-950/60 border border-emerald-400/60 text-emerald-100 font-Merriweather text-xs sm:text-sm flex items-center gap-2.5">
              <Check size={16} className="shrink-0" />
              <span>{voteSuccess}</span>
            </div>
          )}

          {entries.length === 0 ? (
            <div className="w-full py-6">
              <EmptyState
                title="No eligible entries yet"
                description="There are currently no approved entries in this contest's blind voting pool."
              />
            </div>
          ) : (
            <>
              {/* 3. Main Composition Card */}
              <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col lg:flex-row justify-start items-start gap-6 shadow-sm">
                {renderEntryMedia(currentEntry)}

                <div className="flex-1 w-full flex flex-col justify-between items-start gap-6 text-left">
                  <div className="w-full pl-3 border-l border-stone-400 flex flex-col justify-start items-start gap-2.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                        {currentEntry.blind_code}
                      </span>
                      <h3 className="text-white text-xl font-normal font-Merriweather">
                        {currentEntry.title}
                      </h3>
                    </div>

                    {currentEntry.description && (
                      <p className="text-white/75 text-xs sm:text-sm font-Merriweather leading-relaxed">
                        {currentEntry.description}
                      </p>
                    )}

                    {currentEntry.lyric_text && (
                      <div className="w-full max-h-72 overflow-y-auto pr-2 text-white/85 text-xs sm:text-sm font-normal font-Merriweather leading-relaxed whitespace-pre-line">
                        {currentEntry.lyric_text}
                      </div>
                    )}
                  </div>

                  {/* Submit Vote Ornate Button */}
                  <div className="w-full flex justify-end items-center pt-2">
                    <button
                      type="button"
                      onClick={handleVote}
                      disabled={hasVoted || !isVotingOpen || isVoting}
                      className={`relative inline-flex items-center justify-center px-7 py-3 font-bold font-Merriweather text-base tracking-normal transition-all group shadow-lg ${
                        hasVoted || !isVotingOpen || isVoting
                          ? 'bg-stone-300 text-stone-700 cursor-not-allowed opacity-80'
                          : 'bg-white text-neutral-950 hover:bg-stone-100 cursor-pointer'
                      }`}
                    >
                      <img
                        src={buttonBorderSecondary}
                        alt="button border"
                        className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                      />
                      <span className="relative z-10 flex items-center gap-1.5">
                        {isVotedForCurrent && <Check size={16} strokeWidth={3} />}
                        <span>
                          {isVoting
                            ? 'Submitting...'
                            : isVotedForCurrent
                            ? 'Your Vote'
                            : hasVoted
                            ? 'Already Voted'
                            : !isVotingOpen
                            ? 'Voting Closed'
                            : 'Submit Vote'}
                        </span>
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 4. Bottom Stepper Navigation */}
              <div className="w-full flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={handlePrevious}
                  disabled={safeIndex === 0}
                  className={`relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-bold font-Merriweather text-base tracking-normal transition-all shadow-md group ${
                    safeIndex === 0
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-stone-100 cursor-pointer'
                  }`}
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">Previous</span>
                </button>

                <div className="text-center select-none">
                  <span className="text-white/70 text-base font-normal font-Merriweather leading-4">
                    Submission{' '}
                  </span>
                  <span className="text-white/90 text-base font-bold font-Merriweather leading-4">
                    {safeIndex + 1}
                  </span>
                  <span className="text-white/70 text-base font-normal font-Merriweather leading-4">
                    {' '}
                    of {entries.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={safeIndex === entries.length - 1}
                  className={`relative inline-flex items-center justify-center px-9 py-3 bg-white text-neutral-950 font-bold font-Merriweather text-base tracking-normal transition-all shadow-md group ${
                    safeIndex === entries.length - 1
                      ? 'opacity-40 cursor-not-allowed'
                      : 'hover:bg-stone-100 cursor-pointer'
                  }`}
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">Next</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default BlindVoting;
