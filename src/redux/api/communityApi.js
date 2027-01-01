import { baseApi } from './baseApi';
import {
  MOCK_THREADS,
  MOCK_CONTESTS,
} from '../../features/community/mocks/communityData';

export const communityApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ── Guild Gate ──────────────────────────────────────────────────────────
    getCategories: builder.query({
      query: () => '/community-categories',
      transformResponse: (res) => res.data,
      providesTags: ['CommunityCategory'],
    }),

    getPosts: builder.query({
      query: ({ category_id, sort = 'latest', search, per_page = 10, page = 1 } = {}) => {
        const params = { sort, per_page, page };
        if (category_id) params.category_id = category_id;
        if (search) params.search = search;
        return { url: '/community-posts', params };
      },
      transformResponse: (res) => res.data,
      providesTags: (result) =>
        result
          ? [...result.map(({ id }) => ({ type: 'Post', id })), { type: 'Post', id: 'LIST' }]
          : [{ type: 'Post', id: 'LIST' }],
    }),

    getPost: builder.query({
      query: (postId) => `/community-post/${postId}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Post', id }],
    }),

    createPost: builder.mutation({
      query: (formData) => ({
        url: '/community-post/create',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: [{ type: 'Post', id: 'LIST' }],
    }),

    updatePost: builder.mutation({
      query: ({ id, formData }) => ({
        url: `/community-post/update/${id}`,
        method: 'POST',
        body: formData,
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { id }) => [
        { type: 'Post', id },
        { type: 'Post', id: 'LIST' },
      ],
    }),

    deletePost: builder.mutation({
      query: (postId) => ({
        url: `/community-post/delete/${postId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Post', id: 'LIST' }],
    }),

    likePost: builder.mutation({
      query: (postId) => ({
        url: `/community-post/like/${postId}`,
        method: 'POST',
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, postId) => [{ type: 'Post', id: postId }],
    }),

    addComment: builder.mutation({
      query: ({ postId, content, parent_id = null }) => ({
        url: `/community-post/comment/${postId}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, parent_id }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { postId }) => [{ type: 'Post', id: postId }],
    }),

    updateComment: builder.mutation({
      query: ({ commentId, content }) => ({
        url: `/community-post/comment/update/${commentId}`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: [{ type: 'Reply' }],
    }),

    deleteComment: builder.mutation({
      query: (commentId) => ({
        url: `/community-post/comment/delete/${commentId}`,
        method: 'POST',
      }),
      invalidatesTags: [{ type: 'Reply' }],
    }),

    likeComment: builder.mutation({
      query: (commentId) => ({
        url: `/community-post/comment/like/${commentId}`,
        method: 'POST',
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: [{ type: 'Reply' }],
    }),

    // Wing-Scoped Thread Engine
    getThreads: builder.query({
      queryFn: async ({ wing, tag }) => {
        const wingList = MOCK_THREADS[wing] || [];
        let filtered = [...wingList];
        if (tag && tag !== 'All') {
          filtered = filtered.filter((t) => t.tags.includes(tag));
        }
        return { data: filtered };
      },
      providesTags: (result, error, { wing }) => [{ type: 'Thread', id: wing }],
    }),

    getThread: builder.query({
      queryFn: async ({ wing, id }) => {
        const wingList = MOCK_THREADS[wing] || [];
        const thread = wingList.find((t) => t.id === id) || wingList[0];
        return { data: thread };
      },
      providesTags: (result, error, { id }) => [{ type: 'Thread', id }],
    }),

    createThread: builder.mutation({
      queryFn: async ({ wing, thread }) => {
        if (!MOCK_THREADS[wing]) MOCK_THREADS[wing] = [];
        const newThread = {
          ...thread,
          id: `th-${Date.now()}`,
          wing,
          views: 1,
          repliesCount: 0,
          likes: 0,
          replies: [],
          createdAt: new Date().toISOString(),
        };
        MOCK_THREADS[wing].unshift(newThread);
        return { data: newThread };
      },
      invalidatesTags: (result, error, { wing }) => [{ type: 'Thread', id: wing }],
    }),

    updateThreadStatus: builder.mutation({
      queryFn: async ({ wing, threadId, status }) => {
        const wingList = MOCK_THREADS[wing] || [];
        const item = wingList.find((t) => t.id === threadId);
        if (item) item.status = status;
        return { data: item };
      },
      invalidatesTags: (result, error, { threadId, wing }) => [
        { type: 'Thread', id: threadId },
        { type: 'Thread', id: wing },
      ],
    }),

    // Courses & Study Chambers
    getCourses: builder.query({
      query: (page = 1) => ({ url: '/study-chambers', params: { page } }),
      transformResponse: (res) => res.data,
      providesTags: [{ type: 'Course', id: 'LIST' }],
    }),

    getMyCourses: builder.query({
      query: () => '/my-study-chambers',
      transformResponse: (res) => res.data,
      providesTags: [{ type: 'Course', id: 'MINE' }],
    }),

    getCourse: builder.query({
      query: (id) => `/study-chambers/${id}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Course', id }],
    }),

    createCourse: builder.mutation({
      query: (body) => ({ url: '/study-chambers/create', method: 'POST', body }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Course'],
    }),

    updateCourse: builder.mutation({
      query: ({ id, body }) => ({ url: `/study-chambers/update/${id}`, method: 'POST', body }),
      invalidatesTags: ['Course'],
    }),

    deleteCourse: builder.mutation({
      query: (id) => ({ url: `/study-chambers/delete/${id}`, method: 'POST' }),
      invalidatesTags: ['Course', 'Enrollment'],
    }),

    requestToJoinCourse: builder.mutation({
      query: (id) => ({ url: `/study-chambers/join/${id}`, method: 'POST' }),
      invalidatesTags: ['Course', 'Enrollment'],
    }),

    getCourseRequests: builder.query({
      query: (id) => ({ url: `/study-chambers/${id}/requests`, params: { status: 'pending' } }),
      transformResponse: (res) => res.data,
      providesTags: ['Enrollment'],
    }),

    approveCourseRequest: builder.mutation({
      query: (requestId) => ({ url: `/study-chambers/request-status/${requestId}`, method: 'POST', body: { status: 'approved' } }),
      invalidatesTags: ['Course', 'Enrollment'],
    }),

    // ── Contests & Creative Forge ───────────────────────────────────────────
    getContests: builder.query({
      query: ({ status, media_type, per_page = 20, page = 1 } = {}) => {
        const params = { per_page, page };
        if (status) params.status = status;
        if (media_type) params.media_type = media_type;
        return { url: '/creative-forge/contests', params };
      },
      transformResponse: (res) => res.data,
      providesTags: [{ type: 'Contest', id: 'LIST' }],
    }),

    getContest: builder.query({
      query: (contestId) => `/creative-forge/contests/${contestId}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Contest', id }],
    }),

    getActiveAgreement: builder.query({
      query: () => '/creative-forge/agreement/active',
      transformResponse: (res) => res.data,
      providesTags: ['Agreement'],
    }),

    submitCreativeWork: builder.mutation({
      query: (formData) => ({
        url: '/creative-forge/submit',
        method: 'POST',
        body: formData,
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, formData) => {
        const contestId = formData instanceof FormData ? formData.get('contest_id') : undefined;
        return [
          { type: 'Contest', id: 'LIST' },
          ...(contestId ? [{ type: 'Contest', id: String(contestId) }] : []),
          'Submission',
        ];
      },
    }),

    getMySubmissions: builder.query({
      query: () => '/creative-forge/my-submissions',
      transformResponse: (res) => res.data,
      providesTags: ['Submission'],
    }),

    withdrawSubmission: builder.mutation({
      query: (submissionId) => ({
        url: `/creative-forge/withdraw/${submissionId}`,
        method: 'POST',
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: ['Submission', { type: 'Contest', id: 'LIST' }],
    }),

    getBlindEntries: builder.query({
      query: (contestId) => `/creative-forge/contests/${contestId}/entries`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'BlindEntries', id }],
    }),

    castVote: builder.mutation({
      query: ({ contest_id, submission_id }) => ({
        url: '/creative-forge/vote',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contest_id, submission_id }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { contest_id }) => [
        { type: 'BlindEntries', id: String(contest_id) },
        { type: 'Contest', id: String(contest_id) },
        { type: 'Contest', id: 'LIST' },
        { type: 'ContestResults', id: String(contest_id) },
      ],
    }),

    getContestResults: builder.query({
      query: (contestId) => `/creative-forge/contests/${contestId}/results`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'ContestResults', id }],
    }),

    // ── Living Archives & Lyric Audit ──────────────────────────────────────
    getArchivedSongs: builder.query({
      query: ({ source_type, language_id, search, per_page = 15, page = 1 } = {}) => {
        const params = { per_page, page };
        if (source_type) params.source_type = source_type;
        if (language_id) params.language_id = language_id;
        if (search) params.search = search;
        return { url: '/living-archives/songs', params };
      },
      transformResponse: (res) => res.data,
      providesTags: [{ type: 'Song', id: 'LIST' }],
    }),

    getArchivedSong: builder.query({
      query: (songId) => `/living-archives/songs/${songId}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'Song', id: String(id) }],
    }),

    getContributorAgreement: builder.query({
      query: () => '/living-archives/agreement/active',
      transformResponse: (res) => res.data,
      providesTags: ['Agreement'],
    }),

    getLyricRevisions: builder.query({
      query: ({ song_id, status, per_page = 15, page = 1 } = {}) => {
        const params = { per_page, page };
        if (song_id) params.song_id = song_id;
        if (status) params.status = status;
        return { url: '/living-archives/revisions', params };
      },
      transformResponse: (res) => res.data,
      providesTags: [{ type: 'LyricRevision', id: 'LIST' }],
    }),

    getLyricRevision: builder.query({
      query: (revisionId) => `/living-archives/revisions/${revisionId}`,
      transformResponse: (res) => res.data,
      providesTags: (result, error, id) => [{ type: 'LyricRevision', id: String(id) }],
    }),

    createLyricRevision: builder.mutation({
      query: ({ song_id, summary_note, changes }) => ({
        url: '/living-archives/revisions/create',
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ song_id, summary_note, changes }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { song_id }) => [
        { type: 'LyricRevision', id: 'LIST' },
        { type: 'Song', id: String(song_id) },
      ],
    }),

    updateLyricRevision: builder.mutation({
      query: ({ revisionId, summary_note, changes }) => ({
        url: `/living-archives/revisions/${revisionId}/update`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ summary_note, changes }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { revisionId, song_id }) => [
        { type: 'LyricRevision', id: 'LIST' },
        { type: 'LyricRevision', id: String(revisionId) },
        ...(song_id ? [{ type: 'Song', id: String(song_id) }] : []),
      ],
    }),

    reviewLyricRevision: builder.mutation({
      query: ({ revisionId, decision, comment }) => ({
        url: `/living-archives/revisions/${revisionId}/review`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision, comment }),
      }),
      transformResponse: (res) => res.data,
      invalidatesTags: (result, error, { revisionId }) => [
        { type: 'LyricRevision', id: 'LIST' },
        { type: 'LyricRevision', id: String(revisionId) },
        { type: 'Song', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetPostsQuery,
  useGetPostQuery,
  useCreatePostMutation,
  useUpdatePostMutation,
  useDeletePostMutation,
  useLikePostMutation,
  useAddCommentMutation,
  useUpdateCommentMutation,
  useDeleteCommentMutation,
  useLikeCommentMutation,
  useGetThreadsQuery,
  useGetThreadQuery,
  useCreateThreadMutation,
  useUpdateThreadStatusMutation,
  useGetCoursesQuery,
  useGetMyCoursesQuery,
  useGetCourseQuery,
  useCreateCourseMutation,
  useRequestToJoinCourseMutation,
  useUpdateCourseMutation,
  useDeleteCourseMutation,
  useGetCourseRequestsQuery,
  useApproveCourseRequestMutation,
  useGetContestsQuery,
  useGetContestQuery,
  useGetActiveAgreementQuery,
  useSubmitCreativeWorkMutation,
  useGetMySubmissionsQuery,
  useWithdrawSubmissionMutation,
  useGetBlindEntriesQuery,
  useCastVoteMutation,
  useGetContestResultsQuery,
  useGetArchivedSongsQuery,
  useGetArchivedSongQuery,
  useGetContributorAgreementQuery,
  useGetLyricRevisionsQuery,
  useGetLyricRevisionQuery,
  useCreateLyricRevisionMutation,
  useUpdateLyricRevisionMutation,
  useReviewLyricRevisionMutation,
} = communityApi;
