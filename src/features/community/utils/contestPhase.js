import { CONTEST_PHASE } from '../constants';

export const MEDIA_TYPE_CONFIG = {
  lyric_pdf: {
    label: 'Lyrics (PDF)',
    accept: '.pdf',
    extensions: ['pdf'],
    hint: 'PDF document (.pdf) · up to 25 MB',
  },
  artwork: {
    label: 'Artwork',
    accept: '.png,.jpg,.jpeg,.webp',
    extensions: ['png', 'jpg', 'jpeg', 'webp'],
    hint: 'Image (.png, .jpg, .jpeg, .webp) · up to 25 MB',
  },
  audio: {
    label: 'Music / Audio',
    accept: '.mp3,.wav,.ogg,.m4a',
    extensions: ['mp3', 'wav', 'ogg', 'm4a'],
    hint: 'Audio (.mp3, .wav, .ogg, .m4a) · up to 25 MB',
  },
  video: {
    label: 'Video',
    accept: '.mp4,.webm',
    extensions: ['mp4', 'webm'],
    hint: 'Video (.mp4, .webm) · up to 25 MB',
  },
  story: {
    label: 'Story',
    accept: '.pdf,.txt,.docx',
    extensions: ['pdf', 'txt', 'docx'],
    hint: 'Document (.pdf, .txt, .docx) · up to 25 MB',
  },
};

export const getMediaTypeConfig = (mediaType) =>
  MEDIA_TYPE_CONFIG[mediaType] || MEDIA_TYPE_CONFIG.lyric_pdf;

export const getMediaTypeLabel = (mediaType) =>
  MEDIA_TYPE_CONFIG[mediaType]?.label || mediaType || 'Creative Work';

export const CONTEST_STATUS_LABELS = {
  upcoming: 'Upcoming',
  submission_open: 'Submission Open',
  under_review: 'Under Review',
  voting_open: 'Blind Voting Open',
  voting_closed: 'Voting Closed',
  completed: 'Completed',
  paused: 'Paused',
};

export const getContestStatusLabel = (status) =>
  CONTEST_STATUS_LABELS[status] || status || 'Active';

export const SUBMISSION_STATUS_LABELS = {
  submitted: 'Submitted',
  pending_review: 'Pending Review',
  under_review: 'Under Review',
  changes_requested: 'Changes Requested',
  approved: 'Approved',
  scheduled_for_voting: 'Scheduled for Voting',
  voting_open: 'In Blind Voting',
  voting_closed: 'Voting Closed',
  completed: 'Completed',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  disqualified: 'Disqualified',
};

export const RIGHTS_STATUS_LABELS = {
  pending_contest: 'Pending Contest',
  creator_rights: 'Creator Retains Rights',
  lingual_jams_rights: 'Lingual Jams Archive Rights',
};

export const getContestPhase = (contest, now = new Date()) => {
  if (!contest) return CONTEST_PHASE.UPCOMING;

  if (contest.status) {
    switch (contest.status) {
      case 'upcoming':
        return CONTEST_PHASE.UPCOMING;
      case 'submission_open':
        return CONTEST_PHASE.OPEN;
      case 'under_review':
        return CONTEST_PHASE.SUBMISSIONS_CLOSED;
      case 'voting_open':
        return CONTEST_PHASE.BLIND_VOTING;
      case 'voting_closed':
      case 'completed':
        return CONTEST_PHASE.RESULTS;
      case 'paused':
        return CONTEST_PHASE.UPCOMING;
      default:
        break;
    }
  }

  const currentDate = new Date(now);
  const start = contest.submission_start_at ? new Date(contest.submission_start_at) : null;
  const subDeadline = contest.submission_end_at ? new Date(contest.submission_end_at) : null;
  const voteDeadline = contest.voting_end_at ? new Date(contest.voting_end_at) : null;

  if (start && currentDate < start) return CONTEST_PHASE.UPCOMING;
  if (subDeadline && currentDate <= subDeadline) return CONTEST_PHASE.OPEN;
  if (voteDeadline && currentDate <= voteDeadline) return CONTEST_PHASE.BLIND_VOTING;
  return CONTEST_PHASE.RESULTS;
};

export const getPhaseLabel = (phase) => {
  switch (phase) {
    case CONTEST_PHASE.UPCOMING:
      return 'Upcoming';
    case CONTEST_PHASE.OPEN:
      return 'Submissions Open';
    case CONTEST_PHASE.SUBMISSIONS_CLOSED:
      return 'Under Review';
    case CONTEST_PHASE.BLIND_VOTING:
      return 'Blind Voting Open';
    case CONTEST_PHASE.TALLYING:
      return 'Tallying Results';
    case CONTEST_PHASE.RESULTS:
      return 'Results Published';
    default:
      return 'Active';
  }
};
