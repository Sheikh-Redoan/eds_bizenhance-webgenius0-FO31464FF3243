import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ChevronRight,
  CheckCircle2,
  Plus,
  Trash2,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import {
  useGetArchivedSongQuery,
  useGetContributorAgreementQuery,
  useGetLyricRevisionsQuery,
  useCreateLyricRevisionMutation,
  useUpdateLyricRevisionMutation,
  useReviewLyricRevisionMutation,
} from '../../../redux/api/communityApi';
import { selectCurrentUser } from '../../../redux/slices/authSlice';
import Skeleton from '../../../components/ui/Skeleton';
import EmptyState from '../../../components/ui/EmptyState';
import buttonBorderSecondary from '../../../assets/images/Buttonbordersecoundary.png';

const REVISION_STATUS_LABELS = {
  draft: 'Draft',
  submitted_1_of_3: 'Submitted (1 / 3 Approvals)',
  in_review_2_of_3: 'In Review (2 / 3 Approvals)',
  changes_requested: 'Changes Requested',
  published: 'Published',
  rejected: 'Rejected',
  outdated: 'Outdated',
};

export const AuditSong = () => {
  const { songId } = useParams();
  const navigate = useNavigate();
  const currentUser = useSelector(selectCurrentUser);
  const isLinguistOrAdmin = ['linguist', 'admin'].includes(
    String(currentUser?.role || '').toLowerCase()
  );

  const { data: song, isLoading: isLoadingSong } = useGetArchivedSongQuery(songId);
  const { data: agreement } = useGetContributorAgreementQuery();
  const { data: revisionsPage, isLoading: isLoadingRevisions } = useGetLyricRevisionsQuery(
    { song_id: song?.id || songId, per_page: 20 },
    { skip: !isLinguistOrAdmin }
  );

  const [createRevision, { isLoading: isCreating }] = useCreateLyricRevisionMutation();
  const [updateRevision, { isLoading: isUpdating }] = useUpdateLyricRevisionMutation();
  const [reviewRevision, { isLoading: isReviewing }] = useReviewLyricRevisionMutation();

  const [activeTab, setActiveTab] = useState('propose'); // 'propose' | 'reviews'
  const [editingRevisionId, setEditingRevisionId] = useState(null);
  const [summaryNote, setSummaryNote] = useState('');
  const [lineEdits, setLineEdits] = useState({});
  const [addedLines, setAddedLines] = useState([]);
  const [feedback, setFeedback] = useState(null);

  const [reviewComments, setReviewComments] = useState({});

  const effectiveLineEdits = useMemo(() => {
    const merged = {};
    (song?.lyrics || []).forEach((l) => {
      merged[l.id] = {
        eng_lang: lineEdits[l.id]?.eng_lang ?? l.eng_lang ?? '',
        other_lang: lineEdits[l.id]?.other_lang ?? l.other_lang ?? '',
      };
    });
    return merged;
  }, [song, lineEdits]);

  const revisions = revisionsPage?.data || [];

  const handleLineChange = (lyricId, field, value) => {
    setLineEdits((prev) => ({
      ...prev,
      [lyricId]: {
        ...(effectiveLineEdits[lyricId] || {}),
        ...(prev[lyricId] || {}),
        [field]: value,
      },
    }));
  };

  const handleAddLine = () => {
    setAddedLines((prev) => [
      ...prev,
      { new_eng_lang: '', new_other_lang: '', start_time: '00:00', end_time: '00:00' },
    ]);
  };

  const handleAddedLineChange = (idx, field, value) => {
    setAddedLines((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const handleRemoveAddedLine = (idx) => {
    setAddedLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const buildChangesPayload = () => {
    const changes = [];
    (song?.lyrics || []).forEach((orig) => {
      const edited = effectiveLineEdits[orig.id];
      if (!edited) return;
      const engChanged = edited.eng_lang !== (orig.eng_lang || '');
      const otherChanged = edited.other_lang !== (orig.other_lang || '');
      if (engChanged || otherChanged) {
        changes.push({
          lyric_id: orig.id,
          new_eng_lang: edited.eng_lang,
          new_other_lang: edited.other_lang,
        });
      }
    });

    addedLines.forEach((line) => {
      if (line.new_eng_lang.trim() || line.new_other_lang.trim()) {
        changes.push({
          new_eng_lang: line.new_eng_lang,
          new_other_lang: line.new_other_lang,
          start_time: line.start_time || '00:00',
          end_time: line.end_time || '00:00',
        });
      }
    });

    return changes;
  };

  const handleSubmitRevision = async (e) => {
    e.preventDefault();
    if (!song) return;
    setFeedback(null);

    const changes = buildChangesPayload();
    if (changes.length === 0) {
      setFeedback({
        type: 'error',
        text: 'Modify at least one existing lyric line or add a new line before submitting.',
      });
      return;
    }

    try {
      if (editingRevisionId) {
        await updateRevision({
          revisionId: editingRevisionId,
          song_id: song.id,
          summary_note: summaryNote.trim() || undefined,
          changes,
        }).unwrap();
        setFeedback({
          type: 'success',
          text: 'Revision updated and resubmitted for peer review (1 of 3 approvals).',
        });
        setEditingRevisionId(null);
      } else {
        await createRevision({
          song_id: song.id,
          summary_note: summaryNote.trim() || undefined,
          changes,
        }).unwrap();
        setFeedback({
          type: 'success',
          text: 'Revision submitted for peer review (your approval counts as 1 of 3).',
        });
      }
      setSummaryNote('');
      setAddedLines([]);
      setActiveTab('reviews');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.data?.message || 'Failed to submit lyric revision.',
      });
    }
  };

  const handleStartEditRevision = (rev) => {
    const nextEdits = {};
    (song?.lyrics || []).forEach((l) => {
      nextEdits[l.id] = {
        eng_lang: l.eng_lang || '',
        other_lang: l.other_lang || '',
      };
    });
    const nextAdded = [];
    (rev.changes || []).forEach((c) => {
      if (c.lyric_id && nextEdits[c.lyric_id]) {
        nextEdits[c.lyric_id] = {
          eng_lang: c.new_eng_lang ?? nextEdits[c.lyric_id].eng_lang,
          other_lang: c.new_other_lang ?? nextEdits[c.lyric_id].other_lang,
        };
      } else if (!c.lyric_id) {
        nextAdded.push({
          new_eng_lang: c.new_eng_lang || '',
          new_other_lang: c.new_other_lang || '',
          start_time: c.start_time || '00:00',
          end_time: c.end_time || '00:00',
        });
      }
    });
    setLineEdits(nextEdits);
    setAddedLines(nextAdded);
    setSummaryNote(rev.summary_note || '');
    setEditingRevisionId(rev.id);
    setActiveTab('propose');
  };

  const handlePeerReview = async (revisionId, decision) => {
    setFeedback(null);
    try {
      const comment = reviewComments[revisionId]?.trim() || undefined;
      const res = await reviewRevision({ revisionId, decision, comment }).unwrap();
      setFeedback({
        type: 'success',
        text:
          res?.status === 'published'
            ? `3 of 3 approvals reached! Published as v${res.published_version}.`
            : `Review recorded (${REVISION_STATUS_LABELS[res?.status] || decision}).`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.data?.message || 'Unable to record peer review.',
      });
    }
  };

  const songTitle = song?.title || 'Song Manuscript';
  const songLanguage = song?.language?.name || 'Multilingual';
  const currentVersion = song?.current_lyric_version || '1.0';

  if (!isLinguistOrAdmin) {
    return (
      <div className="w-full max-w-[1064px] mx-auto my-8 px-4">
        <div className="p-6 bg-amber-950/60 border border-amber-400/50 text-amber-100 font-Merriweather text-sm flex flex-col gap-4 items-start">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={18} />
            <span>Only authorized Linguists or Admins can access Lyric Audit revisions.</span>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/community/living-archives/songs/${songId}`)}
            className="px-4 py-2 border border-white/60 text-white text-xs cursor-pointer"
          >
            Back to Song
          </button>
        </div>
      </div>
    );
  }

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
          onClick={() => navigate('/community/living-archives')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          The Living Archives
        </button>
        <ChevronRight size={18} className="text-white/60 shrink-0" />
        <button
          type="button"
          onClick={() => navigate(`/community/living-archives/songs/${songId}`)}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer capitalize"
        >
          {songTitle}
        </button>
        <ChevronRight size={18} className="text-white shrink-0" />
        <span className="text-white text-base sm:text-xl font-normal font-Merriweather">
          Audit Manuscript
        </span>
      </div>

      {isLoadingSong ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : !song ? (
        <div className="w-full p-6 bg-stone-400/20 border border-stone-400/40 text-white/80 font-Merriweather">
          Song not found.
        </div>
      ) : (
        <div className="w-full flex flex-col justify-start items-start gap-6 text-left">
          <div className="flex flex-col gap-1">
            <h1 className="text-white text-3xl font-normal font-MetalMania leading-9 tracking-wide uppercase">
              AUDIT MANUSCRIPT
            </h1>
            <p className="text-white/80 text-sm sm:text-base font-normal font-Merriweather leading-6">
              Propose line-by-line lyric revisions or cast peer reviews for{' '}
              <strong className="text-white">{songTitle}</strong> ({songLanguage} · Current v
              {currentVersion}).
            </p>
          </div>

          {feedback && (
            <div
              className={`w-full p-4 border font-Merriweather text-xs sm:text-sm flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-950/60 border-emerald-400/60 text-emerald-100'
                  : 'bg-red-950/60 border-red-400/60 text-red-100'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 size={16} className="shrink-0" />
              ) : (
                <AlertCircle size={16} className="shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          {/* Tab Switcher */}
          <div className="w-full border-b border-white/40 flex justify-start items-end gap-6 select-none">
            <button
              type="button"
              onClick={() => setActiveTab('propose')}
              className={`h-10 px-4 py-2.5 text-base sm:text-xl font-Merriweather cursor-pointer ${
                activeTab === 'propose'
                  ? 'text-white border-b-2 border-white'
                  : 'text-white/70 hover:text-white border-b-2 border-transparent'
              }`}
            >
              {editingRevisionId ? `Edit Revision #${editingRevisionId}` : 'Propose Revision'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`h-10 px-4 py-2.5 text-base sm:text-xl font-Merriweather cursor-pointer ${
                activeTab === 'reviews'
                  ? 'text-white border-b-2 border-white'
                  : 'text-white/70 hover:text-white border-b-2 border-transparent'
              }`}
            >
              Peer Review Queue ({revisions.length})
            </button>
          </div>

          {activeTab === 'propose' ? (
            <form onSubmit={handleSubmitRevision} className="w-full flex flex-col gap-6">
              {agreement && (
                <div className="w-full p-4 bg-stone-400/20 border border-stone-400/60 text-xs font-Merriweather text-white/85">
                  <strong className="text-white block mb-1">
                    {agreement.title} (v{agreement.version})
                  </strong>
                  {agreement.content}
                </div>
              )}

              {/* Existing Lines Editor */}
              <div className="w-full flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <h2 className="text-white text-xl font-Merriweather">
                    Existing Lyric Lines (Base v{currentVersion})
                  </h2>
                  <button
                    type="button"
                    onClick={handleAddLine}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/70 text-white text-xs font-Merriweather hover:bg-white/10 cursor-pointer"
                  >
                    <Plus size={14} />
                    <span>Add New Line</span>
                  </button>
                </div>

                {(song.lyrics || []).length === 0 ? (
                  <p className="text-white/60 text-xs font-Merriweather italic">
                    No existing lyric lines yet. Click &ldquo;Add New Line&rdquo; to propose lyrics.
                  </p>
                ) : (
                  <div className="w-full flex flex-col gap-3">
                    {song.lyrics.map((line, idx) => (
                      <div
                        key={line.id}
                        className="w-full p-4 bg-stone-400/25 outline outline-1 outline-stone-400/80 grid grid-cols-1 md:grid-cols-2 gap-3"
                      >
                        <div className="flex flex-col gap-1">
                          <label className="text-white/70 text-[11px] font-Merriweather">
                            Line #{idx + 1} — English / Primary
                          </label>
                          <input
                            type="text"
                            value={effectiveLineEdits[line.id]?.eng_lang ?? ''}
                            onChange={(e) =>
                              handleLineChange(line.id, 'eng_lang', e.target.value)
                            }
                            className="w-full px-3 py-2 bg-black/25 border border-white/30 text-white text-sm font-Merriweather outline-hidden"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-white/70 text-[11px] font-Merriweather">
                            Line #{idx + 1} — {songLanguage} / Translation
                          </label>
                          <input
                            type="text"
                            value={effectiveLineEdits[line.id]?.other_lang ?? ''}
                            onChange={(e) =>
                              handleLineChange(line.id, 'other_lang', e.target.value)
                            }
                            className="w-full px-3 py-2 bg-black/25 border border-white/30 text-white text-sm font-Merriweather outline-hidden"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Newly Added Lines */}
              {addedLines.length > 0 && (
                <div className="w-full flex flex-col gap-3">
                  <h3 className="text-white text-lg font-Merriweather">New Lines to Add</h3>
                  {addedLines.map((item, idx) => (
                    <div
                      key={idx}
                      className="w-full p-4 bg-stone-400/25 outline outline-1 outline-stone-400 flex flex-col gap-3"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={item.new_eng_lang}
                          onChange={(e) =>
                            handleAddedLineChange(idx, 'new_eng_lang', e.target.value)
                          }
                          placeholder="English / Primary line"
                          className="w-full px-3 py-2 bg-black/25 border border-white/30 text-white text-sm font-Merriweather outline-hidden"
                        />
                        <input
                          type="text"
                          value={item.new_other_lang}
                          onChange={(e) =>
                            handleAddedLineChange(idx, 'new_other_lang', e.target.value)
                          }
                          placeholder={`${songLanguage} / Translation line`}
                          className="w-full px-3 py-2 bg-black/25 border border-white/30 text-white text-sm font-Merriweather outline-hidden"
                        />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs font-Merriweather text-white/75">
                          <span>Start:</span>
                          <input
                            type="text"
                            value={item.start_time}
                            onChange={(e) =>
                              handleAddedLineChange(idx, 'start_time', e.target.value)
                            }
                            className="w-20 px-2 py-1 bg-black/25 border border-white/30 text-white text-xs outline-hidden"
                          />
                          <span>End:</span>
                          <input
                            type="text"
                            value={item.end_time}
                            onChange={(e) =>
                              handleAddedLineChange(idx, 'end_time', e.target.value)
                            }
                            className="w-20 px-2 py-1 bg-black/25 border border-white/30 text-white text-xs outline-hidden"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveAddedLine(idx)}
                          className="inline-flex items-center gap-1 text-red-300 hover:text-red-200 text-xs font-Merriweather cursor-pointer"
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Summary Note */}
              <div className="w-full flex flex-col gap-2">
                <label className="text-white text-lg font-Merriweather">
                  Summary Note / Linguistic Justification
                </label>
                <div className="w-full h-28 px-4 py-3 bg-stone-400/30 outline outline-1 outline-stone-400">
                  <textarea
                    value={summaryNote}
                    onChange={(e) => setSummaryNote(e.target.value)}
                    maxLength={1000}
                    placeholder="Explain your translation or lyric corrections for the peer reviewers..."
                    className="w-full h-full bg-transparent text-white placeholder-white/40 text-sm font-Merriweather outline-hidden resize-none"
                  />
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="w-full flex flex-wrap justify-between items-center gap-4 pt-3 border-t border-white/20">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => navigate(`/community/living-archives/songs/${song.id}`)}
                    className="relative inline-flex items-center justify-center px-8 py-3 bg-[#755F48] hover:bg-[#634f3c] text-white font-Merriweather text-sm sm:text-base cursor-pointer"
                  >
                    <img
                      src={buttonBorderSecondary}
                      alt=""
                      className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                    />
                    <span className="relative z-10">Back</span>
                  </button>
                  {editingRevisionId && (
                    <button
                      type="button"
                      onClick={() => setEditingRevisionId(null)}
                      className="text-xs text-white/75 hover:text-white underline font-Merriweather cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="relative inline-flex items-center justify-center px-7 py-3 bg-white text-neutral-950 font-Merriweather text-sm sm:text-base hover:bg-stone-100 cursor-pointer disabled:opacity-50"
                >
                  <img
                    src={buttonBorderSecondary}
                    alt=""
                    className="absolute inset-0 w-full h-full pointer-events-none object-fill"
                  />
                  <span className="relative z-10">
                    {isCreating || isUpdating
                      ? 'Submitting...'
                      : editingRevisionId
                      ? 'Update & Resubmit (1/3)'
                      : 'Submit Revision (1 of 3)'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            /* Peer Review Queue Tab */
            <div className="w-full flex flex-col gap-4">
              {isLoadingRevisions ? (
                <Skeleton variant="card" className="h-40" />
              ) : revisions.length === 0 ? (
                <EmptyState
                  title="No revisions for this song"
                  description="Switch to 'Propose Revision' to submit the first lyric or translation edit."
                />
              ) : (
                revisions.map((rev) => {
                  const isSubmitter = rev.submitted_by === currentUser?.id;
                  const alreadyReviewed = (rev.approvals || []).some(
                    (a) => a.reviewer_id === currentUser?.id
                  );
                  const isTerminal = ['published', 'rejected', 'outdated'].includes(rev.status);
                  const canReview = !isSubmitter && !alreadyReviewed && !isTerminal;
                  const canEdit =
                    isSubmitter && ['draft', 'changes_requested'].includes(rev.status);

                  return (
                    <div
                      key={rev.id}
                      className="w-full p-5 sm:p-6 bg-stone-400/25 outline outline-1 outline-stone-400 flex flex-col gap-4"
                    >
                      <div className="flex flex-wrap justify-between items-start gap-3">
                        <div className="flex flex-col gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-white text-base font-Merriweather font-semibold">
                              Revision #{rev.id}
                            </span>
                            <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                              Base v{rev.base_version}
                            </span>
                            <span className="px-2 py-0.5 border border-white text-white text-xs font-Merriweather">
                              {REVISION_STATUS_LABELS[rev.status] || rev.status}
                            </span>
                            {rev.published_version && (
                              <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-300 text-emerald-200 text-xs font-Merriweather">
                                Published v{rev.published_version}
                              </span>
                            )}
                          </div>
                          <span className="text-white/70 text-xs font-Merriweather">
                            Submitted by {rev.submitter?.name || 'Linguist'}
                          </span>
                        </div>

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => handleStartEditRevision(rev)}
                            className="px-3 py-1.5 border border-white text-white text-xs font-Merriweather hover:bg-white/10 cursor-pointer"
                          >
                            Edit & Resubmit
                          </button>
                        )}
                      </div>

                      {rev.summary_note && (
                        <p className="text-white/85 text-xs sm:text-sm font-Merriweather italic">
                          “{rev.summary_note}”
                        </p>
                      )}

                      {/* Diff List */}
                      <div className="w-full flex flex-col gap-2">
                        {(rev.changes || []).map((c, idx) => (
                          <div
                            key={idx}
                            className="p-3 bg-black/25 border border-white/15 text-xs font-Merriweather flex flex-col gap-1"
                          >
                            <span className="text-white/60 uppercase text-[10px]">
                              {c.action === 'add' ? 'Added Line' : `Line #${c.lyric_id}`}
                            </span>
                            {c.old_eng_lang !== c.new_eng_lang && (
                              <div className="flex flex-col">
                                {c.old_eng_lang && (
                                  <span className="text-red-300/80 line-through">
                                    - {c.old_eng_lang}
                                  </span>
                                )}
                                <span className="text-emerald-200">+ {c.new_eng_lang}</span>
                              </div>
                            )}
                            {c.old_other_lang !== c.new_other_lang && (
                              <div className="flex flex-col">
                                {c.old_other_lang && (
                                  <span className="text-red-300/80 line-through">
                                    - {c.old_other_lang}
                                  </span>
                                )}
                                <span className="text-emerald-200">+ {c.new_other_lang}</span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Approvals Log */}
                      <div className="flex flex-wrap gap-2 text-xs font-Merriweather">
                        {(rev.approvals || []).map((a) => (
                          <span
                            key={a.id}
                            className="px-2.5 py-1 bg-white/10 border border-white/30 text-white/90 inline-flex items-center gap-1.5"
                          >
                            <ShieldCheck size={12} />
                            <span>
                              {a.reviewer?.name || 'Reviewer'}: {a.decision}
                            </span>
                          </span>
                        ))}
                      </div>

                      {/* Peer Review Action Bar */}
                      {canReview && (
                        <div className="pt-3 border-t border-white/20 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                          <input
                            type="text"
                            value={reviewComments[rev.id] || ''}
                            onChange={(e) =>
                              setReviewComments((prev) => ({
                                ...prev,
                                [rev.id]: e.target.value,
                              }))
                            }
                            placeholder="Optional review comment..."
                            className="flex-1 px-3 py-2 bg-black/25 border border-white/30 text-white text-xs font-Merriweather outline-hidden"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() => handlePeerReview(rev.id, 'approved')}
                              className="px-3 py-2 bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-Merriweather cursor-pointer disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() => handlePeerReview(rev.id, 'changes_requested')}
                              className="px-3 py-2 bg-amber-700 hover:bg-amber-600 text-white text-xs font-Merriweather cursor-pointer disabled:opacity-50"
                            >
                              Request Changes
                            </button>
                            <button
                              type="button"
                              disabled={isReviewing}
                              onClick={() => handlePeerReview(rev.id, 'rejected')}
                              className="px-3 py-2 bg-red-800 hover:bg-red-700 text-white text-xs font-Merriweather cursor-pointer disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AuditSong;
