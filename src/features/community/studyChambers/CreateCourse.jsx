import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useCreateCourseMutation, useGetCourseQuery, useUpdateCourseMutation } from '../../../redux/api/communityApi';
import { useGetLanguagesQuery } from '../../../redux/api/contentApi';
import { selectCurrentUser } from '../../../redux/slices/authSlice';
import Button from '../../../components/ui/Button';
import { canCreateCourse } from '../permissions';
import { discardDraft, saveDraft, selectDraft } from '../state/communitySlice';
import { chamberError, chamberPath, isClassLink } from './chamberUtils';

const fieldStyle = 'block mt-2 w-full border border-[#B49167] bg-stone-900/80 p-3 text-white';

function ChamberForm({ chamber, userId }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const draftKey = `new-${userId}`;
  const draft = useSelector(selectDraft('courses', draftKey));
  const [values, setValues] = useState(() => ({
    title: chamber?.title ?? draft?.title ?? '',
    topic: chamber?.topic ?? draft?.topic ?? '',
    description: chamber?.description ?? draft?.description ?? '',
    language_id: chamber?.language_id ?? draft?.language_id ?? '',
    session_date_time: chamber ? chamber.session_date_time.slice(0, 19) : draft?.session_date_time ?? '',
    external_class_link: chamber ? chamber.external_class_link ?? '' : draft?.external_class_link ?? '',
  }));
  const [notice, setNotice] = useState('');
  const [create, creating] = useCreateCourseMutation();
  const [update, updating] = useUpdateCourseMutation();
  const languages = useGetLanguagesQuery();
  const mutation = chamber ? updating : creating;
  const back = chamber ? `${chamberPath}/courses/${chamber.id}` : chamberPath;
  const change = ({ target }) => {
    setValues(prev => ({ ...prev, [target.name]: target.value }));
    setNotice('');
  };

  async function submit(event) {
    event.preventDefault();
    if (mutation.isLoading) return;
    const body = {
      title: values.title.trim(), topic: values.topic.trim(), description: values.description.trim(),
      language_id: Number(values.language_id),
      session_date_time: values.session_date_time.replace('T', ' ').padEnd(19, ':00'),
      external_class_link: values.external_class_link.trim() || null,
      status: 'published',
    };
    if (!body.title || !body.topic || !body.description) { setNotice('Enter a title, topic, and description.'); return; }
    if (body.external_class_link && !isClassLink(body.external_class_link)) { setNotice('Enter an HTTP or HTTPS class link.'); return; }
    const result = chamber ? await update({ id: chamber.id, body }) : await create(body);
    if (result.error) return;
    if (!chamber) dispatch(discardDraft({ type: 'courses', id: draftKey }));
    navigate(chamber ? back : `${chamberPath}/courses/${result.data.id}`);
  }

  return <section className="max-w-4xl mx-auto space-y-5 text-white font-Merriweather">
    <Link to={back} className="underline">Back to {chamber ? 'chamber' : 'Study Chambers'}</Link>
    <h1 className="text-3xl font-MetalMania">{chamber ? 'Edit' : 'Create'} Study Chamber</h1>
    <form onSubmit={submit} className="space-y-5 bg-[#B49167]/30 border border-[#B49167]/50 p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <label>Title<input required name="title" className={fieldStyle} value={values.title} onChange={change} /></label>
        <label>Topic<input required name="topic" className={fieldStyle} value={values.topic} onChange={change} /></label>
      </div>
      <label className="block">Description<textarea required name="description" rows={4} className={fieldStyle} value={values.description} onChange={change} /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label>Language<select required className={fieldStyle} name="language_id" value={values.language_id} onChange={change}>
          <option value="">Select a language</option>
          {languages.data?.data.map(lang => <option key={lang.id} value={lang.id}>{lang.name}</option>)}
        </select></label>
        <label>Session date and time (UTC)<input required type="datetime-local" step="1" name="session_date_time" className={fieldStyle} value={values.session_date_time} onChange={change} /></label>
      </div>
      {languages.error && <p role="alert">{chamberError(languages.error, 'Could not load languages.')} <button type="button" onClick={() => languages.refetch()}>Retry</button></p>}
      <label className="block">External class link (optional)<input type="url" name="external_class_link" className={fieldStyle} value={values.external_class_link} onChange={change} /></label>
      {notice && <p role="status">{notice}</p>}
      {mutation.error && <p role="alert">{chamberError(mutation.error, 'Could not save chamber.')}</p>}
      <div className="flex flex-wrap gap-5 items-center">
        <Link to={back}>Cancel</Link>
        {!chamber && <button type="button" disabled={mutation.isLoading} onClick={() => {
          dispatch(saveDraft({ type: 'courses', id: draftKey, data: values }));
          setNotice('Draft saved for this session.');
        }}>Save draft</button>}
        <Button type="submit" className="px-5 py-3" disabled={mutation.isLoading || !languages.data || !!languages.error}>
          {mutation.isLoading ? 'Saving...' : chamber ? 'Save changes' : 'Publish chamber'}
        </Button>
      </div>
    </form>
  </section>;
}

export default function CreateCourse() {
  const { courseId } = useParams();
  const user = useSelector(selectCurrentUser);
  const { currentData: chamber, error } = useGetCourseQuery(courseId, { skip: !courseId, refetchOnMountOrArgChange: true });
  if (error) return <p role="alert">{chamberError(error, 'Could not load chamber.')}</p>;
  if (courseId && !chamber) return <p>Loading chamber...</p>;
  if (chamber ? chamber.join_status !== 'host' : !canCreateCourse(user)) return <p>Only chamber hosts can edit, and only teachers or admins can create chambers.</p>;
  return <ChamberForm key={courseId || 'new'} chamber={courseId ? chamber : null} userId={user?.id} />;
}
