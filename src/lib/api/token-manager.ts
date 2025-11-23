type AccessTokenProvider = () => string | null;
type RefreshHandler = () => Promise<string | null>;
type LogoutHandler = () => void;

let tokenProvider: AccessTokenProvider | null = null;
let refreshHandler: RefreshHandler | null = null;
let logoutHandler: LogoutHandler | null = null;

export const setAccessTokenProvider = (provider: AccessTokenProvider) => {
  tokenProvider = provider;
};

export const setRefreshHandler = (handler: RefreshHandler) => {
  refreshHandler = handler;
};

export const setLogoutHandler = (handler: LogoutHandler) => {
  logoutHandler = handler;
};

export const getAccessToken = (): string | null => {
  try {
    return tokenProvider?.() ?? null;
  } catch (error) {
    console.error("Failed to resolve access token", error);
    return null;
  }
};

export const requestAccessTokenRefresh = (): Promise<string | null> => {
  if (!refreshHandler) {
    return Promise.resolve(null);
  }

  return refreshHandler();
};

export const handleUnauthorized = () => {
  logoutHandler?.();
};
