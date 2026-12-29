import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronRight, CheckCircle2, AlertCircle, ExternalLink } from 'lucide-react';
import {
  useGetContestQuery,
  useWithdrawSubmissionMutation,
} from '../../../../redux/api/communityApi';
import Skeleton from '../../../../components/ui/Skeleton';
import {
  getMediaTypeLabel,
  getContestStatusLabel,
  SUBMISSION_STATUS_LABELS,
  RIGHTS_STATUS_LABELS,
} from '../../utils/contestPhase';
import { formatDate } from '../../utils/formatters';
import buttonBorderSecondary from '../../../../assets/images/Buttonbordersecoundary.png';

const NON_WITHDRAWABLE_STATUSES = [
  'voting_open',
  'voting_closed',
  'completed',
  'disqualified',
  'withdrawn',
];

export const ContestDetail = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();

  const { data, isLoading, error } = useGetContestQuery(contestId);
  const [withdrawSubmission, { isLoading: isWithdrawing }] = useWithdrawSubmissionMutation();
  const [withdrawMessage, setWithdrawMessage] = useState(null);

  const contest = data?.contest || null;
  const mySubmission = data?.my_submission || null;
  const hasVoted = Boolean(data?.has_voted);

  const status = contest?.status;
  const isSubmissionOpen = status === 'submission_open';
  const isUnderReview = status === 'under_review';
  const isVotingOpen = status === 'voting_open';
  const isResultsPhase = status === 'voting_closed' || status === 'completed';
  const isPaused = status === 'paused';

  const hasUsedSlot = Boolean(mySubmission && mySubmission.is_slot_active);
  const canWithdraw =
    mySubmission && !NON_WITHDRAWABLE_STATUSES.includes(mySubmission.status);

  const rulesList = contest?.rules_text
    ? contest.rules_text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
    : [
        'Original work only (no third-party copyright infringement)',
        'One entry per active member per contest',
        'Creator identity remains hidden during blind voting',
        'Creative Submission & Rights Agreement required before submission',
      ];

  const handleWithdraw = async () => {
    if (!mySubmission) return;
    setWithdrawMessage(null);
    try {
      await withdrawSubmission(mySubmission.id).unwrap();
      setWithdrawMessage({
        type: 'success',
        text: 'Submission withdrawn. Your 1-per-contest slot remains used unless reset by an Admin.',
      });
    } catch (err) {
      setWithdrawMessage({
        type: 'error',
        text: err?.data?.message || 'Unable to withdraw submission.',
      });
    }
  };

  const targetContestId = contest?.id ?? contestId;

  return (
    <div className="w-full max-w-[1200px] mx-auto flex flex-col justify-start items-start gap-8 my-2 px-2 sm:px-0">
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
          {contest?.title || 'Contest Details'}
        </span>
      </div>

      {isLoading ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : error || !contest ? (
        <div className="w-full p-6 bg-stone-400/20 border border-stone-400/40 text-center font-Merriweather text-white/80">
          {error?.data?.message || 'Contest scroll not found in the forge archives.'}
        </div>
      ) : (
        <div className="w-full flex flex-col justify-start items-end gap-8">
          {/* 2. Top Header Card */}
          <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-start items-start gap-3.5 shadow-sm">
            <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3.5">
              <div className="flex-1 flex flex-col justify-start items-start gap-2 text-left">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-white text-lg font-normal font-Merriweather">
                    {contest.title}
                  </span>
                  <div className="px-2 py-0.5 outline outline-1 outline-offset-[-1px] outline-white flex justify-center items-center">
                    <span className="text-white text-xs sm:text-sm font-normal font-Merriweather leading-tight">
                      {getMediaTypeLabel(contest.media_type)}
                    </span>
                  </div>
                  {contest.language?.name && (
                    <div className="px-2 py-0.5 outline outline-1 outline-offset-[-1px] outline-white/60 flex justify-center items-center">
                      <span className="text-white/90 text-xs sm:text-sm font-normal font-Merriweather leading-tight">
                        {contest.language.name}
                      </span>
                    </div>
                  )}
                </div>

                {contest.description && (
                  <p className="text-white/75 text-xs sm:text-sm font-normal font-Merriweather leading-relaxed">
                    {contest.description}
                  </p>
                )}
              </div>

              <div className="px-2.5 py-1 outline outline-1 outline-offset-[-1px] outline-white flex justify-center items-center shrink-0">
                <span className="text-white text-xs sm:text-sm font-normal font-Merriweather leading-tight">
                  {getContestStatusLabel(contest.status)}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Middle Section: Contest Information & Rules (Left) + Contest Schedule (Right) */}
          <div className="w-full flex flex-col lg:flex-row justify-start items-stretch gap-6">
            {/* Left Card: Contest Information & Rules */}
            <div className="flex-1 pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-between items-start gap-6 shadow-sm text-left">
              <div className="flex flex-col justify-start items-start gap-2">
                <h2 className="text-white text-2xl font-normal font-MetalMania leading-10 tracking-wide">
                  Contest Information
                </h2>
                <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-Merriweather text-white/80">
                  <span>
                    Win Threshold:{' '}
                    <strong className="text-white">{Number(contest.win_percentage || 50)}%</strong> of valid votes
                  </span>
                  <span>
                    Approved Entries:{' '}
                    <strong className="text-white">{contest.submissions_count ?? 0}</strong>
                  </span>
                  <span>
                    Valid Votes:{' '}
                    <strong className="text-white">{contest.votes_count ?? 0}</strong>
                  </span>
                  <span>
                    Rules Version:{' '}
                    <strong className="text-white">v{contest.rules_version || '1.0'}</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-start items-start gap-2 w-full">
                <h3 className="text-white text-xl font-normal font-Merriweather">
                  Rules & Eligibility
                </h3>
                <div className="flex flex-col justify-start items-start gap-1.5">
                  {rulesList.map((rule, idx) => (
                    <div
                      key={idx}
                      className="text-white/80 text-xs sm:text-sm font-normal font-Merriweather leading-5"
                    >
                      • {rule}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Card: Contest Schedule Timeline */}
            <div className="w-full lg:w-80 pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-start items-start gap-3 shadow-sm shrink-0">
              <div className="w-full flex flex-col justify-start items-start">
                <div className="w-full pl-5 pb-5 border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start">
                  <h2 className="text-white text-2xl font-normal font-MetalMania leading-10 tracking-wide">
                    Contest Schedule
                  </h2>
                </div>

                {/* Step 1: Submissions open */}
                <div className="w-full pl-5 pb-5 relative border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start">
                  <div className="w-full flex justify-between items-center gap-2">
                    <span className="text-white text-xs font-normal font-Merriweather leading-4">
                      Submissions open
                    </span>
                    <span className="text-white/80 text-[10px] font-normal font-Merriweather leading-4">
                      {contest.submission_start_at ? formatDate(contest.submission_start_at) : 'TBA'}
                    </span>
                  </div>
                  <div
                    className={`w-2 h-2 -left-[4.4px] top-[4px] absolute rounded-xs ${
                      status !== 'upcoming'
                        ? 'bg-yellow-600 border-[1.6px] border-yellow-600'
                        : 'bg-orange-50 border-[1.6px] border-stone-300'
                    }`}
                  />
                </div>

                {/* Step 2: Submission deadline */}
                <div className="w-full pl-5 pb-5 relative border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start">
                  <div className="w-full flex justify-between items-center gap-2">
                    <span className="text-white text-xs font-normal font-Merriweather leading-4">
                      Submission deadline
                    </span>
                    <span className="text-white/80 text-[10px] font-normal font-Merriweather leading-4">
                      {contest.submission_end_at ? formatDate(contest.submission_end_at) : 'TBA'}
                    </span>
                  </div>
                  <div
                    className={`w-2 h-2 -left-[4.4px] top-[4px] absolute rounded-xs ${
                      isUnderReview || isVotingOpen || isResultsPhase
                        ? 'bg-yellow-600 border-[1.6px] border-yellow-600'
                        : 'bg-orange-50 border-[1.6px] border-stone-300'
                    }`}
                  />
                </div>

                {/* Step 3: Blind voting */}
                <div className="w-full pl-5 pb-5 relative border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start">
                  <div className="w-full flex justify-between items-center gap-2">
                    <span className="text-white text-xs font-normal font-Merriweather leading-4">
                      Blind voting
                    </span>
                    <span className="text-white/80 text-[10px] font-normal font-Merriweather leading-4">
                      {contest.voting_start_at && contest.voting_end_at
                        ? `${formatDate(contest.voting_start_at)} – ${formatDate(contest.voting_end_at)}`
                        : contest.voting_end_at
                        ? `Until ${formatDate(contest.voting_end_at)}`
                        : 'TBA'}
                    </span>
                  </div>
                  <div
                    className={`w-2 h-2 -left-[4.4px] top-[4px] absolute rounded-xs ${
                      isVotingOpen || isResultsPhase
                        ? 'bg-yellow-600 border-[1.6px] border-yellow-600'
                        : 'bg-orange-50 border-[1.6px] border-stone-300'
                    }`}
                  />
                </div>

                {/* Step 4: Results reveal */}
                <div className="w-full pl-5 pb-2 relative border-l-[0.80px] border-stone-300 flex flex-col justify-start items-start">
                  <div className="w-full flex justify-between items-center gap-2">
                    <span className="text-white text-xs font-normal font-Merriweather leading-4">
                      Results reveal
                    </span>
                    <span className="text-white/80 text-[10px] font-normal font-Merriweather leading-4">
                      {contest.result_published_at
                        ? formatDate(contest.result_published_at)
                        : contest.voting_end_at
                        ? `After ${formatDate(contest.voting_end_at)}`
                        : 'TBA'}
                    </span>
                  </div>
                  <div
                    className={`w-2 h-2 -left-[4.4px] top-[4px] absolute rounded-xs ${
                      isResultsPhase
                        ? 'bg-yellow-600 border-[1.6px] border-yellow-600'
                        : 'bg-orange-50 border-[1.6px] border-stone-300'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3.5 My Submission Status Card (if user submitted to this contest) */}
          {mySubmission && (
            <div className="w-full pl-6 pr-7 py-5 bg-stone-400/25 outline outline-1 outline-offset-[-1px] outline-stone-300/70 flex flex-col gap-3 text-left">
              <div className="w-full flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-white text-base font-Merriweather font-semibold">
                      Your Submission: {mySubmission.title}
                    </span>
                    <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                      {mySubmission.blind_code}
                    </span>
                  </div>
                  <p className="text-white/75 text-xs font-Merriweather">
                    Status:{' '}
                    <strong className="text-white">
                      {SUBMISSION_STATUS_LABELS[mySubmission.status] || mySubmission.status}
                    </strong>{' '}
                    · Rights:{' '}
                    <strong className="text-white">
                      {RIGHTS_STATUS_LABELS[mySubmission.rights_status] || mySubmission.rights_status}
                    </strong>
                    {mySubmission.is_slot_active ? ' · Contest slot used (1/1)' : ' · Slot reset by Admin'}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  {mySubmission.file_path && (
                    <a
                      href={mySubmission.file_path}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-white/60 text-white text-xs font-Merriweather hover:bg-white/10"
                    >
                      <span>View File</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                  {canWithdraw && (
                    <button
                      type="button"
                      disabled={isWithdrawing}
                      onClick={handleWithdraw}
                      className="px-3 py-1.5 border border-red-300/70 text-red-200 hover:bg-red-950/50 text-xs font-Merriweather cursor-pointer disabled:opacity-50"
                    >
                      {isWithdrawing ? 'Withdrawing...' : 'Withdraw'}
                    </button>
                  )}
                </div>
              </div>

              {withdrawMessage && (
                <div
                  className={`p-3 border text-xs font-Merriweather flex items-center gap-2 ${
                    withdrawMessage.type === 'success'
                      ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
                      : 'bg-red-950/50 border-red-400/50 text-red-100'
                  }`}
                >
                  {withdrawMessage.type === 'success' ? (
                    <CheckCircle2 size={14} />
                  ) : (
                    <AlertCircle size={14} />
                  )}
                  <span>{withdrawMessage.text}</span>
                </div>
              )}
            </div>
          )}

          {/* 4. Bottom Action Row */}
          <div className="w-full flex flex-wrap justify-end items-center gap-5 pt-2">
            {isResultsPhase ? (
              <>
                <button
                  type="button"
                  onClick={() => navigate(`/community/creative-forge/contests/${targetContestId}/vote`)}
                  className="text-white text-sm sm:text-base font-normal font-Merriweather hover:underline cursor-pointer"
                >
                  View Blind Entries
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/community/creative-forge/contests/${targetContestId}/results`)}
                  className="relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-normal font-Merriweather text-base tracking-wider hover:bg-stone-100 transition-all cursor-pointer group shadow-lg"
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">View Results</span>
                </button>
              </>
            ) : isVotingOpen ? (
              <div className="inline-flex justify-start items-center gap-5">
                <button
                  type="button"
                  onClick={() => navigate('/community/creative-forge')}
                  className="text-white text-base font-normal font-Merriweather leading-4 hover:underline cursor-pointer"
                >
                  Skip for now
                </button>

                <button
                  type="button"
                  onClick={() => navigate(`/community/creative-forge/contests/${targetContestId}/vote`)}
                  className="relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-normal font-Merriweather text-base tracking-wider hover:bg-stone-100 transition-all cursor-pointer group shadow-lg"
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">
                    {hasVoted ? 'View Blind Entries (Voted)' : 'Enter Blind Voting'}
                  </span>
                </button>
              </div>
            ) : isSubmissionOpen ? (
              hasUsedSlot ? (
                <div className="px-5 py-3 bg-stone-400/20 border border-stone-300/60 text-white/85 text-xs sm:text-sm font-Merriweather">
                  You have already used your 1 submission slot for this contest.
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate(`/community/creative-forge/contests/${targetContestId}/submit`)}
                  className="relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-normal font-Merriweather text-base uppercase tracking-wider hover:bg-stone-100 transition-all cursor-pointer group shadow-lg"
                >
                  <img
                    src={buttonBorderSecondary}
                    alt="button border"
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">SUBMIT CREATIVE WORK</span>
                </button>
              )
            ) : (
              <div className="px-5 py-3 bg-stone-400/20 border border-stone-300/60 text-white/85 text-xs sm:text-sm font-Merriweather">
                {isPaused
                  ? 'This contest is currently paused.'
                  : isUnderReview
                  ? 'Submissions are closed and currently under Admin review.'
                  : 'Submissions have not opened yet.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ContestDetail;
