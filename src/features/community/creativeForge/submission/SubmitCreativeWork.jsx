import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Music,
  Image as ImageIcon,
  Headphones,
  Video,
  FileText,
  Upload,
  Check,
  AlertCircle,
} from 'lucide-react';
import buttonBorderSecondary from '../../../../assets/images/Buttonbordersecoundary.png';
import Skeleton from '../../../../components/ui/Skeleton';
import {
  useGetContestQuery,
  useGetActiveAgreementQuery,
  useSubmitCreativeWorkMutation,
} from '../../../../redux/api/communityApi';
import { getMediaTypeConfig, getContestStatusLabel } from '../../utils/contestPhase';

const MEDIA_CATEGORIES = [
  { id: 'lyric_pdf', label: 'Lyrics (PDF)', icon: Music },
  { id: 'artwork', label: 'Artwork', icon: ImageIcon },
  { id: 'audio', label: 'Music / Audio', icon: Headphones },
  { id: 'video', label: 'Video', icon: Video },
  { id: 'story', label: 'Story', icon: FileText },
];

const MAX_FILE_BYTES = 25600 * 1024; // 25 MB (backend max:25600 KB)

export const SubmitCreativeWork = () => {
  const { contestId } = useParams();
  const navigate = useNavigate();

  const { data: contestData, isLoading: isLoadingContest } = useGetContestQuery(contestId);
  const {
    data: agreement,
    isLoading: isLoadingAgreement,
    error: agreementError,
  } = useGetActiveAgreementQuery();
  const [submitWork, { isLoading: isSubmitting }] = useSubmitCreativeWorkMutation();

  const contest = contestData?.contest || null;
  const mySubmission = contestData?.my_submission || null;
  const mediaType = contest?.media_type || 'lyric_pdf';
  const mediaConfig = getMediaTypeConfig(mediaType);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lyricText, setLyricText] = useState('');
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');

  const [aiDisclosed, setAiDisclosed] = useState(false);
  const [aiDisclosureDetails, setAiDisclosureDetails] = useState('');

  const [declareOriginality, setDeclareOriginality] = useState(false);
  const [declareAuthorization, setDeclareAuthorization] = useState(false);
  const [declareAgreementTerms, setDeclareAgreementTerms] = useState(false);

  const [submitError, setSubmitError] = useState('');

  const handleFileChange = (e) => {
    setFileError('');
    const selected = e.target.files?.[0];
    if (!selected) return;

    const ext = selected.name.split('.').pop()?.toLowerCase() || '';
    if (!mediaConfig.extensions.includes(ext)) {
      setFile(null);
      setFileError(
        `Invalid file type (.${ext}). Allowed for ${mediaConfig.label}: ${mediaConfig.extensions.join(', ')}`
      );
      return;
    }

    if (selected.size > MAX_FILE_BYTES) {
      setFile(null);
      setFileError('File exceeds the 25 MB maximum upload limit.');
      return;
    }

    setFile(selected);
  };

  const isContestOpen = contest?.status === 'submission_open';
  const hasUsedSlot = Boolean(mySubmission && mySubmission.is_slot_active);

  const isFormValid =
    isContestOpen &&
    !hasUsedSlot &&
    Boolean(agreement?.id) &&
    title.trim().length > 0 &&
    Boolean(file) &&
    !fileError &&
    declareOriginality &&
    declareAuthorization &&
    declareAgreementTerms &&
    (!aiDisclosed || aiDisclosureDetails.trim().length > 0);

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setSubmitError('');

    if (!isFormValid || !contest) return;

    const formData = new FormData();
    formData.append('contest_id', String(contest.id));
    formData.append('title', title.trim());
    if (description.trim()) formData.append('description', description.trim());
    if (lyricText.trim()) formData.append('lyric_text', lyricText.trim());
    formData.append('file', file);
    formData.append('agreement_version_id', String(agreement.id));
    formData.append('declare_originality', '1');
    formData.append('declare_authorization', '1');
    formData.append('declare_agreement_terms', '1');
    formData.append('ai_disclosed', aiDisclosed ? '1' : '0');
    if (aiDisclosed && aiDisclosureDetails.trim()) {
      formData.append('ai_disclosure_details', aiDisclosureDetails.trim());
    }

    try {
      await submitWork(formData).unwrap();
      navigate(`/community/creative-forge/contests/${contest.id}`);
    } catch (err) {
      const errData = err?.data;
      if (errData?.errors) {
        const firstFieldError = Object.values(errData.errors).flat()[0];
        setSubmitError(firstFieldError || errData.message || 'Submission failed.');
      } else {
        setSubmitError(errData?.message || 'Submission failed. Please check your inputs.');
      }
    }
  };

  const targetContestId = contest?.id ?? contestId;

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
          onClick={() => navigate('/community/creative-forge')}
          className="text-white/60 hover:text-white transition-colors text-base sm:text-xl font-normal font-Merriweather cursor-pointer"
        >
          The Creative Forge
        </button>

        <ChevronRight size={18} className="text-white shrink-0" />

        <span className="text-white text-base sm:text-xl font-normal font-Merriweather">
          Submit creative work
        </span>
      </div>

      {isLoadingContest || isLoadingAgreement ? (
        <div className="w-full space-y-4">
          <Skeleton variant="title" />
          <Skeleton variant="card" className="h-64" />
        </div>
      ) : !contest ? (
        <div className="w-full p-6 bg-stone-400/20 border border-stone-400/40 text-white/80 font-Merriweather text-center">
          Contest not found.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="w-full flex flex-col justify-start items-start gap-6"
        >
          <div className="w-full flex flex-col gap-1 text-left">
            <h1 className="text-white text-3xl font-normal font-MetalMania leading-9 tracking-wide">
              Submit Creative Work
            </h1>
            <p className="text-white/75 text-xs sm:text-sm font-Merriweather">
              Contest: <strong className="text-white">{contest.title}</strong>
              {contest.language?.name ? ` · Language: ${contest.language.name}` : ''}
            </p>
          </div>

          {/* Eligibility / Status Guards */}
          {!isContestOpen && (
            <div className="w-full p-4 bg-amber-950/60 border border-amber-400/50 text-amber-100 font-Merriweather text-xs sm:text-sm flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>
                Submissions are not currently open for this contest (Current status:{' '}
                {getContestStatusLabel(contest.status)}).
              </span>
            </div>
          )}

          {hasUsedSlot && (
            <div className="w-full p-4 bg-amber-950/60 border border-amber-400/50 text-amber-100 font-Merriweather text-xs sm:text-sm flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>
                You have already used your 1-per-contest submission slot for this contest.
              </span>
            </div>
          )}

          {/* 3. Contest Media Type (locked to contest.media_type) */}
          <div className="w-full flex flex-col gap-2 text-left">
            <label className="text-white text-base sm:text-xl font-normal font-Merriweather leading-6">
              Contest Category
            </label>
            <div className="w-full grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {MEDIA_CATEGORIES.map((cat) => {
                const isCatActive = mediaType === cat.id;
                const Icon = cat.icon;

                return (
                  <div
                    key={cat.id}
                    className={`h-24 flex flex-col justify-center items-center gap-2.5 transition-all ${
                      isCatActive
                        ? 'bg-white/20 outline outline-[0.80px] outline-offset-[-0.80px] outline-white'
                        : 'bg-white/5 outline outline-[0.80px] outline-offset-[-0.80px] outline-white/20 opacity-45'
                    }`}
                  >
                    <Icon
                      size={22}
                      className={isCatActive ? 'text-white' : 'text-white/50'}
                    />
                    <span
                      className={`text-sm sm:text-base font-normal font-Merriweather ${
                        isCatActive ? 'text-white' : 'text-white/50'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Work Title */}
          <div className="w-full flex flex-col justify-start items-start gap-2">
            <label className="text-white text-base sm:text-xl font-normal font-Merriweather leading-6">
              Work title <span className="text-red-300">*</span>
            </label>
            <div className="w-full pl-5 pr-5 py-3 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex items-center">
              <input
                type="text"
                required
                maxLength={255}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter the title of your work"
                className="w-full bg-transparent text-white placeholder-white/40 text-base font-normal font-Merriweather outline-hidden"
              />
            </div>
          </div>

          {/* 5. Description */}
          <div className="w-full flex flex-col justify-start items-start gap-2">
            <label className="text-white text-base sm:text-xl font-normal font-Merriweather leading-6">
              Description
            </label>
            <div className="w-full h-28 px-4 py-3 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tell the reviewers about your creative work..."
                className="w-full h-full bg-transparent text-white placeholder-white/40 text-sm sm:text-base font-normal font-Merriweather outline-hidden resize-none"
              />
            </div>
          </div>

          {/* 6. Lyrics / Text (optional, auto-extracted for PDF/TXT/DOCX if omitted) */}
          <div className="w-full flex flex-col justify-start items-start gap-2">
            <div className="flex flex-col items-start text-left">
              <label className="text-white text-base sm:text-xl font-normal font-Merriweather leading-6">
                Lyrics / Text Content (Optional)
              </label>
              <span className="text-white/60 text-xs font-Merriweather">
                If left blank for PDF, TXT, or DOCX uploads, text will be extracted automatically when possible.
              </span>
            </div>
            <div className="w-full h-32 px-4 py-3 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400">
              <textarea
                value={lyricText}
                onChange={(e) => setLyricText(e.target.value)}
                placeholder="Paste your lyrics or written text here..."
                className="w-full h-full bg-transparent text-white placeholder-white/40 text-sm sm:text-base font-normal font-Merriweather outline-hidden resize-none"
              />
            </div>
          </div>

          {/* 7. File Upload Box */}
          <div className="w-full flex flex-col gap-2">
            <label className="w-full h-40 px-4 py-3 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-center items-center gap-3 cursor-pointer hover:bg-stone-400/35 transition-all">
              <input
                type="file"
                onChange={handleFileChange}
                className="hidden"
                accept={mediaConfig.accept}
              />
              <div className="flex flex-col items-center gap-2">
                <Upload size={28} className="text-white" />
                <div className="text-center text-white text-lg sm:text-xl font-normal font-Merriweather leading-6">
                  {file ? file.name : `Upload ${mediaConfig.label}`}
                </div>
                <div className="text-white/60 text-xs sm:text-sm font-normal font-Merriweather">
                  {file
                    ? `${(file.size / (1024 * 1024)).toFixed(2)} MB ready to upload`
                    : mediaConfig.hint}
                </div>
              </div>
            </label>
            {fileError && (
              <p className="text-red-300 text-xs font-Merriweather text-left">{fileError}</p>
            )}
          </div>

          {/* 8. AI-Assisted Content Disclosure */}
          <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col gap-3 text-left">
            <div
              onClick={() => setAiDisclosed(!aiDisclosed)}
              className="flex items-start gap-3 cursor-pointer select-none"
            >
              <div
                className={`w-4 h-4 rounded-xs border border-neutral-500 mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                  aiDisclosed ? 'bg-white text-neutral-950' : 'bg-white/90'
                }`}
              >
                {aiDisclosed && <Check size={12} strokeWidth={3} />}
              </div>
              <div className="flex flex-col gap-0.5">
                <span className="text-white text-sm sm:text-base font-Merriweather">
                  This submission includes AI-assisted content
                </span>
                <span className="text-white/70 text-xs font-Merriweather">
                  Check this box if any AI tools were used and describe how below.
                </span>
              </div>
            </div>

            {aiDisclosed && (
              <div className="w-full h-24 px-4 py-2.5 bg-stone-900/40 outline outline-1 outline-stone-400/70">
                <textarea
                  value={aiDisclosureDetails}
                  onChange={(e) => setAiDisclosureDetails(e.target.value)}
                  placeholder="Describe which AI tools were used and how they assisted in this work (required)..."
                  className="w-full h-full bg-transparent text-white placeholder-white/40 text-xs sm:text-sm font-Merriweather outline-hidden resize-none"
                />
              </div>
            )}
          </div>

          {/* 9. Dynamic Submission & Rights Agreement */}
          <div className="w-full pt-3 border-t border-stone-400 flex flex-col justify-start items-start gap-4 text-left">
            <h2 className="text-white text-3xl font-normal font-MetalMania leading-9 tracking-wide">
              Submission & Rights Agreement
            </h2>

            {agreementError || !agreement ? (
              <div className="w-full p-4 bg-red-950/50 border border-red-400/50 text-red-100 text-xs sm:text-sm font-Merriweather">
                {agreementError?.data?.message ||
                  'No active Creative Submission Agreement is currently configured on the server.'}
              </div>
            ) : (
              <div className="w-full pl-6 pr-7 py-5 bg-stone-400/30 outline outline-1 outline-offset-[-1px] outline-stone-400 flex flex-col justify-center items-start gap-4 shadow-sm">
                <div className="w-full flex flex-col gap-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-white text-lg sm:text-xl font-normal font-Merriweather">
                      {agreement.title}
                    </h3>
                    <span className="px-2 py-0.5 border border-white/60 text-white text-xs font-Merriweather">
                      v{agreement.version}
                    </span>
                  </div>
                  <p className="text-white/85 text-xs sm:text-sm font-normal font-Merriweather leading-relaxed whitespace-pre-line">
                    {agreement.content}
                  </p>
                </div>

                {/* 3 Mandatory Declarations */}
                <div className="w-full flex flex-col gap-2.5 pt-2">
                  {[
                    {
                      checked: declareOriginality,
                      toggle: () => setDeclareOriginality((v) => !v),
                      title: 'Originality Declaration',
                      desc: 'I declare that this work is my original creation and does not infringe any third-party copyrights.',
                    },
                    {
                      checked: declareAuthorization,
                      toggle: () => setDeclareAuthorization((v) => !v),
                      title: 'Rights & Authorization Declaration',
                      desc: 'I declare that I hold all rights and authorization required to submit this work to The Creative Forge.',
                    },
                    {
                      checked: declareAgreementTerms,
                      toggle: () => setDeclareAgreementTerms((v) => !v),
                      title: 'I have read and accept this agreement',
                      desc: `Digital acceptance (v${agreement.version}) will be recorded with your file hash, IP address, and timestamp.`,
                    },
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      onClick={item.toggle}
                      className="w-full pl-5 pr-5 py-3.5 bg-stone-400/25 outline outline-1 outline-offset-[-1px] outline-stone-400 flex items-start gap-3 cursor-pointer hover:bg-stone-400/35 transition-all select-none"
                    >
                      <div
                        className={`w-4 h-4 rounded-xs border border-neutral-500 mt-0.5 flex items-center justify-center shrink-0 transition-colors ${
                          item.checked ? 'bg-white text-neutral-950' : 'bg-white/90'
                        }`}
                      >
                        {item.checked && <Check size={12} strokeWidth={3} />}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <div className="text-white text-sm sm:text-base font-normal font-Merriweather">
                          {item.title}
                        </div>
                        <div className="text-white/75 text-xs font-normal font-Merriweather leading-4">
                          {item.desc}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {submitError && (
            <div className="w-full p-4 bg-red-950/60 border border-red-400/60 text-red-100 font-Merriweather text-xs sm:text-sm flex items-center gap-2.5">
              <AlertCircle size={16} className="shrink-0" />
              <span>{submitError}</span>
            </div>
          )}

          {/* 10. Bottom Actions */}
          <div className="w-full flex flex-col sm:flex-row justify-between items-center gap-4 pt-3">
            <button
              type="button"
              onClick={() => navigate(`/community/creative-forge/contests/${targetContestId}`)}
              className="relative inline-flex items-center justify-center px-8 py-3 bg-white text-neutral-950 font-normal font-Merriweather text-base tracking-normal hover:bg-stone-100 transition-all cursor-pointer group shadow-md"
            >
              <img
                src={buttonBorderSecondary}
                alt="button border"
                className="absolute inset-0 w-full h-full pointer-events-none object-fill"
              />
              <span className="relative z-10">Cancel</span>
            </button>

            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className={`relative inline-flex items-center justify-center px-7 py-3 font-normal font-Merriweather text-base tracking-normal transition-all shadow-md group ${
                !isFormValid || isSubmitting
                  ? 'bg-stone-200 text-neutral-950/60 opacity-40 cursor-not-allowed'
                  : 'bg-white text-neutral-950 hover:bg-stone-100 cursor-pointer'
              }`}
            >
              <img
                src={buttonBorderSecondary}
                alt="button border"
                className="absolute inset-0 w-full h-full pointer-events-none object-fill"
              />
              <span className="relative z-10">
                {isSubmitting ? 'Submitting...' : 'Accept & Submit'}
              </span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default SubmitCreativeWork;
