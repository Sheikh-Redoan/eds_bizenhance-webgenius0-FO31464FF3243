import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const baseApi = createApi({
  reducerPath: "baseApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_BASE_API_URL || "https://dashboard.jammersguild.com/api",
    prepareHeaders: (headers, { getState }) => {
      const token = getState().auth.token;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      headers.set("Accept", "application/json");
      return headers;
    },
  }),
  tagTypes: [
    "Auth", "User", "Language", "Category", "Song", "SongDetails", "Dashboard", "Plans", "FunFact",
    "Post", "Thread", "Course", "Contest", "Submission", "Agreement", "BlindEntries", "ContestResults",
    "LyricRevision", "Enrollment", "Session", "Reply", "CommunityCategory"
  ],
  endpoints: () => ({}),
});
