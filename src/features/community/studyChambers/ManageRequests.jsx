import { Link, useParams } from 'react-router-dom';
import { useApproveCourseRequestMutation, useGetCourseQuery, useGetCourseRequestsQuery } from '../../../redux/api/communityApi';
import Button from '../../../components/ui/Button';
import { chamberError, chamberPath } from './chamberUtils';

export default function ManageRequests() {
  const { courseId } = useParams();
  const detail = useGetCourseQuery(courseId, { refetchOnMountOrArgChange: true });
  const course = detail.currentData;
  const host = course?.join_status === 'host' && !detail.isError;
  const requests = useGetCourseRequestsQuery(courseId, { skip: !host, refetchOnMountOrArgChange: true });
  const [approve, approval] = useApproveCourseRequestMutation();
  const error = detail.error || requests.error;

  return <section className="max-w-4xl mx-auto space-y-5 text-white font-Merriweather">
    <Link className="underline" to={`${chamberPath}/courses/${courseId}`}>Back to chamber</Link>
    <h1 className="text-3xl font-MetalMania">Pending join requests{course && `: ${course.title}`}</h1>
    {error ? <p role="alert">{chamberError(error, 'Could not load requests.')}</p>
      : course && !host ? <p>Only the chamber host can review requests.</p>
      : !requests.currentData ? <p>Loading requests...</p>
      : requests.currentData.length === 0 ? <p>No pending requests.</p>
      : requests.currentData.map(request => <article key={request.id} className="flex flex-wrap justify-between items-center gap-4 p-5 bg-[#B49267]/30 border border-[#B49267]/50">
        <div><h2>{request.user.name}</h2><p>Requested {new Date(request.created_at).toLocaleDateString()}</p></div>
        <Button className="px-5 py-2" disabled={approval.isLoading || requests.isFetching} onClick={() => approve(request.id)}>Approve</Button>
      </article>)}
    {approval.error && <p role="alert">{chamberError(approval.error, 'Could not approve this request.')}</p>}
    {approval.isSuccess && <p role="status">Request approved.</p>}
  </section>;
}
