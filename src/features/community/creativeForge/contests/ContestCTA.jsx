import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Eye, Trophy } from 'lucide-react';
import Button from '../../../../components/ui/Button';

export const ContestCTA = ({ contest }) => {
  const navigate = useNavigate();
  const status = contest?.status;

  if (status === 'submission_open') {
    return (
      <div className="p-5 rounded-xl bg-[#faf6ee] border-2 border-amber-900/40 shadow-sm space-y-3">
        <h4 className="font-serif font-bold text-base text-stone-900">
          Submissions Are Open
        </h4>
        <p className="text-xs font-serif text-stone-600 leading-relaxed">
          Submit your original creative work. Creator identities will be hidden behind a blind code during voting.
        </p>
        <Button
          variant="ornate"
          onClick={() => navigate(`/community/creative-forge/contests/${contest.id}/submit`)}
          className="w-full py-2.5 text-sm flex items-center justify-center gap-2"
        >
          <Send size={15} />
          <span>Submit Creative Work</span>
        </Button>
      </div>
    );
  }

  if (status === 'voting_open') {
    return (
      <div className="p-5 rounded-xl bg-[#faf6ee] border-2 border-amber-900/40 shadow-sm space-y-3">
        <h4 className="font-serif font-bold text-base text-stone-900">
          Blind Voting In Progress
        </h4>
        <p className="text-xs font-serif text-stone-600 leading-relaxed">
          Author identities are completely sealed. Cast your ballot based purely on the creative work.
        </p>
        <Button
          variant="ornate"
          onClick={() => navigate(`/community/creative-forge/contests/${contest.id}/vote`)}
          className="w-full py-2.5 text-sm flex items-center justify-center gap-2"
        >
          <Eye size={15} />
          <span>Enter Blind Voting</span>
        </Button>
        <button
          type="button"
          onClick={() => navigate('/community/creative-forge')}
          className="w-full text-center text-xs font-serif text-stone-500 hover:text-stone-800 transition-colors"
        >
          Skip for now
        </button>
      </div>
    );
  }

  if (status === 'voting_closed' || status === 'completed') {
    return (
      <div className="p-5 rounded-xl bg-[#faf6ee] border-2 border-purple-900/40 shadow-sm space-y-3">
        <h4 className="font-serif font-bold text-base text-purple-950 flex items-center gap-1.5">
          <Trophy size={16} className="text-purple-700" />
          <span>Voting Closed</span>
        </h4>
        <p className="text-xs font-serif text-stone-600 leading-relaxed">
          The ballots have been tallied and creators unmasked. Review the final standings.
        </p>
        <Button
          variant="ornate"
          onClick={() => navigate(`/community/creative-forge/contests/${contest.id}/results`)}
          className="w-full py-2.5 text-sm flex items-center justify-center gap-2 !bg-purple-950 hover:!bg-purple-900"
        >
          <Trophy size={15} />
          <span>View Final Results</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="p-4 rounded-xl bg-stone-200/80 border border-stone-300 text-xs font-serif text-stone-600 text-center">
      {status === 'under_review'
        ? 'Submissions are currently under Admin review.'
        : status === 'paused'
        ? 'This contest is currently paused.'
        : 'Contest is currently upcoming.'}
    </div>
  );
};

export default ContestCTA;
