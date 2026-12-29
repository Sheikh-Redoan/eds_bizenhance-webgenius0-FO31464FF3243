import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, FileText, ExternalLink, AlertCircle } from 'lucide-react';
import ContestCard from './contests/ContestCard';
import EmptyState from '../../../components/ui/EmptyState';
import Skeleton from '../../../components/ui/Skeleton';
import {
  useGetContestsQuery,
  useGetMySubmissionsQuery,
  useWithdrawSubmissionMutation,
} from '../../../redux/api/communityApi';
import {
  getMediaTypeLabel,
  SUBMISSION_STATUS_LABELS,
  RIGHTS_STATUS_LABELS,
} from '../utils/contestPhase';
import { formatDate } from '../utils/formatters';
import buttonBorderSecondary from '../../../assets/images/Buttonbordersecoundary.png';
import creativeForgeBannerImg from '../../../assets/images/creative_forge.jpg';

const NON_WITHDRAWABLE_STATUSES = [
  'voting_open',
  'voting_closed',
  'completed',
  'disqualified',
  'withdrawn',
];

export const CreativeForge = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('ALL');
  const [page, setPage] = useState(1);
  const [withdrawFeedback, setWithdrawFeedback] = useState(null);

  const {
    data: contestsPage,
    isLoading,
    error: contestsError,
  } = useGetContestsQuery({ page, per_page: 20 });

  const {
    data: mySubmissions = [],
    isLoading: isLoadingSubmissions,
  } = useGetMySubmissionsQuery(undefined, {
    skip: activeTab !== 'MY_SUBMISSIONS',
  });

  const [withdrawSubmission, { isLoading: isWithdrawing }] = useWithdrawSubmissionMutation();

  const contests = contestsPage?.data || [];
  const lastPage = contestsPage?.last_page || 1;

  const openCount = contests.filter((c) => c.status === 'submission_open').length;
  const votingCount = contests.filter((c) => c.status === 'voting_open').length;
  const upcomingCount = contests.filter((c) =>
    ['upcoming', 'under_review'].includes(c.status)
  ).length;
  const closedCount = contests.filter((c) =>
    ['voting_closed', 'completed', 'paused'].includes(c.status)
  ).length;

  const tabs = [
    { id: 'ALL', label: `ALL (${contestsPage?.total ?? contests.length})` },
    { id: 'OPEN', label: `SUBMISSIONS OPEN (${openCount})` },
    { id: 'VOTING', label: `BLIND VOTING (${votingCount})` },
    { id: 'UPCOMING', label: `UPCOMING / REVIEW (${upcomingCount})` },
    { id: 'CLOSED', label: `CLOSED (${closedCount})` },
    { id: 'MY_SUBMISSIONS', label: 'MY SUBMISSIONS' },
  ];

  const filtered = contests.filter((c) => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'OPEN') return c.status === 'submission_open';
    if (activeTab === 'VOTING') return c.status === 'voting_open';
    if (activeTab === 'UPCOMING') return ['upcoming', 'under_review'].includes(c.status);
    if (activeTab === 'CLOSED') return ['voting_closed', 'completed', 'paused'].includes(c.status);
    return true;
  });

  const handleWithdraw = async (submissionId) => {
    setWithdrawFeedback(null);
    try {
      await withdrawSubmission(submissionId).unwrap();
      setWithdrawFeedback({
        type: 'success',
        text: 'Submission withdrawn. Note: Your 1-per-contest submission slot remains used unless reset by an Admin.',
      });
    } catch (err) {
      setWithdrawFeedback({
        type: 'error',
        text: err?.data?.message || 'Unable to withdraw this submission.',
      });
    }
  };

  const apiErrorMessage =
    contestsError?.data?.message ||
    (contestsError?.status === 403
      ? 'An active subscription or approved account is required to access The Creative Forge.'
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
          The Creative Forge
        </span>
      </div>

      {/* 2. Panoramic Banner Card */}
      <div className="w-full h-52 sm:h-56 relative rounded-sm overflow-hidden outline outline-[3px] outline-offset-[-3px] outline-stone-400 shadow-2xl">
        <img
          src={creativeForgeBannerImg}
          alt="The Creative Forge"
          className="w-full h-full object-cover object-center absolute inset-0"
        />
        <div className="w-full h-full absolute inset-0 bg-gradient-to-r from-black/95 via-black/50 via-60% to-black/20 border-2 border-white" />

        <div className="relative z-10 w-full h-full px-6 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-left">
          <div className="flex flex-col justify-start items-start gap-1">
            <h1 className="text-white text-3xl sm:text-5xl font-normal font-OldLondon leading-[1.1] tracking-wide drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
              The Creative Forge
            </h1>
            <p className="text-white/90 text-sm sm:text-lg md:text-xl font-normal font-Merriweather leading-snug drop-shadow-sm">
              Share original creations, vote blindly, enter the Living Archives
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setActiveTab('ALL');
                const el = document.getElementById('contests-feed');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="relative group w-44 sm:w-48 h-10 sm:h-11 flex items-center justify-center cursor-pointer select-none transition-transform duration-150 active:scale-95 bg-[#755F48]"
            >
              <img
                src={buttonBorderSecondary}
                alt=""
                className="absolute inset-0 w-full h-full object-fill pointer-events-none drop-shadow-md group-hover:brightness-110"
              />
              <span className="relative z-10 text-white text-xs sm:text-sm font-normal font-Merriweather uppercase tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                BROWSE CONTESTS
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/community/creative-forge/polls')}
              className="relative group w-44 sm:w-48 h-10 sm:h-11 flex items-center justify-center cursor-pointer select-none transition-transform duration-150 active:scale-95 bg-[#755F48]"
            >
              <img
                src={buttonBorderSecondary}
                alt=""
                className="absolute inset-0 w-full h-full object-fill pointer-events-none drop-shadow-md group-hover:brightness-110"
              />
              <span className="relative z-10 text-white text-xs sm:text-sm font-normal font-Merriweather uppercase tracking-wider drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                COMMUNITY POLLS
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Contests & Submissions Section */}
      <div id="contests-feed" className="w-full flex flex-col justify-start items-start gap-5">
        <div className="w-full px-5 sm:px-6 py-3.5 bg-white rounded-xs flex flex-col justify-start items-start text-left shadow-sm">
          <h2 className="text-neutral-950 text-2xl sm:text-3xl font-normal font-MetalMania leading-tight">
            Choose Your Path
          </h2>
          <p className="text-neutral-950/80 text-xs sm:text-sm md:text-base font-normal font-Merriweather leading-snug">
            Submit original work under Creative Rights, vote anonymously, and crown Living Archives winners.
          </p>
        </div>

        {/* 4. Tab Strip */}
        <div className="w-full border-b border-stone-400/40 flex items-end overflow-x-auto no-scrollbar">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 sm:px-6 py-3 font-Merriweather text-sm sm:text-base cursor-pointer whitespace-nowrap transition-colors border-b-2 -mb-[2px] ${
                  isActive
                    ? 'text-white border-stone-300 font-semibold'
                    : 'text-white/70 hover:text-white border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* 5. API Access / Subscription Error */}
        {apiErrorMessage && activeTab !== 'MY_SUBMISSIONS' && (
          <div className="w-full p-5 bg-amber-950/60 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex items-start gap-3">
            <AlertCircle size={18} className="shrink-0 mt-0.5 text-amber-300" />
            <span>{apiErrorMessage}</span>
          </div>
        )}

        {/* 6. Content Area */}
        {activeTab === 'MY_SUBMISSIONS' ? (
          <div className="w-full flex flex-col gap-4 pt-1">
            {withdrawFeedback && (
              <div
                className={`w-full p-4 border font-Merriweather text-xs sm:text-sm ${
                  withdrawFeedback.type === 'success'
                    ? 'bg-emerald-950/50 border-emerald-400/50 text-emerald-100'
                    : 'bg-red-950/50 border-red-400/50 text-red-100'
                }`}
              >
                {withdrawFeedback.text}
              </div>
            )}

            {isLoadingSubmissions ? (
              <div className="w-full space-y-4">
                <Skeleton variant="card" className="h-36" />
                <Skeleton variant="card" className="h-36" />
              </div>
            ) : mySubmissions.length === 0 ? (
              <EmptyState
                title="No submissions yet"
                description="Enter an open contest and submit your original creative work to see it tracked here."
              />
            ) : (
              mySubmissions.map((sub) => {
                const canWithdraw = !NON_WITHDRAWABLE_STATUSES.includes(sub.status);
                return (
                  <div
                    key={sub.id}
                    className="w-full bg-[#B49267]/30 border border-[#B49267]/50 p-5 sm:p-6 flex flex-col gap-4 shadow-sm"
                  >
                    <div className="w-full flex flex-col sm:flex-row justify-between items-start gap-3">
                      <div className="flex flex-col gap-1.5 text-left">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3
                            onClick={() =>
                              sub.contest?.id &&
                              navigate(`/community/creative-forge/contests/${sub.contest.id}`)
                            }
                            className="text-white text-base sm:text-lg font-Merriweather hover:underline cursor-pointer"
                          >
                            {sub.title}
                          </h3>
                          <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                            {sub.blind_code}
                          </span>
                          <span className="px-2 py-0.5 border border-white/40 text-white/80 text-xs font-Merriweather">
                            {getMediaTypeLabel(sub.media_type)}
                          </span>
                        </div>
                        <p className="text-white/70 text-xs font-Merriweather">
                          Contest: {sub.contest?.title || `#${sub.contest_id}`} · Submitted{' '}
                          {formatDate(sub.created_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="px-2.5 py-1 border border-white text-white text-xs font-Merriweather">
                          {SUBMISSION_STATUS_LABELS[sub.status] || sub.status}
                        </span>
                        <span className="px-2.5 py-1 border border-white/50 text-white/85 text-xs font-Merriweather">
                          {RIGHTS_STATUS_LABELS[sub.rights_status] || sub.rights_status}
                        </span>
                      </div>
                    </div>

                    {sub.description && (
                      <p className="text-white/75 text-xs sm:text-sm font-Merriweather text-left">
                        {sub.description}
                      </p>
                    )}

                    <div className="w-full flex flex-wrap justify-between items-center gap-3 pt-2 border-t border-white/15">
                      <div className="flex items-center gap-4 text-xs font-Merriweather text-white/70">
                        {sub.file_path && (
                          <a
                            href={sub.file_path}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-white hover:underline"
                          >
                            <FileText size={14} />
                            <span>View Uploaded File</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                        {sub.is_winner && (
                          <span className="text-amber-300 font-semibold">
                            Winner{sub.transferred_song_id ? ` · Living Archives Song #${sub.transferred_song_id}` : ''}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        {canWithdraw && (
                          <button
                            type="button"
                            disabled={isWithdrawing}
                            onClick={() => handleWithdraw(sub.id)}
                            className="px-3 py-1.5 border border-red-300/70 text-red-200 hover:bg-red-950/50 text-xs font-Merriweather cursor-pointer transition-colors disabled:opacity-50"
                          >
                            {isWithdrawing ? 'Withdrawing...' : 'Withdraw'}
                          </button>
                        )}
                        {sub.contest?.id && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`/community/creative-forge/contests/${sub.contest.id}`)
                            }
                            className="px-3 py-1.5 border border-white/70 text-white hover:bg-white/10 text-xs font-Merriweather cursor-pointer transition-colors"
                          >
                            Open Contest
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        ) : isLoading ? (
          <div className="w-full space-y-4 pt-2">
            <Skeleton variant="card" className="h-44" />
            <Skeleton variant="card" className="h-44" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="w-full py-8">
            <EmptyState
              title="No contests in this category"
              description="Check back soon for new creative challenges and blind voting rounds."
            />
          </div>
        ) : (
          <div className="w-full flex flex-col gap-4 sm:gap-5 pt-1">
            {filtered.map((contest) => (
              <ContestCard key={contest.id} contest={contest} />
            ))}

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
          </div>
        )}
      </div>
    </div>
  );
};

export default CreativeForge;
