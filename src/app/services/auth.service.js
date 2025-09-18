import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { setCredentials, clearCredentials } from "@app/features/auth/authSlice";

const API_BASE_URL =
  process.env.NODE_ENV === "production"
    ? "https://cosmic-api-fy4x.onrender.com"
    : "/api"; // Use proxy in development

const baseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers, { getState }) => {
    const token = getState()?.auth?.token;
    console.log('Auth service token:', token);
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    headers.set("Content-Type", "application/json");
    return headers;
  },
});

const baseQueryWithLogging = async (args, api, extraOptions) => {
  console.log("Request:", {
    url: args.url,
    method: args.method,
    body: args.body,
    headers: api.getState()?.auth?.token ? { Authorization: `Bearer ${api.getState()?.auth?.token}` } : {},
  });
  const result = await baseQuery(args, api, extraOptions);
  console.log("Response:", {
    status: result.meta?.response?.status,
    data: result.data,
    error: result.error,
  });
  return result;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithLogging,
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (userData) => ({
        url: "/auth/register",
        method: "POST",
        body: userData,
      }),
      transformErrorResponse: (response, meta, arg) => {
        console.log("Register Error:", { response, meta, arg });
        return response;
      },
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/vendor/login",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log("Login response data:", data);
          dispatch(setCredentials({
            userInfo: data.data?.user,
            token: data.data?.access_token,
            refreshToken: data.data?.refresh_token,
          }));
        } catch (error) {
          console.error("Login onQueryStarted error:", error);
          if (error.status === 500) {
            console.error("Server error on login, please check backend logs.");
          }
        }
      },
      transformErrorResponse: (response, meta, arg) => {
        console.log("Login Error:", { response, meta, arg });
        return response;
      },
    }),
    refreshToken: builder.mutation({
      query: (refreshToken) => ({
        url: "/auth/refresh",
        method: "POST",
        body: { refresh_token: refreshToken },
      }),
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          console.log("Refresh token response:", data);
          dispatch(setCredentials({
            userInfo: data.data?.user,
            token: data.data?.access_token,
            refreshToken: data.data?.refresh_token,
          }));
        } catch (error) {
          console.error("Refresh token error:", error);
          dispatch(clearCredentials());
          window.location.href = "/login";
        }
      },
    }),
    logout: builder.mutation({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
    }),
    changePassword: builder.mutation({
      query: (passwordData) => ({
        url: "/auth/change-password",
        method: "POST",
        body: passwordData,
      }),
      transformErrorResponse: (response, meta, arg) => {
        console.log("Change Password Error:", { response, meta, arg });
        return response;
      },
    }),
    updateProfile: builder.mutation({
      query: (userData) => ({
        url: "/auth/update-profile",
        method: "POST",
        body: userData,
      }),
      transformErrorResponse: (response, meta, arg) => {
        console.log("Update Profile Error:", { response, meta, arg });
        return response;
      },
    }),
  }),
});

export const logoutUser = async (navigate, dispatch) => {
  try {
    await authApi.endpoints.logout.initiate()().unwrap();
  } catch (error) {
    console.log("Logout API call failed, but continuing with local logout:", error);
  }
  dispatch(clearCredentials());
  if (navigate) navigate("/login");
  window.location.href = "/login";
};

export const {
  useRegisterMutation,
  useLoginMutation,
  useRefreshTokenMutation,
  useLogoutMutation,
  useChangePasswordMutation,
  useUpdateProfileMutation,
} = authApi;